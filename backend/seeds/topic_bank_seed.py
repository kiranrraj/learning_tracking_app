TOPIC_BANK_VERSION = "job-ready-topic-bank-v2"


def topic(
    lane: str,
    category: str,
    title: str,
    difficulty: str,
    estimated_hours: float,
    summary: str,
    acceptance: list[str],
    note_prompt: str,
    tags: list[str],
    order: int,
    source: str = "seed",
    prerequisites: list[str] | None = None,
    study_steps: list[str] | None = None,
    common_mistakes: list[str] | None = None,
    interview_questions: list[str] | None = None,
    resources: list[str] | None = None,
) -> dict:
    slug = (
        title.lower()
        .replace("&", "and")
        .replace("/", " ")
        .replace("-", " ")
        .replace("(", "")
        .replace(")", "")
    )
    slug = "-".join(part for part in slug.split() if part)
    return {
        "id": f"{lane}-{order:03d}-{slug}",
        "lane": lane,
        "category": category,
        "title": title,
        "difficulty": difficulty,
        "estimated_hours": estimated_hours,
        "summary": summary,
        "prerequisites": prerequisites or [],
        "study_steps": study_steps or [
            "Read or watch one focused explanation.",
            "Implement or design the idea from scratch.",
            "Write notes in your own words.",
            "Create one interview-style explanation.",
        ],
        "acceptance": acceptance,
        "deliverables": acceptance,
        "common_mistakes": common_mistakes or [
            "Copying an answer without explaining the trade-off.",
            "Skipping edge cases and failure modes.",
            "Not writing down the pattern signal for future review.",
        ],
        "interview_questions": interview_questions or [
            f"Explain {title} to an interviewer in two minutes.",
            "What is the main trade-off?",
            "How would you test this?",
        ],
        "note_prompt": note_prompt,
        "tags": tags,
        "resources": resources or [],
        "order": order,
        "source": source,
    }


PYTHON_TOPICS = [
    topic("python", "core", "Python Basics Sprint", "easy", 3, "One-week refresh of syntax, control flow, functions, files, exceptions, and OOP.", ["Write scripts using functions, files, classes, and exceptions.", "Add pytest tests for normal and edge cases.", "Write a short README with run commands."], "What Python basics still slow you down?", ["python", "basics", "testing"], 1),
    topic("python", "core", "Data Structures in Python", "medium", 4, "Use lists, dicts, sets, tuples, heaps, queues, and dataclasses with complexity awareness.", ["Implement common operations.", "Explain time and space complexity.", "Use the right structure in 5 small exercises."], "Which structure did you misuse and why?", ["python", "dsa"], 2),
    topic("python", "quality", "Testing with Pytest", "medium", 3, "Build practical unit and integration tests with fixtures and parametrization.", ["Create fixtures.", "Test failure cases.", "Run tests from command line."], "Which test would catch the most expensive bug?", ["pytest", "quality"], 3),
    topic("python", "backend", "FastAPI Fundamentals", "medium", 4, "Build typed routes, request models, response models, validation, and OpenAPI docs.", ["Create CRUD routes.", "Return correct status codes.", "Add route tests."], "What belongs in route code versus service code?", ["fastapi", "api"], 4),
    topic("python", "backend", "Async Python and Background Work", "medium", 4, "Use async, await, background tasks, and non-blocking I/O safely.", ["Explain when async helps.", "Add one background task.", "Avoid blocking calls in async routes."], "Where can async hurt this app?", ["async", "fastapi"], 5),
    topic("python", "production", "Configuration, Logging, and Errors", "medium", 3, "Use environment config, structured logs, health checks, and actionable errors.", ["Move config out of code.", "Add request/error logs.", "Create a health endpoint."], "What would help you debug this in production?", ["production", "logging"], 6),
    topic("python", "production", "Packaging and Project Structure", "medium", 3, "Organize reusable Python services with clean modules, dependencies, and scripts.", ["Create a clear module layout.", "Document setup commands.", "Remove circular imports."], "What should a new engineer understand in 10 minutes?", ["packaging", "architecture"], 7),
    topic("python", "production", "Performance and Profiling", "hard", 4, "Measure slow code before optimizing and choose caching, batching, or better data access.", ["Profile one slow path.", "Record before/after timing.", "Explain the chosen optimization."], "What did measurement prove?", ["performance", "profiling"], 8),
]


