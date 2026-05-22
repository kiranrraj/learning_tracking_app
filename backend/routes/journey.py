import logging
from datetime import date, timedelta

from fastapi import APIRouter
from pydantic import BaseModel

from database import db
from models import JourneyConfig
from seeds.hour_targets_seed import weekly_total_for_week
from journey_algo import compute_feasibility, compute_weekly_targets

router = APIRouter()
logger = logging.getLogger(__name__)


class FeasibilityRequest(BaseModel):
    weekly_hours_goal: float
    duration_weeks: int
    dsa_ratio: float = 0.40


@router.post("/api/journey/feasibility")
async def get_feasibility(req: FeasibilityRequest):
    total_hours = req.weekly_hours_goal * req.duration_weeks
    return compute_feasibility(total_hours, req.duration_weeks, req.dsa_ratio)


@router.get("/api/journey/weekly-targets")
async def get_weekly_targets(week: int | None = None):
    cfg = await db()["journey_config"].find_one({}, {"_id": 0}) or {}
    if not cfg.get("start_date"):
        return {}
    duration_weeks    = int(cfg.get("duration_weeks", 36))
    weekly_hours_goal = float(cfg.get("weekly_hours_goal", 20))
    dsa_ratio         = float(cfg.get("dsa_ratio", 0.40))
    if week is None:
        start = date.fromisoformat(cfg["start_date"])
        days_elapsed = (date.today() - start).days
        week = min(duration_weeks, max(1, days_elapsed // 7 + 1))
    week = max(1, min(duration_weeks, week))
    total_hours = weekly_hours_goal * duration_weeks
    return compute_weekly_targets(total_hours, duration_weeks, week, dsa_ratio)


@router.get("/api/config")
async def get_config():
    doc = await db()["journey_config"].find_one({}, {"_id": 0})
    return doc or {}


@router.post("/api/config")
async def upsert_config(cfg: JourneyConfig):
    logger.info("💾 Saving/Updating Journey Config: %s", cfg.model_dump())
    try:
        await db()["journey_config"].update_one(
            {},
            {"$set": cfg.model_dump()},
            upsert=True,
        )
        logger.info("✅ Journey Config successfully saved to database.")
        return cfg.model_dump()
    except Exception as exc:
        logger.error("❌ Failed to save Journey Config to database: %s", exc)
        raise exc


@router.delete("/api/config/start-date")
async def reset_start_date():
    logger.info("🗑️ Resetting start date in Journey Config.")
    try:
        await db()["journey_config"].update_one({}, {"$unset": {"start_date": ""}})
        logger.info("✅ Start date successfully unset in database.")
        return {"reset": "start_date"}
    except Exception as exc:
        logger.error("❌ Failed to reset start date: %s", exc)
        raise exc


@router.delete("/api/data")
async def clear_user_data():
    database = db()
    await database["journey_config"].delete_many({})
    logs_result = await database["logs"].delete_many({})
    progress_result = await database["progress"].delete_many({})
    topic_progress_result = await database["topic_progress"].delete_many({})
    topic_notes_result = await database["topic_notes"].delete_many({})
    resources_result = await database["resources"].delete_many({"source": {"$ne": "seed"}})
    await database["weekly_reviews"].delete_many({})
    await database["weekly_plans"].delete_many({})
    await database["milestones"].delete_many({})
    await database["lc_patterns"].delete_many({})
    return {
        "deleted": {
            "logs": logs_result.deleted_count,
            "progress": progress_result.deleted_count,
            "topic_progress": topic_progress_result.deleted_count,
            "topic_notes": topic_notes_result.deleted_count,
            "resources": resources_result.deleted_count,
            "config": True,
        }
    }


@router.get("/api/journey")
async def get_journey():
    cfg_doc = await db()["journey_config"].find_one({}, {"_id": 0})
    if not cfg_doc or not cfg_doc.get("start_date"):
        cfg_doc = cfg_doc or {}
        return {
            "configured": False,
            "weekly_hours_goal": float(cfg_doc.get("weekly_hours_goal", 21.0)),
            "duration_weeks": int(cfg_doc.get("duration_weeks", 24)),
            "weekly_leetcode_goal": int(cfg_doc.get("weekly_leetcode_goal", 7)),
            "leetcode_easy_goal": int(cfg_doc.get("leetcode_easy_goal", 0)),
            "leetcode_medium_goal": int(cfg_doc.get("leetcode_medium_goal", 0)),
            "leetcode_hard_goal": int(cfg_doc.get("leetcode_hard_goal", 0)),
            "study_days": cfg_doc.get("study_days", [1, 2, 3, 4, 5, 6]),
            "streak_freeze": cfg_doc.get("streak_freeze", []),
            "missed_study_days_this_week": 0,
        }

    start_date_str: str = cfg_doc["start_date"]
    configured_weekly_hours_goal: float = cfg_doc["weekly_hours_goal"]
    duration_weeks: int = int(cfg_doc.get("duration_weeks", 24))

    start = date.fromisoformat(start_date_str)
    today = date.today()
    days_elapsed = (today - start).days
    starts_in_days = max(0, -days_elapsed)
    has_started = days_elapsed >= 0

    if days_elapsed < 0:
        current_week = 1
        week_start = start
        week_end = start + timedelta(days=6)
        day_of_week = 0
    else:
        current_week = min(duration_weeks, days_elapsed // 7 + 1)
        week_start = start + timedelta(weeks=current_week - 1)
        week_end = week_start + timedelta(days=6)
        day_of_week = min(7, (today - week_start).days + 1)

    target_doc = await db()["hour_targets"].find_one(
        {"week": current_week},
        {"_id": 0, "base_total_hours": 1},
    )
    weekly_hours_goal = float(
        (target_doc or {}).get("base_total_hours", weekly_total_for_week(current_week))
    )

    days_remaining_in_week = 7 if not has_started else max(0, (week_end - today).days + 1)
    course_end = start + timedelta(weeks=duration_weeks)
    total_days_remaining = (
        duration_weeks * 7
        if not has_started
        else max(0, (course_end - today).days)
    )

    # Overall completion percentage
    total_weeks_in_journey = duration_weeks
    pct_elapsed = (
        round(max(0, min(100, (days_elapsed / (duration_weeks * 7)) * 100)), 1)
        if duration_weeks > 0
        else 0
    )

    progress_docs = await db()["progress"].find(
        {"completed": True}, {"_id": 0, "track": 1}
    ).to_list(None)

    track_status: dict = {}
    for track in ("python", "ai", "sd"):
        weeks_done = sum(1 for p in progress_docs if p["track"] == track)
        weeks_per_track = duration_weeks
        expected_per_track = max(0, min(weeks_per_track, days_elapsed // 7))
        if weeks_done > expected_per_track:
            track_status[track] = "ahead"
        elif weeks_done >= expected_per_track:
            track_status[track] = "on_track"
        else:
            track_status[track] = "behind"

    hours_result = await db()["logs"].aggregate([
        {"$match": {"date": {"$gte": week_start.isoformat(), "$lte": week_end.isoformat()}}},
        {"$group": {"_id": None, "total": {"$sum": "$hours"}}},
    ]).to_list(1)
    hours_this_week = round(hours_result[0]["total"], 1) if hours_result else 0.0

    expected_hours_by_now = round((day_of_week / 7) * weekly_hours_goal, 1)
    if expected_hours_by_now <= 0:
        pacing = "on_track"
    else:
        ratio = hours_this_week / expected_hours_by_now
        if ratio >= 0.9:
            pacing = "on_track"
        elif ratio >= 0.5:
            pacing = "behind"
        else:
            pacing = "at_risk"

    # Calculate missed_study_days_this_week
    study_days = cfg_doc.get("study_days", [1, 2, 3, 4, 5, 6])
    freeze_dates = {date.fromisoformat(d) for d in cfg_doc.get("streak_freeze", [])}
    
    logs_this_week = await db()["logs"].find(
        {"date": {"$gte": week_start.isoformat(), "$lte": week_end.isoformat()}}
    ).to_list(None)
    logged_dates_this_week = {date.fromisoformat(log["date"]) for log in logs_this_week if log.get("date")}
    
    missed_study_days_this_week = 0
    check_day = week_start
    limit_day = min(today - timedelta(days=1), week_end)
    while check_day <= limit_day:
        weekday = check_day.isoweekday()
        if weekday in study_days and check_day not in logged_dates_this_week and check_day not in freeze_dates:
            missed_study_days_this_week += 1
        check_day += timedelta(days=1)

    return {
        "configured": True,
        "start_date": start_date_str,
        "weekly_hours_goal": weekly_hours_goal,
        "configured_weekly_hours_goal": configured_weekly_hours_goal,
        "duration_weeks": duration_weeks,
        "weekly_leetcode_goal": int(cfg_doc.get("weekly_leetcode_goal", 7)),
        "leetcode_easy_goal": int(cfg_doc.get("leetcode_easy_goal", 0)),
        "leetcode_medium_goal": int(cfg_doc.get("leetcode_medium_goal", 0)),
        "leetcode_hard_goal": int(cfg_doc.get("leetcode_hard_goal", 0)),
        "current_week": current_week,
        "total_weeks": total_weeks_in_journey,
        "pct_elapsed": pct_elapsed,
        "has_started": has_started,
        "starts_in_days": starts_in_days,
        "week_start": week_start.isoformat(),
        "week_end": week_end.isoformat(),
        "days_remaining_in_week": days_remaining_in_week,
        "course_end_date": course_end.isoformat(),
        "total_days_remaining": total_days_remaining,
        "track_status": track_status,
        "hours_this_week": hours_this_week,
        "expected_hours_by_now": expected_hours_by_now,
        "pacing": pacing,
        "study_days": study_days,
        "streak_freeze": cfg_doc.get("streak_freeze", []),
        "missed_study_days_this_week": missed_study_days_this_week,
    }
