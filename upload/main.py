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
from pydantic import BaseModel
from typing import Optional
from os import getenv

load_dotenv(dotenv_path="../.env")
LOCALHOST = os.getenv("UPLOAD_LOCAL") == "true"
if LOCALHOST:
    DATABASE_URL = os.getenv("UPLOAD_DB_URL_LOCAL")
else:
    DATABASE_URL = os.getenv("UPLOAD_DB_URL")

if LOCALHOST:
    PRIVATE_KEY = Path(getenv("PRIVATE_KEY_LOCAL_UPLOAD")).read_text() if getenv("PRIVATE_KEY_LOCAL_UPLOAD") else None
    PUBLIC_KEY = Path(getenv("PUBLIC_KEY_LOCAL_UPLOAD")).read_text() if getenv("PUBLIC_KEY_LOCAL_UPLOAD") else None
else:
    PRIVATE_KEY = Path(getenv("PRIVATE_KEY_UPLOAD")).read_text() if os.getenv("PRIVATE_KEY_UPLOAD") else None
    PUBLIC_KEY = Path(getenv("PUBLIC_KEY_UPLOAD")).read_text() if getenv("PUBLIC_KEY_UPLOAD") else None

ALGORITHM = os.getenv("ALGORITHM")

MAX_SIZE = 16 * 1024 * 1024   # 16 MB
STORAGE_MAX_SIZE = 30 * 1024 * 1024  # 100 MB

