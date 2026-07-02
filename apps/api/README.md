# Dykora Agent API

Backend FastAPI + LangGraph + MySQL 8.4 LTS.

## Cài đặt

Dùng [uv](https://github.com/astral-sh/uv) (khuyến nghị) hoặc pip:

```bash
# với uv
uv sync

# hoặc với pip
python -m venv .venv
.venv\Scripts\activate          # Windows
source .venv/bin/activate       # macOS/Linux
pip install -e .
```

## Chạy migration

```bash
uv run alembic upgrade head
```

## Seed dữ liệu mẫu (tùy chọn)

```bash
uv run python -m app.scripts.seed
```

## Khởi động dev server

```bash
uv run uvicorn app.main:app --reload --port 8000
```

## Cấu trúc

```
app/
├── core/           # config, security, logging
├── db/             # session, base, models (SQLAlchemy)
├── schemas/        # Pydantic v2 schemas
├── api/v1/         # REST routes
├── services/       # business logic
├── agent/          # LangGraph graph + tools + prompts
├── scripts/        # CLI scripts (seed, etc.)
└── main.py
```