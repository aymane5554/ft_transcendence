from fastapi import FastAPI, UploadFile, HTTPException, Request, Depends, Body
from fastapi.responses import FileResponse, HTMLResponse
from fastapi.middleware.cors import CORSMiddleware
import magic, os, aiofiles, uuid, jwt
from pathlib import Path
from dotenv import load_dotenv
from models import Files
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy import select, or_
from sqlalchemy import func
from pydantic import BaseModel, Field
from typing import Optional
from os import getenv

load_dotenv(dotenv_path="../.env")
LOCALHOST = os.getenv("UPLOAD_LOCAL") == "true"
if LOCALHOST:
    DATABASE_URL = os.getenv("UPLOAD_DB_URL_LOCAL")
else:
    DATABASE_URL = os.getenv("UPLOAD_DB_URL")

if LOCALHOST:
    PUBLIC_KEY = Path(getenv("PUBLIC_KEY_LOCAL_UPLOAD")).read_text() if getenv("PUBLIC_KEY_LOCAL_UPLOAD") else None
else:
    PUBLIC_KEY = Path(getenv("PUBLIC_KEY_UPLOAD")).read_text() if getenv("PUBLIC_KEY_UPLOAD") else None

ALGORITHM = os.getenv("ALGORITHM")

MAX_SIZE = 16 * 1024 * 1024   # 16 MB
STORAGE_MAX_SIZE = 30 * 1024 * 1024  # 100 MB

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
    "audio/mpeg": [".mp3"],
    "audio/wav":  [".wav"],
    "audio/flac": [".flac"],
}

ALLOWED_DOCUMENTS = {
    "application/vnd.ms-excel": [".xls"],
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
    "application/vnd.ms-excel": [".csv"]
}

engine = create_async_engine(
    DATABASE_URL,

    # Connection pool settings — know these for interviews

    echo=False,            # set True in dev to log all SQL — never in prod
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,  
    autocommit=False,
    autoflush=False,
)

async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise

async def validate_upload(file: UploadFile, user: dict, db: AsyncSession, type: str):
    if file.size and file.size > MAX_SIZE:
        raise HTTPException(413, detail="File too large")
    
    contents = await file.read()
    if len(contents) > MAX_SIZE:
        raise HTTPException(413, detail="File too large")

    ext = os.path.splitext(file.filename or "")[1].lower()
    actual_mime = magic.from_buffer(contents[:512], mime=True)
    if type == "message":
        if actual_mime not in ALLOWED_TYPES_MESSAGES:
            raise HTTPException(415, detail=f"File type not allowed: {actual_mime}")
        if ext not in ALLOWED_TYPES_MESSAGES[actual_mime]:
            raise HTTPException(415, detail="Extension does not match file type")
    elif type == "document":
        if actual_mime not in ALLOWED_DOCUMENTS:
            raise HTTPException(415, detail=f"File type not allowed: {actual_mime}")
        if ext not in ALLOWED_DOCUMENTS[actual_mime]:
            raise HTTPException(415, detail="Extension does not match file type")
    else:
        if actual_mime not in ALLOWED_IMAGES:
            raise HTTPException(415, detail=f"File type not allowed: {actual_mime}")
        if ext not in ALLOWED_IMAGES[actual_mime]:
            raise HTTPException(415, detail="Extension does not match file type")


    await file.seek(0)
    user_storage_size = select(func.sum(Files.file_size)).where(Files.sender_id == user.get("user_id"))
    db_result = await db.execute(user_storage_size)
    user_storage_size = db_result.scalar_one_or_none() or 0
    if user_storage_size and user_storage_size + file.size > STORAGE_MAX_SIZE:
        raise HTTPException(413, detail="User storage limit exceeded")
    return (contents, ext, actual_mime)

app = FastAPI()

