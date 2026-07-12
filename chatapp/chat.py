from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from pydantic import BaseModel
from fastapi.responses import JSONResponse, FileResponse
from collections import defaultdict
from fastapi.staticfiles import StaticFiles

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
                # add message to db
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


