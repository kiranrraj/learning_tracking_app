# LearnTrack — Journey Design Specification
> Last updated: 2026-05-16 (Phase 1 implemented)

---

## 1. Philosophy

The app must **get harder over time**. A learner who spends month 1 on easy problems and month 6 on hard ones is following the natural competence curve. Every number in this spec enforces that curve automatically — the learner never has to think about difficulty scheduling.

---

## 2. Time Allocation — 6 Tracks (FINALIZED)

Total hours = `duration_weeks × weekly_hours_goal`

| Track | Allocation | Notes |
|---|---|---|
| Projects | **15% fixed** | ~10h each, complex portfolio pieces |
| Python | **10% fixed** | Intermediate start — skip basics |
| AI / ML | **20% fixed** | LLMs, RAG, applied AI — key market differentiator |
| Behavioral | **5% fixed** | ~48 STAR stories @ 45 min each |
| DSA (LeetCode) | **50% × dsa_ratio** | Default dsa_ratio = 0.40 → 20% of total |
| System Design | **50% × (1 − dsa_ratio)** | Default → 30% of total |

**Rule:** Projects + Python + AI + Behavioral = 50% fixed. DSA + SD share the remaining 50%, split by `dsa_ratio` (0.0–1.0). Default 0.40 gives DSA 20% / SD 30%.

### Example: 9 months × 20h/week = 720h total
- Projects: 108h → 10 projects
- Python: 72h → 48 topics
- AI/ML: 144h → 96 topics
- Behavioral: 36h → 48 STAR stories
- DSA: 144h → ~139 LC problems
- SD: 216h → ~28 designs

---

## 3. Content Caps (scale with journey duration)

Caps are proportional to the 52-week baseline — a shorter journey gets a smaller cap.

| Content | 52-week baseline | Formula |
|---|---|---|
| LeetCode total | 200 | `round(200 × weeks / 52)` |
| LC easy | 85 | `round(85 × weeks / 52)` |
| LC medium | 95 | `round(95 × weeks / 52)` |
| LC hard | 20 | `round(20 × weeks / 52)` |
| System Design | 40 | `round(40 × weeks / 52)` |
| Projects | uncapped | ~10h each |

### Example caps for 36 weeks (9 months)
- LC: 138 total (59E / 66M / 14H)
- SD: 28 designs

---

## 4. Goal Presets

Each preset defines the 4-track split as % of the 80% non-project pool.

| Preset | Python | AI | SD | DSA |
|---|---|---|---|---|
| DSA Focus | 10% | 20% | 30% | **40%** → capped to 30% → redistribute |
| SD Focus | 10% | 25% | **45%** → capped to 35% → redistribute |
| DSA + SD | 10% | 25% | 35% | 30% |
| FAANG Full Prep | 10% | 22% | 33% | 30% |
| AI / ML Engineer | 15% | 35% | 25% | 25% |
| AI Product Builder | 20% | 35% | 25% | 20% |
| Python + AI | 20% | 35% | 30% | 15% |
| Balanced | 15% | 28% | 28% | 29% |

> All rows sum to 100% within the 80% pool. Caps are enforced before display — any overflow is redistributed proportionally to other tracks.

---

## 5. Basics Reservation

These weeks are **always allocated at the start** of each track, regardless of goal or journey length. They cannot be cut even when shortening the journey.

| Track | Reserved weeks | Content |
|---|---|---|
| Python | 1 week | Syntax refresh, data structures, OOP |
| System Design | 1–2 weeks | Networking, databases, CAP theorem fundamentals |
| AI / ML | 2 weeks | Math foundations (linear algebra, probability, calculus review) |
| DSA | 0 weeks | Dive straight into problems (arrays, hashmaps, two pointers) |

---

## 6. DSA Difficulty Progression (FINALIZED)

**Adjusted curve for learner with some prior DSA knowledge. Warmup easy in month 1, but medium and a few hard problems present from the start.**

