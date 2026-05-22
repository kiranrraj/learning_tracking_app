from fastapi import APIRouter

from database import db

router = APIRouter()


@router.get("/api/curriculum")
async def get_curriculum():
    weeks_cursor = db()["curriculum"].find({}, {"_id": 0}).sort([("track", 1), ("week", 1)])
    weeks = await weeks_cursor.to_list(None)

    tips_cursor = db()["track_info"].find({}, {"_id": 0})
    tips = {doc["track"]: doc["tip"] async for doc in tips_cursor}

    result = {}
    for w in weeks:
        track = w["track"]
        if track not in result:
            result[track] = {"tip": tips.get(track, ""), "weeks": []}
        result[track]["weeks"].append({
            "week": w["week"],
            "month": w.get("month"),
            "phase": w.get("phase", ""),
            "title": w["title"],
            "description": w.get("description", ""),
            "topics": w["topics"],
            "time_budget": w.get("time_budget", ""),
            "leetcode": w.get("leetcode", ""),
            "deliverable": w.get("deliverable", ""),
            "resource": w["resource"],
        })

    return result
