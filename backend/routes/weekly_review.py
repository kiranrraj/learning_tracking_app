from bson import ObjectId
from fastapi import APIRouter, HTTPException

from database import db, serialize
from models import WeeklyReview

router = APIRouter()


@router.get("/api/weekly-reviews")
async def list_reviews():
    cursor = db()["weekly_reviews"].find({}).sort("date", -1)
    return [serialize(doc) async for doc in cursor]


@router.post("/api/weekly-reviews", status_code=201)
async def upsert_review(review: WeeklyReview):
    data = review.model_dump()
    await db()["weekly_reviews"].update_one(
        {"date": data["date"]},
        {"$set": data},
        upsert=True,
    )
    doc = await db()["weekly_reviews"].find_one({"date": data["date"]})
    return serialize(doc)


@router.delete("/api/weekly-reviews/{review_id}")
async def delete_review(review_id: str):
    try:
        oid = ObjectId(review_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid review id")
    result = await db()["weekly_reviews"].delete_one({"_id": oid})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Review not found")
    return {"deleted": review_id}
