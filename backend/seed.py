from datetime import date

from seeds.hour_targets_seed import BASE_TARGETS, BASE_WEEKLY_HOURS, build_hour_targets, scaled_targets_for_week, weekly_total_for_week
from seeds.resources_seed import RESOURCES
from seeds.topic_bank_seed import TOPIC_BANK, TOPIC_BANK_VERSION

CURRICULUM_VERSION = "1-year-1750h-v1"
TOTAL_WEEKS = 52
WEEKLY_HOURS_GOAL = 28.0

TRACK_TIPS = [
    {
        "track": "python",
        "tip": (
            "Python is your engineering backbone. Keep it sharp through projects: "
            "clean code, typed APIs, tests, and real data. Let the weekly projects "
            "drive your Python skill — theory without shipping is just reading."
        ),
    },
    {
        "track": "ai",
        "tip": (
            "Work bottom-up: understand the math before the framework, the framework "
            "before the product, the product before the agent. Every model you debug "
            "later will be easier because you built it first by hand."
        ),
    },
    {
        "track": "sd",
        "tip": (
            "One complete design per week. Draw before you write. State your assumptions, "
            "estimate scale, define APIs and data model, then find bottlenecks. "
            "Breadth of real designs matters more than theoretical perfection."
        ),
    },
    {
        "track": "leetcode",
        "tip": (
            "One question every day, no exceptions. Write the brute force first, "
            "then optimize. The pattern signal — what constraint tells you the approach — "
            "is the skill. Log every problem you struggled with and revisit it in 7 days."
        ),
    },
    {
        "track": "behavioral",
        "tip": (
            "Behavioral rounds are 50% of the FAANG decision. Prepare your STAR stories "
            "with Situation, Task, Action, and Result. Make your actions concrete "
            "and your results measurable."
        ),
    },
]

MONTH_PHASES = [
    {"name": "Foundations and environment setup",           "leetcode": "Arrays and hashing: one easy/medium daily, write brute force then optimized."},
    {"name": "Core patterns and classical ML",              "leetcode": "Two pointers and sliding window: one problem daily, explain the invariant."},
    {"name": "Deep learning and advanced data structures",  "leetcode": "Stacks, queues, and linked lists: one daily, diagram pointer transitions."},
    {"name": "NLP, LLMs, and tree problems",                "leetcode": "Binary trees and BSTs: one daily, compare recursive and iterative traversal."},
    {"name": "RAG, production AI, and graphs",              "leetcode": "Graphs (BFS/DFS): one daily, track visited state and traversal order."},
    {"name": "Agent foundations and heaps/DP intro",        "leetcode": "Heaps and 1-D DP: one daily, write recurrence and heap invariant notes."},
    {"name": "Multi-agent systems and advanced DP",         "leetcode": "2-D DP and intervals: one daily, define state dimensions carefully."},
    {"name": "Production agents and greedy algorithms",     "leetcode": "Greedy and bit manipulation: one daily, prove the greedy choice is safe."},
    {"name": "Portfolio projects and hard reviews",         "leetcode": "Hard problems: one daily, spend 30 min before looking at hints."},
    {"name": "System design algorithms and timed practice", "leetcode": "Timed sessions: solve in 45 min, then review pattern and complexity."},
    {"name": "Mock interviews and gap fixing",              "leetcode": "Mixed patterns: random daily selection, write pattern signal before coding."},
    {"name": "Interview readiness sprint",                  "leetcode": "Speed run: two problems daily, focus on clean code and verbal explanation."},
    {"name": "Final polish and job search launch",          "leetcode": "Review weakest patterns, redo all logged misses, consolidate templates."},
]

# ─── PYTHON WEEKS (24 weeks — fast refresh → applied → projects) ─────────────
PYTHON_WEEKS = [
    # REFRESH (weeks 1-4)
    (
        "Python Fast Refresh",
        [
            "Syntax, control flow, functions, comprehensions, and pathlib in one sprint",
            "Lists, dicts, sets, tuples, and dataclasses with complexity intuition",
            "Classes, inheritance, __repr__, exceptions, and context managers",
            "Write 20 pytest tests covering normal, edge, and failure cases",
        ],
        "Ship a Python refresh repo with 5 scripts, 3 classes, file I/O, and 20 tests.",
        "Python official tutorial, pytest docs",
    ),
    (
        "Data Structures and Algorithms in Python",
        [
            "Arrays, linked lists, stacks, queues, hash tables, trees, and heaps in Python",
            "Big-O for built-in operations: list append, dict lookup, set membership",
            "Sorting algorithms, binary search, and recursion with call-stack awareness",
            "Create solution templates for common LeetCode patterns",
        ],
        "Build a DSA cheatsheet with Python implementations and complexity notes.",
        "NeetCode roadmap, CPython time complexity wiki",
    ),
    (
        "Clean Code, Types, and Testing",
        [
            "Type hints, Pydantic models, and runtime validation at API boundaries",
            "pytest fixtures, parametrize, and coverage for pure functions and I/O",
            "Meaningful naming, single-responsibility functions, and no premature abstractions",
            "Packaging with pyproject.toml, Ruff linting, and local install",
        ],
        "Refactor one prior project: add types, tests, and linting with zero failures.",
        "pytest docs, Effective Python, Ruff docs",
    ),
    (
        "Data Tools and Persistence",
        [
            "NumPy: arrays, broadcasting, vectorized operations, and shape debugging",
            "Pandas: load, clean, groupby, merge, pivot, and export reproducible datasets",
            "SQLite and MongoDB: schema design, CRUD, indexes, and parameterized queries",
            "Automate a daily data pull into clean storage with logs",
        ],
        "Build a data pipeline that cleans a public dataset and exposes query functions.",
        "Kaggle Learn Pandas, NumPy docs, SQLite docs",
    ),
    # APPLIED PYTHON (weeks 5-8)
    (
        "FastAPI Service Foundation",
        [
            "Routers, Pydantic request/response models, path params, query params, validation",
            "Status codes, HTTP errors, pagination, filtering, and OpenAPI examples",
            "Separate route, service, and repository logic cleanly",
            "Write API integration tests with httpx TestClient",
        ],
        "Ship a tested FastAPI CRUD service with pagination, filtering, and API docs.",
        "FastAPI official tutorial, pytest docs",
    ),
    (
        "Async Python and Background Jobs",
        [
            "async/await, asyncio tasks, and when async actually reduces latency",
            "Background tasks, job queues, and non-blocking I/O patterns",
            "Avoid blocking calls in async route handlers",
            "Cache expensive reads with TTL and invalidation strategy",
        ],
        "Add background scoring and async caching to an existing API.",
        "Python asyncio docs, FastAPI background tasks",
    ),
    (
        "Production Configuration and Observability",
        [
            "Environment variables, pydantic-settings, dev/test/prod configs",
            "Structured logging with request IDs, correlation, and error context",
            "Health check endpoints and graceful startup/shutdown",
            "Dockerfile, run commands, and deployment readiness checklist",
        ],
        "Make one API fully configurable, logged, and containerized.",
        "12-factor app, pydantic settings, Docker docs",
    ),
    (
        "ML Experiment Structure and Model Serving",
        [
            "Notebooks for exploration, scripts for repeatable runs",
            "Train/evaluate/save with config tracking and random seeds",
            "Load preprocessing + model at startup, typed prediction endpoints",
            "Test preprocessing edge cases and prediction failure modes",
        ],
        "Serve one trained model behind a production-shaped FastAPI endpoint.",
        "scikit-learn persistence, FastAPI advanced guide",
    ),
    # PROJECTS (weeks 9-20, one project per week)
    (
        "Project 1 — Dataset Intelligence API",
        [
            "Ingest a public dataset, profile columns, detect missing values and outliers",
            "Generate plain-English data quality notes and schema summaries",
            "Expose dataset statistics and AI-assisted quality reports via FastAPI",
            "Add tests for profiling logic and edge cases",
        ],
        "Ship a dataset intelligence API with tests, seed data, and a report endpoint.",
        "pandas, FastAPI docs",
    ),
    (
        "Project 2 — Learning Log Coach",
        [
            "Use study logs as product data: compute streaks, patterns, and weak areas",
            "Build rule-based coaching before adding ML complexity",
            "Expose weekly recommendations and study summaries via API",
            "Evaluate advice for specificity — reject generic motivational output",
        ],
        "Ship a coaching service that turns study logs into targeted weekly actions.",
        "pandas, prompt evaluation guides",
    ),
    (
        "Project 3 — Resume and Portfolio Analyzer",
        [
            "Parse resume or project text and extract skills, impact, and gaps",
            "Score clarity, keywords, and measurable results with transparent criteria",
            "Generate rewrite suggestions with traceable reasoning",
            "Store analysis history and compare versions",
        ],
        "Ship a portfolio analyzer API with saved analysis history and diff view.",
        "Pydantic, NLP basics, text scoring guides",
    ),
    (
        "Project 4 — Support Ticket Triage",
        [
            "Create or load labeled support-style tickets for classification",
            "Build baseline text classification with scikit-learn",
            "Expose category, priority, confidence, and explanation endpoints",
            "Add error analysis notes for misclassified tickets",
        ],
        "Ship a ticket triage service with evaluation notes and confidence scores.",
        "scikit-learn text classification docs",
    ),
    (
        "Project 5 — Document Q&A (RAG)",
        [
            "Load documents, split into chunks, and index with embeddings or TF-IDF",
            "Retrieve relevant chunks and assemble grounded answers with source snippets",
            "Evaluate with a fixed question set — track answerability and hallucination",
            "Refuse unsupported answers and surface citations",
        ],
        "Ship a RAG-style document Q&A API with a golden evaluation set.",
        "RAG tutorials, vector search docs",
    ),
    (
        "Project 6 — Recommendation Service",
        [
            "Represent users, items, and interactions with a clean data model",
            "Build content-based recommendations and similarity scoring",
            "Expose top-k recommendations with reason codes",
            "Handle cold start explicitly and evaluate with offline examples",
        ],
        "Ship a recommendation API with sample data, reason codes, and offline metrics.",
        "Recommendation system guides",
    ),
    (
        "Project 7 — Time Series Forecasting Service",
        [
            "Create time-series features safely: lag, rolling window, and seasonality",
            "Build naive, moving average, and simple ML baseline forecasts",
            "Expose forecast and history endpoints with uncertainty notes",
            "Use time-aware validation to prevent leakage",
        ],
        "Ship a forecasting API with documented uncertainty and baseline comparisons.",
        "Forecasting principles, pandas time series docs",
    ),
    (
        "Project 8 — Image Classifier Service",
        [
            "Train or fine-tune a compact image classifier with PyTorch",
            "Create upload, validation, and prediction endpoints",
            "Inspect false positives and false negatives visually",
            "Write a model card describing limits and confidence thresholds",
        ],
        "Ship an image classifier API with test images, model card, and error analysis.",
        "PyTorch vision tutorial, FastAPI file upload docs",
    ),
    (
        "Project 9 — Async Batch Scoring System",
        [
            "Accept batch prediction jobs and run scoring in the background",
            "Track job status, per-record results, and failures",
            "Add retries, idempotent job IDs, and timeout handling",
            "Summarize batch results with aggregate metrics",
        ],
        "Ship a batch inference service with job status endpoints and per-record tracking.",
        "FastAPI background tasks, queue design patterns",
    ),
    (
        "Project 10 — Model Monitoring System",
        [
            "Log prediction inputs, outputs, latency, and errors per model version",
            "Create drift detection proxy using input distribution summaries",
            "Expose quality and drift summary endpoints with simple alert thresholds",
            "Prepare a weekly monitoring report template",
        ],
        "Ship a model monitoring API layered on top of one prior project.",
        "ML monitoring guides, observability patterns",
    ),
    (
        "Project 11 — AI Workflow Orchestrator",
        [
            "Chain ingestion, analysis, prediction, and report generation steps",
            "Store workflow runs, intermediate artifacts, and step status",
            "Handle partial failures, retries, and idempotent re-runs",
            "Expose clean run history and step-level debugging",
        ],
        "Ship an orchestrated AI workflow service with observable step-by-step runs.",
        "Workflow orchestration patterns, FastAPI docs",
    ),
    (
        "Project 12 — Full-Stack AI Product Slice",
        [
            "Choose the strongest project and add a usable frontend or CLI",
            "Polish the API contract, add realistic seed data, and write screenshots",
            "Document architecture, data model, AI component, and trade-offs",
            "Record a 5-minute demo script",
        ],
        "Ship one complete product slice from data to working demo.",
        "FastAPI, CLI tools, README best practices",
    ),
    # HARDENING + INTERVIEW (weeks 21-24)
    (
        "Production Hardening and Portfolio Cleanup",
        [
            "Integration tests, health checks, and graceful error responses across projects",
            "Remove hardcoded assumptions, improve validation and logging",
            "Choose best 3-4 projects and improve READMEs, diagrams, and setup commands",
            "Add screenshots or short demo scripts to each pinned project",
        ],
        "Harden two projects for public review and publish a polished GitHub profile.",
        "FastAPI deployment, pytest docs, GitHub profile guides",
    ),
    (
        "Interview Python and Backend Review",
        [
            "Review Python gotchas: mutability, closures, GIL, generators, and async",
            "Practice explaining API design, database choice, and testing strategy",
            "Redo weak DSA patterns from the mistake log",
            "Create a Python quick-reference card for interviews",
        ],
        "Create a Python and backend interview review sheet and solve 7 timed problems.",
        "Effective Python, NeetCode review, backend interview prep",
    ),
    (
        "Resume and LinkedIn Sprint",
        [
            "Rewrite resume bullets with action, scope, technology, and measurable result",
            "Align LinkedIn and GitHub with target roles",
            "Create concise project summaries for recruiter screens",
            "Prepare outreach templates and referral notes",
        ],
        "Publish job-ready resume, LinkedIn, and GitHub profile.",
        "Tech resume guides, LinkedIn optimization",
    ),
    (
        "Application Pipeline Launch",
        [
            "Define target roles, company tiers, and fit criteria",
            "Build a weekly application and referral cadence",
            "Tailor project evidence to each role type",
            "Track responses, follow-ups, and interview patterns",
        ],
        "Build a job search tracker and send the first batch of applications.",
        "Job search strategy guides",
    ),
]

