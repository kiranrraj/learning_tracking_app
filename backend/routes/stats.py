from collections import defaultdict
from datetime import date, timedelta

from fastapi import APIRouter

from database import db, serialize
from seeds.hour_targets_seed import scaled_targets_for_week, weekly_total_for_week

router = APIRouter()


TRACKS = ("sd", "leetcode", "python", "ai")


def pct(value: float, target: float) -> int:
    if target <= 0:
        return 0
    return min(100, round((value / target) * 100))


@router.get("/api/stats")
async def get_stats():
    logs_col = db()["logs"]
    progress_col = db()["topic_progress"]

    cfg = await db()["journey_config"].find_one({}, {"_id": 0}) or {}
    duration_weeks = int(cfg.get("duration_weeks", 36))
    weekly_leetcode_goal = int(cfg.get("weekly_leetcode_goal", 7))
    leetcode_difficulty_targets = {
        "easy": int(cfg.get("leetcode_easy_goal", 0)),
        "medium": int(cfg.get("leetcode_medium_goal", 0)),
        "hard": int(cfg.get("leetcode_hard_goal", 0)),
    }
    current_week = 1
    if cfg.get("start_date"):
        try:
            start = date.fromisoformat(cfg["start_date"])
            current_week = min(duration_weeks, max(1, (date.today() - start).days // 7 + 1))
        except Exception:
            current_week = 1

    current_month = ((current_week - 1) // 4) + 1
    month_start_week = ((current_month - 1) * 4) + 1
    month_end_week = min(duration_weeks, current_month * 4)

    target_docs = await db()["hour_targets"].find(
        {"week": {"$lte": duration_weeks}},
        {"_id": 0, "week": 1, "base_total_hours": 1, "targets": 1},
    ).to_list(None)
    target_by_week = {
        int(doc["week"]): {
            "base_total_hours": float(doc.get("base_total_hours", weekly_total_for_week(int(doc["week"])))),
            "targets": doc.get("targets") or scaled_targets_for_week(int(doc["week"])),
        }
        for doc in target_docs
    }
    for week in range(1, duration_weeks + 1):
        target_by_week.setdefault(
            week,
            {
                "base_total_hours": weekly_total_for_week(week),
                "targets": scaled_targets_for_week(week),
            },
        )

    weekly_goal = target_by_week[current_week]["base_total_hours"]
    target_by_track = target_by_week[current_week]["targets"]
    total_target_hours = round(
        sum(target_by_week[week]["base_total_hours"] for week in range(1, duration_weeks + 1)),
        1,
    )
    month_target_hours = round(
        sum(target_by_week[week]["base_total_hours"] for week in range(month_start_week, month_end_week + 1)),
        1,
    )

    total_logs = await logs_col.count_documents({})
    raw_logs = [
        serialize(doc)
        async for doc in logs_col.find(
            {},
            {
                "date": 1,
                "hours": 1,
                "track": 1,
                "week": 1,
                "topic": 1,
                "topic_id": 1,
                "mood": 1,
                "learned": 1,
                "challenges": 1,
                "leetcode_count": 1,
                "leetcode_difficulty": 1,
                "leetcode_problem": 1,
                "lc_problems": 1,
            },
        )
    ]

    total_hours = round(sum(float(log.get("hours", 0) or 0) for log in raw_logs), 1)
    week_logs = [log for log in raw_logs if int(log.get("week", 0) or 0) == current_week]
    month_logs = [
        log
        for log in raw_logs
        if month_start_week <= int(log.get("week", 0) or 0) <= month_end_week
    ]

    week_hours = round(sum(float(log.get("hours", 0) or 0) for log in week_logs), 1)
    month_hours = round(sum(float(log.get("hours", 0) or 0) for log in month_logs), 1)

    by_track = {}
    for track in TRACKS:
        track_total = round(
            sum(float(log.get("hours", 0) or 0) for log in raw_logs if log.get("track") == track),
            1,
        )
        week_track = round(
            sum(float(log.get("hours", 0) or 0) for log in week_logs if log.get("track") == track),
            1,
        )
        month_track = round(
            sum(float(log.get("hours", 0) or 0) for log in month_logs if log.get("track") == track),
            1,
        )
        week_target = target_by_track.get(track, 0)
        month_target = round(
            sum(target_by_week[week]["targets"].get(track, 0) for week in range(month_start_week, month_end_week + 1)),
            1,
        )
        total_target = round(
            sum(target_by_week[week]["targets"].get(track, 0) for week in range(1, duration_weeks + 1)),
            1,
        )
        by_track[track] = {
            "hours": track_total,
            "week_hours": week_track,
            "week_target": week_target,
            "week_percent": pct(week_track, week_target),
            "month_hours": month_track,
            "month_target": month_target,
            "month_percent": pct(month_track, month_target),
            "total_target": total_target,
            "total_percent": pct(track_total, total_target),
        }

    weekly: dict = {}
    for week in range(1, duration_weeks + 1):
        weekly[week] = {
            "week": week,
            "month": ((week - 1) // 4) + 1,
            "hours": 0.0,
            "target": target_by_week[week]["base_total_hours"],
            "track_targets": target_by_week[week]["targets"],
            "percent": 0,
            "logs": 0,
            "by_track": {track: 0.0 for track in TRACKS},
        }

    monthly = defaultdict(lambda: {
        "month": 0,
        "hours": 0.0,
        "target": 0.0,
        "percent": 0,
        "logs": 0,
        "by_track": {track: 0.0 for track in TRACKS},
    })
    topic_hours = defaultdict(float)
    leetcode = {"total": 0, "easy": 0, "medium": 0, "hard": 0, "this_week": 0, "this_month": 0}

    for log in raw_logs:
        week = int(log.get("week", 0) or 0)
        if week < 1:
            continue
        month = ((week - 1) // 4) + 1
        hours = float(log.get("hours", 0) or 0)
        track = log.get("track")

        if week not in weekly:
            _tw = target_by_week.get(week, {})
            weekly[week] = {
                "week": week,
                "month": month,
                "hours": 0.0,
                "target": _tw.get("base_total_hours", weekly_total_for_week(week)),
                "track_targets": _tw.get("targets", scaled_targets_for_week(week)),
                "percent": 0,
                "logs": 0,
                "by_track": {t: 0.0 for t in TRACKS},
            }
        weekly[week]["hours"] = round(weekly[week]["hours"] + hours, 1)
        weekly[week]["logs"] += 1
        if track in weekly[week]["by_track"]:
            weekly[week]["by_track"][track] = round(weekly[week]["by_track"][track] + hours, 1)

        monthly[month]["month"] = month
        monthly[month]["hours"] = round(monthly[month]["hours"] + hours, 1)
        monthly[month]["logs"] += 1
        if track in monthly[month]["by_track"]:
            monthly[month]["by_track"][track] = round(monthly[month]["by_track"][track] + hours, 1)

        if log.get("topic_id"):
            topic_hours[log["topic_id"]] = round(topic_hours[log["topic_id"]] + hours, 1)

        lc_probs = log.get("lc_problems") or []
        if lc_probs:
            count = len(lc_probs)
            leetcode["total"] += count
            for prob in lc_probs:
                diff = prob.get("difficulty") if isinstance(prob, dict) else ""
                if diff in ("easy", "medium", "hard"):
                    leetcode[diff] += 1
            if week == current_week:
                leetcode["this_week"] += count
            if month_start_week <= week <= month_end_week:
                leetcode["this_month"] += count
        else:
            count = int(log.get("leetcode_count", 0) or 0)
            if count > 0:
                leetcode["total"] += count
                difficulty = log.get("leetcode_difficulty") or ""
                if difficulty in ("easy", "medium", "hard"):
                    leetcode[difficulty] += count
                if week == current_week:
                    leetcode["this_week"] += count
                if month_start_week <= week <= month_end_week:
                    leetcode["this_month"] += count

    for item in weekly.values():
        item["percent"] = pct(item["hours"], item["target"])

    total_months = (duration_weeks + 3) // 4
    for month in range(1, total_months + 1):
        start_week = ((month - 1) * 4) + 1
        end_week = min(duration_weeks, month * 4)
        month_target = round(
            sum(
                target_by_week.get(
                    week,
                    {"base_total_hours": weekly_total_for_week(week)},
                )["base_total_hours"]
                for week in range(start_week, end_week + 1)
            ),
            1,
        )
        monthly[month]["month"] = month
        monthly[month]["target"] = month_target
        monthly[month]["percent"] = pct(monthly[month]["hours"], month_target)
        monthly[month]["by_track"] = monthly[month].get(
            "by_track",
            {track: 0.0 for track in TRACKS},
        )

    topic_progress_docs = await progress_col.find({}, {"_id": 0}).to_list(None)
    topic_progress = {
        doc["topic_id"]: {
            "completed": bool(doc.get("completed")),
            "completed_at": doc.get("completed_at"),
        }
        for doc in topic_progress_docs
    }
    completed_topic_ids = {
        doc["topic_id"] for doc in topic_progress_docs if doc.get("completed")
    }

    topic_summary = {
        "total": 0,
        "completed": 0,
        "percent": 0,
        "by_week": [],
        "by_month": [],
        "by_track": {track: {"total": 0, "completed": 0, "percent": 0} for track in ("sd", "python", "ai")},
    }
    topic_week_map = {
        week: {
            "week": week,
            "month": ((week - 1) // 4) + 1,
            "total": 0,
            "completed": 0,
            "percent": 0,
        }
        for week in range(1, duration_weeks + 1)
    }
    topic_month_map = defaultdict(lambda: {"month": 0, "total": 0, "completed": 0, "percent": 0})
    curriculum_docs = await db()["curriculum"].find(
        {"week": {"$lte": duration_weeks}},
        {"_id": 0, "track": 1, "week": 1, "month": 1, "topics": 1},
    ).to_list(None)
    for doc in curriculum_docs:
        track = doc.get("track")
        week = int(doc.get("week", 0) or 0)
        month = int(doc.get("month") or (((week - 1) // 4) + 1))
        for topic in doc.get("topics", []):
            topic_id = topic.get("id") if isinstance(topic, dict) else None
            if not topic_id:
                continue
            is_completed = topic_id in completed_topic_ids
            topic_summary["total"] += 1
            if is_completed:
                topic_summary["completed"] += 1
            if track in topic_summary["by_track"]:
                topic_summary["by_track"][track]["total"] += 1
                if is_completed:
                    topic_summary["by_track"][track]["completed"] += 1
            if week in topic_week_map:
                topic_week_map[week]["total"] += 1
                if is_completed:
                    topic_week_map[week]["completed"] += 1
            topic_month_map[month]["month"] = month
            topic_month_map[month]["total"] += 1
            if is_completed:
                topic_month_map[month]["completed"] += 1

    topic_summary["percent"] = pct(topic_summary["completed"], topic_summary["total"])
    for data in topic_summary["by_track"].values():
        data["percent"] = pct(data["completed"], data["total"])
    for data in topic_week_map.values():
        data["percent"] = pct(data["completed"], data["total"])
    for data in topic_month_map.values():
        data["percent"] = pct(data["completed"], data["total"])
    topic_summary["by_week"] = sorted(topic_week_map.values(), key=lambda x: x["week"])
    topic_summary["by_month"] = sorted(topic_month_map.values(), key=lambda x: x["month"])

    recent_cursor = logs_col.find({}).sort("date", -1).limit(5)
    recent_logs = [serialize(doc) async for doc in recent_cursor]

    study_dates = sorted({log["date"] for log in raw_logs if log.get("date")}, reverse=True)
    logged_dates = {date.fromisoformat(d_str) for d_str in study_dates}
    streak = 0
    study_days = cfg.get("study_days", [1, 2, 3, 4, 5, 6])
    freeze_dates = {date.fromisoformat(d) for d in cfg.get("streak_freeze", [])}
    if logged_dates:
        today = date.today()
        check_date = today
        earliest_log_date = min(logged_dates)
        while check_date >= earliest_log_date:
            weekday = check_date.isoweekday() # 1=Mon ... 7=Sun
            is_study_day = weekday in study_days
            is_freeze_day = check_date in freeze_dates
            if check_date in logged_dates:
                streak += 1
                check_date -= timedelta(days=1)
            else:
                if check_date == today:
                    check_date -= timedelta(days=1)
                elif is_freeze_day:
                    check_date -= timedelta(days=1)
                elif is_study_day:
                    break
                else:
                    check_date -= timedelta(days=1)

    best_day = max(raw_logs, key=lambda x: x.get("hours", 0), default=None)
    leetcode["weekly_goal"] = weekly_leetcode_goal
    leetcode["week_percent"] = pct(leetcode["this_week"], weekly_leetcode_goal)
    leetcode["monthly_goal"] = weekly_leetcode_goal * (month_end_week - month_start_week + 1)
    leetcode["month_percent"] = pct(leetcode["this_month"], leetcode["monthly_goal"])
    leetcode["total_goal"] = weekly_leetcode_goal * duration_weeks
    leetcode["total_percent"] = pct(leetcode["total"], leetcode["total_goal"])
    leetcode["difficulty_targets"] = leetcode_difficulty_targets

    return {
        "total_logs": total_logs,
        "total_hours": total_hours,
        "total_target_hours": total_target_hours,
        "total_percent": pct(total_hours, total_target_hours),
        "current_week": current_week,
        "weekly_goal": weekly_goal,
        "week_hours": week_hours,
        "week_percent": pct(week_hours, weekly_goal),
        "week_remaining": round(max(0, weekly_goal - week_hours), 1),
        "current_month": current_month,
        "month_hours": month_hours,
        "month_target_hours": month_target_hours,
        "month_percent": pct(month_hours, month_target_hours),
        "by_track": by_track,
        "target_by_track": target_by_track,
        "recent_logs": recent_logs,
        "weekly_breakdown": sorted(weekly.values(), key=lambda x: x["week"]),
        "monthly_breakdown": sorted(monthly.values(), key=lambda x: x["month"]),
        "topic_hours": dict(topic_hours),
        "topic_progress": topic_progress,
        "topic_summary": topic_summary,
        "leetcode": leetcode,
        "streak": streak,
        "best_day": best_day,
    }
