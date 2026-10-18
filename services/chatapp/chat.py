from pydantic import BaseModel, Field
from fastapi import FastAPI, WebSocket, Depends, Request, HTTPException, WebSocketException, WebSocketDisconnect, BackgroundTasks
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.concurrency import asynccontextmanager
import asyncio
import aiohttp

from models import BlacklistedTokens, Messages, Users, Conversations, Pharmacies
from sqlalchemy import select, or_, and_, update
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker

from os import getenv
from pathlib import Path
from dotenv import load_dotenv
import uuid
import jwt
import redis.asyncio as redis
from datetime import datetime, timezone
import enum


def parse_uuid(value: object) -> uuid.UUID:
    try:
        return value if isinstance(value, uuid.UUID) else uuid.UUID(str(value))
    except (AttributeError, TypeError, ValueError) as error:
        raise ValueError("Invalid UUID") from error

load_dotenv()

UPLOAD_URL = getenv("UPLOAD_URL_TRANS_NETWORK")
DATABASE_URL = getenv("DATABASE_CHATAPP_URL")
PUBLIC_KEY = Path(getenv("PUBLIC_KEY")).read_text() if getenv("PUBLIC_KEY") else None
ALGORITHM = getenv("ALGORITHM")
REDIS_HOST = getenv("REDIS_HOST", "redis")
REDIS_PORT = int(getenv("REDIS_PORT", "6379"))

redis_client = redis.Redis(host=REDIS_HOST, port=REDIS_PORT, decode_responses=True)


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

async def _is_token_blacklisted(db: AsyncSession, token: str) -> bool:
    try:
        return bool(await redis_client.exists(f"blacklist:{token}"))
    except Exception as error:
        print(f"[REDIS ERROR]: {error}")
        blacklisted = await db.scalar(
            select(BlacklistedTokens).where(BlacklistedTokens.token == token)
        )
        return blacklisted is not None

async def _authenticate_token(token: str) -> dict:
    async with AsyncSessionLocal() as db:
        if await _is_token_blacklisted(db, token):
            raise ValueError("Token has been revoked")
        try:
            payload = jwt.decode(token, PUBLIC_KEY, algorithms=[ALGORITHM])
            user_id = payload.get("user_id")
            role = payload.get("role")
            if not user_id or not role:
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

async def login_required_websocket(websocket: WebSocket):
    token = websocket.cookies.get("access_token")
    if not token:
        raise WebSocketException(code=1008, reason="Token cookie missing")
    try:
        user = await _authenticate_token(token)
    except ValueError as error:
        raise WebSocketException(code=1008, reason=str(error)) from error
    return user

async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise

@asynccontextmanager
async def lifespan(app: FastAPI):
    yield
    await engine.dispose()
    await redis_client.aclose()

app = FastAPI(lifespan=lifespan)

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

# A user may be connected from multiple tabs/devices.
connections: dict[str, set[WebSocket]] = {}

def remove_connection(user_id: str, websocket: WebSocket) -> bool:
    sockets = connections.get(user_id)
    if not sockets:
        return False
    sockets.discard(websocket)
    if not sockets:
        connections.pop(user_id, None)
        return True
    return False

async def send_to_user(user_id: str, payload: dict):
    sockets = list(connections.get(user_id, set()))
    for websocket in sockets:
        try:
            await websocket.send_json(payload)
        except (WebSocketDisconnect, RuntimeError, Exception):
            remove_connection(user_id, websocket)

def websocket_response(type: str, content: str = "no_content", title: str = "no_title",
                       sender_id: str = "no_sender", receiver_id: str = "no_receiver",
                       conv_id: str = "no_conv", message_id: str = "") -> dict:
    return {
        "id": message_id or str(uuid.uuid4()),
        "type": type,
        "content": content,
        "title": title,
        "sender_id": str(sender_id),
        "receiver_id": str(receiver_id),
        "conv_id": str(conv_id),
        "timestamp": datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")
    }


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

