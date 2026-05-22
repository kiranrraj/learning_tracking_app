import logging
from datetime import date
from typing import Optional

from bson import ObjectId
from fastapi import APIRouter, HTTPException, Query

from database import db, serialize
from models import LogEntry, LogUpdate

router = APIRouter()
logger = logging.getLogger(__name__)


EDIT_WINDOW_DAYS = 7


def _parse_log_date(value: str) -> date:
    try:
        return date.fromisoformat(value)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid log date")


def _ensure_editable(log: dict):
    log_date = _parse_log_date(log.get("date", ""))
    if (date.today() - log_date).days > EDIT_WINDOW_DAYS:
        raise HTTPException(status_code=403, detail="Logs can only be edited within 7 days.")


@router.get("/api/logs")
async def list_logs(
    track: Optional[str] = Query(None),
    week: Optional[int] = Query(None),
):
    query = {}
    if track:
        query["track"] = track
    if week is not None:
        query["week"] = week
    cursor = db()["logs"].find(query).sort("date", -1)
    return [serialize(doc) async for doc in cursor]


@router.post("/api/logs", status_code=201)
async def create_log(entry: LogEntry):
    data = entry.model_dump()
    logger.info("📝 Creating new study log: date=%s, track=%s, hours=%s", data.get("date"), data.get("track"), data.get("hours"))
    try:
        result = await db()["logs"].insert_one(data)
        for resource in data.get("resources", []):
            if resource.get("title") or resource.get("url"):
                await db()["resources"].insert_one(
                    {
                        **resource,
                        "track": data["track"],
                        "week": data["week"],
                        "topic_id": data.get("topic_id"),
                        "source": "daily_log",
                        "log_id": str(result.inserted_id),
                    }
                )
        doc = await db()["logs"].find_one({"_id": result.inserted_id})
        logger.info("✅ Study log successfully created in database. ID: %s", str(result.inserted_id))
        return serialize(doc)
    except Exception as exc:
        logger.error("❌ Failed to create study log in database: %s", exc)
        raise exc


@router.delete("/api/logs/{log_id}")
async def delete_log(log_id: str):
    logger.info("🗑️ Attempting to delete study log ID: %s", log_id)
    try:
        oid = ObjectId(log_id)
    except Exception:
        logger.warning("⚠️ Invalid log ID submitted: %s", log_id)
        raise HTTPException(status_code=400, detail="Invalid log id")
    try:
        result = await db()["logs"].delete_one({"_id": oid})
        if result.deleted_count == 0:
            logger.warning("⚠️ Study log ID %s not found for deletion.", log_id)
            raise HTTPException(status_code=404, detail="Log not found")
        await db()["resources"].delete_many({"log_id": log_id})
        logger.info("✅ Study log ID %s successfully deleted along with associated resources.", log_id)
        return {"deleted": log_id}
    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        logger.error("❌ Error deleting study log ID %s: %s", log_id, exc)
        raise exc


@router.patch("/api/logs/{log_id}")
async def update_log(log_id: str, update: LogUpdate):
    logger.info("✏️ Attempting to update study log ID: %s", log_id)
    try:
        oid = ObjectId(log_id)
    except Exception:
        logger.warning("⚠️ Invalid log ID submitted: %s", log_id)
        raise HTTPException(status_code=400, detail="Invalid log id")
    update_data = {k: v for k, v in update.model_dump(exclude_unset=True).items()}
    if not update_data:
        logger.warning("⚠️ No fields provided for updating study log ID: %s", log_id)
        raise HTTPException(status_code=400, detail="No fields to update")
    try:
        existing = await db()["logs"].find_one({"_id": oid})
        if not existing:
            logger.warning("⚠️ Study log ID %s not found for update.", log_id)
            raise HTTPException(status_code=404, detail="Log not found")
        _ensure_editable(existing)
        result = await db()["logs"].update_one({"_id": oid}, {"$set": update_data})
        if result.matched_count == 0:
            logger.warning("⚠️ Study log ID %s not matched for update.", log_id)
            raise HTTPException(status_code=404, detail="Log not found")
        doc = await db()["logs"].find_one({"_id": oid})
        if "resources" in update_data:
            await db()["resources"].delete_many({"log_id": log_id, "source": "daily_log"})
            for resource in update_data.get("resources") or []:
                if resource.get("title") or resource.get("url"):
                    await db()["resources"].insert_one(
                        {
                            **resource,
                            "track": doc["track"],
                            "week": doc["week"],
                            "topic_id": doc.get("topic_id"),
                            "source": "daily_log",
                            "log_id": log_id,
                        }
                    )
        logger.info("✅ Study log ID %s successfully updated: %s", log_id, update_data)
        return serialize(doc)
    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        logger.error("❌ Error updating study log ID %s: %s", log_id, exc)
        raise exc