SQL_TOPICS = [
    topic("sql", "foundation", "Relational Modeling", "easy", 3, "Design tables, primary keys, foreign keys, and relationships for real workflows.", ["Draw an ERD.", "Normalize a small schema.", "Explain each relationship."], "What query must this schema serve well?", ["sql", "schema"], 1),
    topic("sql", "querying", "SQL Joins and Aggregations", "medium", 3, "Use joins, group by, having, subqueries, and CTEs to answer product questions.", ["Write 10 join queries.", "Use aggregation correctly.", "Explain duplicate rows."], "Where did row multiplication happen?", ["sql", "joins"], 2),
    topic("sql", "performance", "Indexes and Query Plans", "medium", 4, "Understand B-tree indexes, composite indexes, selectivity, and explain plans.", ["Add useful indexes.", "Compare query plans.", "Avoid over-indexing."], "Which query became faster and why?", ["sql", "indexes"], 3),
    topic("sql", "transactions", "Transactions and Isolation", "hard", 4, "Use ACID, locking, isolation levels, and transaction boundaries correctly.", ["Explain dirty/non-repeatable/phantom reads.", "Design a transaction for money-like data.", "Handle rollback."], "What race condition are you preventing?", ["sql", "transactions"], 4),
    topic("sql", "mongodb", "MongoDB Document Modeling", "medium", 3, "Model documents by access pattern and decide when to embed or reference.", ["Create a document schema.", "Add indexes.", "Explain embed/reference trade-offs."], "What query shape drives this model?", ["mongodb", "nosql"], 5),
    topic("sql", "cache", "Redis and Caching Basics", "medium", 3, "Use cache keys, TTLs, invalidation, counters, and rate-limit primitives.", ["Design cache keys.", "Pick TTLs.", "Explain invalidation."], "What stale data is acceptable?", ["redis", "cache"], 6),
]


NEETCODE_CATEGORIES = [
    ("Arrays & Hashing", 22),
    ("Two Pointers", 13),
    ("Sliding Window", 9),
    ("Stack", 14),
    ("Binary Search", 14),
    ("Linked List", 14),
    ("Trees", 23),
    ("Heap / Priority Queue", 12),
    ("Backtracking", 17),
    ("Tries", 4),
    ("Graphs", 21),
    ("Advanced Graphs", 10),
    ("1-D Dynamic Programming", 17),
    ("2-D Dynamic Programming", 16),
    ("Greedy", 14),
    ("Intervals", 7),
    ("Math & Geometry", 13),
    ("Bit Manipulation", 10),
]

NEETCODE_TOPICS = [
    topic(
        "neetcode",
        "neetcode_250",
        name,
        "mixed",
        max(2, round(count * 0.75, 1)),
        f"NeetCode 250 category with {count} problems. Solve in order, write pattern notes, and revisit misses.",
        [
            f"Complete {count} problems or the scheduled slice for this category.",
            "Write pattern recognition notes.",
            "Redo missed problems after 7-14 days.",
        ],
        "What signal tells you this pattern applies?",
        ["neetcode-250", "dsa", name.lower().replace(" ", "-")],
        idx,
        source="neetcode.io/practice/practice/neetcode250",
    )
    for idx, (name, count) in enumerate(NEETCODE_CATEGORIES, start=1)
]


DSA_TOPICS = [
    topic("dsa", "patterns", "Complexity and Pattern Recognition", "easy", 2, "Recognize common constraints and map them to brute force, hashing, sorting, two pointers, or graph patterns.", ["Explain Big-O for 10 snippets.", "Map 10 prompts to likely patterns.", "Write a mistake log."], "What constraint changed the solution?", ["complexity", "patterns"], 1),
    topic("dsa", "patterns", "Arrays, Hashing, and Prefix Sums", "easy", 4, "Use hash maps, frequency counts, prefix sums, and set membership for O(n) solutions.", ["Solve 10 problems.", "Explain collision of similar patterns.", "Write templates."], "What invariant does your map store?", ["arrays", "hashing"], 2),
    topic("dsa", "patterns", "Two Pointers and Sliding Window", "medium", 4, "Use left/right pointers for sorted data, windows, and substring/subarray constraints.", ["Solve 10 problems.", "State window invariant.", "Redo 3 missed problems."], "When does the left pointer move?", ["two-pointers", "sliding-window"], 3),
    topic("dsa", "patterns", "Trees, Graphs, BFS, and DFS", "medium", 5, "Traverse hierarchical and network-shaped data with recursion, stacks, queues, and visited sets.", ["Implement BFS and DFS.", "Solve 12 problems.", "Explain traversal order."], "What counts as visited state?", ["trees", "graphs"], 4),
    topic("dsa", "patterns", "Dynamic Programming", "hard", 6, "Define state, transition, base cases, and iteration order for 1-D and 2-D DP.", ["Solve 8 DP problems.", "Write recurrence notes.", "Compare memoization and tabulation."], "What is the state and why is it sufficient?", ["dp"], 5),
]


