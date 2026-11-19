from os import environ
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

REQUIRED_ENV = (
    "UPLOAD_DB_URL",
    "PUBLIC_KEY_UPLOAD",
    "ALGORITHM",
    "REDIS_HOST",
    "REDIS_PORT",
    "NEXT_PUBLIC_AUTH_FRONTEND_URL",
    "DELETE_USERS_FILES_KEY",
)


def require_environment() -> dict[str, str]:
    missing = [name for name in REQUIRED_ENV if not environ.get(name, "").strip()]
    if missing:
        raise RuntimeError(
            "Missing required environment variable(s): " + ", ".join(missing)
        )
    return {name: environ[name].strip() for name in REQUIRED_ENV}


ENV = require_environment()

DATABASE_URL = ENV["UPLOAD_DB_URL"]
PUBLIC_KEY_PATH = ENV["PUBLIC_KEY_UPLOAD"]
ALGORITHM = ENV["ALGORITHM"]
REDIS_HOST = ENV["REDIS_HOST"]
CORS_URL = ENV["NEXT_PUBLIC_AUTH_FRONTEND_URL"]
DELETE_SECRET_KEY = ENV["DELETE_USERS_FILES_KEY"]

try:
    REDIS_PORT = int(ENV["REDIS_PORT"])
except ValueError as error:
    raise RuntimeError("REDIS_PORT must be an integer") from error

if not 1 <= REDIS_PORT <= 65535:
    raise RuntimeError("REDIS_PORT must be between 1 and 65535")

try:
    PUBLIC_KEY = Path(PUBLIC_KEY_PATH).read_text()
except (OSError, UnicodeDecodeError) as error:
    raise RuntimeError(
        f"Unable to read PUBLIC_KEY_UPLOAD file: {PUBLIC_KEY_PATH}"
    ) from error
