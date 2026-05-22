from fastapi import APIRouter

from database import db

router = APIRouter()

LC_PATTERNS = [
    'Two Pointers', 'Sliding Window', 'Binary Search', 'BFS', 'DFS',
    'Dynamic Programming', 'Backtracking', 'Stack', 'Queue', 'Heap',
    'Hash Map', 'Tree Traversal', 'Linked List', 'Graph',
    'Greedy', 'Math / Bit', 'Sorting', 'Other',
]


@router.get("/api/lc-patterns")
async def get_lc_patterns():
    docs = await db()["lc_patterns"].find({}, {"_id": 0}).to_list(None)
    by_name = {d["pattern"]: d for d in docs}
    result = []
    for p in LC_PATTERNS:
        result.append(by_name.get(p, {"pattern": p, "solved": 0, "struggled": 0, "revisit": 0, "notes": ""}))
    return result


@router.post("/api/lc-patterns")
async def upsert_lc_pattern(payload: dict):
    pattern = payload.get("pattern", "").strip()
    if not pattern:
        return {"error": "pattern required"}
    update_fields = {k: v for k, v in payload.items() if k != "pattern"}
    await db()["lc_patterns"].update_one(
        {"pattern": pattern},
        {"$set": update_fields},
        upsert=True,
    )
    doc = await db()["lc_patterns"].find_one({"pattern": pattern}, {"_id": 0})
    return doc
