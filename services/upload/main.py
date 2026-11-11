from fastapi import BackgroundTasks, FastAPI, UploadFile, HTTPException, Request, Depends, Body, Header
from fastapi.concurrency import asynccontextmanager
from fastapi.responses import FileResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import magic, os, aiofiles, aiofiles.os, uuid, jwt, logging, asyncio
import redis.asyncio as redis
from pathlib import Path
from models import Files, UsersStorage, BlacklistedTokens, Users, Pharmacies, OrphanFiles, Conversations
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy import select, update, func, delete
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from pydantic import BaseModel
from typing import Optional
from os import getenv

log = logging.getLogger("upload")

DATABASE_URL = os.getenv("UPLOAD_DB_URL")
PUBLIC_KEY = Path(getenv("PUBLIC_KEY_UPLOAD")).read_text() if getenv("PUBLIC_KEY_UPLOAD") else None
ALGORITHM = os.getenv("ALGORITHM")
REDIS_HOST = getenv("REDIS_HOST", "redis")
REDIS_PORT = int(getenv("REDIS_PORT", "6379"))

redis_client = redis.Redis(
    host=REDIS_HOST,
    port=REDIS_PORT,
    decode_responses=True,
    socket_connect_timeout=0.7,
    socket_timeout=0.7,
    retry_on_timeout=False,
    health_check_interval=30,
)

MAX_SIZE = 1 * 1024 * 1024           # 1 MB per file
STORAGE_MAX_SIZE = 30 * 1024 * 1024   # 30 MB per user
MAX_FILES_PER_REQUEST = 5             # also cap the request body in NGINX (client_max_body_size)
MAGIC_BYTES_SIZE = 4096

ALLOWED_IMAGES = {
    "image/jpeg":  [".jpg", ".jpeg"],
    "image/png":   [".png"],
    "image/webp":  [".webp"],
}

ALLOWED_TYPES_MESSAGES = {
    "image/jpeg":  [".jpg", ".jpeg"],
    "image/png":   [".png"],
    "image/webp":  [".webp"],
    "image/gif":   [".gif"],
    "application/pdf": [".pdf"],
    "audio/mpeg": [".mp3"]
}

ALLOWED_DOCUMENTS = {
    "application/vnd.ms-excel": [".xls"],
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
    "text/csv": [".csv"],
    "text/plain": [".csv"], 
}

ALLOWED_BY_KIND = {
    "message": ALLOWED_TYPES_MESSAGES,
    "document": ALLOWED_DOCUMENTS,
    "image": ALLOWED_IMAGES,
}

engine = create_async_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    pool_recycle=1800,
    echo=False,
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)


async def rollback_db(session: AsyncSession) -> None:
    try:
        await session.rollback()
    except SQLAlchemyError:
        log.exception("database rollback failed")


async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await rollback_db(session)
            raise


UPLOAD_DIRS = {t: Path("uploads") / t for t in ("profile", "message", "product", "pharmacy", "document")}
for _d in UPLOAD_DIRS.values():
    _d.mkdir(exist_ok=True, parents=True)


def file_path(file_type: str, file_id: uuid.UUID, ext: str) -> Path:
    return UPLOAD_DIRS[file_type] / f"{file_id}{ext}"


def unlink_fail(db: AsyncSession, path: Path) -> None:
    obj = OrphanFiles(path=str(path))
    db.add(obj)

async def unlink_all(paths : list[Path], db:AsyncSession) -> None:
    for p in paths:
        try:
            await aiofiles.os.unlink(p)
        except FileNotFoundError:
            continue
        except OSError:
            unlink_fail(db, p)

async def unlink_all_in_background(paths: list[Path]) -> None:
    async with AsyncSessionLocal() as db:
        try:
            await unlink_all(paths, db)
            await db.commit()
        except Exception:
            await rollback_db(db)
            log.exception("background file cleanup failed")

