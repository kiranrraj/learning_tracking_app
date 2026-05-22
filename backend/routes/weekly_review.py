import logging
from bson import ObjectId
from fastapi import APIRouter, HTTPException

from database import db, serialize
from models import WeeklyReview

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/api/weekly-reviews")
async def list_reviews():
    cursor = db()["weekly_reviews"].find({}).sort("date", -1)
    return [serialize(doc) async for doc in cursor]


@router.post("/api/weekly-reviews", status_code=201)
async def upsert_review(review: WeeklyReview):
    data = review.model_dump()
    logger.info("📊 Saving Weekly Review: date=%s, week=%s", data.get("date"), data.get("week"))
    try:
        await db()["weekly_reviews"].update_one(
            {"date": data["date"]},
            {"$set": data},
            upsert=True,
        )
        doc = await db()["weekly_reviews"].find_one({"date": data["date"]})
        logger.info("✅ Weekly Review successfully saved. ID: %s", str(doc.get("_id")))
        return serialize(doc)
    except Exception as exc:
        logger.error("❌ Failed to save Weekly Review to database: %s", exc)
        raise exc


@router.delete("/api/weekly-reviews/{review_id}")
async def delete_review(review_id: str):
    logger.info("🗑️ Attempting to delete Weekly Review ID: %s", review_id)
    try:
        oid = ObjectId(review_id)
    except Exception:
        logger.warning("⚠️ Invalid Weekly Review ID submitted: %s", review_id)
        raise HTTPException(status_code=400, detail="Invalid review id")
    try:
        result = await db()["weekly_reviews"].delete_one({"_id": oid})
        if result.deleted_count == 0:
            logger.warning("⚠️ Weekly Review ID %s not found for deletion.", review_id)
            raise HTTPException(status_code=404, detail="Review not found")
        logger.info("✅ Weekly Review ID %s successfully deleted.", review_id)
        return {"deleted": review_id}
    except Exception as exc:
        if isinstance(exc, HTTPException):
            raise exc
        logger.error("❌ Error deleting Weekly Review ID %s: %s", review_id, exc)
        raise exc
