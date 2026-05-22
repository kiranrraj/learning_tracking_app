BASE_WEEKLY_HOURS = 33.0

BASE_TARGETS = {
    "sd": 9.0,
    "leetcode": 9.0,
    "python": 5.0,
    "ai": 10.0,
}

TARGET_REASON = (
    "1-year / 1750-hour plan. Sunday always free. "
    "Weeks 1-4 ramp at 28h (5 python, 8 ai, 7 sd, 8 dsa). "
    "Weeks 5-20 steady at 33h (5 python, 10 ai, 9 sd, 9 dsa). "
    "Weeks 21-52 peak at 35h (4 python, 12 ai, 10 sd, 9 dsa). "
    "Schedule: Mon-Fri 4-5h, Saturday 6h, Sunday free."
)


def weekly_total_for_week(week: int) -> float:
    if week <= 4:
        return 28.0
    if week <= 20:
        return 33.0
    return 35.0


def scaled_targets_for_week(week: int) -> dict:
    if week <= 4:
        return {"python": 5.0, "ai": 8.0, "sd": 7.0, "leetcode": 8.0}
    if week <= 20:
        return {"python": 5.0, "ai": 10.0, "sd": 9.0, "leetcode": 9.0}
    return {"python": 4.0, "ai": 12.0, "sd": 10.0, "leetcode": 9.0}


def build_hour_targets(total_weeks: int = 52) -> list[dict]:
    return [
        {
            "week": week,
            "month": ((week - 1) // 4) + 1,
            "base_total_hours": weekly_total_for_week(week),
            "targets": scaled_targets_for_week(week),
            "schedule": (
                "Mon-Fri: 3-4h/day, Sat: 5h, Sun: free"
                if week <= 4
                else (
                    "Mon-Fri: 4h/day, Sat: 6h, Sun: free"
                    if week <= 20
                    else "Mon-Fri: 4-5h/day, Sat: 6h, Sun: free"
                )
            ),
            "reason": TARGET_REASON,
        }
        for week in range(1, total_weeks + 1)
    ]