async def unlink_orphans():
    while 1:
        async with AsyncSessionLocal() as db:
            try:
                statement = select(OrphanFiles)
                files: list[OrphanFiles] = (await db.scalars(statement)).all()
                for f in files:
                    try:
                        await aiofiles.os.unlink(f.path)
                        await db.delete(f)
                    except FileNotFoundError:
                        await db.delete(f)
                    except OSError:
                        continue
                await db.commit()
            except Exception:
                await rollback_db(db)
                log.exception("orphan file cleanup failed")
        await asyncio.sleep(1800)
        

async def save_file_locally(file: UploadFile, dest: Path) -> int:
    total = 0
    await file.seek(0)
    async with aiofiles.open(dest, "xb") as f:
        while chunk := await asyncio.to_thread(file.file.read, 64 * 1024):
            total += len(chunk)
            if total > MAX_SIZE:
                raise HTTPException(413, detail="File too large")
            await f.write(chunk)
    return total


async def validate_upload(file: UploadFile, kind: str):
    if file.size is None:
        raise HTTPException(400, detail="File size is unknown")
    if file.size > MAX_SIZE:
        raise HTTPException(413, detail="File too large")

    ext = os.path.splitext(file.filename or "")[1].lower()
    await file.seek(0)
    magic_bytes = await asyncio.to_thread(file.file.read, MAGIC_BYTES_SIZE)
    await file.seek(0)
    actual_mime = magic.from_buffer(magic_bytes, mime=True)

    allowed = ALLOWED_BY_KIND.get(kind)
    if allowed is None:
        raise HTTPException(400, detail="Invalid upload kind")
    if actual_mime not in allowed:
        raise HTTPException(415, detail=f"File type not allowed: {actual_mime}")
    if ext not in allowed[actual_mime]:
        raise HTTPException(415, detail="Extension does not match file type")
    return ext, actual_mime

async def lock_user_storage(db: AsyncSession, user_id: uuid.UUID) -> None:
    await db.execute(
        pg_insert(UsersStorage)
        .values(user_id=user_id, storage_used=0)
        .on_conflict_do_nothing()
    )
    await db.execute(
        select(UsersStorage.user_id)
        .where(UsersStorage.user_id == user_id)
        .with_for_update()
    )


async def adjust_storage(db: AsyncSession, user_id: uuid.UUID, delta: int) -> None:
    """delta > 0 reserves space (rejected if over quota); delta < 0 refunds (clamped at 0)."""
    if delta == 0:
        return
    stmt = update(UsersStorage).where(UsersStorage.user_id == user_id)
    if delta > 0:
        stmt = stmt.where(UsersStorage.storage_used + delta <= STORAGE_MAX_SIZE)
    stmt = stmt.values(storage_used=func.greatest(0, UsersStorage.storage_used + delta))
    result = await db.execute(stmt)
    if result.rowcount == 0:
        raise HTTPException(413, detail="User storage limit exceeded")


@asynccontextmanager
async def lifespan(app: FastAPI):
    orphan_task = asyncio.create_task(unlink_orphans())
    try:
        yield
    finally:
        orphan_task.cancel()
        await asyncio.gather(orphan_task, return_exceptions=True)
        await engine.dispose()
        await redis_client.aclose()

app = FastAPI(lifespan=lifespan)

