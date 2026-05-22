from fastapi import APIRouter, Query
from bson import ObjectId
from fastapi import HTTPException

from database import db, serialize
from models import ResourceEntry

router = APIRouter()


@router.get("/api/resources")
async def list_resources(track: str | None = Query(None), week: int | None = Query(None)):
    query = {}
    if track:
        query["track"] = track
    if week is not None:
        query["week"] = week
    cursor = db()["resources"].find(query).sort([("track", 1), ("week", 1), ("title", 1)])
    return [serialize(doc) async for doc in cursor]


@router.post("/api/resources", status_code=201)
async def create_resource(resource: ResourceEntry):
    result = await db()["resources"].insert_one(resource.model_dump())
    doc = await db()["resources"].find_one({"_id": result.inserted_id})
    return serialize(doc)


@router.delete("/api/resources/{resource_id}")
async def delete_resource(resource_id: str):
    try:
        oid = ObjectId(resource_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid resource id")
    result = await db()["resources"].delete_one({"_id": oid})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Resource not found")
    return {"deleted": resource_id}
