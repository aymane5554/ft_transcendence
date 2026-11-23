from pathlib import Path
import logging
import aiofiles
from fastapi import BackgroundTasks, Depends, FastAPI, Header, HTTPException, UploadFile, Body
from fastapi.concurrency import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from config import CORS_URL, DELETE_SECRET_KEY
from dependencies import (
    engine,
    redis_client,
    unlink_orphans,
    get_db,
    login_required,
    parse_uuid,
    file_path,
    unlink_fail,
    unlink_all_in_background,
    lock_user_storage,
    adjust_storage,
    replace_picture,
    store_new_files,
)
from models import Files, Conversations
from schema import FileResponseModel, DeleteUsersFilesRequest

import asyncio
import uuid

log = logging.getLogger("upload")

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
    CORS_URL,
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/upload-pharmacy-document", response_model=FileResponseModel)
async def upload_pharmacy_document(file: UploadFile, user: dict = Depends(login_required),
                                   db: AsyncSession = Depends(get_db)):
    if user["role"] != "pharmacy":
        raise HTTPException(status_code=403, detail="Only pharmacies can upload pharmacy documents")
    result = await store_new_files([file], user["user_id"], db, file_type="document", kind="document")
    return result[0]


@app.post("/upload-pharmacy-picture", response_model=FileResponseModel)
async def upload_pharmacy_picture(file: UploadFile, user: dict = Depends(login_required),
                                  db: AsyncSession = Depends(get_db)):
    if user["role"] != "pharmacy":
        raise HTTPException(status_code=403, detail="Only pharmacies can upload pharmacy pictures")
    return await replace_picture(file, user["user_id"], db, "pharmacy")


@app.post("/upload-profile-picture", response_model=FileResponseModel)
async def upload_profile_picture(file: UploadFile, user: dict = Depends(login_required),
                                 db: AsyncSession = Depends(get_db)):
    return await replace_picture(file, user["user_id"], db, "profile")


@app.post("/upload-messages", response_model=list[FileResponseModel])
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


@app.post("/upload-products", response_model=list[FileResponseModel])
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
    await adjust_storage(db, file.sender_id, -size)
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
