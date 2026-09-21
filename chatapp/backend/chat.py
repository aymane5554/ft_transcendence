from pydantic import BaseModel, Field
from fastapi import FastAPI, WebSocket, Depends, Request, HTTPException, WebSocketException, WebSocketDisconnect
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import asyncio

from models import Messages, Users, Conversations, Pharmacies
from sqlalchemy import select, or_, and_
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker

from os import getenv
from pathlib import Path
from dotenv import load_dotenv
import uuid
import jwt
from datetime import datetime, timezone
import enum

load_dotenv(dotenv_path="../../.env")
LOCALHOST = getenv("LOCALHOST") == "true"
if LOCALHOST:
    DATABASE_URL = getenv("DATABASE_CHATAPP_URL_LOCAL")
else:
    DATABASE_URL = getenv("DATABASE_CHATAPP_URL")

if LOCALHOST:
    PRIVATE_KEY = Path(getenv("PRIVATE_KEY_LOCAL")).read_text() if getenv("PRIVATE_KEY_LOCAL") else None
    PUBLIC_KEY = Path(getenv("PUBLIC_KEY_LOCAL")).read_text() if getenv("PUBLIC_KEY_LOCAL") else None
else:
    PRIVATE_KEY = Path(getenv("PRIVATE_KEY")).read_text() if getenv("PRIVATE_KEY") else None
    PUBLIC_KEY = Path(getenv("PUBLIC_KEY")).read_text() if getenv("PUBLIC_KEY") else None
ALGORITHM = getenv("ALGORITHM")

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