# ─── AI / ML / AGENTIC AI WEEKS (52 weeks) ────────────────────────────────────
AI_WEEKS = [
    # FOUNDATIONS (1-8)
    (
        "AI Landscape and Environment Setup",
        [
            "AI, ML, deep learning, and generative AI: how they relate and differ",
            "Set up Python, Jupyter, NumPy, pandas, scikit-learn, and PyTorch",
            "Evaluation-first mindset: define success metrics before choosing models",
            "Create a personal AI glossary of 50 terms with plain-English definitions",
        ],
        "Write a practical AI glossary and a project selection checklist.",
        "Google ML Crash Course intro, fast.ai intro",
    ),
    (
        "Linear Algebra for ML",
        [
            "Vectors, dot products, norms, projections, and cosine similarity in NumPy",
            "Matrices, multiplication, transpose, inverse, and rank intuition",
            "Eigenvalues and PCA intuition without full derivation",
            "Why weights, embeddings, images, and batches are matrix-shaped",
        ],
        "Write a notebook visualizing vector operations, matrix multiplication, and PCA.",
        "3Blue1Brown Essence of Linear Algebra, NumPy docs",
    ),
    (
        "Probability and Statistics for ML",
        [
            "Mean, variance, standard deviation, covariance, and correlation",
            "Conditional probability, Bayes theorem, and independence",
            "Common distributions: Gaussian, Bernoulli, Categorical, and Uniform",
            "Sampling, bias, train/test randomness, and confidence intuition",
        ],
        "Analyze one dataset: compute stats, test for normality, and explain uncertainty.",
        "Khan Academy statistics, scipy.stats docs",
    ),
    (
        "Calculus and Optimization",
        [
            "Partial derivatives, gradients, and chain rule intuition — no heavy proofs",
            "Loss surfaces, local minima, learning rate, and convergence behavior",
            "Implement gradient descent by hand for a one-variable and two-variable function",
            "Connect calculus intuition to what happens during model training",
        ],
        "Implement gradient descent from scratch and visualize convergence curves.",
        "3Blue1Brown calculus series, Andrew Ng optimization lessons",
    ),
    (
        "Supervised Learning Fundamentals",
        [
            "Features, labels, train/validation/test split, and data leakage prevention",
            "Regression versus classification and choosing metrics by risk",
            "Baselines: always beat a naive model before adding complexity",
            "Cross-validation, overfitting, underfitting, bias, and variance",
        ],
        "Train baseline regression and classification models on two datasets with metrics.",
        "Andrew Ng ML Specialization Course 1, scikit-learn getting started",
    ),
    (
        "Linear and Logistic Regression",
        [
            "Linear regression: MSE, coefficients, residuals, and assumptions",
            "Logistic regression: sigmoid, probabilities, log-loss, and decision thresholds",
            "Regularization: L1 (Lasso) for sparsity, L2 (Ridge) for weight shrinkage",
            "Implement both from scratch and compare with scikit-learn",
        ],
        "Build from-scratch linear and logistic regression notebooks with residual plots.",
        "Andrew Ng labs, scikit-learn linear models docs",
    ),
    (
        "Tree Models and Ensembles",
        [
            "Decision trees: splits, impurity (Gini/entropy), depth, and pruning",
            "Random forests: bagging, variance reduction, and feature importance",
            "Gradient boosting: additive training, learning rate, and when boosting helps",
            "Compare trees, forests, and XGBoost on the same dataset",
        ],
        "Train and compare tree, random forest, and XGBoost on one dataset with feature importance.",
        "scikit-learn tree and ensemble docs, XGBoost docs",
    ),
    (
        "Evaluation and Error Analysis",
        [
            "Classification: precision, recall, F1, ROC-AUC, PR-AUC, and calibration",
            "Regression: MAE, MSE, RMSE, R2, and residual plots",
            "Slice errors by category, confidence, and data source — not just aggregate metrics",
            "Threshold tuning, class imbalance, and business metric alignment",
        ],
        "Create a reusable evaluation report template with slice analysis.",
        "scikit-learn model evaluation docs, Google Rules of ML",
    ),
    # INTERMEDIATE ML (9-16)
    (
        "Feature Engineering and ML Pipelines",
        [
            "Numeric scaling, categorical encoding, text counts, and date features",
            "ColumnTransformer and Pipeline for reproducible preprocessing",
            "Ablation testing: prove whether each feature helps before keeping it",
            "Avoid leakage when engineering features from time-ordered data",
        ],
        "Improve a baseline model with a proper pipeline and documented feature ablation.",
        "scikit-learn compose docs, feature engineering guides",
    ),
    (
        "Unsupervised Learning",
        [
            "Clustering: k-means intuition, initialization, and elbow method",
            "Hierarchical clustering and dendrograms",
            "Dimensionality reduction: PCA intuition and UMAP for visualization",
            "Evaluate unsupervised results honestly — no pretending labels exist",
        ],
        "Cluster a dataset and write a short interpretation of each discovered group.",
        "scikit-learn clustering docs, UMAP documentation",
    ),
    (
        "Neural Network Foundations",
        [
            "Perceptrons, layers, activations (ReLU, sigmoid, tanh), weights, and forward pass",
            "Loss functions, backpropagation intuition, and gradient flow",
            "Why nonlinearity matters: XOR problem and universal approximation",
            "Implement a two-layer network from scratch in NumPy",
        ],
        "Build a small neural net from scratch in NumPy for toy classification data.",
        "3Blue1Brown neural networks series",
    ),
    (
        "PyTorch Fundamentals",
        [
            "Tensors, shapes, autograd, modules, optimizers, and loss functions",
            "Dataset and DataLoader for batching and shuffling",
            "Training loop, validation loop, and checkpointing",
            "Debugging shape errors by printing dimensions at boundaries",
        ],
        "Train a PyTorch classifier on MNIST or CIFAR-10 and plot loss/accuracy curves.",
        "PyTorch official tutorials",
    ),
    (
        "Deep Network Training Techniques",
        [
            "Batch size, learning rate schedules, Adam optimizer, and weight decay",
            "Dropout, batch normalization, and layer normalization",
            "Diagnosing overfitting, underfitting, and exploding/vanishing gradients",
            "Early stopping, learning rate warmup, and cosine annealing",
        ],
        "Run controlled experiments varying one hyperparameter at a time with documented results.",
        "PyTorch training recipes, fast.ai practical deep learning",
    ),
    (
        "Computer Vision with CNNs",
        [
            "CNN intuition: filters, stride, pooling, receptive field, and feature maps",
            "Transfer learning with ResNet or EfficientNet: freeze, fine-tune, and adapt",
            "Image augmentation: random crop, flip, color jitter, and cutout",
            "Inspect model mistakes visually and understand what features it learned",
        ],
        "Train an image classifier with transfer learning and inspect common mistake patterns.",
        "PyTorch vision tutorial, timm library docs",
    ),
    (
        "NLP and Text Classification",
        [
            "Tokenization, bag-of-words, TF-IDF, and vocabulary construction",
            "Text classification with logistic regression and gradient boosting baselines",
            "Word2Vec and GloVe embeddings: intuition and practical usage",
            "Train/validation split for text and prevent leakage on sentence-level data",
        ],
        "Build a text classifier and write detailed error analysis with example failures.",
        "scikit-learn text tutorial, Gensim word2vec docs",
    ),
    (
        "Embeddings and Semantic Search",
        [
            "Embeddings as learned dense representations of meaning",
            "Cosine similarity, nearest neighbors, and approximate search (FAISS or HNSWlib)",
            "Sentence transformers for sentence-level embeddings",
            "Evaluate retrieval quality with hand-labeled relevant/irrelevant pairs",
        ],
        "Build a semantic search notebook over your own notes or a public corpus.",
        "Sentence Transformers docs, FAISS docs",
    ),
    (
        "Project: End-to-End ML System",
        [
            "Choose a dataset, define target, metric, and baseline — document before training",
            "Clean data, engineer features, train multiple models with full pipeline",
            "Evaluate with meaningful slices and thorough error analysis",
            "Write a model card: purpose, data, metrics, limitations, and failure modes",
        ],
        "Complete a full supervised ML project from raw data to documented model card.",
        "Kaggle datasets, scikit-learn docs",
    ),
    # DEEP LEARNING + LLMs (17-24)
    (
        "Transformer Architecture Deep Dive",
        [
            "Self-attention: queries, keys, values, and scaled dot-product attention",
            "Multi-head attention, positional encoding, and why order matters for sequences",
            "Encoder, decoder, and encoder-decoder variants — when to use each",
            "Implement a minimal transformer block in PyTorch",
        ],
        "Implement a mini transformer block with masked self-attention and test it on toy data.",
        "Attention Is All You Need (paper), Andrej Karpathy's nanoGPT walkthrough",
    ),
    (
        "BERT and Encoder-Based Fine-Tuning",
        [
            "BERT pretraining tasks: masked language modeling and next sentence prediction",
            "Fine-tuning for classification, NER, and question answering",
            "Hugging Face Transformers: tokenizer, model, and Trainer API",
            "Evaluate fine-tuned models against baselines and inspect failure cases",
        ],
        "Fine-tune BERT on a classification task and compare against TF-IDF baseline.",
        "Hugging Face course chapters 1-3, BERT paper",
    ),
    (
        "GPT and Autoregressive Generation",
        [
            "GPT pretraining: next-token prediction and causal masking",
            "Sampling strategies: greedy, top-k, top-p (nucleus), and temperature",
            "Context window limits, prompt truncation, and token budget management",
            "Build a tiny GPT from scratch following Karpathy's makemore series",
        ],
        "Train a character-level GPT on a small text corpus and sample from it.",
        "Karpathy makemore / nanoGPT, GPT-2 paper",
    ),
    (
        "Tokenization and Context Windows",
        [
            "Byte Pair Encoding (BPE): vocabulary building and merge rules",
            "Token count vs character count: why prompt length is measured in tokens",
            "Context window strategies: sliding window, chunking, and summarization",
            "Build a vocabulary and tokenizer from scratch for a small corpus",
        ],
        "Implement BPE tokenization from scratch and analyze token distributions.",
        "tiktoken docs, HuggingFace tokenizers, BPE paper",
    ),
    (
        "Prompt Engineering Fundamentals",
        [
            "System prompts, user prompts, and conversation structure",
            "Chain-of-thought (CoT), few-shot, zero-shot, and role-based prompting",
            "Structured outputs: JSON mode, XML tags, and schema enforcement",
            "Prompt evaluation: build a test set before optimizing prompts",
        ],
        "Build a prompt evaluation harness with 20 test cases and iterate on results.",
        "Anthropic prompt engineering docs, OpenAI prompting guide",
    ),
    (
        "RAG: Chunking, Indexing, and Retrieval",
        [
            "Document loading, text splitting, and chunk size vs overlap trade-offs",
            "Embedding chunks and indexing in a vector store (FAISS, Chroma, or Qdrant)",
            "Retrieval strategies: dense, sparse (BM25), and hybrid retrieval",
            "Prompt assembly with retrieved sources and citation formatting",
        ],
        "Build a local RAG prototype and evaluate it with 20 labeled question-answer pairs.",
        "LangChain RAG tutorial, Qdrant docs, BM25 implementation guides",
    ),
    (
        "Vector Databases and Advanced Retrieval",
        [
            "Vector database internals: HNSW, IVF, and approximate nearest neighbor",
            "Metadata filtering, faceted search, and hybrid retrieval pipelines",
            "Reranking with cross-encoders: when and why to add a second pass",
            "Evaluate retrieval recall@k, MRR, and nDCG on a labeled dataset",
        ],
        "Add reranking and hybrid retrieval to the RAG prototype and measure quality improvement.",
        "Qdrant docs, Cohere Rerank docs, Beir benchmark",
    ),
    (
        "LLM Evaluation and Hallucination Control",
        [
            "Hallucination causes: knowledge gaps, context confusion, and overconfidence",
            "Faithfulness evaluation: does the answer match the retrieved context?",
            "LLM-as-judge evaluation and its reliability limits",
            "Guardrails: input validation, output filtering, and citation enforcement",
        ],
        "Build a faithfulness evaluator for the RAG system using LLM-as-judge.",
        "RAGAS framework, TruLens docs, Anthropic evaluation guides",
    ),
    # PRODUCTION AI (25-32)
    (
        "Model Serving and Inference APIs",
        [
            "Batch vs online inference trade-offs and when each makes sense",
            "Model serialization: pickle, ONNX, and TorchScript",
            "FastAPI prediction endpoints with input validation and model versioning",
            "Latency profiling: preprocessing vs model vs postprocessing",
        ],
        "Design and benchmark a prediction API with documented latency breakdown.",
        "ONNX docs, FastAPI advanced guide, ML serving patterns",
    ),
    (
        "ML Monitoring and Drift Detection",
        [
            "Data drift: monitoring input feature distributions over time",
            "Concept drift: detecting degradation in model output quality",
            "Output monitoring: logging predictions, actuals, and feedback",
            "Alerting thresholds, retraining triggers, and rollback strategy",
        ],
        "Add drift proxies and quality monitoring to a prior prediction service.",
        "Evidently AI docs, ML monitoring guides",
    ),
    (
        "AI Cost, Latency, and Efficiency",
        [
            "LLM token pricing, context window costs, and caching strategies",
            "Model quantization: INT8 and INT4 trade-offs for inference speed",
            "Batching, async inference queues, and throughput optimization",
            "Estimate monthly AI API costs for a product with 10K and 100K users",
        ],
        "Estimate and optimize the cost model for one AI service at two scale tiers.",
        "Cloud AI pricing docs, LLM cost calculator guides",
    ),
    (
        "AI Product Design",
        [
            "Define user outcome before model choice — what does success look like?",
            "Online, batch, and human-in-the-loop workflow patterns",
            "Confidence thresholds, fallbacks, and graceful degradation design",
            "Write product specs for three potential AI features in a real app",
        ],
        "Write product specs with success metrics for three AI features.",
        "Google Rules of ML, AI product design talks",
    ),
    (
        "Responsible AI and Safety",
        [
            "Bias, fairness, privacy, consent, and explainability basics",
            "Dataset documentation (Datasheets for Datasets) and model cards",
            "Harmful failure modes: over-reliance, automation bias, and amplification",
            "Human-in-the-loop design: where automation is risky and review is necessary",
        ],
        "Write a responsible AI checklist and model card for your best project.",
        "Model Cards paper, Datasheets for Datasets, Anthropic usage policy",
    ),
    (
        "Data Flywheels and Human Feedback",
        [
            "RLHF intuition: reward modeling and policy optimization",
            "Preference data collection: A/B comparison and direct feedback",
            "Building feedback loops: where user actions signal model quality",
            "Labeling pipelines, annotation guidelines, and inter-annotator agreement",
        ],
        "Design a feedback collection system for one AI product and define annotation guidelines.",
        "InstructGPT paper, Argilla docs, Lilac for data curation",
    ),
    (
        "MLOps and Experiment Tracking",
        [
            "Experiment tracking with MLflow or Weights & Biases",
            "Reproducible training: version data, code, and model artifacts together",
            "Model registry and promoting artifacts from staging to production",
            "CI for ML: run evaluation on PRs before merging model changes",
        ],
        "Set up experiment tracking for one prior project and log metrics, params, and artifacts.",
        "MLflow quickstart, DVC docs, GitHub Actions for ML",
    ),
    (
        "Project: Production RAG Service",
        [
            "Build a complete RAG service: ingestion, chunking, indexing, retrieval, generation",
            "Add citation enforcement, confidence scoring, and unsupported-answer refusal",
            "Monitor retrieval quality and generation faithfulness over time",
            "Document architecture, evaluation results, limitations, and production risks",
        ],
        "Ship a production-shaped RAG service with evaluation harness and architecture doc.",
        "LangChain, Qdrant, FastAPI, RAGAS",
    ),
    # AGENTIC AI + CLAUDE (33-44)
    (
        "Claude API and Anthropic SDK",
        [
            "Claude model family: Haiku (fast/cheap), Sonnet (balanced), Opus (reasoning)",
            "Messages API: system, user, and assistant turns with role management",
            "Request parameters: max_tokens, temperature, top_p, stop sequences",
            "Anthropic Python SDK: installation, client setup, streaming, and error handling",
        ],
        "Build 5 API calls covering text generation, streaming, vision, and error handling.",
        "Anthropic API docs, Anthropic Python SDK docs",
    ),
    (
        "Advanced Prompt Engineering for Claude",
        [
            "XML tags for structured prompts: <instructions>, <context>, <examples>, <output>",
            "Chain-of-thought with explicit reasoning steps and scratchpad patterns",
            "Few-shot examples in Claude: placement, format, and how many to use",
            "Reducing hallucination: confidence anchoring, grounding instructions, and refusals",
        ],
        "Build a prompt library of 10 reusable templates with evaluation cases.",
        "Anthropic prompt engineering guide, Claude model card",
    ),
    (
        "Tool Use and Function Calling",
        [
            "Defining tools: name, description, input schema, and when Claude calls them",
            "Tool call flow: Claude requests → execute locally → return result → Claude responds",
            "Parallel tool calls and handling tool errors gracefully",
            "Build tools for: web search, database query, code execution, and file access",
        ],
        "Build an assistant that uses 3 tools (search, calculate, write file) in a single turn.",
        "Anthropic tool use docs, Claude function calling cookbook",
    ),
    (
        "Extended Thinking and Structured Outputs",
        [
            "Extended thinking: when Claude needs deeper reasoning before responding",
            "Streaming extended thinking and separating thinking from final answer",
            "Structured output patterns: Pydantic schemas, JSON enforcement, and validation",
            "Retry strategies for malformed outputs and schema violations",
        ],
        "Build a complex reasoning pipeline using extended thinking and validated JSON output.",
        "Anthropic extended thinking docs, instructor library docs",
    ),
    (
        "Building ReAct Agents",
        [
            "ReAct pattern: Reason, Act, Observe loop with tool use",
            "Agent loop implementation: parse tool calls, execute, inject observations",
            "Stopping conditions: task complete, max steps, tool failure, or refusal",
            "Debug agent traces: log every thought, action, and observation",
        ],
        "Build a ReAct agent that can search, compute, and write a research summary.",
        "ReAct paper, Anthropic agents tutorial, LangChain agent docs",
    ),
    (
        "Agent Memory Architectures",
        [
            "In-context memory: conversation history, summarization, and token budgets",
            "External memory: vector store lookup for semantic long-term memory",
            "Episodic memory: storing and retrieving past task runs",
            "Entity memory: extracting and updating structured facts across sessions",
        ],
        "Build an agent with persistent semantic memory using a vector store.",
        "MemGPT paper, LangChain memory docs, Anthropic context management",
    ),
    (
        "Planning Agents and Task Decomposition",
        [
            "Plan-and-execute pattern: generate plan, execute steps, revise on failure",
            "Task decomposition: breaking high-level goals into concrete sub-tasks",
            "Plan validation: verify plan feasibility before execution",
            "Replanning on observation: update remaining steps when new info arrives",
        ],
        "Build a planning agent that decomposes a multi-step research task and executes it.",
        "HuggingGPT paper, LangGraph planning patterns, Anthropic agents guide",
    ),
    (
        "Multi-Agent Orchestration Patterns",
        [
            "Orchestrator-worker pattern: one agent decomposes, specialists execute",
            "Parallel agents: run independent subtasks simultaneously",
            "Agent communication: structured message passing and shared state",
            "Failure handling: one worker failing should not crash the orchestrator",
        ],
        "Build a multi-agent system: orchestrator + 3 specialist agents solving a research task.",
        "Anthropic multi-agent docs, AutoGen framework, LangGraph multi-agent patterns",
    ),
    (
        "Agent Evaluation and Testing",
        [
            "Trajectory evaluation: did the agent take the right steps, not just get the answer?",
            "Tool call accuracy: correct tool selected, correct inputs, correct interpretation",
            "Adversarial testing: prompt injection, tool misuse, and infinite loops",
            "Regression test suites for agents: prevent capability degradation across releases",
        ],
        "Build an agent evaluation harness with 15 test cases covering success and failure modes.",
        "HELM agent benchmarks, PromptBench, Anthropic agent evaluation guides",
    ),
    (
        "Production Agent Patterns",
        [
            "Retry and fallback: handle tool failures, API timeouts, and partial results",
            "Rate limiting and cost management: budget tokens and API calls per session",
            "Observability: structured logs for every LLM call, tool use, and decision",
            "Human-in-the-loop: escalation patterns and approval gates for risky actions",
        ],
        "Add production-grade error handling, logging, and cost tracking to an existing agent.",
        "LangSmith docs, Anthropic system prompts for agents, production agent guides",
    ),
    (
        "LangGraph for Stateful Agentic Workflows",
        [
            "LangGraph concepts: nodes, edges, state schema, and conditional routing",
            "Cycles and interruptions: implementing loops with step limits and human approval",
            "Checkpointing: persist agent state between runs and resume after failure",
            "Build a stateful multi-turn research assistant with branching logic",
        ],
        "Build a LangGraph workflow with conditional branching, checkpointing, and human approval.",
        "LangGraph docs, LangChain blog agent tutorials",
    ),
    (
        "Computer Use and Multimodal Agents",
        [
            "Claude's computer use capability: screenshots, mouse, keyboard, and bash",
            "Multimodal inputs: images, documents, and structured files in Claude context",
            "Vision-based web scraping and UI automation patterns",
            "Safety considerations for computer use: sandboxing and scope limiting",
        ],
        "Build a computer-use agent that performs a real browser task with safety constraints.",
        "Anthropic computer use docs, vision prompting guides",
    ),
    # ADVANCED + INTERVIEW PREP (45-52)
    (
        "Claude Safety, Constitutional AI, and Model Spec",
        [
            "Constitutional AI: RLHF with AI feedback on harmlessness and helpfulness",
            "Claude's character: honesty, care, and avoiding harmful outputs by design",
            "Anthropic's model specification: broad safety, ethics, and operational guidelines",
            "Designing safe agent prompts: scope limiting, escalation paths, and sandboxing",
        ],
        "Write a safety design doc for your production agent covering scope, risks, and mitigations.",
        "Anthropic model spec, Constitutional AI paper, Anthropic responsible scaling policy",
    ),
    (
        "Agentic AI System Design",
        [
            "Design an AI agent orchestration system: components, data flows, and failure modes",
            "Agent state management at scale: multi-tenant runs, isolation, and storage",
            "Latency and cost architecture for agents: caching, streaming, and parallelism",
            "Observability architecture: trace every LLM call, tool use, and routing decision",
        ],
        "Create a system design doc for a production multi-agent system handling 1K daily runs.",
        "System design for AI products, ML system design resources",
    ),
    (
        "Real-World Agentic Applications",
        [
            "Code generation agents: Copilot-style completion and full task execution",
            "Data analysis agents: query databases, plot results, and explain findings",
            "Customer support agents: intent classification, RAG retrieval, and escalation",
            "Document processing agents: extract, transform, and summarize at scale",
        ],
        "Build one real-world agentic workflow end-to-end with evaluation and safety measures.",
        "Anthropic cookbook, LangChain use cases, AI engineering guides",
    ),
    (
        "Capstone: Production Agentic System",
        [
            "Choose a valuable agentic workflow aligned with your portfolio target",
            "Build with tools, memory, planning, error handling, and cost management",
            "Evaluate trajectory quality, tool accuracy, and output correctness",
            "Document architecture, safety design, evaluation results, and demo script",
        ],
        "Ship a production-grade agent with full evaluation harness and architecture doc.",
        "Anthropic API docs, LangGraph, production deployment guides",
    ),
    (
        "AI Fundamentals Interview Review",
        [
            "Review supervised, unsupervised, and deep learning concepts concisely",
            "Explain model choice, metrics, leakage, overfitting, and error analysis",
            "Prepare project stories with data, model, evaluation, and deployment context",
            "Create a 2-page AI interview cheat sheet",
        ],
        "Complete a 2-page AI cheat sheet and answer 10 interview questions out loud.",
        "ML interview prep guides, Google ML Crash Course review",
    ),
    (
        "LLM and Agentic AI Interview Patterns",
        [
            "Explain RAG architecture, retrieval quality, and hallucination mitigation",
            "Describe agent architectures: ReAct, planning, multi-agent, and memory",
            "Discuss production concerns: latency, cost, safety, and evaluation",
            "Use real examples from your projects to anchor every answer",
        ],
        "Prepare interview answers for 10 LLM and agentic AI questions using project examples.",
        "Anthropic cookbook, LangChain docs, ML interview prep",
    ),
    (
        "Mock AI Interviews",
        [
            "Run two mock AI interviews: one ML fundamentals, one LLM/agent design",
            "Practice reading confusion matrices and explaining model behavior",
            "Answer trade-off questions for model selection, deployment, and monitoring",
            "Log weak spots and fix the top 3 gaps",
        ],
        "Complete two mock AI interviews and write a gap-fix action list.",
        "ML interview prep platforms, Pramp, interviewing.io",
    ),
    (
        "Final AI Consolidation",
        [
            "Summarize strongest and weakest AI skills with honest self-assessment",
            "Archive reusable code snippets: evaluation, RAG, agent loop, and monitoring",
            "Create a 90-day next-step roadmap: what to learn after this journey",
            "Review all AI project READMEs and ensure they are portfolio-ready",
        ],
        "Publish final AI notes, reusable snippets, and a next-step roadmap.",
        "Personal ML roadmap references",
    ),
]

