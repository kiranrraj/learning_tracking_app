from datetime import datetime, timezone

from fastapi import APIRouter

from database import db, serialize
from models import WeekStatus

router = APIRouter()


@router.get("/api/progress")
async def list_progress():
    cursor = db()["progress"].find({})
    return [serialize(doc) async for doc in cursor]


@router.post("/api/progress")
async def upsert_progress(status: WeekStatus):
    update_data: dict = {"completed": status.completed}
    if status.completed:
        update_data["completed_at"] = datetime.now(timezone.utc).isoformat()
    else:
        update_data["completed_at"] = None
    await db()["progress"].update_one(
        {"track": status.track, "week": status.week},
        {"$set": update_data},
        upsert=True,
    )
    doc = await db()["progress"].find_one(
        {"track": status.track, "week": status.week}
    )
    return serialize(doc)