async def login_required_websocket(websocket: WebSocket):
    token = websocket.cookies.get("token")
    if not token:
        raise WebSocketException(code=1008, reason="Token cookie missing")
    try:
        payload = jwt.decode(token, PUBLIC_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("user_id")
        role = payload.get("role")
        if not user_id or not role:
            raise WebSocketException(code=1008, reason="Invalid token payload")
    except jwt.ExpiredSignatureError:
        raise WebSocketException(code=1008, reason="Token has expired")
    except jwt.InvalidTokenError:
        raise WebSocketException(code=1008, reason="Invalid token")
    return {"user_id": user_id, "role": role}

async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise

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

connections = {}


class Type(str, enum.Enum):
    text = "chat"
    image = "image"
    audio = "audio"
    read = "read"

class Message(BaseModel):
    type : Type
    content : str
    receiver_id : str
    sender_id : str
    conv_id : str

async def store_message(db: AsyncSession,validated_data: Message, user: dict) -> Messages:
    sender_role = user["role"]
    if sender_role == "client":
        ph_user_id = validated_data.receiver_id
        client_user_id = validated_data.sender_id
    elif sender_role == "pharmacy":
        ph_user_id = validated_data.sender_id
        client_user_id = validated_data.receiver_id
    else:
        raise ValueError("Invalid sender role")

    # verify receiver exists and is a pharmacy
    receiver = await db.get(Users, validated_data.receiver_id)
    if not receiver:
        raise ValueError("Invalid receiver")
    ph_statement = select(Pharmacies).where(Pharmacies.user_id == ph_user_id)
    result = await db.execute(ph_statement)
    ph = result.scalar_one_or_none()
    if not ph:
        raise ValueError(f"Pharmacy for user {ph_user_id} does not exist")
    conversation_statement = select(Conversations).where(and_(Conversations.ph_id == ph.user_id, Conversations.user_id == client_user_id))
    result = await db.execute(conversation_statement)
    conversation = result.scalar_one_or_none()
    if not conversation:
        raise ValueError(f"Conversation between pharmacy {ph.ph_id} and client {client_user_id} does not exist")
    now = datetime.now(timezone.utc)
    conversation.updated_at = now
    new_message = Messages(
        msg_type=validated_data.type,
        msg=validated_data.content,
        sender_id=validated_data.sender_id,
        receiver_id=validated_data.receiver_id,
        conv_id=conversation.conv_id,
        sender_role=sender_role,
        created_at=now
    )
    db.add(new_message)
    await db.commit()
    await db.refresh(new_message)
    return new_message

async def notify_active_users(user:dict, db: AsyncSession, connections: dict, type: str):
    if user["role"] == "client":
        statement = select(Conversations).where(Conversations.user_id == uuid.UUID(user["user_id"]))
    else:
        statement = select(Conversations).where(Conversations.ph_id == uuid.UUID(user["user_id"]))
    conversations = await db.scalars(statement)
    for row in conversations.all():
        if user["role"] == "client":
            ph_statement = select(Pharmacies).where(Pharmacies.user_id == row.ph_id)
            result = await db.execute(ph_statement)
            pharmacy = result.scalar_one_or_none()
            if pharmacy:
                key = str(pharmacy.user_id)
                ws = connections.get(key)
                if ws:
                    try:
                        await ws.send_json({"type": type, "user_id": str(user["user_id"]), "content": type, "conv_id": str(row.conv_id)})
                    except WebSocketDisconnect:
                        connections.pop(key, None)
                    except Exception as e:
                        print(f"Error notifying pharmacy {key}: {e}")
                        connections.pop(key, None)
        else:
            user_statement = select(Users).where(Users.user_id == row.user_id)
            result = await db.execute(user_statement)
            client = result.scalar_one_or_none()
            if client:
                key = str(client.user_id)
                ws = connections.get(key)
                if ws:
                    try:
                        await ws.send_json({"type": type, "user_id": str(user["user_id"]), "content": type, "conv_id": str(row.conv_id)})
                    except WebSocketDisconnect:
                        connections.pop(key, None)
                    except Exception as e:
                        print(f"Error notifying client {key}: {e}")
                        connections.pop(key, None)
    return

async def mark_messages_as_read(conv_id: str, user: dict, db: AsyncSession):
    user_id = user["user_id"]
    statement = select(Messages).where(Messages.conv_id == conv_id).where(Messages.receiver_id == user_id).where(Messages.is_read == False)
    result = await db.execute(statement)
    unread_messages = result.scalars().all()
    for message in unread_messages:
        message.is_read = True
    await db.commit()

@app.websocket("/ws")
async def connection(websocket: WebSocket, user: dict = Depends(login_required_websocket), db: AsyncSession = Depends(get_db)):
    user_id = user["user_id"]
    role = user["role"]

    await websocket.accept()
    await asyncio.create_task(notify_active_users(user, db, connections, "user_connected"))
    connections[user_id] = websocket
    validated_data = None
    new_mesage = None

    try:
        while True:
            data = await websocket.receive_json()
            try:
                validated_data = Message.model_validate(data)
            except Exception:
                await websocket.send_json({"type": "error", "content": "Invalid message format"})
                continue
            if validated_data.type == Type.read:
                try:
                    await mark_messages_as_read(validated_data.conv_id, user, db)
                    await websocket.send_json({"type": "read_ack", "conv_id": validated_data.conv_id})
                except Exception as e:
                    print(f"Error marking messages as read for user {user_id} conversation {validated_data.conv_id}: {e}")
                    await websocket.send_json({"type": "error", "content": "Failed to mark messages as read"})
                continue
            try:
                new_mesage = await store_message(db, validated_data, user)
            except Exception as e:
                if role == "client":
                    print(f"Error storing message for user {user_id} pharmacy {validated_data.receiver_id}: {e}")
                else:
                    print(f"Error storing message for user {user_id} pharmacy {validated_data.receiver_id}: {e}")
                await websocket.send_json(
                {
                        "id": str(uuid.uuid4()),
                        "type": "send_error",
                        "content": validated_data.content,
                        "sender_id": validated_data.sender_id,
                        "receiver_id": validated_data.receiver_id,
                        "conv_id": validated_data.conv_id,
                        "ms_id": str(uuid.uuid4()),
                        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                })
                continue
            await websocket.send_json({
                "id": str(new_mesage.ms_id),
                "type": new_mesage.msg_type,
                "content": new_mesage.msg,
                "sender_id": str(new_mesage.sender_id),
                "receiver_id": str(new_mesage.receiver_id),
                "conv_id": str(new_mesage.conv_id),
                "timestamp": new_mesage.created_at.strftime("%Y-%m-%d %H:%M:%S")
            })
            if validated_data.receiver_id in connections:
                await connections[validated_data.receiver_id].send_json({
                    "id": str(new_mesage.ms_id),
                    "type": new_mesage.msg_type,
                    "content": new_mesage.msg,
                    "sender_id": str(new_mesage.sender_id),
                    "receiver_id": str(new_mesage.receiver_id),
                    "conv_id": str(new_mesage.conv_id),
                    "timestamp": new_mesage.created_at.strftime("%Y-%m-%d %H:%M:%S")
                })
                await db.commit()
    except WebSocketDisconnect:
        await asyncio.create_task(notify_active_users(user, db, connections, "user_disconnected"))
        connections.pop(user_id, None)
    except Exception as e:
        await asyncio.create_task(notify_active_users(user, db, connections, "user_disconnected"))
        print(f"WebSocket error for user {user_id}: {e}")
        await db.rollback()
        connections.pop(user_id, None)

class MessageResponse(BaseModel):
    id: str
    type: str
    content: str
    sender_id: str
    receiver_id: str
    conv_id: str
    timestamp: str
    is_read: bool = False

@app.get("/pending")
async def get_pending_messages(user: dict = Depends(login_required), db: AsyncSession = Depends(get_db)) ->list[MessageResponse]:
    user_id = user["user_id"]
    statement = select(Messages).where(Messages.receiver_id == user_id).where(Messages.is_read == False).order_by(Messages.created_at.asc())
    result = await db.scalars(statement)
    pending_messages = result.all()
    ret = []
    for row in pending_messages:
        ret.append(MessageResponse(
            id=str(row.ms_id),
            type=row.msg_type,
            content=row.msg,
            sender_id=str(row.sender_id),
            receiver_id=str(user_id),
            conv_id=str(row.conv_id),
            timestamp=row.created_at.strftime("%Y-%m-%d %H:%M:%S"),
            is_read=row.is_read
        ))
    return ret

@app.get("/previous_messages/{conv_id}")
async def get_previous_messages(conv_id: str, last_message_id: str | None = None, limit: int = 10, user: dict = Depends(login_required), db: AsyncSession = Depends(get_db)) -> list[MessageResponse]:
    user_id = user["user_id"]
    messages = []
    if last_message_id:
        last_message = await db.get(Messages, last_message_id)
        if not last_message:
            raise HTTPException(status_code=404, detail="Last message not found")
        statement = select(Messages).where(Messages.created_at < last_message.created_at).where(Messages.conv_id == conv_id).order_by(Messages.created_at.desc()).limit(limit)
        result = await db.scalars(statement)
        messages = result.all()
    else:
        statement = select(Messages).where(Messages.conv_id == conv_id).order_by(Messages.created_at.desc()).limit(limit)
        result = await db.scalars(statement)
        messages = result.all()
    ret = []
    for row in range(len(messages) - 1, -1, -1):
        ret.append(MessageResponse(
            id=str( messages[row].ms_id),
            type=messages[row].msg_type,
            content=messages[row].msg,
            sender_id=str(messages[row].sender_id),
            receiver_id=str(messages[row].receiver_id),
            conv_id=str(messages[row].conv_id),
            timestamp=messages[row].created_at.strftime("%Y-%m-%d %H:%M:%S"),
            is_read=messages[row].is_read
        ))
    return ret

class OneConversationResponse(BaseModel):
    conv_id: str
    user_id: str
    ph_id: str
    created_at: str

class ConversationRequest(BaseModel):
    user_id: str
    ph_id: str

@app.post("/conversation", response_model=OneConversationResponse)
async def create_conversation(conversation: ConversationRequest, user: dict = Depends(login_required), db: AsyncSession = Depends(get_db)):
    user_id = user["user_id"]
    role = user["role"]
    if role != "client":
        raise HTTPException(status_code=403, detail="Only clients can create conversations")
    conversation_statement = select(Conversations).where(Conversations.user_id == user_id).where(Conversations.ph_id == conversation.ph_id)
    result = await db.execute(conversation_statement)
    existing_conversation = result.scalar_one_or_none()
    if existing_conversation:
        return existing_conversation
    pharmacy_statement = select(Pharmacies).where(Pharmacies.user_id == conversation.ph_id)
    result = await db.execute(pharmacy_statement)
    pharmacy = result.scalar_one_or_none()
    if not pharmacy:
        raise HTTPException(status_code=404, detail="Pharmacy not found")
    new_conversation = Conversations(user_id=user_id, ph_id=conversation.ph_id)
    db.add(new_conversation)
    await db.flush()
    await db.refresh(new_conversation)
    return new_conversation

class ConveersationResponse(BaseModel):
    conv_id: str
    user_id: str
    sender_id: str
    name: str
    phone: str
    status: str

@app.get("/conversation/{conv_id}", response_model=ConveersationResponse)
async def get_conversation(conv_id: str, user: dict = Depends(login_required), db: AsyncSession = Depends(get_db)):
    user_id = user["user_id"]
    statement = select(Conversations).where(Conversations.conv_id == conv_id)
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
            sender_id=str(user_id),
            name=pharmacy.name,
            phone=pharmacy.phone,
            status="online" if str(pharmacy.user_id) in connections else "offline"
        )
    else:
        if str(conversation.ph_id) != user_id:
            raise HTTPException(status_code=403, detail="Access denied")
        user_statement = select(Users).where(Users.user_id == conversation.user_id)
        result = await db.execute(user_statement)
        client = result.scalar_one_or_none()
        ret = ConveersationResponse(
            conv_id=str(conversation.conv_id),
            user_id=str(conversation.user_id),
            sender_id=str(user_id),
            name=f"{client.first_name} {client.last_name}",
            phone=client.phone,
            status="online" if str(client.user_id) in connections else "offline"
        )
    return ret