SYSTEM_DESIGN_HLD = [
    "Design LeetCode",
    "Design URL Shortener",
    "Design Webhook",
    "Design Google Docs",
    "Design Spotify Top K Songs",
    "Design Yelp",
    "Design Rate Limiter",
    "Design Pastebin",
    "Design Realtime Monitoring System",
    "Design Typeahead System",
    "Design a Comment System",
    "Design Twitter",
    "Design WhatsApp",
    "Design Dropbox",
    "Design YouTube",
    "Design Uber",
    "Design Google Maps",
    "Design TicketMaster",
    "Design Netflix",
]

SYSTEM_DESIGN_TOPICS = [
    topic("system_design_high", "fundamentals", "DNS, HTTP, and Client-Server Architecture", "easy", 3, "Understand request flow from browser to backend, DNS resolution, HTTP, TLS, and server responsibilities.", ["Draw the request path.", "Explain latency sources.", "List failure points."], "Where can this request fail?", ["dns", "http", "client-server"], 1),
    topic("system_design_high", "fundamentals", "Caching, CDN, Sharding, Replication, and Queues", "medium", 4, "Learn the core scaling blocks before full design prompts.", ["Explain cache invalidation.", "Compare sharding and replication.", "Design a queue-based workflow."], "Which bottleneck does each component solve?", ["cache", "cdn", "sharding", "queues"], 2),
] + [
    topic(
        "system_design_high",
        "design_prompt",
        title,
        "medium" if idx <= 10 else "hard",
        4,
        f"End-to-end high-level design prompt: {title}. Cover requirements, APIs, data model, scaling, bottlenecks, and trade-offs.",
        ["Write requirements.", "Define APIs and data model.", "Draw architecture.", "Discuss scaling and failure modes."],
        "What is the most important trade-off in this design?",
        ["hld", "system-design"],
        idx + 2,
    )
    for idx, title in enumerate(SYSTEM_DESIGN_HLD, start=1)
]


LLD_PATTERNS = [
    "Factory Method Pattern",
    "Singleton Pattern",
    "Builder Pattern",
    "Prototype Pattern",
    "Adapter Pattern",
    "Decorator Pattern",
    "Facade Pattern",
    "Strategy Pattern",
    "Observer Pattern",
    "State Pattern",
]

LLD_TOPICS = [
    topic(
        "system_design_low",
        "design_pattern",
        name,
        "medium",
        2,
        f"Implement and explain the {name} with a practical Python example and trade-offs.",
        ["Implement the pattern.", "Write one test.", "Explain when not to use it."],
        "What problem does this pattern remove?",
        ["lld", "design-patterns", "python"],
        idx,
    )
    for idx, name in enumerate(LLD_PATTERNS, start=1)
]


AI_PROBLEMS = [
    ("Gradient Descent", "medium"),
    ("Sigmoid & ReLU", "easy"),
    ("Softmax", "medium"),
    ("Cross-Entropy Loss", "medium"),
    ("Linear Regression (Forward)", "easy"),
    ("Linear Regression (Training)", "medium"),
    ("Pytorch Basics", "easy"),
    ("Layer Normalization", "medium"),
    ("Batch Normalization", "medium"),
    ("RMS Normalization", "medium"),
    ("Training Loop", "medium"),
    ("Training Diagnostics", "medium"),
    ("Dead ReLU Detector", "medium"),
    ("Digit Classifier", "medium"),
    ("Word Embeddings", "medium"),
    ("Intro to Natural Language Processing", "easy"),
    ("Sentiment Analysis", "medium"),
    ("Positional Encoding", "medium"),
    ("Self Attention", "hard"),
    ("Multi Headed Self Attention", "hard"),
    ("Transformer Block", "hard"),
    ("Tokenizer (Byte Pair Encoding)", "hard"),
    ("Build Vocabulary", "medium"),
    ("Tokenization Edge Cases", "medium"),
    ("GPT Data Loader", "medium"),
    ("GPT Dataset", "medium"),
    ("Code GPT", "hard"),
    ("Train Your GPT", "hard"),
    ("Make GPT Talk Back", "hard"),
    ("KV-Cache", "hard"),
    ("Grouped Query Attention", "hard"),
]