async def store_message(db: AsyncSession,validated_data: Message, user: dict) -> Messages:
    sender_role = user["role"]
    sender_uuid = parse_uuid(user["user_id"])
    if sender_role == "client":
        ph_user_id = validated_data.receiver_id
        client_user_id = sender_uuid
    elif sender_role == "pharmacy":
        ph_user_id = sender_uuid
        client_user_id = validated_data.receiver_id
    else:
        raise ValueError("Invalid sender role")

    receiver = await db.get(Users, validated_data.receiver_id)
    if not receiver or receiver.user_id == sender_uuid:
        raise ValueError("Invalid receiver")
    ph_statement = select(Pharmacies).where(Pharmacies.user_id == ph_user_id)
    result = await db.execute(ph_statement)
    ph = result.scalar_one_or_none()
    if not ph:
        raise ValueError(f"Pharmacy for user {ph_user_id} does not exist")
    conversation_statement = select(Conversations).where(and_(
        Conversations.conv_id == validated_data.conv_id,
        Conversations.ph_id == ph.user_id,
        Conversations.user_id == client_user_id
    ))
    result = await db.execute(conversation_statement)
    conversation = result.scalar_one_or_none()
    if not conversation:
        raise ValueError(f"Conversation between pharmacy {ph.ph_id} and client {client_user_id} does not exist")
    now = datetime.now(timezone.utc)
    conversation.updated_at = now
    new_message = Messages(
        msg_type=validated_data.type,
        msg=validated_data.content,
        title=validated_data.title,
        sender_id=sender_uuid,
        receiver_id=validated_data.receiver_id,
        conv_id=conversation.conv_id,
        sender_role=sender_role,
        created_at=now
    )
    db.add(new_message)
    await db.commit()
    await db.refresh(new_message)
    return new_message

async def notify_active_users(user:dict, type: str):
    async for db in get_db():
        user_uuid = parse_uuid(user["user_id"])
        if user["role"] == "client":
            statement = select(Conversations).where(Conversations.user_id == user_uuid)
        else:
            statement = select(Conversations).where(Conversations.ph_id == user_uuid)
        conversations = await db.scalars(statement)
        for row in conversations.all():
            if user["role"] == "client":
                ph_statement = select(Pharmacies).where(Pharmacies.user_id == row.ph_id)
                result = await db.execute(ph_statement)
                pharmacy = result.scalar_one_or_none()
                if pharmacy:
                    key = str(pharmacy.user_id)
                    await send_to_user(key, websocket_response(type, type, sender_id=str(user["user_id"]), conv_id=str(row.conv_id)))
            else:
                user_statement = select(Users).where(Users.user_id == row.user_id)
                result = await db.execute(user_statement)
                client = result.scalar_one_or_none()
                if client:
                    key = str(client.user_id)
                    await send_to_user(key, websocket_response(type, type, sender_id=str(user["user_id"]), conv_id=str(row.conv_id)))
    return

async def notify_active_users_safely(user: dict, type: str):
    try:
        await notify_active_users(user, type)
    except Exception as error:
        print(f"Error notifying active users for {type}: {error}")

async def mark_messages_as_read(conv_id: str, user: dict, db: AsyncSession):
    conv_uuid = parse_uuid(conv_id)
    user_id = parse_uuid(user["user_id"])
    conversation = await db.get(Conversations, conv_uuid)
    if not conversation or user_id not in (conversation.user_id, conversation.ph_id):
        raise PermissionError("Access denied")
    statement = update(Messages).where(Messages.conv_id == conv_uuid).where(Messages.receiver_id == user_id).where(Messages.is_read.is_(False)).values(is_read=True)
    await db.execute(statement)
    await db.commit()

async def delete_message_ws(message: Messages, user_id: str, db: AsyncSession, token: str):
    if not message:
        raise PermissionError("Message not found")
    if str(message.sender_id) != user_id:
        raise PermissionError("Access denied")
    if message.msg_type != Type.read and message.msg_type != Type.text:
        async with aiohttp.ClientSession() as session:
            async with session.delete(f"{UPLOAD_URL}/file/{message.msg}", cookies={"access_token": token}) as resp:
                if resp.status != 200:
                    raise RuntimeError("Failed to delete media from media service")
    await db.delete(message)
    return {"detail": "Message deleted successfully"}