@app.get("/conversations")
async def get_conversations(user: dict = Depends(login_required), db: AsyncSession = Depends(get_db)) -> list[ConveersationResponse]:
    user_id = user["user_id"]
    if user["role"] == "client":
        statement = select(Conversations).where(Conversations.user_id == user_id).order_by(Conversations.updated_at.desc())
    else:
        statement = select(Conversations).where(Conversations.ph_id == user_id).order_by(Conversations.updated_at.desc())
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
                    sender_id=str(user_id),
                    name=pharmacy.name,
                    phone=pharmacy.phone,
                    status="online" if str(pharmacy.user_id) in connections else "offline"
                ))
    else:
        for row in conversations.all():
            user_statement = select(Users).where(Users.user_id == row.user_id)
            result = await db.execute(user_statement)
            client = result.scalar_one_or_none()
            if client:
                ret.append(ConveersationResponse(
                    conv_id=str(row.conv_id),
                    user_id=str(row.user_id),
                    sender_id=str(user_id),
                    name=f"{client.first_name} {client.last_name}",
                    phone=client.phone,
                    status="online" if str(client.user_id) in connections else "offline"
                ))
    print(f"Returning {len(ret)} conversations for user {user_id}")
    return ret

class loginRequest(BaseModel):
    email: str = Field(..., pattern=r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$')
    password: str = Field(..., min_length=6, max_length=100)

@app.post("/auth/token")
async def login(user: loginRequest, db: AsyncSession = Depends(get_db)):
    statement = select(Users).where(Users.email == user.email).where(Users.password == user.password)
    result = await db.execute(statement)
    user_obj = result.scalar_one_or_none()
    if not user_obj:
        return JSONResponse({"error": "Invalid email or password"}, status_code=401)
    jwt_payload = {
        "user_id": str(user_obj.user_id),
        "role": user_obj.role
    }
    token = jwt.encode(jwt_payload, PRIVATE_KEY, algorithm=ALGORITHM)
    response = JSONResponse({"user_id": str(user_obj.user_id), "role": user_obj.role, "firstname": user_obj.first_name, "lastname": user_obj.last_name})
    response.set_cookie("token", token)
    return response

class registerRequest(BaseModel):
    first_name: str = Field(..., min_length=1, max_length=50)
    last_name: str = Field(..., min_length=1, max_length=50)
    phone: str = Field(..., min_length=10, max_length=15)
    email: str = Field(..., pattern=r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$')
    password: str = Field(..., min_length=6, max_length=100)
    role: str = Field(..., in_=["client", "pharmacy"])

@app.post("/auth/register")
async def register(user: registerRequest, db: AsyncSession = Depends(get_db)):
    statement = select(Users).where((Users.email == user.email) | (Users.phone == user.phone))
    result = await db.execute(statement)
    existing_user = result.scalar_one_or_none()
    if existing_user:
        return JSONResponse({"error": "Email or phone already exists"}, status_code=400)

    new_user = Users(
        first_name=user.first_name,
        last_name=user.last_name,
        phone=user.phone,
        email=user.email,
        password=user.password,
        role=user.role
    )
    db.add(new_user)
    await db.flush()
    await db.refresh(new_user)

    if user.role == "pharmacy":
        new_pharmacy = Pharmacies(user_id=new_user.user_id, inpe=str(uuid.uuid4().hex), rc=str(uuid.uuid4().hex), name="Pharmacie Centrale", phone="+212600000000")
        db.add(new_pharmacy)
        await db.flush()
        await db.refresh(new_pharmacy)
    return JSONResponse({"user_id": str(new_user.user_id), "role": new_user.role})