AI_TOPICS = [
    topic(
        "ai",
        "implementation_problem",
        name,
        difficulty,
        3 if difficulty == "easy" else 4 if difficulty == "medium" else 6,
        f"Implement {name} from first principles or with PyTorch, then explain the math and failure modes.",
        ["Implement working code.", "Add a tiny test or sanity check.", "Write what can go wrong."],
        "What did this teach you about model behavior?",
        ["ai", "ml", "implementation"],
        idx,
    )
    for idx, (name, difficulty) in enumerate(AI_PROBLEMS, start=1)
]


PROJECT_TOPICS = [
    "Dataset Intelligence API",
    "Learning Log Coach",
    "Resume and Portfolio Analyzer",
    "Support Ticket Triage",
    "Document Q&A Prototype",
    "Recommendation Service",
    "Forecasting Service",
    "Image Classifier Service",
    "Async Batch Scoring System",
    "Model Monitoring Mini-System",
    "AI Workflow Orchestrator",
    "Full-Stack AI Product Slice",
]

PROJECT_BANK = [
    topic(
        "project",
        "production_project",
        name,
        "hard",
        8,
        f"Build {name} as a portfolio-ready Python+AI project with API, data model, tests, logs, README, and demo path.",
        ["Ship runnable code.", "Add tests and sample data.", "Write README, architecture notes, and demo steps."],
        "What would make this project credible in an interview?",
        ["project", "python", "ai", "production"],
        idx,
    )
    for idx, name in enumerate(PROJECT_TOPICS, start=1)
]


PYTHON_EXTRA_TOPICS = [
    topic("python", "tooling", "Git, GitHub, and Code Review Workflow", "easy", 3, "Use branches, commits, pull requests, diffs, and review comments like a working engineer.", ["Create clean commits.", "Open a PR-style change summary.", "Resolve one review comment."], "What makes this change easy to review?", ["git", "github", "workflow"], 9, resources=["Pro Git book", "GitHub Docs"]),
    topic("python", "tooling", "Linux, Terminal, Ports, and Processes", "medium", 3, "Operate services locally with shell commands, env vars, logs, ports, processes, and filesystem basics.", ["Inspect a running process.", "Read logs.", "Find and fix a port conflict."], "What command tells you what is actually happening?", ["linux", "terminal", "ops"], 10),
    topic("python", "quality", "Type Hints, Pydantic, and Contracts", "medium", 3, "Use types and runtime validation to make API boundaries safer.", ["Add types to a module.", "Validate incoming data.", "Explain static versus runtime checks."], "Which bug did the contract prevent?", ["typing", "pydantic"], 11),
    topic("python", "security", "Python API Security Basics", "medium", 4, "Handle secrets, input validation, auth boundaries, injection risks, uploads, and dependency hygiene.", ["Move secrets to env vars.", "Validate hostile input.", "Document one threat model."], "What is the easiest way this endpoint can be abused?", ["security", "api"], 12),
    topic("python", "architecture", "Service Layer and Repository Pattern", "medium", 4, "Separate routing, business logic, persistence, and external integrations so projects stay maintainable.", ["Refactor one route.", "Add repository tests.", "Explain dependency direction."], "Where should this logic live and why?", ["architecture", "backend"], 13),
    topic("python", "deployment", "Docker and Deployment Readiness", "medium", 4, "Package a Python API with reproducible run commands, health checks, and environment configuration.", ["Write a Dockerfile or equivalent run doc.", "Add health checks.", "Document deploy assumptions."], "What would fail after deployment?", ["docker", "deployment"], 14),
]


