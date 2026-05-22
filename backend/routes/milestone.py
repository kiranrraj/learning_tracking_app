from fastapi import APIRouter, Body
from database import db
from models import Milestone

router = APIRouter()


@router.get("/api/milestones")
async def list_milestones():
    cursor = db()["milestones"].find({}, {"_id": 0})
    return await cursor.to_list(None)


@router.post("/api/milestones")
async def upsert_milestone(m: Milestone):
    payload = m.model_dump()
    await db()["milestones"].update_one({"month": m.month}, {"$set": payload}, upsert=True)
    return await db()["milestones"].find_one({"month": m.month}, {"_id": 0})


@router.patch("/api/milestones/{month}/complete")
async def toggle_complete(month: int, completed: bool = Body(..., embed=True)):
    await db()["milestones"].update_one(
        {"month": month}, {"$set": {"completed": completed}}, upsert=True
    )
    return await db()["milestones"].find_one({"month": month}, {"_id": 0})


@router.delete("/api/milestones/{month}")
async def delete_milestone(month: int):
    result = await db()["milestones"].delete_one({"month": month})
    return {"deleted": result.deleted_count}
