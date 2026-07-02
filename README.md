# Dykora-Agent

Nền tảng học tiếng Trung cho người Việt với AI gia sư (LangGraph).

## Kiến trúc

```
Frontend: Next.js 15 (App Router) + TypeScript + Tailwind 4 + shadcn/ui
        |
        | HTTP (REST + SSE streaming)
        v
Backend:  FastAPI + SQLAlchemy 2.0 async + Alembic + LangGraph
        |
        v
Database: MySQL 8.4 LTS (utf8mb4)
          - users, profiles, lessons, vocab, grammar, quizzes
          - user_progress, game_sessions
          - agent_threads, agent_messages, agent_tool_calls, agent_memories
```

## Cấu trúc thư mục

```
.
├── apps/
│   ├── api/                # FastAPI backend
│   │   ├── app/
│   │   │   ├── core/       # config, security
│   │   │   ├── db/         # session, base, models
│   │   │   ├── schemas/    # Pydantic schemas
│   │   │   ├── api/v1/     # routes
│   │   │   ├── services/   # business logic
│   │   │   ├── agent/      # LangGraph graph, tools, prompts
│   │   │   └── main.py
│   │   ├── alembic/        # migrations
│   │   └── pyproject.toml
│   └── web/                # Next.js frontend
│       ├── src/
│       │   ├── app/        # routes (App Router)
│       │   ├── components/ # UI components
│       │   ├── lib/        # api client, utils
│       │   └── stores/     # zustand stores
│       └── package.json
├── docker-compose.yml      # MySQL 8.4 LTS
├── .env.example
└── README.md
```

## Quick start

> Dùng **pnpm workspace** — một công cụ duy nhất cho cả FE và BE.

### 1. Yêu cầu (lần đầu)
- Node.js ≥ 20
- pnpm ≥ 9 (`npm install -g pnpm`)
- uv (Python): `powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"`
- Docker Desktop (cho MySQL)

### 2. Setup + chạy

```bash
pnpm setup    # cài deps + bật MySQL + migrations (lần đầu)
pnpm dev      # chạy FE + BE song song
```

- **Web**: http://localhost:3000
- **API**: http://localhost:8000
- **API docs**: http://localhost:8000/docs

> Tài khoản demo: `demo@nihao.ai` / `123456` (hoặc click "Đăng nhập demo" ở trang login)

### Các lệnh hay dùng

```bash
pnpm dev          # FE + BE đồng thời
pnpm dev:web      # chỉ FE
pnpm dev:api      # chỉ BE
pnpm build        # build FE production
pnpm db:up        # bật MySQL
pnpm db:down      # tắt MySQL
pnpm db:reset     # xoá data + bật lại
pnpm api:migrate  # chạy Alembic
pnpm api:seed     # seed dữ liệu mẫu
pnpm clean        # xoá cache
```

Xem **QUICKSTART.md** để biết đầy đủ.