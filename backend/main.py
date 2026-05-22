import os
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo.errors import PyMongoError

import database
from config import DB_NAME, MONGO_URL
from routes import curriculum, journey, lc_patterns, logs, milestone, progress, resources, stats, topics, weekly_review
from seed import seed_curriculum

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)

logger = logging.getLogger(__name__)


async def initialize_database() -> bool:
    try:
        await database.client.admin.command("ping")
        database.mark_available()
        await seed_curriculum(database.client[DB_NAME])
        return True
    except PyMongoError as exc:
        database.mark_unavailable(exc)
        logger.warning("MongoDB is unavailable; API will stay up in degraded mode: %s", exc)
        return False


@asynccontextmanager
async def lifespan(app: FastAPI):
    database.client = AsyncIOMotorClient(MONGO_URL, serverSelectionTimeoutMS=2000)
    await initialize_database()
    yield
    database.client.close()


app = FastAPI(title="LearnTrack API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(curriculum.router)
app.include_router(logs.router)
app.include_router(progress.router)
app.include_router(resources.router)
app.include_router(topics.router)
app.include_router(journey.router)
app.include_router(stats.router)
app.include_router(weekly_review.router)
app.include_router(milestone.router)
app.include_router(lc_patterns.router)


def database_unavailable_response() -> JSONResponse:
    return JSONResponse(
        status_code=503,
        content={
            "detail": "Database is not connected. Start MongoDB and refresh the app.",
            "database_connected": False,
        },
    )


@app.middleware("http")
async def database_availability_middleware(request: Request, call_next):
    if request.url.path.startswith("/api") and request.url.path != "/api/health":
        if not database.is_available:
            await initialize_database()
        if not database.is_available:
            return database_unavailable_response()
    return await call_next(request)


@app.exception_handler(database.DatabaseUnavailableError)
async def database_unavailable_handler(request: Request, exc: database.DatabaseUnavailableError):
    return database_unavailable_response()


@app.exception_handler(PyMongoError)
async def pymongo_error_handler(request: Request, exc: PyMongoError):
    database.mark_unavailable(exc)
    logger.warning("MongoDB error while handling request: %s", exc)
    return database_unavailable_response()


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors = exc.errors()
    err_msgs = []
    for err in errors:
        loc = " -> ".join(str(x) for x in err.get("loc", []))
        msg = err.get("msg", "Unknown error")
        typ = err.get("type", "")
        err_msgs.append(f"Field '{loc}': {msg} (Type: {typ})")
    
    logger.error(
        "Request validation failed on %s %s!\nErrors:\n  * %s",
        request.method,
        request.url.path,
        "\n  * ".join(err_msgs)
    )
    return JSONResponse(
        status_code=422,
        content={"detail": errors},
    )


@app.get("/api/health")
async def health():
    if not database.is_available:
        await initialize_database()
    return {
        "status": "ok",
        "database_connected": database.is_available,
        "message": (
            "Database connected"
            if database.is_available
            else "Database is not connected. Start MongoDB and refresh the app."
        ),
    }

FRONTEND_DIR = os.path.join(os.path.dirname(__file__), "..", "frontend")

static_dir = os.path.join(FRONTEND_DIR, "static")
if os.path.isdir(static_dir):
    app.mount("/static", StaticFiles(directory=static_dir), name="static")


@app.get("/{full_path:path}")
async def serve_spa(full_path: str):
    return FileResponse(os.path.join(FRONTEND_DIR, "index.html"))