@app.websocket("/ws")
async def connection(websocket: WebSocket, user: dict = Depends(login_required_websocket), db: AsyncSession = Depends(get_db)):
    user_id = str(parse_uuid(user["user_id"]))
    role = user["role"]

    try:
        await websocket.accept()
    except Exception as e:
        print(f"Error accepting WebSocket connection for user {user_id}: {e}")
        return

    connections.setdefault(user_id, set()).add(websocket)
    asyncio.create_task(notify_active_users_safely(user, "user_connected"))
    try:
        while True:
            data = await websocket.receive_json()
            try:
                user = await _authenticate_token(user["_token"])
                user_id = str(parse_uuid(user["user_id"]))
                role = user["role"]
            except ValueError as error:
                await websocket.send_json(websocket_response("error", "Authentication expired"))
                await websocket.close(code=1008, reason=str(error))
                break
            try:
                validated_data = Message.model_validate(data)
            except Exception:
                await websocket.send_json(websocket_response("error", "Invalid message format", "Invalid Message"))
                continue
            if validated_data.type == Type.read:
                try:
                    await mark_messages_as_read(validated_data.conv_id, user, db)
                    await send_to_user(user_id, websocket_response("read_ack", conv_id=str(validated_data.conv_id)))
                except PermissionError as error:
                    await websocket.send_json(websocket_response("error", str(error)))
                except Exception as e:
                    print(f"Error marking messages as read for user {user_id} conversation {validated_data.conv_id}: {e}")
                    await websocket.send_json(websocket_response("error", "Failed to mark messages as read"))
                continue
            elif validated_data.type == Type.delete_message:
                try:
                    message_uuid = parse_uuid(validated_data.content)
                except ValueError:
                    await websocket.send_json(websocket_response("error", "Invalid message ID"))
                    continue
                statement = select(Messages).where(Messages.ms_id == message_uuid)
                result = await db.execute(statement)
                message = result.scalar_one_or_none()
                try:
                    await delete_message_ws(message, user_id, db, user["_token"])
                    delete_request = Messages(
                        msg_type="delete_request",
                        msg=validated_data.content,
                        title=None,
                        is_read=True,
                        sender_id=message.sender_id,
                        receiver_id=message.receiver_id,
                        conv_id=message.conv_id,
                        sender_role=role,
                        created_at=datetime.now(timezone.utc)
                    )
                    db.add(delete_request)
                    await db.commit()
                    receiver_key = str(message.receiver_id)
                    await send_to_user(receiver_key, websocket_response(
                        "delete_message",
                        str(message_uuid),
                        sender_id=user_id,
                        receiver_id=receiver_key,
                        conv_id=str(message.conv_id),
                        message_id=str(message_uuid)
                    ))
                    await send_to_user(user_id, websocket_response("delete_ack", str(message_uuid), conv_id=str(message.conv_id)))
                except (PermissionError, Exception) as error:
                    await websocket.send_json(websocket_response("error", str(error)))
                continue
            try:
                validated_data.content = validated_data.content.strip()
                if validated_data.content == "":
                    await websocket.send_json(websocket_response("error", "Message content cannot be empty"))
                    continue
                new_mesage = await store_message(db, validated_data, user)
            except Exception as e:
                if role == "client":
                    print(f"Error storing message for user {user_id} pharmacy {validated_data.receiver_id}: {e}")
                else:
                    print(f"Error storing message for user {user_id} pharmacy {validated_data.receiver_id}: {e}")
                await websocket.send_json(websocket_response(
                    "send_error", validated_data.content,
                    sender_id=validated_data.sender_id,
                    receiver_id=validated_data.receiver_id,
                    conv_id=validated_data.conv_id
                ))
                continue
            await send_to_user(str(new_mesage.sender_id), {
                "id": str(new_mesage.ms_id),
                "type": new_mesage.msg_type,
                "content": new_mesage.msg,
                "title": new_mesage.title,
                "sender_id": str(new_mesage.sender_id),
                "receiver_id": str(new_mesage.receiver_id),
                "conv_id": str(new_mesage.conv_id),
                "timestamp": new_mesage.created_at.isoformat(timespec="milliseconds").replace("+00:00", "Z")
            })
            await db.commit()
            receiver_key = str(new_mesage.receiver_id)
            await send_to_user(receiver_key, {
                    "id": str(new_mesage.ms_id),
                    "type": new_mesage.msg_type,
                    "content": new_mesage.msg,
                    "title": new_mesage.title,
                    "sender_id": str(new_mesage.sender_id),
                    "receiver_id": str(new_mesage.receiver_id),
                    "conv_id": str(new_mesage.conv_id),
                    "timestamp": new_mesage.created_at.isoformat(timespec="milliseconds").replace("+00:00", "Z")
                    })
    except WebSocketDisconnect:
        pass
    except Exception as e:
        print(f"WebSocket error for user {user_id}: {e}")
        await db.rollback()
    finally:
        was_last_connection = remove_connection(user_id, websocket)
        if was_last_connection:
            try:
                asyncio.create_task(notify_active_users_safely(user, "user_disconnected"))
            except Exception as e:
                print(f"Error notifying disconnection for user {user_id}: {e}")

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

