from motor.motor_asyncio import AsyncIOMotorClient

from config import DB_NAME

client: AsyncIOMotorClient = None
is_available = False
last_error = ""


class DatabaseUnavailableError(RuntimeError):
    pass


def mark_available() -> None:
    global is_available, last_error
    is_available = True
    last_error = ""


def mark_unavailable(error: Exception | str) -> None:
    global is_available, last_error
    is_available = False
    last_error = str(error)


def db():
    if client is None:
        raise DatabaseUnavailableError("Database client has not been initialized.")
    if not is_available:
        raise DatabaseUnavailableError(last_error or "Database is not connected.")
    return client[DB_NAME]


def serialize(doc) -> dict:
    doc["id"] = str(doc.pop("_id"))
    return doc
