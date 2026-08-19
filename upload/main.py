from fastapi import FastAPI, UploadFile, HTTPException, Request, Depends
import magic 
import os
import aiofiles
from pathlib import Path
import uuid
import jwt
from dotenv import load_dotenv


load_dotenv(dotenv_path="../../.env")
PRIVATE_KEY = os.getenv("PRIVATE_KEY")
PUBLIC_KEY = os.getenv("PUBLIC_KEY")
ALGORITHM = os.getenv("ALGORITHM")

MAX_SIZE = 16 * 1024 * 1024   # 16 MB

ALLOWED_TYPES = {
    "image/jpeg":  [".jpg", ".jpeg"],
    "image/png":   [".png"],
    "image/webp":  [".webp"],
    "audio/mpeg": [".mp3", ".wav"],
    "application/pdf": [".pdf"],
}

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

async def save_file_locally(file: UploadFile, contents: bytes, directory: Path, user: dict) -> str:
    ext = Path(file.filename or "file").suffix.lower()
    if directory == UPLOAD_DIR_PROFILES:
        safe_name = f"{directory}/{user.get('user_id')}{ext}"  # e.g. "a3f4b2...9e.jpg"
    else:
        safe_name = f"{directory}/{uuid.uuid4().hex}{ext}"  # e.g. "a3f4b2...9e.jpg"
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
async def upload_profile_picture(file: UploadFile, user: dict = Depends(login_required)):
    user_id = user.get("user_id")
    role = user.get("role")
    contents = await validate_upload(file)
    filename = await save_file_locally(file, contents, UPLOAD_DIR_PROFILES, user)
    return {"filename": filename}

@app.post("/upload-messages")
async def upload_messages(file: UploadFile, user: dict = Depends(login_required)):
    user_id = user.get("user_id")
    role = user.get("role")
    contents = await validate_upload(file)
    filename = await save_file_locally(file, contents, UPLOAD_DIR_CONVERSATIONS, user)
    return {"filename": filename}
