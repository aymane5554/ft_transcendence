import asyncio
import logging
import os
import uuid
from pathlib import Path
from typing import Optional
from datetime import datetime, timezone
import aiofiles
import aiofiles.os
import jwt
import magic
import redis.asyncio as redis
from fastapi import HTTPException, Request, UploadFile
from sqlalchemy import func, select, update
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from config import ALGORITHM, DATABASE_URL, PUBLIC_KEY, REDIS_HOST, REDIS_PORT
from models import BlacklistedTokens, Files, OrphanFiles, Pharmacies, Users, UsersStorage
from schema import FileResponseModel

log = logging.getLogger("upload")

MAX_SIZE = 1 * 1024 * 1024
STORAGE_MAX_SIZE = 30 * 1024 * 1024
MAX_FILES_PER_REQUEST = 5
MAGIC_BYTES_SIZE = 4096

ALLOWED_IMAGES = {"image/jpeg": [".jpg", ".jpeg"], "image/png": [".png"], "image/webp": [".webp"]}
ALLOWED_TYPES_MESSAGES = {
    "image/jpeg": [".jpg", ".jpeg"],
    "image/png": [".png"],
    "image/webp": [".webp"],
    "image/gif": [".gif"],
    "application/pdf": [".pdf"],
}
ALLOWED_DOCUMENTS = {
    "application/vnd.ms-excel": [".xls"],
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
    "text/csv": [".csv"],
    "text/plain": [".csv"],
}
ALLOWED_BY_KIND = {"message": ALLOWED_TYPES_MESSAGES, "document": ALLOWED_DOCUMENTS, "image": ALLOWED_IMAGES}
UPLOAD_DIRS = {type_name: Path("uploads") / type_name for type_name in ("profile", "message", "product", "pharmacy", "document")}
for directory in UPLOAD_DIRS.values():
    directory.mkdir(exist_ok=True, parents=True)

redis_client = redis.Redis(
    host=REDIS_HOST,
    port=REDIS_PORT,
    decode_responses=True,
    socket_connect_timeout=1,
    socket_timeout=1,
    retry_on_timeout=False,
    health_check_interval=30,
)

engine = create_async_engine(DATABASE_URL, pool_pre_ping=True, pool_recycle=1800, echo=False)
AsyncSessionLocal = async_sessionmaker(bind=engine, class_=AsyncSession, expire_on_commit=False, autocommit=False, autoflush=False)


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


def file_path(file_type: str, file_id: uuid.UUID, ext: str) -> Path:
    return UPLOAD_DIRS[file_type] / f"{file_id}{ext}"


def unlink_fail(db: AsyncSession, path: Path) -> None:
    db.add(OrphanFiles(path=str(path)))


async def unlink_all(paths: list[Path], db: AsyncSession) -> None:
    for path in paths:
        try:
            await aiofiles.os.unlink(path)
        except FileNotFoundError:
            continue
        except OSError:
            unlink_fail(db, path)


async def unlink_all_in_background(paths: list[Path]) -> None:
    async with AsyncSessionLocal() as db:
        try:
            await unlink_all(paths, db)
            await db.commit()
        except Exception:
            await rollback_db(db)
            log.exception("background file cleanup failed")


async def unlink_orphans() -> None:
    while True:
        async with AsyncSessionLocal() as db:
            try:
                files: list[OrphanFiles] = (await db.scalars(select(OrphanFiles))).all()
                for file in files:
                    try:
                        await aiofiles.os.unlink(file.path)
                        await db.delete(file)
                    except FileNotFoundError:
                        await db.delete(file)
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
    async with aiofiles.open(dest, "xb") as destination:
        while chunk := await asyncio.to_thread(file.file.read, 64 * 1024):
            total += len(chunk)
            if total > MAX_SIZE:
                raise HTTPException(413, detail="File too large")
            await destination.write(chunk)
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
    await db.execute(pg_insert(UsersStorage).values(user_id=user_id, storage_used=0).on_conflict_do_nothing())
    await db.execute(select(UsersStorage.user_id).where(UsersStorage.user_id == user_id).with_for_update())


