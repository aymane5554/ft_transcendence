from pydantic import BaseModel
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends, Request, HTTPException, Response, WebSocketException, BackgroundTasks
from fastapi.responses import JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

from models import Messages, Users, Conversations, Pharmacies
from sqlalchemy import select
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker

from os import getenv
from dotenv import load_dotenv
import uuid
import jwt
from datetime import datetime

load_dotenv(dotenv_path="../../.env")
LOCALHOST = getenv("LOCALHOST") == "true"
if LOCALHOST:
    DATABASE_URL = getenv("DATABASE_URL_LOCAL")
else:
    DATABASE_URL = getenv("DATABASE_URL")
PRIVATE_KEY = getenv("PRIVATE_KEY")
PUBLIC_KEY = getenv("PUBLIC_KEY")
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

class Message(BaseModel):
    type : str
    content : str
    receiver_id : str

connections = {}

@app.websocket("/ws")
async def connection(websocket: WebSocket, user: dict = Depends(login_required_websocket), db: AsyncSession = Depends(get_db)):
    user_id = user["user_id"]
    role = user["role"]

    await websocket.accept()
    connections[user_id] = websocket
    validated_data = None

    try:
        while True:
            data = await websocket.receive_json()

            try:
                validated_data = Message.model_validate(data)
            except Exception:
                await websocket.send_json({"type": "error", "text": "Invalid message format"})
                continue
            if validated_data.receiver_id in connections:
                await connections[validated_data.receiver_id].send_json(
                    {
                        "id": str(uuid.uuid4()),
                        "type": "chat",
                        "content": validated_data.content,
                        "sender_id": user_id,
                        "receiver_id": validated_data.receiver_id,
                        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                    }
                )
            elif validated_data.receiver_id not in connections:
                receiver_statement = select(Users).where(Users.user_id == uuid.UUID(validated_data.receiver_id))
                result = await db.execute(receiver_statement)
                receiver = result.scalar_one_or_none()
                if not receiver:
                    await websocket.send_json({"type": "error", "text": f"User {validated_data.receiver_id} does not exist"})
                    continue
                if receiver.role == "client":
                    ph_user_id = uuid.UUID(user["user_id"])
                    client_user_id = receiver.user_id
                elif receiver.role == "pharmacy":
                    ph_user_id = receiver.user_id
                    client_user_id = uuid.UUID(user["user_id"])
                ph_statement = select(Pharmacies).where(Pharmacies.user_id == ph_user_id)
                result = await db.execute(ph_statement)
                ph = result.scalar_one_or_none()
                if not ph:
                    await websocket.send_json({"type": "error", "text": f"Pharmacy for user {ph_user_id} does not exist"})
                    continue
                conversation_statement = select(Conversations).where(Conversations.ph_id == ph.ph_id).where(Conversations.user_id == client_user_id)
                result = await db.execute(conversation_statement)
                conversation = result.scalar_one_or_none()
                if not conversation:
                    new_conversation = Conversations(ph_id=ph.ph_id, user_id=client_user_id)
                    db.add(new_conversation)
                    await db.flush()
                    await db.refresh(new_conversation)
                    conversation = new_conversation
                new_message = Messages(msg=validated_data.content, sender_id=uuid.UUID(user["user_id"]), receiver_id=uuid.UUID(validated_data.receiver_id), conv_id=conversation.conv_id, sender_role=user["role"])
                db.add(new_message)
                await db.commit()
                await websocket.send_json({"type" : "info", "text" : f"Message sent to user {validated_data.receiver_id} and stored in database"})
    except Exception as e:
        await db.rollback()
        connections.pop(user_id, None)

async def delete_sent_messages(message_ids: list[uuid.UUID]):
    async with AsyncSessionLocal() as session:
        for message_id in message_ids:
            message = await session.get(Messages, message_id)
            if message is not None:
                await session.delete(message)
        await session.commit()

@app.get("/pending/{conversation_id}")
async def get_pending_messages(background_tasks: BackgroundTasks, conversation_id: uuid.UUID, user: dict = Depends(login_required), db: AsyncSession = Depends(get_db)):
    user_id = user["user_id"]
    statement = select(Messages).where(Messages.conv_id == conversation_id).where(Messages.is_read == False).where(Messages.receiver_id == user_id)
    result = await db.scalars(statement)
    pending_messages = result.all()
    message_ids = [row.ms_id for row in pending_messages]
    if message_ids:
        background_tasks.add_task(delete_sent_messages, message_ids)
    return JSONResponse([{"id": str(row.ms_id), "content": row.msg, "sender_id": str(row.sender_id), "receiver_id": str(user_id), "timestamp": row.created_at.strftime("%Y-%m-%d %H:%M:%S")} for row in pending_messages])

@app.get("/conversations")
async def get_conversations(user: dict = Depends(login_required), db: AsyncSession = Depends(get_db)):
    user_id = user["user_id"]
    if user["role"] == "client":
        statement = select(Conversations).where(Conversations.user_id == user_id)
    else:
        pharmacy_statement = select(Pharmacies).where(Pharmacies.user_id == user_id)
        result = await db.execute(pharmacy_statement)
        pharmacy = result.scalar_one_or_none()
        if not pharmacy:
            return JSONResponse({"error": "Pharmacy not found for this user"}, status_code=404)
        statement = select(Conversations).where(Conversations.ph_id == pharmacy.ph_id)
    conversations = await db.scalars(statement = statement)
    ret = []
    if user["role"] == "client":
        for row in conversations.all():
            ph_statement = select(Pharmacies).where(Pharmacies.ph_id == row.ph_id)
            result = await db.execute(ph_statement)
            pharmacy = result.scalar_one_or_none()
            if pharmacy:
                ret.append({"conv_id": str(row.conv_id), "user_id": str(pharmacy.user_id), "name": pharmacy.name, "pharmacy_phone": pharmacy.phone})
    else:
        for row in conversations.all():
            user_statement = select(Users).where(Users.user_id == row.user_id)
            result = await db.execute(user_statement)
            client = result.scalar_one_or_none()
            if client:
                ret.append({"conv_id": str(row.conv_id), "user_id": str(row.user_id), "name": f"{client.first_name} {client.last_name}", "phone": client.phone})
    return JSONResponse({"conversations": ret})

class loginRequest(BaseModel):
    email: str
    password: str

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
    first_name: str
    last_name: str
    phone: str
    email: str
    password: str
    role: str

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
