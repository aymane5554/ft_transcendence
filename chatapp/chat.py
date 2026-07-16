from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends
from pydantic import BaseModel
from fastapi.responses import JSONResponse, FileResponse
from collections import defaultdict
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from os import getenv
from dotenv import load_dotenv

class Message(BaseModel):
    content: str
    sender_id: int
    reciever_id: int

load_dotenv()
DATABASE_URL = getenv("DATABASE_URL")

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

app = FastAPI()

app.mount("/static", StaticFiles(directory="static"), name="static")

class Message(BaseModel):
    type : str
    content : str
    sender_id : int
    reciever_id : int

connections = {}

@app.websocket("/ws/chat/{user_id}")
async def connection(user_id: int, websocket: WebSocket, db: AsyncSession = Depends(get_db)):
    await websocket.accept()
    connections[user_id] = websocket
    validated_data = None

    try:
        while True:
            data = await websocket.receive_json()

            try:
                validated_data = Message.model_validate(data)
            except Exception:
                print(f"Invalid message format received from user {user_id}: {data}")
                await websocket.send_json({"type": "error", "text": "Invalid message format"})
                continue
            if validated_data.reciever_id in connections:
                print(f"Sending message from user {validated_data.sender_id} to user {validated_data.reciever_id}")
                await connections[validated_data.reciever_id].send_json(validated_data.model_dump())
            elif validated_data.reciever_id not in connections:
                print(f"User {validated_data.reciever_id} is not connected. Storing message in database.")
                await db.execute(
                    text("INSERT INTO messages (content, sender_id, reciever_id, is_read) VALUES (:content, :sender_id, :reciever_id, false)"),
                    {"content": validated_data.content, "sender_id": validated_data.sender_id, "reciever_id": validated_data.reciever_id}
                )
                await websocket.send_json({"type" : "info", "text" : f"Message sent to user {validated_data.reciever_id} and stored in database"})
    except WebSocketDisconnect:
        connections.pop(user_id, None)
        print(f"User {user_id} disconnected")

@app.get("/id")
async def get_fake_id():
    return JSONResponse({"id" : len(connections)})

@app.get("/pending")
async def get_pending_messages(db: AsyncSession = Depends(get_db)):
    result = await db.execute(text("SELECT * FROM messages WHERE is_read = false"))
    pending_messages = result.fetchall()
    return JSONResponse({"pending_messages": [dict(row) for row in pending_messages]})
    

@app.get("/chat")
async def chat():
    return FileResponse("chat.html")