async def adjust_storage(db: AsyncSession, user_id: uuid.UUID, delta: int) -> None:
    if delta == 0:
        return
    statement = update(UsersStorage).where(UsersStorage.user_id == user_id)
    if delta > 0:
        statement = statement.where(UsersStorage.storage_used + delta <= STORAGE_MAX_SIZE)
    statement = statement.values(storage_used=func.greatest(0, UsersStorage.storage_used + delta))
    result = await db.execute(statement)
    if result.rowcount == 0:
        raise HTTPException(413, detail="User storage limit exceeded")


def parse_uuid(value: object) -> uuid.UUID:
    try:
        return value if isinstance(value, uuid.UUID) else uuid.UUID(str(value))
    except (AttributeError, TypeError, ValueError) as error:
        raise ValueError("Invalid UUID") from error

async def blacklist_token(token: str, ttl: int, expiration: int) -> None:
    global redis_client
    try:
        if redis_client is None:
            raise ValueError("Redis client not initialized")
        await redis_client.set(f"blacklist:{token}", "1", ex=ttl)
    except Exception as error:
        print(f"[REDIS ERROR]: {error}")
        if redis_client is not None:
            await redis_client.aclose()
        redis_client = None
    finally:
        expires_at = datetime.fromtimestamp(expiration, tz=timezone.utc)
        async with AsyncSessionLocal() as db:
            db.add(BlacklistedTokens(token=token, expires_at=expires_at))
            await db.commit()