ALLOWED_TYPES = {
    "image/jpeg":  [".jpg", ".jpeg"],
    "image/png":   [".png"],
    "image/webp":  [".webp"],
    "image/gif":   [".gif"],
    "application/pdf": [".pdf"],
    "audio/mpeg": [".mp3"],
    "audio/wav":  [".wav"],
    "audio/flac": [".flac"],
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

async def validate_upload(file: UploadFile, user: dict, db: AsyncSession) -> bytes:
    if file.size and file.size > MAX_SIZE:
        raise HTTPException(413, detail="File too large")
    
    contents = await file.read()
    if len(contents) > MAX_SIZE:
        raise HTTPException(413, detail="File too large")
    
    actual_mime = magic.from_buffer(contents[:512], mime=True)
    if actual_mime not in ALLOWED_TYPES:
        raise HTTPException(415, detail=f"File type not allowed: {actual_mime}")

    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in ALLOWED_TYPES[actual_mime]:
        raise HTTPException(415, detail="Extension does not match file type")

    await file.seek(0)
    user_storage_size = select(func.sum(Files.file_size)).where(Files.sender_id == user.get("user_id"))
    db_result = await db.execute(user_storage_size)
    user_storage_size = db_result.scalar_one_or_none() or 0
    print(f"User {user.get('user_id')} current storage size: {(user_storage_size + file.size)  / (1024 * 1024) } megabytes")
    if user_storage_size and user_storage_size + file.size > STORAGE_MAX_SIZE:
        await file.close()
        os.remove(file.filename) if file.filename and os.path.exists(file.filename) else None
        raise HTTPException(413, detail="User storage limit exceeded")
    return contents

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

UPLOAD_DIR_PROFILES = Path("uploads/profiles")
UPLOAD_DIR_PROFILES.mkdir(exist_ok=True, parents=True)
UPLOAD_DIR_CONVERSATIONS = Path("uploads/messages")
UPLOAD_DIR_CONVERSATIONS.mkdir(exist_ok=True, parents=True)
UPLOAD_DIR_PRODUCTS = Path("uploads/products")
UPLOAD_DIR_PRODUCTS.mkdir(exist_ok=True, parents=True)

async def save_file_locally(file: UploadFile, contents: bytes, directory: Path, user: dict) -> str:
    ext = Path(file.filename or "file").suffix.lower()
    if directory == UPLOAD_DIR_PROFILES:
        safe_name = f"{user.get('user_id')}{ext}"  # e.g. "a3f4b2...9e.jpg"
    else:
        safe_name = f"{uuid.uuid4().hex}{ext}"  # e.g. "a3f4b2...9e.jpg"
    dest = directory / safe_name

    if not dest.resolve().is_relative_to(directory.resolve()):
        raise HTTPException(400, detail="Invalid filename")
    async with aiofiles.open(dest, "wb") as f:
        await f.write(contents)
    return safe_name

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

# dummy endpoint for testing purposes
# @app.post("/upload-test")
# async def upload_profile_picture(file: UploadFile, db : AsyncSession = Depends(get_db)):
#     user = {
#         "user_id": "example_user_id",
#         "role": "client"
#     }
#     user_id = user.get("user_id")
#     role = user.get("role")
#     ret = []
#     profile_statement = select(Files).where(Files.sender_id == user_id, Files.file_type == "profile")
#     result = await db.execute(profile_statement)
#     existing_profile = result.scalar_one_or_none()
#     if existing_profile:
#         existing_file_path = Path(UPLOAD_DIR_PROFILES) / existing_profile.file_name
#         if existing_file_path.exists():
#             existing_file_path.unlink()
#         await db.delete(existing_profile)
#     contents = await validate_upload(file)
#     filename = await save_file_locally(file, contents, UPLOAD_DIR_PROFILES, user)
#     ret.append(filename)
#     file_obj = Files(
#         sender_id=user_id,
#         file_name=filename,
#         file_size=len(contents),
#         file_type="profile",
#         media_type=magic.from_buffer(contents[:512], mime=True)
#     )
#     db.add(file_obj)
#     return {"filenames": ret}

class FileResposeModel(BaseModel):
    sender_id: str
    receiver_id: Optional[str] = None
    file_name: str
    file_size: int
    file_type: str
    media_type: str

@app.post("/upload-pharmacy-picture", response_model=FileResposeModel)
async def upload_pharmacy_picture(file: UploadFile, user: dict = Depends(login_required), db : AsyncSession = Depends(get_db)):
    user_id = user.get("user_id")
    role = user.get("role")
    if role != "pharmacy":
        raise HTTPException(status_code=403, detail="Only pharmacies can upload pharmacy pictures")
    profile_statement = select(Files).where(Files.sender_id == user_id, Files.file_type == "pharmacy")
    result = await db.execute(profile_statement)
    existing_profile = result.scalar_one_or_none()
    if existing_profile:
        existing_file_path = Path(UPLOAD_DIR_PROFILES) / existing_profile.file_name
        if existing_file_path.exists():
            existing_file_path.unlink()
        await db.delete(existing_profile)
    contents = await validate_upload(file, user, db)
    filename = await save_file_locally(file, contents, UPLOAD_DIR_PROFILES, user)
    file_obj = Files(
        sender_id=user_id,
        file_name=filename,
        file_size=len(contents),
        file_type="pharmacy",
        media_type=magic.from_buffer(contents[:512], mime=True)
    )
    db.add(file_obj)
    return FileResposeModel(
        sender_id=user_id,
        file_name=filename,
        file_size=len(contents),
        file_type="pharmacy",
        media_type=magic.from_buffer(contents[:512], mime=True)
    )

@app.post("/upload-profile-picture", response_model=FileResposeModel)
async def upload_profile_picture(file: UploadFile, user: dict = Depends(login_required), db : AsyncSession = Depends(get_db)):
    user_id = user.get("user_id")
    role = user.get("role")
    ret = []
    profile_statement = select(Files).where(Files.sender_id == user_id, Files.file_type == "profile")
    result = await db.execute(profile_statement)
    existing_profile = result.scalar_one_or_none()
    if existing_profile:
        existing_file_path = Path(UPLOAD_DIR_PROFILES) / existing_profile.file_name
        if existing_file_path.exists():
            existing_file_path.unlink()
        await db.delete(existing_profile)
    contents = await validate_upload(file, user, db)
    filename = await save_file_locally(file, contents, UPLOAD_DIR_PROFILES, user)
    ret.append(filename)
    file_obj = Files(
        sender_id=user_id,
        file_name=filename,
        file_size=len(contents),
        file_type="profile",
        media_type=magic.from_buffer(contents[:512], mime=True)
    )
    db.add(file_obj)
    return FileResposeModel(
        sender_id=user_id,
        file_name=filename,
        file_size=len(contents),
        file_type="profile",
        media_type=magic.from_buffer(contents[:512], mime=True)
    )

@app.post("/upload-messages", response_model=list[FileResposeModel])
async def upload_messages(files: list[UploadFile], receiver_id: str = Body(), user: dict = Depends(login_required), db : AsyncSession = Depends(get_db)):
    user_id = user.get("user_id")
    role = user.get("role")
    ret = []
    for file in files:
        contents = await validate_upload(file, user, db)
        filename = await save_file_locally(file, contents, UPLOAD_DIR_CONVERSATIONS, user)
        ret.append(FileResposeModel(
            sender_id=user_id,
            receiver_id=receiver_id,
            file_name=filename,
            file_size=len(contents),
            file_type="message",
            media_type=magic.from_buffer(contents[:512], mime=True)
        ))
        file_obj = Files(
            sender_id=user_id,
            receiver_id=receiver_id,
            file_name=filename,
            file_size=len(contents),
            file_type="message",
            media_type=magic.from_buffer(contents[:512], mime=True)
        )
        db.add(file_obj)
    return ret

@app.post("/upload-products", response_model=list[FileResposeModel])
async def upload_products(files: list[UploadFile], user: dict = Depends(login_required), db : AsyncSession = Depends(get_db)):
    user_id = user.get("user_id")
    role = user.get("role")
    if role != "pharmacy":
        raise HTTPException(status_code=403, detail="Only pharmacies can upload products")
    ret = []
    for file in files:
        contents = await validate_upload(file, user, db)
        filename = await save_file_locally(file, contents, UPLOAD_DIR_PRODUCTS, user)
        ret.append(FileResposeModel(
            sender_id=user_id,
            file_name=filename,
            file_size=len(contents),
            file_type="product",
            media_type=magic.from_buffer(contents[:512], mime=True)
        ))
        file_obj = Files(
            sender_id=user_id,
            file_name=filename,
            file_size=len(contents),
            file_type="product",
            media_type=magic.from_buffer(contents[:512], mime=True)
        )
        db.add(file_obj)
    return ret

@app.get("/file/{filename}")
async def get_file(filename: str, user: dict = Depends(login_required), db : AsyncSession = Depends(get_db)):
    user_id = user.get("user_id")
    role = user.get("role")
    stmt = select(Files).where(or_(Files.sender_id == user_id, Files.receiver_id == user_id), Files.file_name == filename)
    result = await db.execute(stmt)
    file = result.scalar_one_or_none()
    if not file:
        raise HTTPException(status_code=404, detail="File not found")
    if file.file_type == "message" and file.sender_id != user_id and file.receiver_id != user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    return FileResponse(path=f"uploads/{file.file_type}s/{filename}", media_type=file.media_type, filename=filename, headers={"Content-Disposition": "inline"})

# @app.get("/test")
# async def test():
#     content = """
#     <html>
#         <head>
#             <title>Upload Service</title>
#         </head>
#         <body>
#             <h1>Upload Service is running</h1>
#             <form action="/upload-test" method="post" enctype="multipart/form-data">
#                 <input type="text" name="user_id" placeholder="User ID">
#                 <input type="file" name="file">
#                 <input type="submit" value="Upload Profile Picture">
#             </form>
#         </body> 
#     </html>"""
#     return HTMLResponse(content=content, status_code=200)