Formula:
```
t = clamp((current_month - 1) / 5.0, 0.0, 1.0)
easy_pct   = 0.60 - (0.40 × t)   →  60% at month 1, 20% at month 6+
medium_pct = 0.35 + (0.15 × t)   →  35% at month 1, 50% at month 6+
hard_pct   = 0.05 + (0.25 × t)   →   5% at month 1, 30% at month 6+
```

| Month | Easy | Medium | Hard |
|---|---|---|---|
| 1 | 60% | 35% | 5% |
| 2 | 52% | 38% | 10% |
| 3 | 44% | 41% | 15% |
| 4 | 36% | 44% | 20% |
| 5 | 28% | 47% | 25% |
| 6+ | 20% | 50% | 30% |

---

## 7. System Design Difficulty Progression

**3-phase stepped model.**

| Phase | Easy | Medium | Hard |
|---|---|---|---|
| Months 1–3 | 50% | 40% | 10% |
| Months 4–6 | 30% | 50% | 20% |
| Month 7+ | 20% | 45% | 35% |

---

## 8. Time Estimates Per Unit (Phase-Based)

Both DSA and SD use the same 3-phase speed curve — the learner gets faster as patterns click.

### LeetCode (minutes per problem)

| Phase | Easy | Medium | Hard |
|---|---|---|---|
| Months 1–3 | 30 min | 60 min | 120 min |
| Months 4–6 | 20 min | 40 min | 70 min |
| Month 7+ | 15 min | 30 min | 45 min |

### System Design (minutes per topic)

| Phase | Easy | Medium | Hard |
|---|---|---|---|
| Months 1–3 | 60 min | 120 min | 180 min |
| Months 4–6 | 45 min | 90 min | 135 min |
| Month 7+ | 30 min | 60 min | 90 min |

### Other tracks (flat)

| Unit | Time |
|---|---|
| Curriculum topic (AI / Python) | 1.5h |
| Project | 10h |

---

## 9. The Progressive Difficulty Algorithm

This runs on the backend whenever weekly targets are computed. Given `current_week` and `duration_weeks`:

```python
def get_current_month(week: int) -> int:
    return ((week - 1) // 4) + 1

def dsa_difficulty_split(month: int) -> dict:
    t = min(1.0, (month - 1) / 5.0)
    return {
        "easy":   round(0.75 - 0.55 * t, 3),
        "medium": round(0.25 + 0.25 * t, 3),
        "hard":   round(0.30 * t, 3),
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
```

---

## 10. Feasibility Calculator

Given journey config, compute what the learner can realistically complete.

```python
def compute_feasibility(config):
    total_hours = config.duration_weeks * config.weekly_hours_goal
    project_hours = total_hours * 0.20
    track_pool = total_hours * 0.80

    dsa_hours = track_pool * config.track_split["leetcode"]
    sd_hours  = track_pool * config.track_split["sd"]
    ai_hours  = track_pool * config.track_split["ai"]
    py_hours  = track_pool * config.track_split["python"]

    # DSA: distribute problems across weeks using phase timing
    lc_count = compute_lc_problems(dsa_hours, config.duration_weeks)
    lc_count = min(lc_count, 200)  # hard cap

    # SD: distribute designs across weeks using phase timing
    sd_count = compute_sd_designs(sd_hours, config.duration_weeks)
    sd_count = min(sd_count, 40)   # hard cap

    # AI and Python: flat topic rate
    ai_topics = int(ai_hours / 1.5)
    py_topics = int(py_hours / 1.5)

    # Projects
    project_count = int(project_hours / 10)

    return {
        "lc_problems": lc_count,        # capped at 200
        "sd_designs": sd_count,          # capped at 40
        "ai_topics": ai_topics,
        "python_topics": py_topics,
        "projects": project_count,
        "surplus_dsa_hours": max(0, dsa_hours - compute_lc_hours_needed(200, config.duration_weeks)),
        "surplus_sd_hours":  max(0, sd_hours  - compute_sd_hours_needed(40,  config.duration_weeks)),
    }
```