async def _authenticate_redis(token: str) -> dict:
    try:
        if redis_client is None:
            raise ValueError("Redis client not initialized")
        payload = jwt.decode(token, PUBLIC_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("user_id")
        role = payload.get("role")
        purpose = payload.get("purpose")
        expiration = payload.get("exp")
        iat = payload.get("iat")
        if not user_id or not role or purpose != "access" or not expiration or not iat:
            raise ValueError("Invalid token payload")
        expiration = int(expiration)
        iat = int(iat)
        user_uuid = parse_uuid(user_id)
        if await redis_client.exists(f"blacklist:{token}"):
            raise ValueError("Token has been revoked")
        role_change_at = await redis_client.get(f"change_role:{user_uuid}")
        if role_change_at:
            role_change_at = datetime.fromisoformat(role_change_at.replace("Z", "+00:00"))
            role_change_at = int(role_change_at.timestamp())
            if role_change_at > iat:
                ttl = expiration - int(datetime.now(timezone.utc).timestamp())
                await blacklist_token(token, ttl, expiration)
                raise ValueError("Invalid token role")
        return {"user_id": str(user_uuid), "role": role, "_token": token}
    except jwt.ExpiredSignatureError:
        raise ValueError("Token has expired") from None
    except jwt.InvalidTokenError:
        raise ValueError("Invalid token") from None

async def _authenticate(token: str) -> dict:
    async with AsyncSessionLocal() as db:
        try:
            payload = jwt.decode(token, PUBLIC_KEY, algorithms=[ALGORITHM])
            user_id = payload.get("user_id")
            role = payload.get("role")
            purpose = payload.get("purpose")
            expiration = payload.get("exp")
            iat = payload.get("iat")
            if not user_id or not role or purpose != "access" or not expiration or not iat:
                raise ValueError("Invalid token payload")
            expiration = int(expiration)
            iat = int(iat)
            blacklisted = await db.scalar(
                select(BlacklistedTokens).where(
                    BlacklistedTokens.token == token,
                    BlacklistedTokens.expires_at > datetime.now(timezone.utc),
                )
            )
            if blacklisted:
                raise ValueError("Token has been revoked")
            user_uuid = parse_uuid(user_id)
            database_user = await db.get(Users, user_uuid)
            if not database_user:
                raise ValueError("Token is no longer valid")
            change_role_at = database_user.change_role
            if change_role_at is not None:
                if change_role_at.tzinfo is None:
                    change_role_at = change_role_at.replace(tzinfo=timezone.utc)
                if int(change_role_at.timestamp()) > iat:
                    ttl = expiration - int(datetime.now(timezone.utc).timestamp())
                    await blacklist_token(token, ttl, expiration)
                    raise ValueError("Invalid token role")
            database_role = getattr(database_user.role, "value", database_user.role)
            if str(database_role) != role:
                ttl = expiration - int(datetime.now(timezone.utc).timestamp())
                await blacklist_token(token, ttl, expiration)
                raise ValueError("Invalid token role")
            return {"user_id": str(user_uuid), "role": role, "_token": token}
        except jwt.ExpiredSignatureError:
            raise ValueError("Token has expired") from None
        except jwt.InvalidTokenError:
            raise ValueError("Invalid token") from None

async def _authenticate_token(token: str) -> dict:
    try:
        return await _authenticate_redis(token)
    except Exception as redis_error:
        print(f"[REDIS ERROR]: {redis_error}")
        try:
            return await _authenticate(token)
        except Exception as db_error:
            print(f"[DB ERROR]: {db_error}")
            raise ValueError("Authentication failed") from db_error

async def login_required(request: Request):
    token = request.cookies.get("access_token")
    if not token:
        raise HTTPException(status_code=401, detail="Token cookie missing")
    try:
        return await _authenticate_token(token)
    except ValueError as error:
        raise HTTPException(status_code=401, detail=str(error)) from error


def to_response(file: Files) -> FileResponseModel:
    return FileResponseModel(
        file_id=str(file.id),
        sender_id=str(file.sender_id),
        receiver_id=str(file.receiver_id) if file.receiver_id else None,
        title=file.title,
        file_size=file.file_size,
        file_type=file.file_type,
        media_type=file.media_type,
    )


def as_http_error(error: Exception) -> HTTPException:
    if isinstance(error, HTTPException):
        return error
    if isinstance(error, IntegrityError):
        log.exception("database constraint violation", exc_info=error)
        return HTTPException(status_code=409, detail="Database constraint violation")
    if isinstance(error, SQLAlchemyError):
        log.exception("database operation failed", exc_info=error)
        return HTTPException(status_code=503, detail="Database temporarily unavailable")
    log.exception("upload failed", exc_info=error)
    return HTTPException(status_code=500, detail="Failed to save file")


async def store_new_files(files: list[UploadFile], user_id: uuid.UUID, db: AsyncSession, file_type: str, kind: str, receiver_id: Optional[uuid.UUID] = None) -> list[FileResponseModel]:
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
            rows.append(Files(id=file_id, sender_id=user_id, receiver_id=receiver_id, extension=ext, title=file.filename or "untitled", file_size=file_size, file_type=file_type, media_type=mime))
        await lock_user_storage(db, user_id)
        await adjust_storage(db, user_id, total)
        db.add_all(rows)
        await db.commit()
        committed = True
    except Exception as error:
        await rollback_db(db)
        if not committed:
            try:
                await unlink_all(written, db)
                await db.commit()
            except SQLAlchemyError:
                await rollback_db(db)
                log.exception("failed to record file cleanup after transaction failure")
        raise as_http_error(error)
    return [to_response(row) for row in rows]


async def replace_picture(file: UploadFile, user_id: uuid.UUID, db: AsyncSession, file_type: str) -> FileResponseModel:
    new_id = uuid.uuid4()
    new_path: Optional[Path] = None
    old_paths: list[Path] = []
    committed = False
    try:
        ext, mime = await validate_upload(file, "image")
        new_path = file_path(file_type, new_id, ext)
        file_size = await save_file_locally(file, new_path)
        await lock_user_storage(db, user_id)
        existing = (await db.execute(select(Files).where(Files.sender_id == user_id, Files.file_type == file_type))).scalars().all()
        freed = sum(existing_file.file_size for existing_file in existing)
        await adjust_storage(db, user_id, file_size - freed)
        new_row = Files(id=new_id, sender_id=user_id, extension=ext, title=file.filename or "untitled", file_size=file_size, file_type=file_type, media_type=mime)
        db.add(new_row)
        await db.flush()
        await db.refresh(new_row)
        if file_type == "profile":
            await db.execute(update(Users).where(Users.user_id == user_id).values(avatar_id=new_id))
        elif file_type == "pharmacy":
            await db.execute(update(Pharmacies).where(Pharmacies.user_id == user_id).values(ph_avatar_id=new_id))
        for existing_file in existing:
            old_paths.append(file_path(existing_file.file_type, existing_file.id, existing_file.extension))
            await db.delete(existing_file)
        await db.commit()
        committed = True
    except Exception as error:
        await rollback_db(db)
        if not committed and new_path is not None:
            try:
                await unlink_all([new_path], db)
                await db.commit()
            except SQLAlchemyError:
                await rollback_db(db)
                log.exception("failed to record picture cleanup after transaction failure")
        raise as_http_error(error)
    await unlink_all(old_paths, db)
    return to_response(new_row)
