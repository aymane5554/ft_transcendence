from typing import Optional

from pydantic import BaseModel


class FileResponseModel(BaseModel):
    file_id: str
    sender_id: str
    receiver_id: Optional[str] = None
    title: Optional[str] = None
    file_size: int
    file_type: str
    media_type: str


class DeleteUsersFilesRequest(BaseModel):
    userIds: list[str]