**`compute_lc_problems(hours, weeks)`** — iterates month by month:
- Each month gets `hours / total_months` DSA hours
- Applies phase difficulty split + phase time estimates for that month
- Sums easy/medium/hard problems that fit, respects 85/95/20 caps

---

## 11. JourneyConfig Model (FINALIZED)

```python
class JourneyConfig(BaseModel):
    start_date: str
    weekly_hours_goal: float
    duration_weeks: int = 36

    # Legacy LC fields kept for backward compat with stats display
    weekly_leetcode_goal: int = 7
    leetcode_easy_goal: int = 0
    leetcode_medium_goal: int = 0
    leetcode_hard_goal: int = 0

    # Allocation: fraction of the 50% DSA+SD pool that goes to DSA (0.0–1.0)
    # 0.40 = DSA 20% of total / SD 30% of total (recommended for 4yr exp)
    dsa_ratio: float = 0.40

    # Study schedule: 1=Mon … 7=Sun. Non-study days don't count as missed.
    study_days: list = [1, 2, 3, 4, 5, 6]
```

---

## 12. Settings Page Flow

1. **Pick goal preset** → auto-fills track split
2. **Adjust split sliders** (caps enforced live, must sum to 80% of total)
3. **Set level per track** — Beginner / Intermediate / Skip basics
4. **Pick study days** — toggle Mon–Sun
5. **Live feasibility panel** updates as you change anything:

```
780h total (9 months × 20h/wk)

  Projects    156h  →  15 projects
  DSA         187h  →  ~168 problems  (cap: 200) ✓
  System Design 218h → 38 designs     (cap: 40)  ✓
  AI / ML     156h  →  104 topics
  Python       63h  →  42 topics

  Pace needed: 20h/week  ·  You are on track.
```

---

## 13. Weekly Assignment (Auto-Planner)

Each week the system computes recommended targets:

```
current_month = get_current_month(current_week)
dsa_split = dsa_difficulty_split(current_month)
sd_split  = sd_difficulty_split(current_month)

weekly_dsa_hours = total_dsa_hours / duration_weeks
→ easy_problems  = floor(weekly_dsa_hours × dsa_split.easy   / lc_time.easy_h)
→ medium_problems = floor(weekly_dsa_hours × dsa_split.medium / lc_time.medium_h)
→ hard_problems  = floor(weekly_dsa_hours × dsa_split.hard   / lc_time.hard_h)

weekly_sd_hours = total_sd_hours / duration_weeks
→ easy_designs  = ...
→ medium_designs = ...
→ hard_designs  = ...
```

These auto-fill the weekly planner defaults. The learner can override but the system shows a warning if they move away from the prescribed difficulty curve.

---

## 14. Implementation Status

### Phase 1 — Backend (COMPLETE)
- [x] `backend/journey_algo.py` — all algorithm functions
- [x] `JourneyConfig` extended: `dsa_ratio`, `study_days`
- [x] `LogEntry.track` includes `"behavioral"`
- [x] `POST /api/journey/feasibility` endpoint
- [x] `GET /api/journey/weekly-targets?week=N` endpoint

### Phase 2 — Settings UI (pending)
- [ ] DSA/SD ratio slider (single slider, 0–100% to DSA)
- [ ] Study days picker (Mon–Sun toggles)
- [ ] Live feasibility panel (calls `/api/journey/feasibility` on change)
- [ ] Progressive difficulty chart for DSA and SD

### Phase 3 — Weekly Planner Auto-Defaults (pending)
- [ ] Auto-fill planner from `/api/journey/weekly-targets`
- [ ] Warning when user deviates from difficulty curve

### Phase 4 — Study Days + Streak (pending)
- [ ] Streak only counts missed study days (respects `study_days`)
- [ ] `/api/journey` response includes `study_days`, `missed_study_days_this_week`

### Phase 5 — Behavioral Track (pending)
- [ ] Behavioral curriculum content (STAR story templates, question bank)
- [ ] Tag SD curriculum topics with easy/medium/hard difficulty