@app.get("/pending")
async def get_pending_messages(user: dict = Depends(login_required), db: AsyncSession = Depends(get_db), last_message_timestamp: str | None = None) ->list[MessageResponse]:
    user_uuid = parse_uuid(user["user_id"])
    user_id = str(user_uuid)
    last_message = None
    if last_message_timestamp:
        last_message_timestamp = last_message_timestamp.replace("Z", "+00:00")
        statement = select(Messages).where(Messages.created_at >= datetime.fromisoformat(last_message_timestamp)).where(or_(Messages.sender_id == user_uuid, Messages.receiver_id == user_uuid)).order_by(Messages.created_at.asc())
    else:
        statement = select(Messages).where(or_(Messages.sender_id == user_uuid, Messages.receiver_id == user_uuid)).where(Messages.is_read == False).order_by(Messages.created_at.asc())
    result = await db.scalars(statement)
    pending_messages = result.all()
    ret = []
    for row in pending_messages:
        ret.append(MessageResponse(
            id=str(row.ms_id),
            type=row.msg_type,
            content=row.msg,
            title=row.title,
            sender_id=str(row.sender_id),
            receiver_id=str(user_id),
            conv_id=str(row.conv_id),
            timestamp=row.created_at.isoformat(timespec="milliseconds").replace("+00:00", "Z"),
            is_read=row.is_read
        ))
    return ret

@app.get("/previous_messages/{conv_id}")
async def get_previous_messages(conv_id: uuid.UUID, last_message_id: uuid.UUID | None = None, limit: int = 10, user: dict = Depends(login_required), db: AsyncSession = Depends(get_db)) -> list[MessageResponse]:
    conv_uuid = parse_uuid(conv_id)
    user_id = str(parse_uuid(user["user_id"]))
    conversation = await db.get(Conversations, conv_uuid)
    if not conversation or user_id not in (str(conversation.user_id), str(conversation.ph_id)):
        raise HTTPException(status_code=403, detail="Access denied")
    messages = []
    if last_message_id:
        last_message = await db.get(Messages, parse_uuid(last_message_id))
        if not last_message or last_message.conv_id != conv_uuid:
            return []
        statement = select(Messages).where(Messages.created_at < last_message.created_at).where(Messages.conv_id == conv_uuid).where(Messages.msg_type != "delete_request").order_by(Messages.created_at.desc()).limit(limit)
        result = await db.scalars(statement)
        messages = result.all()
    else:
        statement = select(Messages).where(Messages.conv_id == conv_uuid).where(Messages.msg_type != "delete_request").order_by(Messages.created_at.desc()).limit(limit)
        result = await db.scalars(statement)
        messages = result.all()
    ret = []
    for row in range(len(messages) - 1, -1, -1):
        ret.append(MessageResponse(
            id=str( messages[row].ms_id),
            type=messages[row].msg_type,
            content=messages[row].msg,
            sender_id=str(messages[row].sender_id),
            title=messages[row].title,
            receiver_id=str(messages[row].receiver_id),
            conv_id=str(messages[row].conv_id),
            timestamp=messages[row].created_at.isoformat(timespec="milliseconds").replace("+00:00", "Z"),
            is_read=messages[row].is_read
        ))
    return ret