# ─── SYSTEM DESIGN WEEKS (52 weeks — foundations then 1 design/week) ──────────
SD_WEEKS = [
    # FOUNDATIONS (weeks 1-8)
    (
        "Web, HTTP, and Request-Response Flow",
        [
            "DNS resolution, IP, TLS handshake, and what happens after typing a URL",
            "HTTP methods, status codes, headers, cookies, and REST semantics",
            "Client-server, load balancer, application server, and database layers",
            "Draw a complete end-to-end request path with latency annotations",
        ],
        "Create a fully annotated request-flow diagram with failure points labeled.",
        "System Design Primer, ByteByteGo internet basics",
    ),
    (
        "Database and Storage Fundamentals",
        [
            "Relational: schemas, indexes, joins, ACID, transactions, and isolation levels",
            "NoSQL: document, key-value, wide-column, and graph — when each fits",
            "OLTP vs OLAP and when to use a data warehouse",
            "Schema evolution, migrations, and zero-downtime rollouts",
        ],
        "Design SQL and NoSQL schemas for the same use case and explain the trade-offs.",
        "Designing Data-Intensive Applications chapters 1-3, SQLBolt",
    ),
    (
        "Caching Strategy and CDN",
        [
            "Cache hits, misses, TTL, write-through, write-behind, and cache-aside patterns",
            "Eviction policies: LRU, LFU, FIFO, and TTL — when each matters",
            "CDN: edge caching, origin pull, cache invalidation, and signed URLs",
            "Cache stampede prevention: locking, probabilistic refresh, and warm-up",
        ],
        "Design a caching strategy for a dashboard with read-heavy traffic.",
        "System Design Primer caching, ByteByteGo CDN",
    ),
    (
        "Load Balancing and Horizontal Scaling",
        [
            "Vertical vs horizontal scaling and scale-out triggers",
            "Load balancer algorithms: round-robin, least-connections, IP-hash, weighted",
            "Stateless services: session storage options and why state complicates scaling",
            "Health checks, graceful shutdown, and zero-downtime deploys",
        ],
        "Draw a scaled web app with load balancers, auto-scaling, and sticky-session analysis.",
        "ByteByteGo load balancing, AWS ELB docs",
    ),
    (
        "Message Queues and Async Patterns",
        [
            "Synchronous vs asynchronous: when decoupling is worth the complexity",
            "Queues: point-to-point vs publish-subscribe, delivery guarantees, and ordering",
            "Exactly-once semantics, idempotency keys, and duplicate message handling",
            "Dead-letter queues, retries with backoff, and poison message detection",
        ],
        "Design a background job system for sending weekly learning summaries.",
        "ByteByteGo message queue, Kafka docs overview",
    ),
    (
        "Observability, SRE, and Reliability",
        [
            "Logs, metrics, traces, dashboards, and alerts — the four pillars",
            "Golden signals: latency, traffic, errors, saturation",
            "SLA, SLO, SLI, error budgets, and how to set realistic targets",
            "Incident response, postmortems, and runbooks",
        ],
        "Create an observability plan for a FastAPI service with golden signal dashboards.",
        "Google SRE book, SRE workbook chapters 4-5",
    ),
    (
        "Security, Auth, and API Gateway",
        [
            "Auth flows: password + bcrypt, sessions, JWTs, refresh tokens, and OAuth 2.0",
            "Authorization: RBAC, ABAC, and multi-tenant isolation",
            "API gateway: rate limiting, auth middleware, routing, and circuit breaking",
            "OWASP Top 10: injection, XSS, CSRF, and secrets management",
        ],
        "Design auth and API gateway for a multi-tenant SaaS learning platform.",
        "OWASP Top 10, JWT.io, Stripe API gateway patterns",
    ),
    (
        "Capacity Estimation",
        [
            "Estimate: users, DAU, QPS, storage growth, bandwidth, and peak multipliers",
            "Use simple assumptions and show your arithmetic — precision is false comfort",
            "Identify bottlenecks from estimates: which component breaks first?",
            "Connect estimates to architecture decisions: when to shard, cache, or replicate",
        ],
        "Estimate scale for a note-taking app at 100K, 1M, and 10M users.",
        "Grokking System Design estimation, ByteByteGo back-of-envelope guide",
    ),
    # DESIGN PROBLEMS (weeks 9-52)
    (
        "Design a URL Shortener",
        [
            "Requirements: shorten, redirect, analytics, custom slugs, and expiry",
            "Data model: long URL, short code, created_at, expiry, click_count",
            "Encoding: base62, hash collision handling, and ID generation",
            "Scale: read-heavy cache strategy and database partitioning",
        ],
        "Produce a complete URL shortener design doc with API, data model, and scaling plan.",
        "System Design Primer URL shortener, ByteByteGo",
    ),
    (
        "Design Pastebin",
        [
            "Requirements: create paste, unique URL, expiry, optional password, search",
            "Storage: text in object storage vs database — when each wins",
            "ID generation: UUID vs base62 — predictability vs length trade-off",
            "Cleanup job: TTL-based expiration and abuse detection",
        ],
        "Produce a Pastebin design with storage strategy, expiry, and abuse handling.",
        "System Design Primer Pastebin",
    ),
    (
        "Design a Rate Limiter",
        [
            "Algorithms: token bucket, leaky bucket, fixed window, sliding window log",
            "Distributed rate limiting with Redis: atomic INCR/EXPIRE patterns",
            "Rate limit headers and user-facing error responses",
            "Per-user, per-IP, per-route, and tiered rate limit strategies",
        ],
        "Design a distributed rate limiter supporting per-user and per-IP with Redis.",
        "System Design Primer rate limiter, Stripe engineering rate limiting blog",
    ),
    (
        "Design a Distributed Cache (Redis-like)",
        [
            "Hash ring consistent hashing: node addition/removal and virtual nodes",
            "Replication: primary-replica setup and read scaling",
            "Eviction policies at scale and memory management",
            "Persistence: RDB snapshots vs AOF write-ahead log trade-offs",
        ],
        "Design a distributed cache with consistent hashing, replication, and eviction.",
        "Redis architecture docs, ByteByteGo consistent hashing",
    ),
    (
        "Design Twitter / Social Media Feed",
        [
            "Fanout on write vs fanout on read: trade-offs at celebrity scale",
            "Feed storage: ranked timeline in Redis sorted sets",
            "Celebrity problem: special-case handling for accounts with millions of followers",
            "Media: separate tweet text from image/video metadata and CDN delivery",
        ],
        "Design Twitter feed with two alternative fanout strategies and a hybrid approach.",
        "Twitter engineering blog, ByteByteGo design Twitter",
    ),
    (
        "Design WhatsApp / Messaging",
        [
            "Message delivery guarantees: at-least-once with deduplication IDs",
            "Online presence detection: heartbeat, WebSocket, and last-seen timestamps",
            "Group messaging: fan-out to group members with delivery receipts",
            "End-to-end encryption model at a high level (no need for full Signal protocol)",
        ],
        "Design a messaging system supporting 1-on-1 and group chats with delivery receipts.",
        "WhatsApp engineering blog, ByteByteGo design chat system",
    ),
    (
        "Design Instagram / Photo Sharing",
        [
            "Upload flow: direct upload to object storage, generate CDN URLs, store metadata",
            "Feed generation: follow graph, timeline ranking, and infinite scroll",
            "Image processing pipeline: resize, compress, and generate thumbnails async",
            "Search: hashtag indexing and full-text search for captions",
        ],
        "Design Instagram with upload pipeline, feed generation, and CDN delivery.",
        "Instagram engineering blog, ByteByteGo",
    ),
    (
        "Design YouTube / Video Streaming",
        [
            "Upload flow: chunked upload, transcoding job queue, and multi-resolution output",
            "Streaming: adaptive bitrate (HLS/DASH), CDN edge caching, and resume position",
            "Metadata and search: video index, transcript-based search, recommendation",
            "View count: approximate counting with HyperLogLog and eventual consistency",
        ],
        "Design YouTube end-to-end: upload, transcoding, storage, streaming, and search.",
        "Netflix tech blog, YouTube engineering, ByteByteGo design YouTube",
    ),
    (
        "Design Netflix",
        [
            "Content delivery: multi-region CDN, Open Connect appliances, and pre-positioning",
            "Recommendation: collaborative filtering, content-based signals, and A/B testing",
            "Playback: adaptive streaming, offline downloads, and DRM at scale",
            "Microservices: API gateway, service discovery, circuit breaker, and chaos testing",
        ],
        "Design Netflix with CDN architecture, recommendation pipeline, and microservices overview.",
        "Netflix tech blog, ByteByteGo design Netflix",
    ),
    (
        "Design Spotify / Music Streaming",
        [
            "Audio delivery: CDN vs P2P hybrid, prefetching, and offline caching",
            "Search: inverted index for artist, album, track, and lyric search",
            "Playlist and library: user collections, collaborative playlists, and sync",
            "Recommendations: collaborative filtering, audio features (Essentia), and explore weekly",
        ],
        "Design Spotify with audio delivery, recommendation pipeline, and search architecture.",
        "Spotify engineering blog, Spotify system design guides",
    ),
    (
        "Design Uber / Ride Sharing",
        [
            "Location updates: drivers push GPS every 4 seconds — storage and retrieval",
            "Matching: proximity search with geohash or quadtree, surge pricing signals",
            "Trip state machine: requested → accepted → in-progress → completed",
            "Notifications: push to driver and rider at every state transition",
        ],
        "Design Uber with driver location updates, matching algorithm, and trip state machine.",
        "Uber engineering blog, ByteByteGo design Uber",
    ),
    (
        "Design Google Maps",
        [
            "Map tiles: quadtree tile system, zoom levels, CDN caching, and vector tiles",
            "Routing: Dijkstra vs A* vs contraction hierarchies for large graphs",
            "ETA: historical traffic patterns, live data, and ML-based prediction",
            "Search: place index, autocomplete, and geospatial reverse geocoding",
        ],
        "Design Google Maps with tile delivery, routing algorithm choice, and ETA estimation.",
        "Google Maps platform docs, ByteByteGo design Google Maps",
    ),
    (
        "Design Dropbox / File Sync",
        [
            "Upload protocol: chunked upload, deduplication by content hash, and resumability",
            "Sync engine: detect local changes, resolve conflicts, and propagate delta updates",
            "Storage: object storage with dedup, block-level storage, and compression",
            "Sharing: shared folders, permission model, and link-based access",
        ],
        "Design Dropbox with chunked upload, sync conflict resolution, and sharing model.",
        "Dropbox engineering blog, ByteByteGo design Dropbox",
    ),
    (
        "Design Google Drive",
        [
            "File hierarchy: folder tree as metadata, files as object storage references",
            "Real-time collaboration signals: who has the file open, cursor positions",
            "Version history: incremental diffs vs full snapshots — trade-offs",
            "Search: full-text index over document content using crawled text",
        ],
        "Design Google Drive with version history, sharing, and real-time presence.",
        "Google Drive API docs, ByteByteGo design Google Drive",
    ),
    (
        "Design Yelp / Location Search",
        [
            "Geospatial indexing: geohash, quadtree, and R-tree — when each fits",
            "Search: inverted index with geo-filter, facets (cuisine, price), and ranking",
            "Reviews: moderation pipeline, spam detection, and helpfulness voting",
            "Recommendation: personalized local results based on user history",
        ],
        "Design Yelp with geospatial search, review pipeline, and personalized recommendations.",
        "Yelp engineering blog, PostGIS geospatial indexing guides",
    ),
    (
        "Design Airbnb",
        [
            "Search: geo-filtered availability search with price, dates, and amenity facets",
            "Booking flow: hold, payment intent, confirmation, and concurrent booking prevention",
            "Calendar sync: external iCal import and conflict detection",
            "Reviews: two-sided (host + guest) with simultaneous release to prevent bias",
        ],
        "Design Airbnb with search, availability calendar, booking flow, and concurrent reservation handling.",
        "Airbnb engineering blog, ByteByteGo design Airbnb",
    ),
    (
        "Design Reddit / Forum",
        [
            "Post and comment tree: nested comments with parent_id and thread pagination",
            "Vote aggregation: hot/top/new ranking algorithms (Wilson score, Reddit formula)",
            "Feed: subreddit subscription and personalized home feed with freshness decay",
            "Moderation: rule-based flagging, shadow banning, and moderator queue",
        ],
        "Design Reddit with vote ranking, comment tree pagination, and home feed ranking.",
        "Reddit engineering blog, Wilson score ranking, ByteByteGo",
    ),
    (
        "Design LinkedIn / Social Graph",
        [
            "Graph storage: adjacency list for first-degree, BFS for 2nd/3rd degree connections",
            "People you may know: graph traversal + mutual connection scoring",
            "Feed: connections, followers, and company page updates with ranking",
            "Search: people, jobs, and company search with facets and relevance",
        ],
        "Design LinkedIn with graph storage, 2nd-degree connection discovery, and feed ranking.",
        "LinkedIn engineering blog, graph database comparison guides",
    ),
    (
        "Design GitHub / Code Repository",
        [
            "Git storage: pack files, delta compression, and object content-addressing",
            "Pull request workflow: branches, diffs, reviews, and merge strategies",
            "CI/CD integration: webhook triggers, job queues, and status checks",
            "Search: code search with trigram indexing and syntax-aware ranking",
        ],
        "Design GitHub with repository storage, PR workflow, and code search architecture.",
        "Git internals book, GitHub engineering blog",
    ),
    (
        "Design a Web Crawler",
        [
            "Crawl frontier: URL queue, politeness delays, and robots.txt compliance",
            "Deduplication: content hash and URL normalization",
            "Distributed crawling: sharding URLs by domain, fetcher workers, and parsing",
            "Storage: raw pages, extracted links, and metadata in a document store",
        ],
        "Design a distributed web crawler supporting 10B pages with dedup and politeness.",
        "Web crawling architecture guides, Mercator crawler paper",
    ),
    (
        "Design a Basic Search Engine",
        [
            "Inverted index: term frequency, posting lists, and index compression",
            "Ranking: TF-IDF, BM25, and PageRank-style link analysis",
            "Index update pipeline: crawl → parse → index → serve",
            "Query processing: boolean retrieval, phrase matching, and snippet generation",
        ],
        "Design a search engine supporting 100M documents with a ranking pipeline.",
        "Information retrieval textbook, Elasticsearch internals",
    ),
    (
        "Design Typeahead / Autocomplete",
        [
            "Trie vs inverted index for prefix search — latency and memory trade-offs",
            "Ranking autocomplete suggestions: frequency, recency, and personalization",
            "Real-time updates: how new popular queries enter the index quickly",
            "Caching top-k suggestions per prefix in Redis",
        ],
        "Design a typeahead system returning top-5 suggestions in under 10ms.",
        "System Design Primer typeahead, ByteByteGo autocomplete",
    ),
    (
        "Design a Notification System",
        [
            "Channels: push (APNS/FCM), email, SMS, and in-app — each with retries",
            "User preferences: per-channel opt-outs, quiet hours, and rate limits",
            "Event-driven: notification triggers from activity events via message queue",
            "Deduplication: prevent duplicate sends for retried events",
        ],
        "Design a notification system for push, email, and SMS with preferences and dedup.",
        "Notification system design guides, Firebase Cloud Messaging docs",
    ),
    (
        "Design an Email System",
        [
            "Sending: SMTP, MX records, SPF, DKIM, DMARC, and deliverability",
            "Receiving: inbound processing, spam filtering, and storage",
            "Storage: IMAP protocol, mailbox sharding, and full-text indexing",
            "At-scale: domain reputation, dedicated IPs, and bounce handling",
        ],
        "Design an email system (like Gmail) covering send, receive, search, and spam filtering.",
        "Gmail architecture talks, Postfix SMTP docs",
    ),
    (
        "Design a Payment System",
        [
            "Payment intent, charge flow, and idempotency keys for retry safety",
            "Ledger and double-entry accounting for financial correctness",
            "External provider webhooks: async confirmation and reconciliation",
            "Fraud detection signals and chargeback handling",
        ],
        "Design a payment system with idempotent charges, ledger, and webhook processing.",
        "Stripe docs on idempotency, Stripe engineering blog",
    ),
    (
        "Design E-commerce Checkout",
        [
            "Cart: temporary hold vs optimistic reservation with expiry",
            "Inventory: distributed lock vs optimistic concurrency for stock decrement",
            "Order lifecycle: created → paid → fulfilled → shipped → delivered",
            "Refund and return flows with compensating transactions",
        ],
        "Design e-commerce checkout with inventory reservation, payment, and order management.",
        "Amazon checkout architecture, ByteByteGo e-commerce",
    ),
    (
        "Design a Stock Trading Platform",
        [
            "Order book: bid/ask matching engine with price-time priority",
            "Order types: market, limit, stop, and cancel — state machine for each",
            "Latency requirements: low-latency matching vs durable trade confirmation",
            "Market data feed: real-time price streaming and historical OHLCV storage",
        ],
        "Design a trading platform with order book, matching engine, and market data feed.",
        "LMAX Disruptor architecture, trading system design guides",
    ),
    (
        "Design a Hotel Booking System",
        [
            "Availability calendar: room inventory by date with efficient range queries",
            "Reservation flow: hold, payment, confirmation, and cancellation with policy",
            "Double-booking prevention: optimistic lock on inventory decrement",
            "Search: geo-filtered availability with price, amenities, and rating facets",
        ],
        "Design a hotel booking system with availability calendar and concurrent reservation handling.",
        "ByteByteGo design hotel reservation, booking.com engineering",
    ),
    (
        "Design TicketMaster / Event Booking",
        [
            "Seat map: section, row, seat hierarchy with real-time availability",
            "High concurrency: flash sale traffic patterns and queue-based fairness",
            "Ticket reservation: timed hold (10 min) before payment confirmation",
            "Secondary market: transfer, resale, and barcode reissuance",
        ],
        "Design TicketMaster with seat selection, timed hold, and high-concurrency flash sales.",
        "ByteByteGo design TicketMaster, event ticketing architecture guides",
    ),
    (
        "Design Video Conferencing (Zoom-like)",
        [
            "Real-time media: WebRTC, SFU vs MCU topology trade-offs for multi-party",
            "Signaling server: SDP exchange, ICE candidates, and room management",
            "Recording: mix audio/video server-side and store to object storage",
            "Scalability: regional media servers and quality adaptation (simulcast)",
        ],
        "Design a video conferencing system supporting 100-person calls with recording.",
        "WebRTC spec, Zoom engineering blog, Agora system design",
    ),
    (
        "Design a Live Streaming Platform",
        [
            "Ingest: RTMP or WebRTC push, transcoding to HLS/DASH with adaptive bitrates",
            "Low-latency delivery: 5-30 second latency trade-off vs standard HLS",
            "Chat: WebSocket fan-out at scale with rate limiting per channel",
            "DVR: rewind buffer and VOD archive after stream ends",
        ],
        "Design a live streaming platform (Twitch-like) with ingest, delivery, and chat.",
        "Twitch engineering blog, AWS IVS docs",
    ),
    (
        "Design Ad Click Aggregation",
        [
            "Event ingestion: high-throughput click stream via Kafka topics",
            "Aggregation: windowed counts by ad, time bucket, and user segment",
            "Deduplication: exactly-once counting with bloom filters or Redis sets",
            "Query API: flexible filters, time-range aggregation, and budget alerts",
        ],
        "Design ad click aggregation supporting 100K clicks/sec with real-time reporting.",
        "Flink streaming docs, ByteByteGo ad click aggregation",
    ),
    (
        "Design an Analytics Dashboard",
        [
            "OLAP schema: star schema, fact/dimension tables, and pre-aggregation",
            "Data pipeline: real-time (Kafka + Flink) vs batch (Spark + Airflow) trade-offs",
            "Query serving: columnar storage (Parquet, DuckDB) for analytics speed",
            "Dashboard updates: push vs pull, cache TTL, and live widget refresh",
        ],
        "Design an analytics dashboard backend for a SaaS product with real-time and batch paths.",
        "Clickhouse docs, Apache Druid, dbt docs",
    ),
    (
        "Design a Distributed Message Queue (Kafka-like)",
        [
            "Log-structured storage: append-only segments, offsets, and consumer groups",
            "Partitioning: key-based routing and balanced partition assignment",
            "Replication: ISR (in-sync replicas), leader election, and durable acks",
            "Consumer offsets: at-least-once vs exactly-once delivery semantics",
        ],
        "Design a Kafka-like message queue with partitioning, replication, and consumer groups.",
        "Kafka architecture docs, Designing Data-Intensive Applications chapter 11",
    ),
    (
        "Design a Distributed Key-Value Store",
        [
            "Consistent hashing with virtual nodes for data distribution",
            "Replication: quorum reads/writes (R + W > N) for configurable consistency",
            "Conflict resolution: vector clocks and last-write-wins strategies",
            "Anti-entropy: Merkle trees for replica synchronization",
        ],
        "Design a Dynamo-style key-value store with quorum replication and conflict resolution.",
        "Dynamo paper, Designing Data-Intensive Applications chapters 5-6",
    ),
    (
        "Design API Gateway and Service Mesh",
        [
            "API gateway responsibilities: auth, rate limiting, routing, and observability",
            "Service mesh: sidecar proxy (Envoy), mTLS, circuit breaking, and retries",
            "Service discovery: DNS-based, etcd, or Consul for dynamic registration",
            "Traffic management: canary deployments, A/B routing, and shadow traffic",
        ],
        "Design an API gateway and service mesh for a microservices platform.",
        "Kong API gateway docs, Istio architecture, Envoy proxy docs",
    ),
    (
        "Design a CI/CD System",
        [
            "Pipeline stages: trigger → build → test → deploy with stage dependencies",
            "Build isolation: ephemeral containers per build with caching strategies",
            "Artifact storage: versioned build artifacts with promotion through environments",
            "Rollback: automated rollback triggers on health check failure",
        ],
        "Design a CI/CD system supporting 1000 builds/day with caching and rollback.",
        "Jenkins architecture, GitHub Actions docs, CircleCI design posts",
    ),
    (
        "Design an Online Judge (LeetCode-like)",
        [
            "Code execution: sandboxed containers (gVisor/Kata) with CPU and memory limits",
            "Test case storage: input/expected output blobs per problem",
            "Verdict pipeline: submission queue → execute → compare → persist",
            "Leaderboard: ranked by accepted submissions, time, and memory",
        ],
        "Design an online judge supporting 10K concurrent submissions with sandboxing.",
        "Codeforces architecture blog, gVisor sandbox docs",
    ),
    (
        "Design a Real-time Collaborative Editor",
        [
            "Operational transformation (OT) vs CRDT — trade-offs for conflict resolution",
            "CRDT: Automerge or Yjs for decentralized document merging",
            "Presence awareness: who is online, cursor positions, and selection highlights",
            "Persistence: incremental snapshots and operation log for undo history",
        ],
        "Design Google Docs-style collaboration with CRDT, presence, and operation log.",
        "CRDT resources, Yjs docs, Google Docs collaboration talks",
    ),
    (
        "Design a Recommendation Engine",
        [
            "Candidate generation: collaborative filtering and content-based retrieval",
            "Ranking model: feature engineering, LambdaRank, and business rule injection",
            "Cold start: new user onboarding and new item bootstrapping",
            "A/B testing infrastructure for recommendation algorithm iteration",
        ],
        "Design a recommendation engine for a learning platform with candidate gen and ranking.",
        "Netflix recommendation paper, Google two-tower model, ByteByteGo recommendation",
    ),
    (
        "Design an ML Feature Store",
        [
            "Online store: low-latency feature retrieval for real-time inference (Redis-backed)",
            "Offline store: historical feature values for training (Parquet/DeltaLake)",
            "Feature computation: stream processing for fresh features (Flink/Spark)",
            "Point-in-time correctness: prevent training-serving skew for temporal features",
        ],
        "Design an ML feature store with online, offline, and streaming computation layers.",
        "Feast architecture docs, Tecton feature store, Hopsworks docs",
    ),
    (
        "System Design Patterns Review",
        [
            "Review all 43 designs: identify the 10 patterns that appear most often",
            "Common patterns: cache-aside, fanout, saga, CQRS, event sourcing, and circuit breaker",
            "Create a personal design checklist: requirements → estimates → API → data → scale",
            "Identify your 3 weakest design areas and revisit those problems",
        ],
        "Create a system design pattern reference card and revisit 3 weak designs.",
        "System Design Primer, Designing Data-Intensive Applications review",
    ),
    (
        "Mock System Design Interviews",
        [
            "Run two timed design sessions (45 min each) with retrospective notes",
            "Practice stating assumptions, estimating scale, and comparing alternatives",
            "Handle follow-up questions: what if traffic 10x? what if a node fails?",
            "Record weak spots: estimation, data model, or scaling discussion",
        ],
        "Complete two mock system design interviews and write a gap-fix action list.",
        "Exponent system design, Pramp, interviewing.io",
    ),
    (
        "Final System Design Consolidation",
        [
            "Finalize a personal design checklist covering all stages",
            "Summarize the 12 most important systems: patterns, bottlenecks, and trade-offs",
            "Connect system design to your Python and AI projects",
            "Create a 30-day continuation plan for post-interview system design practice",
        ],
        "Publish final system design notes and a next-step continuation plan.",
        "System Design Primer, personal notes review",
    ),
]

