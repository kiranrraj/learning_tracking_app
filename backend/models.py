from pydantic import BaseModel, Field
from typing import Literal


class LogResource(BaseModel):
    title: str
    url: str = ""
    type: str = "link"
    notes: str = ""


class LCProblem(BaseModel):
    name: str
    difficulty: Literal["easy", "medium", "hard"] = "medium"
    pattern: str = ""
    status: Literal["solved", "struggled", "revisit"] = "solved"


class LogEntry(BaseModel):
    date: str
    track: Literal["python", "ai", "sd", "leetcode", "behavioral"]
    week: int = 1
    topic: str
    topic_id: str | None = None
    learned: str
    challenges: str = ""
    mood: str = ""
    hours: float = Field(gt=0)
    leetcode_count: int = 0
    leetcode_difficulty: Literal["", "easy", "medium", "hard"] = ""
    leetcode_problem: str = ""
    confidence: int = 0  # 0 = not rated, 1–5
    lc_problems: list[LCProblem] = Field(default_factory=list)
    resources: list[LogResource] = Field(default_factory=list)


class WeekStatus(BaseModel):
    track: str
    week: int
    completed: bool


class JourneyConfig(BaseModel):
    start_date: str        # YYYY-MM-DD
    weekly_hours_goal: float
    duration_weeks: int = 36
    weekly_leetcode_goal: int = 7
    leetcode_easy_goal: int = 0
    leetcode_medium_goal: int = 0
    leetcode_hard_goal: int = 0
    # Allocation: DSA share of the 50% DSA+SD pool (0.0–1.0). Default 0.40 = DSA 20% / SD 30%.
    dsa_ratio: float = 0.40
    # Days of the week the user plans to study: 1=Mon … 7=Sun
    study_days: list = [1, 2, 3, 4, 5, 6]
    # Dates on which the streak is frozen (e.g., traveling or sick) YYYY-MM-DD
    streak_freeze: list[str] = Field(default_factory=list)


class LogUpdate(BaseModel):
    date: str | None = None
    track: str | None = None
    week: int | None = None
    topic: str | None = None
    topic_id: str | None = None
    learned: str | None = None
    challenges: str | None = None
    mood: str | None = None
    hours: float | None = None
    leetcode_count: int | None = None
    leetcode_difficulty: Literal["", "easy", "medium", "hard"] | None = None
    leetcode_problem: str | None = None
    confidence: int | None = None
    lc_problems: list[LCProblem] | None = None
    resources: list[LogResource] | None = None


class WeeklyReview(BaseModel):
    date: str        # YYYY-MM-DD (typically Sunday)
    week: int = 0
    went_well: str = ""
    unclear: str = ""
    goals: str = ""


class TopicProgress(BaseModel):
    topic_id: str
    track: str
    week: int
    completed: bool


class TopicNote(BaseModel):
    topic_id: str
    track: str
    week: int
    note: str = ""
    mastery: str = ""  # '' | 'draft' | 'understood' | 'can_explain'
    flagged: bool = False


class WeeklyPlan(BaseModel):
    week: int
    python: float = 0
    ai: float = 0
    sd: float = 0
    leetcode: float = 0
    python_focus: str = ""
    ai_focus: str = ""
    sd_focus: str = ""
    leetcode_focus: str = ""


class Milestone(BaseModel):
    month: int
    goal: str = ""
    completed: bool = False


class ResourceEntry(BaseModel):
    title: str
    url: str = ""
    type: str = "link"
    track: str = ""
    week: int | None = None
    topic_id: str | None = None
    notes: str = ""
    source: str = "manual"
