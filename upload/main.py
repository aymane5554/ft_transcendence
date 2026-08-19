from fastapi import FastAPI, UploadFile, HTTPException, Request, Depends
import magic, os, aiofiles, uuid, jwt
from pathlib import Path
from dotenv import load_dotenv
from models import Files
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy import select

load_dotenv(dotenv_path="../../.env")
PRIVATE_KEY = os.getenv("PRIVATE_KEY")
PUBLIC_KEY = os.getenv("PUBLIC_KEY")
ALGORITHM = os.getenv("ALGORITHM")

MAX_SIZE = 16 * 1024 * 1024   # 16 MB

DATABASE_URL = "sqlite+aiosqlite:///./index.db"  # SQLite database URL

ALLOWED_TYPES = {
    "image/jpeg":  [".jpg", ".jpeg"],
    "image/png":   [".png"],
    "image/webp":  [".webp"],
    "audio/mpeg": [".mp3", ".wav"],
    "application/pdf": [".pdf"],
}

engine = create_async_engine(
    DATABASE_URL,

    # Connection pool settings — know these for interviews
    pool_size=10,          # max persistent connections
    max_overflow=20,       # extra connections above pool_size under load
    pool_timeout=30,       # seconds to wait for a connection before error
    pool_recycle=1800,     # recycle connections every 30min (prevents stale)
    pool_pre_ping=True,    # test connection before use (detects dead conns)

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

async def validate_upload(file: UploadFile) -> bytes:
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
    return contents

app = FastAPI()

UPLOAD_DIR_PROFILES = Path("uploads/profiles")
UPLOAD_DIR_PROFILES.mkdir(exist_ok=True)
UPLOAD_DIR_CONVERSATIONS = Path("uploads/conversations")
UPLOAD_DIR_CONVERSATIONS.mkdir(exist_ok=True)
UPLOAD_DIR_PRODUCTS = Path("uploads/products")
UPLOAD_DIR_PRODUCTS.mkdir(exist_ok=True)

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
    token = request.cookies.get("token")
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

# apikey is needed
@app.post("/upload-profile-picture")
async def upload_profile_picture(files: list[UploadFile], user: dict = Depends(login_required), db : AsyncSession = Depends(get_db)):
    user_id = user.get("user_id")
    role = user.get("role")
    ret = []
    for file in files:
        contents = await validate_upload(file)
        filename = await save_file_locally(file, contents, UPLOAD_DIR_PROFILES, user)
        ret.append(filename)
        file_obj = Files(
            user_id=user_id,
            file_name=filename,
            file_size=len(contents),
            file_type="profile",
            media_type=magic.from_buffer(contents[:512], mime=True)
        )
        db.add(file_obj)
    return {"filenames": ret}

@app.post("/upload-messages")
async def upload_messages(files: list[UploadFile], user: dict = Depends(login_required), db : AsyncSession = Depends(get_db)):
    user_id = user.get("user_id")
    role = user.get("role")
    ret = []
    for file in files:
        contents = await validate_upload(file)
        filename = await save_file_locally(file, contents, UPLOAD_DIR_CONVERSATIONS, user)
        ret.append(filename)
        file_obj = Files(
            user_id=user_id,
            file_name=filename,
            file_size=len(contents),
            file_type="message",
            media_type=magic.from_buffer(contents[:512], mime=True)
        )
        db.add(file_obj)
    return {"filenames": ret}

@app.post("/upload-products")
async def upload_products(files: list[UploadFile], user: dict = Depends(login_required), db : AsyncSession = Depends(get_db)):
    user_id = user.get("user_id")
    role = user.get("role")
    if role != "pharmacy":
        raise HTTPException(status_code=403, detail="Only pharmacies can upload products")
    ret = []
    for file in files:
        contents = await validate_upload(file)
        filename = await save_file_locally(file, contents, UPLOAD_DIR_PRODUCTS, user)
        ret.append(filename)
        file_obj = Files(
            user_id=user_id,
            file_name=filename,
            file_size=len(contents),
            file_type="product",
            media_type=magic.from_buffer(contents[:512], mime=True)
        )
        db.add(file_obj)
    return {"filenames": ret}
