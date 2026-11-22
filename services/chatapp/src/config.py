from os import environ
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

REQUIRED_ENV = (
    "UPLOAD_URL_TRANS_NETWORK",
    "NEXT_PUBLIC_AUTH_FRONTEND_URL",
    "DATABASE_CHATAPP_URL",
    "PUBLIC_KEY",
    "ALGORITHM",
    "REDIS_HOST",
    "REDIS_PORT",
)


def require_environment() -> dict[str, str]:
    missing = [name for name in REQUIRED_ENV if not environ.get(name, "").strip()]
    if missing:
        raise RuntimeError(
            "Missing required environment variable(s): " + ", ".join(missing)
        )
    return {name: environ[name].strip() for name in REQUIRED_ENV}


ENV = require_environment()

UPLOAD_URL = ENV["UPLOAD_URL_TRANS_NETWORK"]
CORS_URL = ENV["NEXT_PUBLIC_AUTH_FRONTEND_URL"]
DATABASE_URL = ENV["DATABASE_CHATAPP_URL"]
PUBLIC_KEY_PATH = ENV["PUBLIC_KEY"]
ALGORITHM = ENV["ALGORITHM"]
REDIS_HOST = ENV["REDIS_HOST"]

try:
    REDIS_PORT = int(ENV["REDIS_PORT"])
except ValueError as error:
    raise RuntimeError("REDIS_PORT must be an integer") from error

if not 1 <= REDIS_PORT <= 65535:
    raise RuntimeError("REDIS_PORT must be between 1 and 65535")

try:
    PUBLIC_KEY = Path(PUBLIC_KEY_PATH).read_text()
except (OSError, UnicodeDecodeError) as error:
    raise RuntimeError(f"Unable to read PUBLIC_KEY file: {PUBLIC_KEY_PATH}") from error