SQL_EXTRA_TOPICS = [
    topic("sql", "querying", "Window Functions and Analytics SQL", "medium", 3, "Use row_number, rank, lag, lead, rolling aggregates, and partitions for analytics.", ["Write 8 window queries.", "Explain partition versus group by.", "Use lag for change detection."], "Why is a window function better here?", ["sql", "windows"], 7),
    topic("sql", "performance", "Pagination, Filtering, and Search Queries", "medium", 3, "Design efficient list endpoints with filters, sorting, cursors, and search-friendly indexes.", ["Implement cursor pagination.", "Index filtered queries.", "Explain offset trade-offs."], "What happens at page 10,000?", ["pagination", "indexes"], 8),
    topic("sql", "operations", "Backups, Migrations, and Data Retention", "medium", 3, "Plan schema changes, rollback, seed data, backups, and deletion policies.", ["Write a migration plan.", "Define backup strategy.", "Document retention rules."], "How do you recover from a bad migration?", ["migrations", "backup"], 9),
    topic("sql", "internals", "Database Internals: B-Trees, WAL, Locks", "hard", 5, "Understand enough internals to reason about indexes, writes, durability, and contention.", ["Explain B-tree lookup.", "Explain WAL at a high level.", "Identify lock contention."], "Why did this query block writes?", ["database-internals"], 10),
    topic("sql", "distributed", "Replication, Sharding, and Consistency", "hard", 5, "Understand read replicas, partitioning, hot keys, eventual consistency, and read-your-writes trade-offs.", ["Design a sharded schema.", "Explain replica lag.", "Handle a hot partition."], "What consistency does the product actually need?", ["sharding", "replication"], 11),
    topic("sql", "warehouse", "OLTP vs OLAP and Data Warehousing", "medium", 3, "Know when transactional databases are not enough and how analytical schemas differ.", ["Compare OLTP and OLAP.", "Design a simple star schema.", "Explain ETL versus ELT."], "Which workload are you optimizing for?", ["oltp", "olap"], 12),
]


DSA_EXTRA_TOPICS = [
    topic("dsa", "patterns", "Stack, Monotonic Stack, and Queues", "medium", 4, "Use stacks for parsing, next greater element, spans, and queue simulations.", ["Solve 8 stack problems.", "Write monotonic invariant notes.", "Redo 2 misses."], "What order does the stack preserve?", ["stack", "monotonic-stack"], 6),
    topic("dsa", "patterns", "Linked Lists and Pointer Manipulation", "medium", 3, "Master dummy nodes, fast/slow pointers, reversal, merge, and cycle detection.", ["Implement 5 core operations.", "Draw pointer transitions.", "Solve 8 problems."], "Which pointer changes first?", ["linked-list"], 7),
    topic("dsa", "patterns", "Heaps, Top K, and Intervals", "medium", 4, "Use heaps for streaming priority and intervals for scheduling/overlap problems.", ["Solve 10 problems.", "Explain heap invariant.", "Sort intervals correctly."], "Why is heap better than sorting every time?", ["heap", "intervals"], 8),
    topic("dsa", "patterns", "Tries and String Matching", "medium", 3, "Use prefix trees and string scanning for autocomplete, word search, and dictionary matching.", ["Implement a Trie.", "Solve 4 trie problems.", "Explain memory trade-off."], "What lookup does the trie make cheaper?", ["trie", "strings"], 9),
    topic("dsa", "patterns", "Greedy Algorithms", "hard", 4, "Identify when local choices are safe and prove or disprove greedy intuition.", ["Solve 8 greedy problems.", "Write exchange argument notes.", "Compare with DP."], "Why is the local choice safe?", ["greedy"], 10),
    topic("dsa", "patterns", "Bit Manipulation and Math", "medium", 3, "Use XOR, masks, shifts, modular arithmetic, and geometry basics for interview problems.", ["Solve 8 bit/math problems.", "Write bit templates.", "Explain overflow assumptions."], "What does each bit represent?", ["bit-manipulation", "math"], 11),
    topic("dsa", "revision", "Spaced Repetition and Mistake Log", "medium", 2, "Redo missed problems on a schedule and classify failures by pattern, implementation, or edge case.", ["Create a mistake log.", "Redo 20 misses.", "Track repeated failure modes."], "What mistake keeps repeating?", ["revision", "interview"], 12),
]