# ─── DSA WEEKS (52 weeks — 1 question per day, pattern-driven) ────────────────
DSA_WEEKS = [
    # ARRAYS AND HASHING (weeks 1-2)
    (
        "Arrays and Hashing — Core Patterns",
        [
            "Contains Duplicate, Valid Anagram, Two Sum, and Group Anagrams",
            "Top K Frequent Elements and Encode/Decode Strings",
            "Product of Array Except Self and Valid Sudoku",
            "Pattern signal: use hash map when you need O(1) lookup of a complement, count, or seen value",
        ],
        "Solve 7 arrays/hashing problems with complexity notes and pattern signal logged.",
        "NeetCode 250 arrays and hashing playlist",
    ),
    (
        "Arrays and Hashing — Advanced Problems",
        [
            "Longest Consecutive Sequence (O(n) with set membership)",
            "Prefix sums: subarray sum equals k, range sum query",
            "Two-pass and single-pass hash map strategies",
            "Review: what invariant does your hash map store?",
        ],
        "Solve 7 more arrays/hashing problems, redo 2 misses from week 1.",
        "NeetCode 250, prefix sum guides",
    ),
    # TWO POINTERS (week 3)
    (
        "Two Pointers",
        [
            "Valid Palindrome, Two Sum II (sorted array), and 3Sum",
            "Container With Most Water and Trapping Rain Water",
            "Pattern signal: two pointers when array is sorted or you need pair/triplet",
            "Invariant: what condition moves left pointer vs right pointer?",
        ],
        "Solve 7 two-pointer problems and write the invariant for each.",
        "NeetCode 250 two pointers playlist",
    ),
    # SLIDING WINDOW (week 4)
    (
        "Sliding Window",
        [
            "Best Time to Buy and Sell Stock and Longest Substring Without Repeating",
            "Longest Repeating Character Replacement and Permutation in String",
            "Minimum Window Substring and Sliding Window Maximum",
            "Pattern signal: sliding window when you need optimal subarray/substring with constraint",
        ],
        "Solve 7 sliding window problems and write the window invariant for each.",
        "NeetCode 250 sliding window playlist",
    ),
    # STACK (week 5)
    (
        "Stack and Monotonic Stack",
        [
            "Valid Parentheses, Min Stack, and Evaluate Reverse Polish Notation",
            "Generate Parentheses and Daily Temperatures",
            "Car Fleet and Largest Rectangle in Histogram",
            "Monotonic stack invariant: what ordering does the stack preserve?",
        ],
        "Solve 7 stack problems and write the monotonic invariant for each problem.",
        "NeetCode 250 stack playlist",
    ),
    # BINARY SEARCH (weeks 6-7)
    (
        "Binary Search — Foundations",
        [
            "Binary Search, Search a 2D Matrix, and Koko Eating Bananas",
            "Search in Rotated Sorted Array and Find Minimum in Rotated Array",
            "Time-Based Key-Value Store",
            "Template: lo, hi, mid, when to move lo vs hi, and off-by-one boundary",
        ],
        "Solve 7 binary search problems and write boundary conditions before coding each.",
        "NeetCode 250 binary search playlist",
    ),
    (
        "Binary Search on Answer",
        [
            "Median of Two Sorted Arrays and Find Peak Element",
            "Minimum Capacity to Ship Packages and Split Array Largest Sum",
            "Pattern signal: binary search on answer when you can check feasibility in O(n)",
            "Capacity Exceeds K pattern: monotonic feasibility function",
        ],
        "Solve 7 binary-search-on-answer problems, write feasibility checker for each.",
        "NeetCode 250, binary search on answer templates",
    ),
    # LINKED LIST (weeks 8-9)
    (
        "Linked List — Fundamentals",
        [
            "Reverse Linked List, Merge Two Sorted Lists, and Reorder List",
            "Remove Nth Node from End and Copy List with Random Pointer",
            "Dummy node pattern and two-pointer slow/fast technique",
            "Draw pointer transitions before coding — avoid losing references",
        ],
        "Solve 7 linked list problems and diagram pointer state before and after each.",
        "NeetCode 250 linked list playlist",
    ),
    (
        "Linked List — Advanced Patterns",
        [
            "Add Two Numbers, Linked List Cycle, and Find the Duplicate Number",
            "LRU Cache implementation with doubly linked list + hash map",
            "Merge K Sorted Lists with heap",
            "Reverse Nodes in K-Group: pointer gymnastics with recursion",
        ],
        "Solve 7 advanced linked list problems including LRU Cache.",
        "NeetCode 250 linked list, LRU Cache design",
    ),
    # TREES (weeks 10-12)
    (
        "Binary Trees — Traversals and Properties",
        [
            "Invert Binary Tree, Max Depth, Diameter, and Balanced Binary Tree",
            "Same Tree, Subtree of Another Tree, and Lowest Common Ancestor",
            "Level Order BFS, Zigzag Traversal, and Right Side View",
            "Recursive vs iterative traversal — when each is cleaner",
        ],
        "Solve 7 tree traversal problems — implement both recursive and iterative for one.",
        "NeetCode 250 trees playlist",
    ),
    (
        "Binary Trees — Advanced Problems",
        [
            "Binary Tree Maximum Path Sum and Serialize/Deserialize",
            "Count Good Nodes in Binary Tree and Path Sum III",
            "Construct Binary Tree from Preorder and Inorder Traversal",
            "Post-order thinking: what does the return value mean for the parent?",
        ],
        "Solve 7 advanced tree problems and write what the recursive return value represents.",
        "NeetCode 250 trees, tree problem patterns",
    ),
    (
        "Binary Search Trees",
        [
            "Validate BST, Kth Smallest Element, and BST Iterator",
            "Insert, Delete, and Search in BST",
            "Inorder successor and predecessor in BST",
            "BST invariant: every problem exploits left < root < right for O(h) solutions",
        ],
        "Solve 7 BST problems and state the BST invariant used in each solution.",
        "NeetCode 250 BSTs, BST operations guide",
    ),
    # HEAP (weeks 13-14)
    (
        "Heap and Priority Queue — Foundations",
        [
            "Kth Largest Element in a Stream and Last Stone Weight",
            "K Closest Points to Origin and Kth Largest Element in Array",
            "Task Scheduler and Design Twitter (Top-K feed)",
            "Heap invariant: parent is always smaller (min-heap) or larger (max-heap) than children",
        ],
        "Solve 7 heap problems and explain why heap beats sorting for each.",
        "NeetCode 250 heap playlist",
    ),
    (
        "Heap — Advanced Applications",
        [
            "Find Median from Data Stream (dual heap technique)",
            "Merge K Sorted Lists and Smallest Range Covering Elements",
            "IPO and Maximum Number of Events Attended",
            "Two-heap pattern: median tracking and sliding window median",
        ],
        "Solve 7 advanced heap problems including Find Median from Data Stream.",
        "NeetCode 250 heap, two-heap technique guide",
    ),
    # BACKTRACKING (weeks 15-16)
    (
        "Backtracking — Fundamentals",
        [
            "Subsets, Subsets II (with duplicates), and Combination Sum",
            "Combination Sum II and Permutations",
            "Template: choose → recurse → unchoose (three-line backtracking)",
            "Pruning: sorted input + skip duplicates + break when sum exceeds target",
        ],
        "Solve 7 backtracking problems using the choose/recurse/unchoose template.",
        "NeetCode 250 backtracking playlist",
    ),
    (
        "Backtracking — Advanced",
        [
            "Word Search, Palindrome Partitioning, and Letter Combinations of Phone Number",
            "N-Queens and Sudoku Solver",
            "Restore IP Addresses and Word Search II (with Trie optimization)",
            "State pruning strategies: early termination and constraint propagation",
        ],
        "Solve 7 advanced backtracking problems including N-Queens.",
        "NeetCode 250 backtracking, constraint propagation guides",
    ),
    # TRIES (week 17)
    (
        "Tries and String Matching",
        [
            "Implement Trie (prefix tree) with insert, search, and startsWith",
            "Design Add and Search Words Data Structure",
            "Word Search II (Trie + backtracking for multi-word search)",
            "Replace Words and Longest Word in Dictionary",
        ],
        "Implement a full Trie and solve all 4 NeetCode trie problems.",
        "NeetCode 250 tries playlist",
    ),
    # GRAPHS (weeks 18-20)
    (
        "Graphs — BFS, DFS, and Island Problems",
        [
            "Number of Islands and Max Area of Island (DFS/BFS on grid)",
            "Clone Graph, Pacific Atlantic Water Flow, and Surrounded Regions",
            "Rotting Oranges and Walls and Gates (multi-source BFS)",
            "Visited state: avoid revisiting — use a set or in-place marking",
        ],
        "Solve 7 graph traversal problems using both BFS and DFS for at least two.",
        "NeetCode 250 graphs playlist",
    ),
    (
        "Graphs — Shortest Paths and Union-Find",
        [
            "Course Schedule I and II (topological sort with cycle detection)",
            "Redundant Connection and Number of Connected Components (Union-Find)",
            "Network Delay Time (Dijkstra) and Cheapest Flights Within K Stops",
            "Bellman-Ford for negative weights and detecting negative cycles",
        ],
        "Solve 7 graph algorithm problems covering topological sort, Union-Find, and Dijkstra.",
        "NeetCode 250 graphs, Union-Find template guide",
    ),
    (
        "Graphs — Advanced Problems",
        [
            "Word Ladder (BFS on implicit graph) and Alien Dictionary",
            "Swim in Rising Water (Dijkstra variant) and Reconstruct Itinerary (Euler path)",
            "Min Cost to Connect All Points (MST with Prim's or Kruskal's)",
            "Graph modeling: how do you represent the nodes and edges?",
        ],
        "Solve 7 advanced graph problems and write the graph model for each.",
        "NeetCode 250 advanced graphs, MST algorithms",
    ),
    # 1-D DP (weeks 21-22)
    (
        "1-D Dynamic Programming — Linear Patterns",
        [
            "Climbing Stairs, Min Cost Climbing Stairs, and House Robber",
            "House Robber II, Longest Palindromic Substring, and Palindromic Substrings",
            "Decode Ways and Coin Change",
            "DP state definition: dp[i] means what? Write it before coding.",
        ],
        "Solve 7 1-D DP problems, writing the state definition and recurrence for each.",
        "NeetCode 250 1-D DP playlist",
    ),
    (
        "1-D Dynamic Programming — Subsequences",
        [
            "Maximum Product Subarray, Word Break, and Longest Increasing Subsequence",
            "Partition Equal Subset Sum and Target Sum",
            "Jump Game and Jump Game II",
            "Compare memoization top-down vs tabulation bottom-up for clarity",
        ],
        "Solve 7 subsequence DP problems, implement both memoization and tabulation for one.",
        "NeetCode 250 1-D DP, DP optimization patterns",
    ),
    # 2-D DP (weeks 23-24)
    (
        "2-D Dynamic Programming",
        [
            "Unique Paths, Unique Paths II, and Longest Common Subsequence",
            "Best Time to Buy and Sell with Cooldown and with Transaction Fee",
            "Coin Change II and Target Sum (2-D variant)",
            "State dimensions: dp[i][j] — what does each axis represent?",
        ],
        "Solve 7 2-D DP problems and write the state dimensions before coding each.",
        "NeetCode 250 2-D DP playlist",
    ),
    (
        "DP — State Machines and Hard Problems",
        [
            "Edit Distance and Interleaving String",
            "Distinct Subsequences and Burst Balloons",
            "Regular Expression Matching and Wildcard Matching",
            "Interval DP: think in subproblems of range [i, j]",
        ],
        "Solve 7 hard DP problems — spend 30 minutes before looking at hints.",
        "NeetCode 250 2-D DP hard, interval DP guides",
    ),
    # GREEDY (week 25)
    (
        "Greedy Algorithms",
        [
            "Maximum Subarray (Kadane's), Jump Game, and Jump Game II",
            "Gas Station, Hand of Straights, and Merge Triplets to Form Target",
            "Partition Labels and Valid Parenthesis String",
            "Greedy proof: why is the local choice globally safe? Write exchange argument.",
        ],
        "Solve 7 greedy problems and write the exchange argument for two of them.",
        "NeetCode 250 greedy playlist",
    ),
    # INTERVALS (week 26)
    (
        "Intervals and Sweep Line",
        [
            "Insert Interval, Merge Intervals, and Non-overlapping Intervals",
            "Meeting Rooms I and II (min heap for active meetings)",
            "Minimum Interval to Include Each Query (offline sweep)",
            "Sort intervals by start — what does sorting by end achieve differently?",
        ],
        "Solve 7 interval problems and diagram the sweep line for two of them.",
        "NeetCode 250 intervals playlist",
    ),
    # MATH AND BIT MANIPULATION (week 27)
    (
        "Math, Bit Manipulation, and Geometry",
        [
            "Rotate Image, Spiral Matrix, and Set Matrix Zeroes",
            "Single Number, Number of 1 Bits, and Counting Bits",
            "Reverse Bits, Missing Number, and Sum of Two Integers (XOR)",
            "Bit tricks: XOR self-cancellation, power-of-two check, and isolating lowest bit",
        ],
        "Solve 7 math/bit problems and write the bit operation intuition for each.",
        "NeetCode 250 math and bit manipulation",
    ),
    # REVIEW (weeks 28-29)
    (
        "Comprehensive Review — Arrays through Trees",
        [
            "Redo every problem logged as 'struggled' or 'revisit' from weeks 1-14",
            "Focus on: two pointers, sliding window, binary search, and tree recursion",
            "Write pattern signal cards: 'when I see X constraint, I reach for Y pattern'",
            "Time each problem: under 20 min for easy, under 35 min for medium",
        ],
        "Redo 7+ missed problems and create pattern signal flashcards for reviewed topics.",
        "Personal mistake log, NeetCode review lists",
    ),
    (
        "Comprehensive Review — Graphs through DP",
        [
            "Redo every logged miss from weeks 15-27 (backtracking through bit manipulation)",
            "Focus on: graph BFS/DFS, Union-Find, 1-D DP, and greedy",
            "Speed check: can you code each solved pattern in under 10 minutes from template?",
            "Identify your top 3 recurring failure modes — log them explicitly",
        ],
        "Redo 7+ missed problems and update the recurring failure mode log.",
        "Personal mistake log, NeetCode review lists",
    ),
    # HARD PROBLEMS (weeks 30-32)
    (
        "Hard Problems — Arrays and Strings",
        [
            "Sliding Window Maximum and Minimum Window Substring",
            "Longest Substring with At Most K Distinct Characters and Substring with Concatenation of All Words",
            "N-Queens II and Wildcard Matching",
            "Spend 30 minutes on each before hints — time on hard problems builds tolerance",
        ],
        "Solve 5-7 hard array/string problems and document your approach before looking at solutions.",
        "LeetCode hard problems, NeetCode premium",
    ),
    (
        "Hard Problems — Trees and Graphs",
        [
            "Binary Tree Maximum Path Sum, Serialize and Deserialize Binary Tree",
            "Word Ladder II (BFS + backtrack all shortest paths) and Alien Dictionary",
            "Critical Connections in a Network (Tarjan's bridges) and Redundant Connection II",
            "Graph edge cases: disconnected graphs, self-loops, and cycles",
        ],
        "Solve 5-7 hard tree/graph problems with full trace-through of your solution.",
        "LeetCode hard, NeetCode advanced graphs",
    ),
    (
        "Hard Problems — Dynamic Programming",
        [
            "Burst Balloons, Regular Expression Matching, and Edit Distance",
            "Distinct Subsequences, Longest Increasing Path in a Matrix, and Interleaving String",
            "Cherry Pickup and Longest Arithmetic Subsequence",
            "DP insight: can you identify the subproblem before looking at the solution?",
        ],
        "Solve 5-7 hard DP problems — log the subproblem insight for each.",
        "LeetCode hard DP, DP optimization guides",
    ),
    # LEETCODE 75 (weeks 33-34)
    (
        "LeetCode 75 — Core Skills Part 1",
        [
            "LeetCode 75 selected problems: array/string, two pointers, sliding window",
            "Stack, prefix sum, and hash map category problems from the LeetCode 75 list",
            "Timed: 45 minutes per medium, 60 minutes per hard",
            "Review: after each problem, verify time/space complexity and edge cases",
        ],
        "Complete 7 problems from the LeetCode 75 list with clean, tested code.",
        "LeetCode 75 official list, NeetCode LeetCode 75 playlist",
    ),
    (
        "LeetCode 75 — Core Skills Part 2",
        [
            "LeetCode 75 selected problems: binary search, backtracking, graphs, DP",
            "Tree BFS/DFS, heap, and bit manipulation categories",
            "Focus on clean code: variable naming, early returns, and no redundant checks",
            "Explain each solution out loud as if presenting to an interviewer",
        ],
        "Complete 7 more LeetCode 75 problems with verbal explanation after each.",
        "LeetCode 75 official list",
    ),
    # COMPANY PATTERNS (week 35)
    (
        "Company-Specific Interview Patterns",
        [
            "Amazon: leadership principles + coding — design and scale-focused problems",
            "Google: algorithm efficiency, edge cases, and clean generalizable solutions",
            "Meta: product context, graph problems (social graph), and system coupling",
            "Microsoft: patterns in arrays, strings, and trees from real interview reports",
        ],
        "Solve 7 problems frequently reported in FAANG/MANGA interviews this week.",
        "Glassdoor interview reports, LeetCode company tag filters",
    ),
    # SYSTEM DESIGN ALGOS (week 36)
    (
        "System-Design-Related Algorithms",
        [
            "Consistent hashing: implement the ring, virtual nodes, and rebalancing",
            "Bloom filter: false positive rate, bit array, and multiple hash functions",
            "HyperLogLog: approximate cardinality counting for large-scale analytics",
            "Count-Min Sketch: frequency estimation under memory constraints",
        ],
        "Implement consistent hashing and bloom filter from scratch with tests.",
        "Consistent hashing paper, Bloom filter tutorial, HyperLogLog paper",
    ),
    # CONCURRENCY (week 37)
    (
        "Concurrency and Thread-Safe Data Structures",
        [
            "Producer-Consumer with bounded blocking queue",
            "Read-Write Lock: allow concurrent reads, exclusive writes",
            "Thread-safe Singleton and barriers for parallel task coordination",
            "LeetCode concurrency section: Print in Order, FizzBuzz Multithreaded",
        ],
        "Solve 5 LeetCode concurrency problems and implement a producer-consumer queue.",
        "LeetCode concurrency tag, Java/Python threading docs",
    ),
    # SPEED TRAINING (weeks 38-40)
    (
        "Problem-Solving Speed Training",
        [
            "Solve 2 problems per session under 20 minutes each (medium difficulty)",
            "No Googling during the solve — rely only on your templates",
            "Log time-to-first-correct-approach, not just time-to-submission",
            "Identify patterns where your first approach is usually wrong",
        ],
        "Complete 14 timed problems this week — log approach selection time for each.",
        "LeetCode timer mode, personal templates",
    ),
    (
        "Timed Sessions — 45-Minute Problems",
        [
            "One hard problem per day with strict 45-minute limit",
            "After time up: review optimal solution and write down the key insight missed",
            "Pattern: what constraint or structure should have signaled the approach?",
            "Track: number of problems where you found the right approach within 15 minutes",
        ],
        "Complete 5 timed 45-minute hard problems and log key insights missed.",
        "LeetCode hard list, interviewing.io practice",
    ),
    (
        "Mixed Pattern Review",
        [
            "7 randomly selected problems across all patterns — simulate interview randomness",
            "Force yourself to identify the pattern before writing any code",
            "If stuck after 10 minutes: write out what you know about the data structure or algorithm",
            "Measure: pattern identification accuracy — how often do you pick the right approach?",
        ],
        "Complete 7 random mixed-pattern problems and log pattern identification accuracy.",
        "LeetCode random, NeetCode shuffle mode",
    ),
    # MOCK INTERVIEWS (weeks 41-43)
    (
        "Mock Interview Set 1",
        [
            "Two problems back-to-back simulating a 1-hour interview (1 easy + 1 medium)",
            "Talk through your approach before coding — interviewer wants to hear your thinking",
            "Write code on whiteboard or plain editor — no IDE autocomplete",
            "Retrospective: what would the interviewer have flagged?",
        ],
        "Complete two mock interview sessions and write a retrospective for each.",
        "Pramp, interviewing.io, LeetCode mock interviews",
    ),
    (
        "Mock Interview Set 2",
        [
            "Two problems: 1 medium + 1 hard with 45-min limit each",
            "Handle follow-up questions: optimize, add constraints, or scale",
            "Practice verbal complexity analysis: state time and space before submitting",
            "Peer review: swap with a study partner or use AI review",
        ],
        "Complete two more mock interviews with follow-up question practice.",
        "Pramp, interviewing.io",
    ),
    (
        "Mock Interview Set 3 — Full Simulation",
        [
            "Full 90-minute mock: 2 coding problems + 15-min behavioral questions",
            "Behavioral: STAR format — Situation, Task, Action, Result — for coding stories",
            "Simulate real conditions: no hints, quiet room, timer running",
            "Debrief: score yourself on communication, correctness, efficiency, and edge cases",
        ],
        "Complete one full 90-min mock interview simulation with a written debrief.",
        "STAR interview method, coding interview handbook",
    ),
    # WEAKNESS TARGETING (week 44)
    (
        "Weakness Targeting Sprint",
        [
            "Identify the 3 categories where you have the most unsolved or struggled problems",
            "Do a focused 2-day sprint on each weak category (2 problems × 3 days each)",
            "Re-read the editorial for every problem you could not solve without hints",
            "Update your pattern signal cards for the weak categories",
        ],
        "Solve 6+ targeted problems in your 3 weakest categories and update pattern cards.",
        "Personal mistake log, NeetCode category playlists",
    ),
    # FINAL ROUNDS (weeks 45-52)
    (
        "Final Hard Problem Review",
        [
            "Redo the 10 hardest problems from your mistake log one more time",
            "Aim for first-attempt correct solutions within 45 minutes",
            "Note: which problems still require hints vs which you can solve independently?",
            "Celebrate every problem that moved from 'hint needed' to 'solved independently'",
        ],
        "Complete 10 hard problem reruns and update your solved-independently tracker.",
        "Personal mistake log",
    ),
    (
        "Behavioral and Technical Mix",
        [
            "Coding: 1 medium problem + 1 system-design-adjacent algorithm per day",
            "Behavioral: prepare 5 STAR stories covering leadership, failure, and collaboration",
            "Practice answering: 'Tell me about a time you optimized something significant'",
            "Map each STAR story to a project in your portfolio",
        ],
        "Complete 4 coding problems and write 5 polished STAR stories.",
        "STAR interview method, coding interview handbook",
    ),
    (
        "Contest-Style Problem Solving",
        [
            "LeetCode weekly or biweekly contest: 4 problems in 90 minutes",
            "Focus on problems 1-3 (easy to medium-hard) — problem 4 is bonus",
            "Post-contest: review all unsolved problems and write pattern notes",
            "Track contest performance: what quartile are you in?",
        ],
        "Participate in one LeetCode contest and review all unsolved problems afterward.",
        "LeetCode contest archive",
    ),
    (
        "Pattern Mastery Assessment",
        [
            "Self-test: write the solution template for each of the 20 core patterns from memory",
            "Templates: two pointers, sliding window, binary search, BFS/DFS, Union-Find, DP",
            "Mark each template as: fluent (< 5 min), practiced (5-15 min), needs review (> 15 min)",
            "Spend remaining time on templates marked 'needs review'",
        ],
        "Complete pattern template assessment and produce a fluency map across all patterns.",
        "NeetCode pattern templates, personal notes",
    ),
    (
        "Pre-Interview Final Polish",
        [
            "Redo your top 15 favorite problems — ones you solved well — to build confidence",
            "Review edge cases you commonly miss: empty input, single element, all same, overflow",
            "Read through your pattern signal cards one final time",
            "Sleep well, eat well — cognitive performance matters as much as preparation",
        ],
        "Complete 7 confidence-building reruns and review all pattern signal cards.",
        "Personal notes, coding interview handbook",
    ),
    (
        "Full Mock Interview Day",
        [
            "Morning: 1 full coding interview simulation (2 problems, 60 min)",
            "Afternoon: 1 system design interview simulation (1 design, 45 min)",
            "Evening: review both mocks and write final gap list",
            "Priority: any gap that can be closed in 2 hours — fix it tonight",
        ],
        "Complete a full mock interview day and close any 2-hour-fixable gaps.",
        "Pramp, interviewing.io",
    ),
    (
        "Consolidation and Next-Step Plan",
        [
            "Celebrate: count how many problems you can now solve that you could not 52 weeks ago",
            "Archive: organized notes, templates, and pattern signal cards in one place",
            "Plan: 30-day post-journey practice routine (3 problems/week minimum)",
            "Identify next level: competitive programming, ML-specific algorithms, or system scaling",
        ],
        "Publish your final DSA notes, pattern library, and 30-day continuation plan.",
        "NeetCode roadmap review, competitive programming next steps",
    ),
]