origins = [
    "http://localhost",
    "http://localhost:3000",
    "http://localhost:8080"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR_PROFILES = Path("uploads/profile")
UPLOAD_DIR_PROFILES.mkdir(exist_ok=True, parents=True)
UPLOAD_DIR_CONVERSATIONS = Path("uploads/message")
UPLOAD_DIR_CONVERSATIONS.mkdir(exist_ok=True, parents=True)
UPLOAD_DIR_PRODUCTS = Path("uploads/product")
UPLOAD_DIR_PRODUCTS.mkdir(exist_ok=True, parents=True)
UPLOAD_DIR_PHARMACY = Path("uploads/pharmacy")
UPLOAD_DIR_PHARMACY.mkdir(exist_ok=True, parents=True)

async def save_file_locally(file: UploadFile, contents: bytes, directory: Path, ext: str, filename: str):
    safe_name = f"{filename}{ext}"  # e.g. "a3f4b2...9e.jpg"
    dest = directory / safe_name

    if not dest.resolve().is_relative_to(directory.resolve()):
        raise HTTPException(400, detail="Invalid filename")
    async with aiofiles.open(dest, "wb") as f:
        await f.write(contents)

async def login_required(request: Request):
    token = request.cookies.get("access_token")
    if not token:
        raise HTTPException(status_code=401, detail="Token cookie missing")
    try:    
        payload = jwt.decode(token, PUBLIC_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("user_id")
        role = payload.get("role")
        if not user_id or not role:
            raise HTTPException(status_code=401, detail="Invalid token payload")
    except jwt.ExpiredSignatureError:        
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")
    return {"user_id": user_id, "role": role}


class FileResposeModel(BaseModel):
    file_id: str
    sender_id: str
    receiver_id: Optional[str] = None
    title: Optional[str] = None
    file_size: int
    file_type: str
    media_type: str

@app.post("/upload-pharmacy-document", response_model=FileResposeModel)
async def upload_pharmacy_document(file: UploadFile, user: dict = Depends(login_required), db : AsyncSession = Depends(get_db)):
    user_id = user.get("user_id")
    role = user.get("role")
    if role != "pharmacy":
        raise HTTPException(status_code=403, detail="Only pharmacies can upload pharmacy documents")
    contents, ext, actual_mime = await validate_upload(file, user, db, "document")
    file_obj = Files(
        sender_id=user_id,
        extension=ext,
        title=file.filename or "untitled",
        file_size=len(contents),
        file_type="pharmacy",
        media_type=actual_mime
    )
    db.add(file_obj)
    await db.commit()
    await db.refresh(file_obj)
    await save_file_locally(file, contents, UPLOAD_DIR_PHARMACY, ext, str(file_obj.id))
    return FileResposeModel(
        file_id=str(file_obj.id),
        title=file.filename or "untitled",
        sender_id=user_id,
        file_size=len(contents),
        file_type="pharmacy",
        media_type=actual_mime
    )

@app.post("/upload-pharmacy-picture", response_model=FileResposeModel)
async def upload_pharmacy_picture(file: UploadFile, user: dict = Depends(login_required), db : AsyncSession = Depends(get_db)):
    user_id = user.get("user_id")
    role = user.get("role")
    if role != "pharmacy":
        raise HTTPException(status_code=403, detail="Only pharmacies can upload pharmacy pictures")
    profile_statement = select(Files).where(Files.sender_id == user_id, Files.file_type == "pharmacy")
    result = await db.execute(profile_statement)
    existing_profiles = result.scalars().all()
    contents, ext, actual_mime = await validate_upload(file, user, db, "pharmacy")
    file_obj = Files(
        sender_id=user_id,
        extension=ext,
        title=file.filename or "untitled",
        file_size=len(contents),
        file_type="pharmacy",
        media_type=actual_mime
    )
    db.add(file_obj)
    await db.flush()
    await db.refresh(file_obj)
    try:
        await save_file_locally(file, contents, UPLOAD_DIR_PHARMACY, ext, str(file_obj.id))
        for existing_profile in existing_profiles:
            await db.delete(existing_profile)
        await db.commit()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save file")
    for existing_profile in existing_profiles:
        existing_file_path = Path(UPLOAD_DIR_PHARMACY) / f"{existing_profile.id}{existing_profile.extension}"
        if existing_file_path.exists():
            existing_file_path.unlink(missing_ok=True)
    return FileResposeModel(
        file_id=str(file_obj.id),
        title=file.filename or "untitled",
        sender_id=user_id,
        file_size=len(contents),
        file_type="pharmacy",
        media_type=actual_mime
    )

@app.post("/upload-profile-picture", response_model=FileResposeModel)
async def upload_profile_picture(file: UploadFile, user: dict = Depends(login_required), db : AsyncSession = Depends(get_db)):
    user_id = user.get("user_id")
    role = user.get("role")
    profile_statement = select(Files).where(Files.sender_id == user_id, Files.file_type == "profile")
    result = await db.execute(profile_statement)
    existing_profiles = result.scalars().all()
    contents, ext, actual_mime = await validate_upload(file, user, db, "profile")
    file_obj = Files(
        sender_id=user_id,
        extension=ext,
        title=file.filename or "untitled",
        file_size=len(contents),
        file_type="profile",
        media_type=actual_mime
    )
    db.add(file_obj)
    await db.flush()
    await db.refresh(file_obj)
    try:
        await save_file_locally(file, contents, UPLOAD_DIR_PROFILES, ext, str(file_obj.id))
        for existing_profile in existing_profiles:
            await db.delete(existing_profile)
        await db.commit()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save file")
    for existing_profile in existing_profiles:
        existing_file_path = Path(UPLOAD_DIR_PROFILES) / f"{existing_profile.id}{existing_profile.extension}"
        existing_file_path.unlink(missing_ok=True)
    return FileResposeModel(
        file_id=str(file_obj.id),
        sender_id=user_id,
        title=file.filename or "untitled",
        file_size=len(contents),
        file_type="profile",
        media_type=actual_mime
    )

@app.post("/upload-messages", response_model=list[FileResposeModel])
async def upload_messages(files: list[UploadFile], receiver_id: str = Body(), user: dict = Depends(login_required), db : AsyncSession = Depends(get_db)):
    user_id = user.get("user_id")
    role = user.get("role")
    ret = []
    for file in files:
        contents, ext, actual_mime = await validate_upload(file, user, db, "message")
        file_obj = Files(
            sender_id=user_id,
            receiver_id=receiver_id,
            extension=ext,
            title=file.filename or "untitled",
            file_size=len(contents),
            file_type="message",
            media_type=actual_mime
        )
        db.add(file_obj)
        await db.commit()
        await db.refresh(file_obj)
        await save_file_locally(file, contents, UPLOAD_DIR_CONVERSATIONS, ext, str(file_obj.id))
        ret.append(FileResposeModel(
            file_id=str(file_obj.id),
            title=file.filename or "untitled",
            sender_id=user_id,
            receiver_id=receiver_id,
            file_size=len(contents),
            file_type="message",
            media_type=actual_mime
        ))
    return ret

@app.post("/upload-products", response_model=list[FileResposeModel])
async def upload_products(files: list[UploadFile], user: dict = Depends(login_required), db : AsyncSession = Depends(get_db)):
    user_id = user.get("user_id")
    role = user.get("role")
    if role != "pharmacy":
        raise HTTPException(status_code=403, detail="Only pharmacies can upload products")
    ret = []
    for file in files:
        contents, ext, actual_mime = await validate_upload(file, user, db, "product")
        file_obj = Files(
            sender_id=user_id,
            title=file.filename or "untitled",
            file_size=len(contents),
            file_type="product",
            media_type=actual_mime,
            extension=ext
        )
        db.add(file_obj)
        await db.commit()
        await db.refresh(file_obj)
        await save_file_locally(file, contents, UPLOAD_DIR_PRODUCTS, ext, str(file_obj.id))
        ret.append(FileResposeModel(
            file_id=str(file_obj.id),
            sender_id=user_id,
            title=file.filename or "untitled",
            file_size=len(contents),
            file_type="product",
            media_type=actual_mime
        ))
    return ret

@app.delete("/file/{id}")
async def delete_file(id: str, user: dict = Depends(login_required), db : AsyncSession = Depends(get_db)):
    user_id = user.get("user_id")
    try:
        file_id = uuid.UUID(id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid file ID")
    stmt = select(Files).where(Files.sender_id == user_id, Files.id == file_id)
    result = await db.execute(stmt)
    file = result.scalar_one_or_none()
    if not file:
        raise HTTPException(status_code=404, detail="File not found")
    full_path = Path(f"uploads/{file.file_type}/{id}").with_suffix(file.extension)
    if full_path.exists():
        full_path.unlink()
    await db.delete(file)
    return {"detail": "File deleted successfully"}

@app.get("/file/{id}")
async def get_file(id: str, user: dict = Depends(login_required), db : AsyncSession = Depends(get_db)) -> FileResponse:
    user_id = user.get("user_id")
    role = user.get("role")
    try:
        file_id = uuid.UUID(id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid file ID")
    stmt = select(Files).where(Files.id == file_id)
    result = await db.execute(stmt)
    file = result.scalar_one_or_none()
    if not file:
        raise HTTPException(status_code=404, detail="File not found")
    if file.file_type == "message" and file.sender_id != user_id and file.receiver_id != user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    ext = file.extension
    full_path = Path(f"uploads/{file.file_type}/{id}").with_suffix(ext)
    if not full_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(path=full_path, media_type=file.media_type, filename=file.title, headers={"Content-Disposition": "inline"})