SYSTEM_DESIGN_EXTRA_TOPICS = [
    topic("system_design_high", "fundamentals", "Load Balancing and Stateless Services", "medium", 3, "Design stateless services behind load balancers with health checks and session strategy.", ["Draw request routing.", "Explain health checks.", "Handle session state."], "What happens when one server dies?", ["load-balancing"], 22),
    topic("system_design_high", "fundamentals", "Consistency, CAP, and Distributed Trade-offs", "hard", 4, "Reason about consistency, availability, partitions, quorum, and product-level guarantees.", ["Explain CAP without slogans.", "Choose consistency for 3 products.", "Discuss replica lag."], "What inconsistency can users tolerate?", ["cap", "consistency"], 23),
    topic("system_design_high", "fundamentals", "Observability, SLOs, and Incident Response", "medium", 3, "Use logs, metrics, traces, alerts, SLOs, and runbooks to operate systems.", ["Define golden signals.", "Write a runbook.", "Design alert thresholds."], "What page should wake someone up?", ["observability", "sre"], 24),
    topic("system_design_high", "fundamentals", "API Gateway, Auth, and Multi-Tenant Systems", "hard", 4, "Design auth, authorization, tenants, rate limits, and API boundaries for real SaaS systems.", ["Design tenant isolation.", "Add rate limits.", "Explain auth flow."], "How do you prevent cross-tenant data leaks?", ["auth", "multi-tenant"], 25),
    topic("system_design_high", "fundamentals", "File Upload, Object Storage, and CDN", "medium", 3, "Handle uploads, metadata, object storage, signed URLs, processing, and CDN delivery.", ["Draw upload flow.", "Validate files.", "Explain signed URLs."], "Where should large bytes live?", ["object-storage", "cdn"], 26),
    topic("system_design_high", "fundamentals", "Search, Indexing, and Ranking Systems", "hard", 4, "Design inverted indexes, filters, ranking, freshness, and query scaling.", ["Design indexing pipeline.", "Explain ranking signals.", "Handle freshness."], "What makes search results good?", ["search", "ranking"], 27),
]


LLD_EXTRA_TOPICS = [
    topic("system_design_low", "principles", "SOLID and Object-Oriented Design", "medium", 3, "Use SOLID principles to create code that is extensible without needless abstraction.", ["Refactor a class.", "Explain dependency inversion.", "Identify one over-abstraction."], "Which change request is this design ready for?", ["solid", "oop"], 11),
    topic("system_design_low", "design_prompt", "Design Parking Lot", "medium", 3, "Model vehicles, spots, tickets, pricing, and extensibility with clean classes.", ["Create class diagram.", "Implement core flows.", "Add tests."], "What changes if pricing rules vary?", ["lld", "parking-lot"], 12),
    topic("system_design_low", "design_prompt", "Design Splitwise", "hard", 4, "Model users, groups, expenses, balances, settlements, and simplify-debt behavior.", ["Design classes.", "Implement split and settle.", "Test edge cases."], "How do you keep balances correct?", ["lld", "splitwise"], 13),
    topic("system_design_low", "design_prompt", "Design Elevator System", "hard", 4, "Model elevators, requests, scheduling strategy, states, and failure behavior.", ["Define scheduler interface.", "Implement basic strategy.", "Explain concurrency concerns."], "What scheduling strategy changes later?", ["lld", "elevator"], 14),
    topic("system_design_low", "design_prompt", "Design Notification System", "medium", 3, "Model channels, templates, preferences, retries, and provider adapters.", ["Use strategy/adapter.", "Handle retries.", "Test preference logic."], "Which parts vary by channel?", ["lld", "notification"], 15),
]


AI_EXTRA_TOPICS = [
    topic("ai", "evaluation", "Evaluation Sets and Metrics for AI Products", "medium", 4, "Create task-specific eval sets, metrics, slices, and regression tests for AI behavior.", ["Build an eval set.", "Define metrics.", "Track failures by slice."], "What does good output mean here?", ["ai", "evaluation"], 32),
    topic("ai", "serving", "Model Serving Patterns", "medium", 4, "Serve models with validation, batching, versioning, fallbacks, and latency awareness.", ["Design prediction API.", "Add model version.", "Handle invalid input."], "What is the latency and quality trade-off?", ["ml-serving"], 33),
    topic("ai", "rag", "RAG Chunking, Retrieval, and Reranking", "hard", 5, "Design retrieval pipelines that return grounded answers with source evidence.", ["Compare chunk sizes.", "Evaluate retrieval.", "Return citations."], "Why did retrieval fail?", ["rag", "retrieval"], 34),
    topic("ai", "llmops", "Prompting, Tool Use, and Structured Outputs", "medium", 4, "Build reliable LLM workflows with schemas, tools, retries, and validation.", ["Define output schema.", "Validate responses.", "Handle tool failure."], "How do you know the output is usable?", ["llm", "structured-output"], 35),
    topic("ai", "training", "Fine-Tuning, Adapters, and When Not To Train", "hard", 4, "Understand when fine-tuning helps, when retrieval is better, and how to evaluate changes.", ["Compare RAG and fine-tune.", "Define training data needs.", "Plan evaluation."], "Why train instead of prompt or retrieve?", ["fine-tuning"], 36),
    topic("ai", "operations", "AI Monitoring, Drift, and Feedback Loops", "hard", 4, "Monitor input drift, output quality, user feedback, latency, and cost.", ["Define monitoring signals.", "Create feedback schema.", "Plan rollback."], "What signal means the model got worse?", ["monitoring", "drift"], 37),
]


