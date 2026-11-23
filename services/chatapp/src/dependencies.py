from datetime import datetime, timezone
import uuid
import jwt
import aiohttp
import logging
from fastapi import Request, HTTPException, WebSocket, WebSocketException
import redis.asyncio as redis
from sqlalchemy import select, and_, update
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from models import BlacklistedTokens, Users, Messages, Conversations, Pharmacies
from schema import Type, Message

from config import (
    ALGORITHM,
    CORS_URL,
    DATABASE_URL,
    PUBLIC_KEY,
    REDIS_HOST,
    REDIS_PORT,
    UPLOAD_URL,
)

redis_client = redis.Redis(
    host=REDIS_HOST,
    port=REDIS_PORT,
    decode_responses=True,
    socket_connect_timeout=1,
    socket_timeout=1,
    retry_on_timeout=False,
    health_check_interval=30,
)

log = logging.getLogger("chatapp")


engine = create_async_engine(
    DATABASE_URL,

    pool_size=10,
    max_overflow=20,
    pool_timeout=30,
    pool_recycle=1800,
    pool_pre_ping=True,

    echo=False,
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)


async def rollback_db(session: AsyncSession) -> None:
    try:
        await session.rollback()
    except SQLAlchemyError:
        log.exception("database rollback failed")


def database_error_reason(error: SQLAlchemyError) -> str:
    log.exception("database operation failed", exc_info=error)
    if isinstance(error, IntegrityError):
        return "Database constraint violation"
    return "Database temporarily unavailable"


def parse_uuid(value: object) -> uuid.UUID:
    try:
        return value if isinstance(value, uuid.UUID) else uuid.UUID(str(value))
    except (AttributeError, TypeError, ValueError) as error:
        raise ValueError("Invalid UUID") from error

async def blacklist_token(token: str, ttl: int, expiration: int) -> None:
    global redis_client
    try:
        if redis_client is None:
            raise ValueError("Redis client not initialized")
        await redis_client.set(f"blacklist:{token}", "1", ex=ttl)
    except Exception as error:
        print(f"[REDIS ERROR]: {error}")
        if redis_client is not None:
            await redis_client.aclose()
        redis_client = None
    finally:
        expires_at = datetime.fromtimestamp(expiration, tz=timezone.utc)
        async with AsyncSessionLocal() as db:
            db.add(BlacklistedTokens(token=token, expires_at=expires_at))
            await db.commit()

async def _authenticate_redis(token: str) -> dict:
    try:
        if redis_client is None:
            raise ValueError("Redis client not initialized")
        payload = jwt.decode(token, PUBLIC_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("user_id")
        role = payload.get("role")
        purpose = payload.get("purpose")
        expiration = payload.get("exp")
        iat = payload.get("iat")
        if not user_id or not role or purpose != "access" or not expiration or not iat:
            raise ValueError("Invalid token payload")
        expiration = int(expiration)
        iat = int(iat)
        user_uuid = parse_uuid(user_id)
        if await redis_client.exists(f"blacklist:{token}"):
            raise ValueError("Token has been revoked")
        role_change_at = await redis_client.get(f"change_role:{user_uuid}")
        if role_change_at:
            role_change_at = datetime.fromisoformat(role_change_at.replace("Z", "+00:00"))
            role_change_at = int(role_change_at.timestamp())
            if role_change_at > iat:
                ttl = expiration - int(datetime.now(timezone.utc).timestamp())
                await blacklist_token(token, ttl, expiration)
                raise ValueError("Invalid token role")
        return {"user_id": str(user_uuid), "role": role, "_token": token}
    except jwt.ExpiredSignatureError:
        raise ValueError("Token has expired") from None
    except jwt.InvalidTokenError:
        raise ValueError("Invalid token") from None

async def _authenticate(token: str) -> dict:
    async with AsyncSessionLocal() as db:
        try:
            payload = jwt.decode(token, PUBLIC_KEY, algorithms=[ALGORITHM])
            user_id = payload.get("user_id")
            role = payload.get("role")
            purpose = payload.get("purpose")
            expiration = payload.get("exp")
            iat = payload.get("iat")
            if not user_id or not role or purpose != "access" or not expiration or not iat:
                raise ValueError("Invalid token payload")
            expiration = int(expiration)
            iat = int(iat)
            blacklisted = await db.scalar(
                select(BlacklistedTokens).where(
                    BlacklistedTokens.token == token,
                    BlacklistedTokens.expires_at > datetime.now(timezone.utc),
                )
            )
            if blacklisted:
                raise ValueError("Token has been revoked")
            user_uuid = parse_uuid(user_id)
            database_user = await db.get(Users, user_uuid)
            if not database_user:
                raise ValueError("Token is no longer valid")
            change_role_at = database_user.change_role
            if change_role_at is not None:
                if change_role_at.tzinfo is None:
                    change_role_at = change_role_at.replace(tzinfo=timezone.utc)
                if int(change_role_at.timestamp()) > iat:
                    ttl = expiration - int(datetime.now(timezone.utc).timestamp())
                    await blacklist_token(token, ttl, expiration)
                    raise ValueError("Invalid token role")
            database_role = getattr(database_user.role, "value", database_user.role)
            if str(database_role) != role:
                ttl = expiration - int(datetime.now(timezone.utc).timestamp())
                await blacklist_token(token, ttl, expiration)
                raise ValueError("Invalid token role")
            return {"user_id": str(user_uuid), "role": role, "_token": token}
        except jwt.ExpiredSignatureError:
            raise ValueError("Token has expired") from None
        except jwt.InvalidTokenError:
            raise ValueError("Invalid token") from None

async def _authenticate_token(token: str) -> dict:
    try:
        return await _authenticate_redis(token)
    except Exception as redis_error:
        print(f"[REDIS ERROR]: {redis_error}")
        try:
            return await _authenticate(token)
        except Exception as db_error:
            print(f"[DB ERROR]: {db_error}")
            raise ValueError("Authentication failed") from db_error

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
    except SQLAlchemyError as error:
        reason = database_error_reason(error)
        raise WebSocketException(code=1011, reason=reason) from error
    return user

async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await rollback_db(session)
            raise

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
    try:
        await db.commit()
    except SQLAlchemyError as error:
        await rollback_db(db)
        raise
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
    try:
        await db.commit()
    except SQLAlchemyError as error:
        await rollback_db(db)
        raise

async def delete_message_ws(message: Messages, user_id: str, db: AsyncSession, token: str):
    if not message:
        raise PermissionError("Message not found")
    if str(message.sender_id) != user_id:
        raise PermissionError("Access denied")
    if message.msg_type != Type.read and message.msg_type != Type.text:
        message_content = parse_uuid(message.msg)
        async with aiohttp.ClientSession() as session:
            async with session.delete(f"{UPLOAD_URL}/file/{message_content}", cookies={"access_token": token}) as resp:
                if resp.status != 200:
                    raise RuntimeError("Failed to delete media from media service")
    await db.delete(message)
    return {"detail": "Message deleted successfully"}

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

connections: dict[str, set] = {}

def remove_connection(user_id: str, websocket) -> bool:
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
        except Exception:
            remove_connection(user_id, websocket)