class OneConversationResponse(BaseModel):
    conv_id: str
    user_id: str
    ph_id: str
    created_at: str
    avatar_id: str | None = None

class ConversationRequest(BaseModel):
    ph_id: uuid.UUID

@app.post("/conversation", response_model=OneConversationResponse)
async def create_conversation(conversation: ConversationRequest, user: dict = Depends(login_required), db: AsyncSession = Depends(get_db)):
    user_id = parse_uuid(user["user_id"])
    role = user["role"]
    if role != "client":
        raise HTTPException(status_code=403, detail="Only clients can create conversations")
    conversation_statement = select(Conversations).where(Conversations.user_id == user_id).where(Conversations.ph_id == conversation.ph_id)
    result = await db.execute(conversation_statement)
    existing_conversation = result.scalar_one_or_none()
    if existing_conversation:
        pharmacy_statement = select(Pharmacies).where(Pharmacies.user_id == existing_conversation.ph_id)
        result = await db.execute(pharmacy_statement)
        pharmacy = result.scalar_one_or_none()
        return OneConversationResponse(
            conv_id=str(existing_conversation.conv_id),
            user_id=str(existing_conversation.user_id),
            ph_id=str(existing_conversation.ph_id),
            created_at=existing_conversation.created_at.isoformat(),
            avatar_id=str(pharmacy.ph_avatar_id) if pharmacy and pharmacy.ph_avatar_id else None,
        )
    pharmacy_statement = select(Pharmacies).where(Pharmacies.user_id == conversation.ph_id)
    result = await db.execute(pharmacy_statement)
    pharmacy = result.scalar_one_or_none()
    if not pharmacy:
        raise HTTPException(status_code=404, detail="Pharmacy not found")
    new_conversation = Conversations(user_id=user_id, ph_id=conversation.ph_id)
    db.add(new_conversation)
    await db.flush()
    await db.refresh(new_conversation)
    return OneConversationResponse(
        conv_id=str(new_conversation.conv_id),
        user_id=str(new_conversation.user_id),
        ph_id=str(new_conversation.ph_id),
        created_at=new_conversation.created_at.isoformat(),
        avatar_id=str(pharmacy.ph_avatar_id) if pharmacy.ph_avatar_id else None,
    )

class ConveersationResponse(BaseModel):
    conv_id: str
    user_id: str
    ph_id: str
    sender_id: str
    name: str
    phone: str
    status: str
    avatar_id: str | None = None

