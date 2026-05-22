import math

# Fixed track allocations as fraction of total hours
FIXED_ALLOC = {
    "projects":   0.15,
    "python":     0.10,
    "ai":         0.20,
    "behavioral": 0.05,
}
DSA_SD_POOL = 0.50  # remaining 50% split between DSA and SD


def get_current_month(week: int) -> int:
    return ((week - 1) // 4) + 1


def dsa_difficulty_split(month: int) -> dict:
    """Adjusted curve for learner with some prior DSA knowledge.
    Starts with warmup easy but also medium/hard from day 1.
    Month 1: 60/35/5 → Month 6+: 20/50/30"""
    t = min(1.0, (month - 1) / 5.0)
    return {
        "easy":   round(0.60 - 0.40 * t, 3),
        "medium": round(0.35 + 0.15 * t, 3),
        "hard":   round(0.05 + 0.25 * t, 3),
    }


def sd_difficulty_split(month: int) -> dict:
    if month <= 3:
        return {"easy": 0.50, "medium": 0.40, "hard": 0.10}
    elif month <= 6:
        return {"easy": 0.30, "medium": 0.50, "hard": 0.20}
    else:
        return {"easy": 0.20, "medium": 0.45, "hard": 0.35}


def lc_time_minutes(month: int) -> dict:
    if month <= 3:
        return {"easy": 30, "medium": 60, "hard": 120}
    elif month <= 6:
        return {"easy": 20, "medium": 40, "hard": 70}
    else:
        return {"easy": 15, "medium": 30, "hard": 45}


def sd_time_minutes(month: int) -> dict:
    if month <= 3:
        return {"easy": 60, "medium": 120, "hard": 180}
    elif month <= 6:
        return {"easy": 45, "medium": 90, "hard": 135}
    else:
        return {"easy": 30, "medium": 60, "hard": 90}


def get_lc_caps(duration_weeks: int) -> dict:
    """LC problem caps scaled proportionally from the 52-week baseline (200 total)."""
    ratio = duration_weeks / 52
    return {
        "total":  round(200 * ratio),
        "easy":   round(85  * ratio),
        "medium": round(95  * ratio),
        "hard":   round(20  * ratio),
    }


def get_sd_cap(duration_weeks: int) -> int:
    """SD design cap scaled proportionally from 52-week baseline (40 total)."""
    return round(40 * duration_weeks / 52)


def compute_lc_problems(total_hours: float, duration_weeks: int) -> dict:
    """Distribute LC hours month-by-month using phase difficulty + time estimates."""
    total_months = max(1, duration_weeks // 4)
    hours_per_month = total_hours / total_months
    easy_acc = medium_acc = hard_acc = 0.0

    for month in range(1, total_months + 1):
        split = dsa_difficulty_split(month)
        times = lc_time_minutes(month)
        easy_acc   += (hours_per_month * split["easy"]   * 60) / times["easy"]
        medium_acc += (hours_per_month * split["medium"] * 60) / times["medium"]
        hard_acc   += (hours_per_month * split["hard"]   * 60) / times["hard"]

    caps = get_lc_caps(duration_weeks)
    easy_acc   = min(easy_acc,   caps["easy"])
    medium_acc = min(medium_acc, caps["medium"])
    hard_acc   = min(hard_acc,   caps["hard"])

    return {
        "total":  round(easy_acc + medium_acc + hard_acc),
        "easy":   round(easy_acc),
        "medium": round(medium_acc),
        "hard":   round(hard_acc),
    }


def compute_sd_designs(total_hours: float, duration_weeks: int) -> dict:
    """Distribute SD hours month-by-month using phase difficulty + time estimates."""
    total_months = max(1, duration_weeks // 4)
    hours_per_month = total_hours / total_months
    easy_acc = medium_acc = hard_acc = 0.0

    for month in range(1, total_months + 1):
        split = sd_difficulty_split(month)
        times = sd_time_minutes(month)
        easy_acc   += (hours_per_month * split["easy"]   * 60) / times["easy"]
        medium_acc += (hours_per_month * split["medium"] * 60) / times["medium"]
        hard_acc   += (hours_per_month * split["hard"]   * 60) / times["hard"]

    total = easy_acc + medium_acc + hard_acc
    cap = get_sd_cap(duration_weeks)
    if total > cap:
        scale = cap / total
        easy_acc   *= scale
        medium_acc *= scale
        hard_acc   *= scale

    return {
        "total":  round(easy_acc + medium_acc + hard_acc),
        "easy":   round(easy_acc),
        "medium": round(medium_acc),
        "hard":   round(hard_acc),
    }


def compute_feasibility(total_hours: float, duration_weeks: int, dsa_ratio: float = 0.40) -> dict:
    """Full feasibility calculator: hours → projected counts for all 6 tracks."""
    project_hours    = total_hours * FIXED_ALLOC["projects"]
    python_hours     = total_hours * FIXED_ALLOC["python"]
    ai_hours         = total_hours * FIXED_ALLOC["ai"]
    behavioral_hours = total_hours * FIXED_ALLOC["behavioral"]
    dsa_hours        = total_hours * DSA_SD_POOL * dsa_ratio
    sd_hours         = total_hours * DSA_SD_POOL * (1 - dsa_ratio)

    lc = compute_lc_problems(dsa_hours, duration_weeks)
    sd = compute_sd_designs(sd_hours, duration_weeks)

    return {
        "hours": {
            "total":      round(total_hours, 1),
            "projects":   round(project_hours, 1),
            "python":     round(python_hours, 1),
            "ai":         round(ai_hours, 1),
            "behavioral": round(behavioral_hours, 1),
            "dsa":        round(dsa_hours, 1),
            "sd":         round(sd_hours, 1),
        },
        "counts": {
            "projects":           int(project_hours / 10),
            "python_topics":      int(python_hours / 1.5),
            "ai_topics":          int(ai_hours / 1.5),
            "behavioral_stories": int(behavioral_hours / 0.75),
            "lc_problems":        lc,
            "sd_designs":         sd,
        },
        "caps": {
            "lc": get_lc_caps(duration_weeks),
            "sd": get_sd_cap(duration_weeks),
        },
    }


def compute_weekly_targets(
    total_hours: float,
    duration_weeks: int,
    current_week: int,
    dsa_ratio: float = 0.40,
) -> dict:
    """Auto-planner targets for a given week using the progressive difficulty curve."""
    month = get_current_month(current_week)

    dsa_weekly  = (total_hours * DSA_SD_POOL * dsa_ratio)       / duration_weeks
    sd_weekly   = (total_hours * DSA_SD_POOL * (1 - dsa_ratio)) / duration_weeks

    dsa_split = dsa_difficulty_split(month)
    sd_split  = sd_difficulty_split(month)
    lc_t      = lc_time_minutes(month)
    sd_t      = sd_time_minutes(month)

    lc_easy   = math.floor((dsa_weekly * dsa_split["easy"]   * 60) / lc_t["easy"])
    lc_medium = math.floor((dsa_weekly * dsa_split["medium"] * 60) / lc_t["medium"])
    lc_hard   = math.floor((dsa_weekly * dsa_split["hard"]   * 60) / lc_t["hard"])
    sd_easy   = math.floor((sd_weekly  * sd_split["easy"]    * 60) / sd_t["easy"])
    sd_medium = math.floor((sd_weekly  * sd_split["medium"]  * 60) / sd_t["medium"])
    sd_hard   = math.floor((sd_weekly  * sd_split["hard"]    * 60) / sd_t["hard"])

    return {
        "week":  current_week,
        "month": month,
        "hours": {
            "dsa":        round(dsa_weekly, 1),
            "sd":         round(sd_weekly, 1),
            "python":     round(total_hours * FIXED_ALLOC["python"]     / duration_weeks, 1),
            "ai":         round(total_hours * FIXED_ALLOC["ai"]         / duration_weeks, 1),
            "behavioral": round(total_hours * FIXED_ALLOC["behavioral"] / duration_weeks, 1),
            "projects":   round(total_hours * FIXED_ALLOC["projects"]   / duration_weeks, 1),
        },
        "dsa": {
            "easy":   lc_easy,
            "medium": lc_medium,
            "hard":   lc_hard,
            "total":  lc_easy + lc_medium + lc_hard,
            "split":  dsa_split,
        },
        "sd": {
            "easy":   sd_easy,
            "medium": sd_medium,
            "hard":   sd_hard,
            "total":  sd_easy + sd_medium + sd_hard,
            "split":  sd_split,
        },
    }
