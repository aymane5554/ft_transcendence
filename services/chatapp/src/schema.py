from pydantic import BaseModel
from datetime import datetime, timezone
import uuid
import enum

class UserResponse(BaseModel):
    user_id: str
    first_name: str
    last_name: str
    email: str
    phone: str
    role: str
    avatar_id: str | None = None

class ConveersationResponse(BaseModel):
    conv_id: str
    user_id: str
    ph_id: str
    sender_id: str
    name: str
    phone: str
    status: str
    avatar_id: str | None = None

class OneConversationResponse(BaseModel):
    conv_id: str
    user_id: str
    ph_id: str
    created_at: str
    avatar_id: str | None = None

class ConversationRequest(BaseModel):
    ph_id: uuid.UUID

class MessageResponse(BaseModel):
    id: str
    type: str
    content: str
    sender_id: str
    receiver_id: str
    conv_id: str
    timestamp: str
    title: str | None = None
    is_read: bool = False

class Type(str, enum.Enum):
    text = "chat"
    image = "image"
    audio = "audio"
    application = "application"
    read = "read"
    delete_message = "delete_message"

class Message(BaseModel):
    type : Type
    content : str
    title : str | None = None
    receiver_id : uuid.UUID
    sender_id : uuid.UUID
    conv_id : uuid.UUID