from datetime import datetime, timezone

from fastapi import APIRouter, Body, Query

from database import db, serialize
from models import TopicNote, TopicProgress, WeeklyPlan

router = APIRouter()


@router.get("/api/topic-progress")
async def list_topic_progress():
    cursor = db()["topic_progress"].find({})
    return [serialize(doc) async for doc in cursor]


@router.get("/api/topic-notes")
async def list_topic_notes():
    cursor = db()["topic_notes"].find({})
    return [serialize(doc) async for doc in cursor]


@router.get("/api/topic-bank")
async def list_topic_bank(
    lane: str | None = Query(None),
    category: str | None = Query(None),
):
    query = {}
    if lane:
        query["lane"] = lane
    if category:
        query["category"] = category
    cursor = db()["topic_bank"].find(query, {"_id": 0}).sort([("lane", 1), ("category", 1), ("order", 1)])
    return await cursor.to_list(None)


@router.post("/api/topic-progress")
async def upsert_topic_progress(progress: TopicProgress):
    update_data = {
        "track": progress.track,
        "week": progress.week,
        "completed": progress.completed,
        "completed_at": datetime.now(timezone.utc).isoformat() if progress.completed else None,
    }
    await db()["topic_progress"].update_one(
        {"topic_id": progress.topic_id},
        {"$set": update_data},
        upsert=True,
    )
    doc = await db()["topic_progress"].find_one({"topic_id": progress.topic_id})
    return serialize(doc)


@router.post("/api/topic-notes")
async def upsert_topic_note(note: TopicNote):
    payload = note.model_dump()
    payload["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db()["topic_notes"].update_one(
        {"topic_id": note.topic_id},
        {"$set": payload},
        upsert=True,
    )
    doc = await db()["topic_notes"].find_one({"topic_id": note.topic_id})
    return serialize(doc)


@router.patch("/api/topic-notes/{topic_id}/mastery")
async def set_mastery(topic_id: str, mastery: str = Body(..., embed=True)):
    payload = {"mastery": mastery, "updated_at": datetime.now(timezone.utc).isoformat()}
    await db()["topic_notes"].update_one(
        {"topic_id": topic_id},
        {"$set": payload},
        upsert=True,
    )
    doc = await db()["topic_notes"].find_one({"topic_id": topic_id})
    return serialize(doc)


@router.patch("/api/topic-notes/{topic_id}/flag")
async def set_flag(topic_id: str, flagged: bool = Body(..., embed=True)):
    payload = {"flagged": flagged, "updated_at": datetime.now(timezone.utc).isoformat()}
    await db()["topic_notes"].update_one(
        {"topic_id": topic_id},
        {"$set": payload},
        upsert=True,
    )
    doc = await db()["topic_notes"].find_one({"topic_id": topic_id})
    return serialize(doc)


@router.get("/api/weekly-plans")
async def list_weekly_plans():
    cursor = db()["weekly_plans"].find({}, {"_id": 0})
    return await cursor.to_list(None)


@router.post("/api/weekly-plans")
async def upsert_weekly_plan(plan: WeeklyPlan):
    payload = plan.model_dump()
    await db()["weekly_plans"].update_one(
        {"week": plan.week},
        {"$set": payload},
        upsert=True,
    )
    return await db()["weekly_plans"].find_one({"week": plan.week}, {"_id": 0})


@router.delete("/api/topic-notes")
async def delete_topic_notes(
    track: str | None = Query(None),
    week: int | None = Query(None),
    topic_id: str | None = Query(None),
):
    query = {}
    if topic_id:
        query["topic_id"] = topic_id
    if track:
        query["track"] = track
    if week is not None:
        query["week"] = week
    result = await db()["topic_notes"].delete_many(query)
    return {"deleted": result.deleted_count}