BEHAVIORAL_WEEKS = [
    (
        "Introduction to the STAR Method",
        [
            "Understand the Situation, Task, Action, and Result framework",
            "Identify key behavioral competencies: collaboration, leadership, conflict resolution, and handling failure",
            "Brainstorm a list of 10 professional experiences to draw stories from",
            "Set up your STAR story builder workspace",
        ],
        "Create your master experience log and list of 10 potential STAR stories.",
        "STAR Interview Method Guide, Tech Interview Handbook",
    ),
    (
        "Conflict Resolution — Active Collaboration",
        [
            "Draft a STAR story about resolving a technical disagreement with another engineer",
            "Focus on the Situation (varying perspectives) and Action (how you built consensus)",
            "Ensure the Result demonstrates improved team dynamics or architecture",
            "Practice explaining the story out loud in under 3 minutes",
        ],
        "Complete one draft STAR story on Technical Disagreement.",
        "Crucial Conversations book, STAR templates",
    ),
    (
        "Technical Failure and Recovery",
        [
            "Draft a STAR story about a time you caused a bug or outage or faced a major technical failure",
            "Emphasize the Task (responsibility), your Action (mitigation and debugging), and the Result (post-mortem and prevention)",
            "Ensure you do not sound defensive — own the mistake and highlight what you learned",
            "Re-run this story with a peer or recorder",
        ],
        "Complete one draft STAR story on Technical Failure.",
        "Post-Mortem Guidelines, SRE Book chapter on post-mortems",
    ),
    (
        "Leading a Project Slice",
        [
            "Draft a STAR story about taking ownership of a specific feature, migration, or project section",
            "Highlight Situation (scope and dependencies), Task (your lead role), Action (coordination and code delivery), and Result (business impact)",
            "Include metric-driven results (e.g. reduced latency by 30%, shipped 2 weeks early)",
            "Review the story for clarity and conciseness",
        ],
        "Complete one draft STAR story on Technical Leadership.",
        "Staff Engineer resources, Leadership STAR patterns",
    ),
    (
        "Working with Ambiguity",
        [
            "Draft a STAR story about building a system or feature with incomplete or shifting requirements",
            "Highlight your Action: how you gathered info, defined boundaries, and built a flexible architecture",
            "Explain how the Result satisfied the customer or business goal despite initial uncertainty",
            "Practice the story to ensure smooth delivery",
        ],
        "Complete one draft STAR story on Managing Ambiguity.",
        "Tech Lead Academy resources, Ambiguity frameworks",
    ),
    (
        "Explaining Technical Trade-offs",
        [
            "Draft a STAR story where you had to choose between two architectural paths (e.g., SQL vs NoSQL, buy vs build)",
            "Clearly explain the Situation (constraints), Actions (evaluation criteria and benchmarks), and Result (why the choice was correct)",
            "Keep the explanation accessible to both engineers and product managers",
            "Get feedback from a mock interviewer",
        ],
        "Complete one draft STAR story on Technical Decision Making.",
        "DDIA trade-off analysis, System Design templates",
    ),
    (
        "Mentorship and Team Growth",
        [
            "Draft a STAR story about mentoring a junior engineer or helping a teammate overcome a blocker",
            "Highlight the Situation (their gap or struggle) and your Action (how you coached them without doing the work for them)",
            "Demonstrate the Result: their growth, independence, and contribution to the team",
            "Focus on empathy and team-first leadership",
        ],
        "Complete one draft STAR story on Mentoring/Collaboration.",
        "Engineering Manager coaching frameworks",
    ),
    (
        "Influence without Authority",
        [
            "Draft a STAR story about persuading your team or stakeholders to adopt a new tool, pattern, or practice",
            "Highlight the Situation (resistance or status quo) and your Action (using data, prototypes, and alignment)",
            "Show the Result: adoption, migration success, and overall productivity gains",
            "Make sure your persuasion is based on collaboration rather than coercion",
        ],
        "Complete one draft STAR story on Persuasion and Influence.",
        "Tech Lead influence guides",
    ),
    (
        "STAR Story Polish and Peer Review",
        [
            "Review your top 4 STAR stories (Conflict, Failure, Leadership, Ambiguity)",
            "Trim unnecessary technical detail — focus on your personal actions and decisions",
            "Run mock behavioral interviews using your prepared stories",
            "Refine delivery: avoid filler words, maintain professional tone, stick to 3-minute limit",
        ],
        "Polish 4 master STAR stories and record your verbal delivery of each.",
        "Tech Interview Handbook behavioral guide",
    ),
    (
        "Addressing Gaps and Weaknesses",
        [
            "Identify any behavioral questions that still make you uncomfortable (e.g. 'What is your greatest weakness?')",
            "Draft honest, self-aware responses that demonstrate active improvement",
            "Map stories to a wider matrix of secondary questions (e.g., prioritization, deadlines, difficult managers)",
            "Update your STAR story bank with any new stories needed",
        ],
        "Complete responses for your top 5 feared behavioral questions.",
        "Behavioral interview prep sheets",
    ),
    (
        "Verbal Fluency and Speed Running",
        [
            "Practice the transition from question to story: how to select the right story in under 5 seconds",
            "Do a speed run: answer 10 random behavioral questions using your core STAR stories",
            "Focus on structural clarity: Situation (15%), Task (10%), Action (50%), Result (25%)",
            "Ensure results are always concrete and measurable",
        ],
        "Complete a speed-run session of 10 behavioral questions with a timer.",
        "Pramp behavioral mock interviews",
    ),
    (
        "Final Behavioral Polish",
        [
            "Finalize your master bank of 6 highly polished STAR stories",
            "Confirm that each story is mapped to 2-3 different behavioral questions",
            "Do a full, uninterrupted mock behavioral interview",
            "Celebrate your readiness: you are now equipped to handle any behavioral round!",
        ],
        "Complete a full behavioral mock interview and save your final STAR story bank.",
        "Tech Interview Handbook behavioral checklist",
    ),
]


