from fastapi import FastAPI, WebSocket, Depends, Request, HTTPException, WebSocketException, WebSocketDisconnect, BackgroundTasks
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.concurrency import asynccontextmanager
import asyncio
import aiohttp
from models import BlacklistedTokens, Messages, Users, Conversations, Pharmacies
from sqlalchemy import select, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from dependencies import (
    parse_uuid,
    login_required,
    login_required_websocket,
    get_db,
    store_message,
    notify_active_users_safely,
    mark_messages_as_read,
    delete_message_ws,
    send_to_user,
    remove_connection,
    websocket_response,
    _authenticate_token,
    database_error_reason,
    engine,
    redis_client,
    AsyncSessionLocal,
    connections,
    rollback_db,
)
from schema import Type, Message, MessageResponse, OneConversationResponse, ConversationRequest, ConveersationResponse, UserResponse

from os import getenv
from pathlib import Path
from dotenv import load_dotenv
import uuid
import jwt
import redis.asyncio as redis
from datetime import datetime, timezone
import enum

load_dotenv()

UPLOAD_URL = getenv("UPLOAD_URL_TRANS_NETWORK")

@asynccontextmanager
async def lifespan(app: FastAPI):
    yield
    await engine.dispose()
    await redis_client.aclose()

app = FastAPI(lifespan=lifespan)

origins = [
    getenv("NEXT_PUBLIC_AUTH_FRONTEND_URL", "https://localhost")
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(SQLAlchemyError)
async def handle_database_error(_: Request, exc: SQLAlchemyError) -> JSONResponse:
    log_message = "database constraint violation" if isinstance(exc, IntegrityError) else "database operation failed"
    print(f"{log_message}: {exc}")
    status_code = 409 if isinstance(exc, IntegrityError) else 503
    detail = "Database constraint violation" if status_code == 409 else "Database temporarily unavailable"
    return JSONResponse(status_code=status_code, content={"detail": detail})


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
            except SQLAlchemyError as error:
                await rollback_db(db)
                await websocket.close(code=1011, reason=database_error_reason(error))
                break
            try:
                validated_data = Message.model_validate(data)
                if len(validated_data.content.encode("utf-8")) > 1 * 1024 * 1024:  # 1 MB limit
                    await websocket.send_json(websocket_response("error", "Message size exceeds limit"))
                    continue
            except Exception:
                await websocket.send_json(websocket_response("error", "Invalid message format", "Invalid Message"))
                continue
            if validated_data.type == Type.read:
                try:
                    await mark_messages_as_read(validated_data.conv_id, user, db)
                    await send_to_user(user_id, websocket_response("read_ack", conv_id=str(validated_data.conv_id)))
                except PermissionError as error:
                    await websocket.send_json(websocket_response("error", str(error)))
                except SQLAlchemyError as error:
                    await rollback_db(db)
                    reason = database_error_reason(error)
                    await websocket.send_json(websocket_response("error", reason))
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
                try:
                    statement = select(Messages).where(Messages.ms_id == message_uuid)
                    result = await db.execute(statement)
                    message = result.scalar_one_or_none()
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
                except PermissionError as error:
                    await websocket.send_json(websocket_response("error", str(error)))
                except SQLAlchemyError as error:
                    await rollback_db(db)
                    reason = database_error_reason(error)
                    await websocket.send_json(websocket_response("error", reason))
                except Exception as error:
                    await rollback_db(db)
                    print(f"Error deleting message for user {user_id}: {error}")
                    await websocket.send_json(websocket_response("error", "Failed to delete message"))
                continue
            try:
                validated_data.content = validated_data.content.strip()
                if validated_data.content == "":
                    await websocket.send_json(websocket_response("error", "Message content cannot be empty"))
                    continue
                new_mesage = await store_message(db, validated_data, user)
            except SQLAlchemyError as e:
                await rollback_db(db)
                reason = database_error_reason(e)
                await websocket.send_json(websocket_response(
                    "send_error", reason,
                    sender_id=validated_data.sender_id,
                    receiver_id=validated_data.receiver_id,
                    conv_id=validated_data.conv_id
                ))
                continue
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
        await rollback_db(db)
    finally:
        was_last_connection = remove_connection(user_id, websocket)
        if was_last_connection:
            try:
                asyncio.create_task(notify_active_users_safely(user, "user_disconnected"))
            except Exception as e:
                print(f"Error notifying disconnection for user {user_id}: {e}")

app.websocket("/ws")(connection)

@app.get("/authenticate")
async def authenticate(user: dict = Depends(login_required)):
    return {"detail" : "user is authenticated"}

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