PROJECT_EXTRA_TOPICS = [
    topic("project", "portfolio", "Portfolio README and Demo Script", "medium", 3, "Turn projects into inspectable proof with screenshots, architecture, setup, demo, and trade-offs.", ["Write README.", "Add screenshot/demo.", "Explain trade-offs."], "Would a recruiter understand the value in 60 seconds?", ["portfolio", "readme"], 13),
    topic("project", "portfolio", "Resume Bullet Extraction from Projects", "medium", 2, "Convert project work into concise bullets with action, scope, tech, and result.", ["Write 8 bullets.", "Remove vague claims.", "Tie bullets to evidence."], "What proof backs this bullet?", ["resume", "job-search"], 14),
    topic("project", "interview", "Project Deep-Dive Interview Pack", "hard", 4, "Prepare architecture, data, AI, testing, failure, and trade-off explanations for each portfolio project.", ["Write deep dives.", "Prepare diagrams.", "Practice 5 questions."], "What would you improve with one more month?", ["interview", "project"], 15),
    topic("project", "job_search", "Application Tracker and Outreach System", "medium", 3, "Build a repeatable job-search process with role fit, referrals, follow-ups, and interview notes.", ["Create tracker.", "Define weekly application goal.", "Write outreach templates."], "Which roles best match your evidence?", ["job-search"], 16),
]


BEHAVIORAL_TOPICS = [
    topic("behavioral", "star", "Conflict Resolution", "easy", 0.75, "Prepare a STAR story about resolving a technical or interpersonal conflict within a team.", ["Identify the source of conflict.", "Describe the collaboration steps.", "Provide a positive, professional outcome."], "How did this conflict improve the team's working relationship?", ["behavioral", "star", "conflict"], 1),
    topic("behavioral", "star", "Technical Failure", "medium", 0.75, "Prepare a STAR story about a time you made a mistake or faced a technical failure, and how you recovered.", ["Explain the technical mistake.", "Outline immediate mitigation.", "Detail the post-mortem and preventive changes."], "What system or process did you change to prevent this failure?", ["behavioral", "star", "failure"], 2),
    topic("behavioral", "star", "Leading a Project Slice", "medium", 0.75, "Prepare a STAR story about leading a specific part of a project, managing ambiguity, and coordinating with others.", ["Define your technical leadership scope.", "Explain how you aligned other engineers.", "Highlight the successful delivery metrics."], "How did you measure the success of your leadership?", ["behavioral", "star", "leadership"], 3),
    topic("behavioral", "star", "Working with Ambiguity", "medium", 0.75, "Prepare a STAR story about delivering a high-quality feature or system under highly vague or shifting requirements.", ["Describe the initial vague goal.", "Explain how you gathered requirements and made safe assumptions.", "Show how the architecture accommodated changes."], "What framework did you use to make decisions in the face of uncertainty?", ["behavioral", "star", "ambiguity"], 4),
]


TOPIC_BANK = (
    PYTHON_TOPICS
    + PYTHON_EXTRA_TOPICS
    + SQL_TOPICS
    + SQL_EXTRA_TOPICS
    + NEETCODE_TOPICS
    + DSA_TOPICS
    + DSA_EXTRA_TOPICS
    + SYSTEM_DESIGN_TOPICS
    + SYSTEM_DESIGN_EXTRA_TOPICS
    + LLD_TOPICS
    + LLD_EXTRA_TOPICS
    + AI_TOPICS
    + AI_EXTRA_TOPICS
    + PROJECT_BANK
    + PROJECT_EXTRA_TOPICS
    + BEHAVIORAL_TOPICS
)
