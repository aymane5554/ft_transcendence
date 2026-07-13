from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from pydantic import BaseModel
from fastapi.responses import JSONResponse, FileResponse
from collections import defaultdict
from fastapi.staticfiles import StaticFiles
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from os import getenv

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

app = FastAPI()

app.mount("/static", StaticFiles(directory="static"), name="static")

class Message(BaseModel):
    content : str
    sender_id : int
    reciever_id : int

connections = {}

@app.websocket("/ws/chat/{user_id}")
async def connection(user_id: int, websocket: WebSocket):
    await websocket.accept()
    connections[user_id] = websocket
    try:
        while True:
            data = await websocket.receive_json()
            if "reciever_id" in data:
                await websocket.send_json({"type" : "error", "text" : "error: no reciever id"})
            if data["reciever_id"] in connections:
                await connections[data["reciever_id"]].send_json(data)
            elif data["reciever_id"] not in connections:
                pass 
    except WebSocketDisconnect:
        connections.pop(user_id, None)
        print(f"User {user_id} disconnected")

@app.get("/id")
async def get_fake_id():
    connections[len(connections)] = None
    return JSONResponse({"id" : len(connections)})

@app.get("/chat")
async def chat():
    return FileResponse("chat.html")