@app.get("/conversation/{conv_id}", response_model=ConveersationResponse)
async def get_conversation(conv_id: uuid.UUID, user: dict = Depends(login_required), db: AsyncSession = Depends(get_db)):
    conv_uuid = parse_uuid(conv_id)
    user_id = str(parse_uuid(user["user_id"]))
    statement = select(Conversations).where(Conversations.conv_id == conv_uuid).where(or_(Conversations.user_id == user_id, Conversations.ph_id == user_id))
    result = await db.execute(statement)
    conversation = result.scalar_one_or_none()
    ret = None
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    if user["role"] == "client":
        if str(conversation.user_id) != user_id:
            raise HTTPException(status_code=403, detail="Access denied")
        ph_statement = select(Pharmacies).where(Pharmacies.user_id == conversation.ph_id)
        result = await db.execute(ph_statement)
        pharmacy = result.scalar_one_or_none()
        ret = ConveersationResponse(
            conv_id=str(conversation.conv_id),
            user_id=str(conversation.ph_id),
            ph_id=str(pharmacy.ph_id),
            sender_id=str(user_id),
            name=pharmacy.name,
            phone=pharmacy.phone,
            status="online" if str(pharmacy.user_id) in connections else "offline",
            avatar_id=str(pharmacy.ph_avatar_id) if pharmacy.ph_avatar_id else None,
        )
    else:
        if str(conversation.ph_id) != user_id:
            raise HTTPException(status_code=403, detail="Access denied")
        user_statement = select(Users).where(Users.user_id == conversation.user_id)
        result = await db.execute(user_statement)
        client = result.scalar_one_or_none()
        ph_statement = select(Pharmacies).where(Pharmacies.user_id == conversation.ph_id)
        result = await db.execute(ph_statement)
        pharmacy = result.scalar_one_or_none()
        ret = ConveersationResponse(
            conv_id=str(conversation.conv_id),
            user_id=str(conversation.user_id),
            ph_id=str(pharmacy.ph_id),
            sender_id=str(user_id),
            name=f"{client.first_name} {client.last_name}",
            phone=client.phone,
            status="online" if str(client.user_id) in connections else "offline",
            avatar_id=str(client.avatar_id) if client.avatar_id else None,
        )
    return ret

@app.get("/conversations")
async def get_conversations(user: dict = Depends(login_required), db: AsyncSession = Depends(get_db)) -> list[ConveersationResponse]:
    user_uuid = parse_uuid(user["user_id"])
    user_id = str(user_uuid)
    if user["role"] == "client":
        statement = select(Conversations).where(Conversations.user_id == user_uuid).order_by(Conversations.updated_at.desc())
    else:
        statement = select(Conversations).where(Conversations.ph_id == user_uuid).order_by(Conversations.updated_at.desc())
    conversations = await db.scalars(statement = statement)
    ret = []
    if user["role"] == "client":
        for row in conversations.all():
            ph_statement = select(Pharmacies).where(Pharmacies.user_id == row.ph_id)
            result = await db.execute(ph_statement)
            pharmacy = result.scalar_one_or_none()
            if pharmacy:
                ret.append(ConveersationResponse(
                    conv_id=str(row.conv_id),
                    user_id=str(row.ph_id),
                    ph_id=str(pharmacy.ph_id),
                    sender_id=str(user_id),
                    name=pharmacy.name,
                    phone=pharmacy.phone,
                    status="online" if str(pharmacy.user_id) in connections else "offline",
                    avatar_id=str(pharmacy.ph_avatar_id) if pharmacy.ph_avatar_id else None,
                ))
    else:
        ph_statement = select(Pharmacies).where(Pharmacies.user_id == user_uuid)
        result = await db.execute(ph_statement)
        pharmacy = result.scalar_one_or_none()
        for row in conversations.all():
            user_statement = select(Users).where(Users.user_id == row.user_id)
            result = await db.execute(user_statement)
            client = result.scalar_one_or_none()
            if client and pharmacy:
                ret.append(ConveersationResponse(
                    conv_id=str(row.conv_id),
                    user_id=str(row.user_id),
                    ph_id=str(pharmacy.ph_id),
                    sender_id=str(user_id),
                    name=f"{client.first_name} {client.last_name}",
                    phone=client.phone,
                    status="online" if str(client.user_id) in connections else "offline",
                    avatar_id=str(client.avatar_id) if client.avatar_id else None,
                ))
    return ret

class UserResponse(BaseModel):
    user_id: str
    first_name: str
    last_name: str
    email: str
    phone: str
    role: str
    avatar_id: str | None = None

@app.get("/user")
async def get_user(user: dict = Depends(login_required), db: AsyncSession = Depends(get_db)):
    user_uuid = parse_uuid(user["user_id"])
    user_statement = select(Users).where(Users.user_id == user_uuid)
    result = await db.execute(user_statement)
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return UserResponse(
        user_id=str(user.user_id),
        first_name=user.first_name,
        last_name=user.last_name,
        email=user.email,
        phone=user.phone,
        role=user.role,
        avatar_id=str(user.avatar_id) if user.avatar_id else None,
    )