def build_week(track: str, week: int, title: str, topics: list[str], deliverable: str, resource: str) -> dict:
    month = ((week - 1) // 4) + 1
    phase_idx = min(month - 1, len(MONTH_PHASES) - 1)
    phase = MONTH_PHASES[phase_idx]
    week_total_hours = weekly_total_for_week(week)
    week_targets = scaled_targets_for_week(week)
    if track == "behavioral":
        track_hours = 1.0
    else:
        track_hours = week_targets.get(track, week_targets.get("python", 4.0))
    topic_hours = round(track_hours / max(len(topics), 1), 1)
    topic_docs = [
        {
            "id": f"{track}-w{week}-t{idx}",
            "title": topic,
            "description": topic,
            "suggested_hours": topic_hours,
        }
        for idx, topic in enumerate(topics, start=1)
    ]
    return {
        "track": track,
        "week": week,
        "month": month,
        "phase": phase["name"],
        "title": title,
        "description": (
            f"Month {month}, week {week}: {title}. Spend about {track_hours}h on this track. "
            "Learn the concept, implement or design it, test your understanding, "
            "write what confused you, and move on. Sunday stays free."
        ),
        "topics": topic_docs,
        "time_budget": (
            f"This track: {track_hours:g}h. Weekly total: {week_total_hours:g}h. "
            f"Split: Python {week_targets['python']:g}h | AI {week_targets['ai']:g}h | "
            f"SD {week_targets['sd']:g}h | DSA {week_targets['leetcode']:g}h. "
            + (
                "Schedule: Mon-Fri 3-4h/day, Sat 5h, Sun free."
                if week <= 4
                else (
                    "Schedule: Mon-Fri 4h/day, Sat 6h, Sun free."
                    if week <= 20
                    else "Schedule: Mon-Fri 4-5h/day, Sat 6h, Sun free."
                )
            )
        ),
        "leetcode": phase["leetcode"],
        "deliverable": deliverable,
        "resource": resource,
    }


def build_curriculum() -> list[dict]:
    weeks: list[dict] = []
    for track, plan in (
        ("python", PYTHON_WEEKS),
        ("ai", AI_WEEKS),
        ("sd", SD_WEEKS),
        ("leetcode", DSA_WEEKS),
        ("behavioral", BEHAVIORAL_WEEKS),
    ):
        for idx, (title, topics, deliverable, resource) in enumerate(plan, start=1):
            weeks.append(build_week(track, idx, title, topics, deliverable, resource))
    return weeks


CURRICULUM_WEEKS = build_curriculum()


async def seed_curriculum(database):
    metadata = database["seed_metadata"]
    current = await metadata.find_one({"name": "curriculum"}, {"_id": 0})
    should_refresh = (
        not current
        or current.get("version") != CURRICULUM_VERSION
        or await database["curriculum"].count_documents({}) != len(CURRICULUM_WEEKS)
    )

    if should_refresh:
        await database["curriculum"].delete_many({})
        await database["curriculum"].insert_many(CURRICULUM_WEEKS)
        await database["curriculum"].create_index([("track", 1), ("week", 1)], unique=True)
        await metadata.update_one(
            {"name": "curriculum"},
            {"$set": {"version": CURRICULUM_VERSION, "weeks": TOTAL_WEEKS, "tracks": 5}},
            upsert=True,
        )

        existing_config = await database["journey_config"].find_one({}, {"_id": 0})
        await database["journey_config"].update_one(
            {},
            {
                "$set": {
                    "start_date": (existing_config or {}).get("start_date", date.today().isoformat()),
                    "weekly_hours_goal": WEEKLY_HOURS_GOAL,
                    "duration_weeks": TOTAL_WEEKS,
                    "weekly_leetcode_goal": (existing_config or {}).get("weekly_leetcode_goal", 7),
                    "leetcode_easy_goal": (existing_config or {}).get("leetcode_easy_goal", 0),
                    "leetcode_medium_goal": (existing_config or {}).get("leetcode_medium_goal", 0),
                    "leetcode_hard_goal": (existing_config or {}).get("leetcode_hard_goal", 0),
                }
            },
            upsert=True,
        )

    if should_refresh or await database["hour_targets"].count_documents({}) == 0:
        await database["hour_targets"].delete_many({})
        await database["hour_targets"].insert_many(build_hour_targets(TOTAL_WEEKS))
        await database["hour_targets"].create_index("week", unique=True)

    if should_refresh or await database["resources"].count_documents({"source": "seed"}) == 0:
        await database["resources"].delete_many({"source": "seed"})
        await database["resources"].insert_many(RESOURCES)
        await database["resources"].create_index([("track", 1), ("week", 1)])

    topic_bank_current = await metadata.find_one({"name": "topic_bank"}, {"_id": 0})
    should_refresh_topic_bank = (
        not topic_bank_current
        or topic_bank_current.get("version") != TOPIC_BANK_VERSION
        or await database["topic_bank"].count_documents({}) != len(TOPIC_BANK)
    )
    if should_refresh_topic_bank:
        await database["topic_bank"].delete_many({})
        await database["topic_bank"].insert_many(TOPIC_BANK)
        await database["topic_bank"].create_index([("lane", 1), ("category", 1), ("order", 1)])
        await database["topic_bank"].create_index("id", unique=True)
        await metadata.update_one(
            {"name": "topic_bank"},
            {"$set": {"version": TOPIC_BANK_VERSION, "topics": len(TOPIC_BANK)}},
            upsert=True,
        )

    for tip in TRACK_TIPS:
        await database["track_info"].update_one(
            {"track": tip["track"]},
            {"$set": tip},
            upsert=True,
        )
    await database["track_info"].create_index("track", unique=True)