origins = [
    getenv("NEXT_PUBLIC_AUTH_FRONTEND_URL", "https://localhost"),
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def parse_uuid(value: object) -> uuid.UUID:
    try:
        return value if isinstance(value, uuid.UUID) else uuid.UUID(str(value))
    except (AttributeError, TypeError, ValueError) as error:
        raise ValueError("Invalid UUID") from error

async def _authenticate_token(token: str) -> dict:
    async with AsyncSessionLocal() as db:
        try:
            global redis_client
            if redis_client is None:
                raise ValueError("Redis client not initialized")
            is_blacklisted = bool(await redis_client.exists(f"blacklist:{token}"))
        except Exception as error:
            print(f"[REDIS ERROR]: {error}")
            if redis_client is not None:
                await redis_client.aclose()
                redis_client = None
            blacklisted = await db.scalar(
                select(BlacklistedTokens).where(BlacklistedTokens.token == token)
            )
            is_blacklisted = blacklisted is not None
        if is_blacklisted:
            raise ValueError("Token has been revoked")
        try:
            payload = jwt.decode(token, PUBLIC_KEY, algorithms=[ALGORITHM])
            user_id = payload.get("user_id")
            role = payload.get("role")
            purpose = payload.get("purpose")
            if not user_id or not role or purpose != "access":
                raise ValueError("Invalid token payload")
            user_uuid = parse_uuid(user_id)
            database_user = await db.get(Users, user_uuid)
            if not database_user:
                raise ValueError("Token is no longer valid")
            database_role = getattr(database_user.role, "value", database_user.role)
            if str(database_role) != role:
                raise ValueError("Invalid token role")
            return {"user_id": str(user_uuid), "role": role, "_token": token}
        except jwt.ExpiredSignatureError:
            raise ValueError("Token has expired") from None
        except jwt.InvalidTokenError:
            raise ValueError("Invalid token") from None


async def login_required(request: Request):
    token = request.cookies.get("access_token")
    if not token:
        raise HTTPException(status_code=401, detail="Token cookie missing")
    try:    
        return await _authenticate_token(token)
    except ValueError as error:
        raise HTTPException(status_code=401, detail=str(error)) from error

class FileResposeModel(BaseModel):
    file_id: str
    sender_id: str
    receiver_id: Optional[str] = None
    title: Optional[str] = None
    file_size: int
    file_type: str
    media_type: str

def to_response(f: Files) -> FileResposeModel:
    return FileResposeModel(
        file_id=str(f.id),
        sender_id=str(f.sender_id),
        receiver_id=str(f.receiver_id) if f.receiver_id else None,
        title=f.title,
        file_size=f.file_size,
        file_type=f.file_type,
        media_type=f.media_type,
    )

def as_http_error(e: Exception) -> HTTPException:
    if isinstance(e, HTTPException):
        return e
    if isinstance(e, IntegrityError):
        log.exception("database constraint violation", exc_info=e)
        return HTTPException(status_code=409, detail="Database constraint violation")
    if isinstance(e, SQLAlchemyError):
        log.exception("database operation failed", exc_info=e)
        return HTTPException(status_code=503, detail="Database temporarily unavailable")
    log.exception("upload failed", exc_info=e)
    return HTTPException(status_code=500, detail="Failed to save file")


@app.exception_handler(SQLAlchemyError)
async def handle_database_error(_: Request, exc: SQLAlchemyError) -> JSONResponse:
    log.exception("unhandled database error", exc_info=exc)
    status_code = 409 if isinstance(exc, IntegrityError) else 503
    detail = (
        "Database constraint violation"
        if status_code == 409
        else "Database temporarily unavailable"
    )
    return JSONResponse(status_code=status_code, content={"detail": detail})

async def store_new_files(files: list[UploadFile], user_id: uuid.UUID, db: AsyncSession,
                          file_type: str, kind: str,
                          receiver_id: Optional[uuid.UUID] = None) -> list[FileResposeModel]:
    if not files:
        raise HTTPException(400, detail="No files provided")
    if len(files) > MAX_FILES_PER_REQUEST:
        raise HTTPException(413, detail=f"Too many files (max {MAX_FILES_PER_REQUEST})")

    written: list[Path] = []
    rows: list[Files] = []
    total = 0
    committed = False
    try:
        for file in files:
            ext, mime = await validate_upload(file, kind)
            file_id = uuid.uuid4()
            path = file_path(file_type, file_id, ext)
            written.append(path)                  
            file_size = await save_file_locally(file, path)
            total += file_size
            rows.append(Files(
                id=file_id,
                sender_id=user_id,
                receiver_id=receiver_id,
                extension=ext,
                title=file.filename or "untitled",
                file_size=file_size,
                file_type=file_type,
                media_type=mime,
            ))

        await lock_user_storage(db, user_id)
        await adjust_storage(db, user_id, total)
        db.add_all(rows)
        await db.commit()
        committed = True
    except Exception as e:
        await rollback_db(db)
        if not committed:
            try:
                await unlink_all(written, db)
                await db.commit()
            except SQLAlchemyError:
                await rollback_db(db)
                log.exception("failed to record file cleanup after transaction failure")
        raise as_http_error(e)
    return [to_response(r) for r in rows]


async def replace_picture(file: UploadFile, user_id: uuid.UUID, db: AsyncSession,
                          file_type: str) -> FileResposeModel:
    new_id = uuid.uuid4()
    new_path: Optional[Path] = None
    old_paths: list[Path] = []
    committed = False
    try:
        ext, mime = await validate_upload(file, "image")
        new_path = file_path(file_type, new_id, ext)
        file_size = await save_file_locally(file, new_path)

        await lock_user_storage(db, user_id)      
        existing = (await db.execute(             
            select(Files).where(Files.sender_id == user_id, Files.file_type == file_type)
        )).scalars().all()

        freed = sum(f.file_size for f in existing)
        await adjust_storage(db, user_id, file_size - freed)
        new_row = Files(
            id=new_id,
            sender_id=user_id,
            extension=ext,
            title=file.filename or "untitled",
            file_size=file_size,
            file_type=file_type,
            media_type=mime,
        )
        db.add(new_row)
        await db.flush()
        await db.refresh(new_row)
        if file_type == "profile":
            await db.execute(
                update(Users).where(Users.user_id == user_id).values(avatar_id=new_id)
            )
        elif file_type == "pharmacy":
            await db.execute(
                update(Pharmacies).where(Pharmacies.user_id == user_id).values(ph_avatar_id=new_id)
            )
        for f in existing:
            old_paths.append(file_path(f.file_type, f.id, f.extension))
            await db.delete(f)
        await db.commit()          
        committed = True
    except Exception as e:
        await rollback_db(db)
        if not committed and new_path is not None:
            try:
                await unlink_all([new_path], db)
                await db.commit()
            except SQLAlchemyError:
                await rollback_db(db)
                log.exception("failed to record picture cleanup after transaction failure")
        raise as_http_error(e)
    await unlink_all(old_paths, db)
    return to_response(new_row)


@app.post("/upload-pharmacy-document", response_model=FileResposeModel)
async def upload_pharmacy_document(file: UploadFile, user: dict = Depends(login_required),
                                   db: AsyncSession = Depends(get_db)):
    if user["role"] != "pharmacy":
        raise HTTPException(status_code=403, detail="Only pharmacies can upload pharmacy documents")
    result = await store_new_files([file], user["user_id"], db, file_type="document", kind="document")
    return result[0]


@app.post("/upload-pharmacy-picture", response_model=FileResposeModel)
async def upload_pharmacy_picture(file: UploadFile, user: dict = Depends(login_required),
                                  db: AsyncSession = Depends(get_db)):
    if user["role"] != "pharmacy":
        raise HTTPException(status_code=403, detail="Only pharmacies can upload pharmacy pictures")
    return await replace_picture(file, user["user_id"], db, "pharmacy")


@app.post("/upload-profile-picture", response_model=FileResposeModel)
async def upload_profile_picture(file: UploadFile, user: dict = Depends(login_required),
                                 db: AsyncSession = Depends(get_db)):
    return await replace_picture(file, user["user_id"], db, "profile")


@app.post("/upload-messages", response_model=list[FileResposeModel])
async def upload_messages(files: list[UploadFile], receiver_id: str = Body(),
                          user: dict = Depends(login_required), db: AsyncSession = Depends(get_db)):
    try:
        receiver_uuid = uuid.UUID(receiver_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid receiver ID") from None
    if user["role"] == "pharmacy":
        stmt = select(Conversations).where(Conversations.ph_id == parse_uuid(user["user_id"]),
            Conversations.user_id == receiver_uuid)
    else:
        stmt = select(Conversations).where(Conversations.user_id == parse_uuid(user["user_id"]),
            Conversations.ph_id == receiver_uuid)
    result = await db.execute(stmt)
    conversation = result.scalar_one_or_none()
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return await store_new_files(files, user["user_id"], db, file_type="message",
                                 kind="message", receiver_id=receiver_uuid)


@app.post("/upload-products", response_model=list[FileResposeModel])
async def upload_products(files: list[UploadFile], user: dict = Depends(login_required),
                          db: AsyncSession = Depends(get_db)):
    if user["role"] != "pharmacy":
        raise HTTPException(status_code=403, detail="Only pharmacies can upload products")
    return await store_new_files(files, user["user_id"], db, file_type="product", kind="image")


@app.delete("/file/{id}")
async def delete_file(id: str, user: dict = Depends(login_required),
                      db: AsyncSession = Depends(get_db)):
    user_id = user["user_id"]
    try:
        file_id = uuid.UUID(id)
        user_uuid = parse_uuid(user_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid file ID") from None

    await lock_user_storage(db, user_uuid)
    result = await db.execute(select(Files).where(Files.id == file_id))
    file = result.scalar_one_or_none()
    if not file:
        raise HTTPException(status_code=404, detail="File not found")
    if user["role"] not in ("admin", "superadmin") and file.sender_id != user_uuid:
        raise HTTPException(status_code=403, detail="Access denied")

    path = file_path(file.file_type, file.id, file.extension)
    size = file.file_size
    await db.delete(file)
    await adjust_storage(db, user_uuid, -size)
    await db.commit()
    try:
        await aiofiles.os.unlink(path)
    except FileNotFoundError:
        pass
    except OSError:
        unlink_fail(db, path)
    return {"detail": "File deleted successfully"}

@app.get("/private-file/{id}")
async def get_private_file(id: str, user: dict = Depends(login_required),
                   db: AsyncSession = Depends(get_db)) -> FileResponse:
    user_id = user["user_id"]
    role = user["role"]
    try:
        file_id = uuid.UUID(id)
        user_uuid = parse_uuid(user_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid file ID") from None

    result = await db.execute(select(Files).where(Files.id == file_id))
    file = result.scalar_one_or_none()
    if not file:
        raise HTTPException(status_code=404, detail="File not found")

    sender = file.sender_id
    receiver = file.receiver_id
    if file.file_type == "message" and user_uuid not in (sender, receiver):
        raise HTTPException(status_code=403, detail="Access denied")
    if file.file_type == "document" and user_uuid != sender: 
        raise HTTPException(status_code=403, detail="Access denied")

    full_path = file_path(file.file_type, file.id, file.extension)
    if not full_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(
        path=full_path,
        media_type=file.media_type,
        filename=file.title,
        headers={"Content-Disposition": "inline", "X-Content-Type-Options": "nosniff", "Content-Type": file.media_type},
    )

@app.get("/public-file/{id}")
async def get_public_file(id: str, db: AsyncSession = Depends(get_db)) -> FileResponse:
    try:
        file_id = uuid.UUID(id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid file ID") from None

    result = await db.execute(select(Files).where(Files.id == file_id))
    file = result.scalar_one_or_none()
    if not file:
        raise HTTPException(status_code=404, detail="File not found")
    if file.file_type in ("message", "document"):
        raise HTTPException(status_code=403, detail="Access denied")
    full_path = file_path(file.file_type, file.id, file.extension)
    if not full_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(
        path=full_path,
        media_type=file.media_type,
        filename=file.title,
        headers={"Content-Disposition": "inline", "X-Content-Type-Options": "nosniff", "Content-Type": file.media_type},
    )

DELETE_SECRET_KEY=getenv("DELETE_USERS_FILES_KEY")

class DeleteUsersFilesRequest(BaseModel):
    userIds: list[str]

@app.post("/delete-all-user-files")
async def delete_all_user_files(
    background_tasks: BackgroundTasks,
    request: DeleteUsersFilesRequest,
    delete_users_files_key : str = Header(),
    db: AsyncSession = Depends(get_db),
):
    if delete_users_files_key != DELETE_SECRET_KEY:
        raise HTTPException(status_code=403, detail="Unauthorized")
    statement = delete(Files).where(Files.sender_id.in_(request.userIds)).returning(Files)
    ret = await db.execute(statement)
    files : list[Files] = ret.scalars().all()
    await db.commit()
    paths : list[Path] = []
    for file in files:
        paths.append(file_path(file.file_type, file.id, file.extension))
    background_tasks.add_task(unlink_all_in_background, paths)
    return {"detail": f"files deleted"}
