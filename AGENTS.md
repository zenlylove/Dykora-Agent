# AGENTS.md — Notes for AI coding agents

Project: Dykora Agent — AI gia sư tiếng Trung cho người Việt.
Stack: Next.js 15 + TypeScript + Tailwind 4 + shadcn/ui (frontend), FastAPI + SQLAlchemy 2.0 async + LangGraph (backend), MySQL 8.4 LTS (database).

## Quy ước kiến trúc

1. **Frontend KHÔNG gọi trực tiếp MySQL / OpenAI**. Mọi request đi qua FastAPI.
2. **LangGraph agent chỉ được gọi DB qua tool**. Không tự ý generate SQL trong prompt.
3. **Mọi bảng có dữ liệu tiếng Trung phải dùng utf8mb4 / utf8mb4_0900_ai_ci**.
4. **Score game KHÔNG tin tưởng tuyệt đối từ frontend** — `GameService._sanitize_score` đã cap.
5. **Memory AI tách riêng khỏi message**: messages = lịch sử chat, memories = insights dài hạn.
6. **Tool agent ghi vào DB** phải trả về chuỗi xác nhận để LLM biết đã lưu thành công.

## Thư mục quan trọng

- `apps/api/app/db/models/` — ORM models (đăng ký với `Base.metadata`)
- `apps/api/app/agent/tools.py` — LangGraph tools, mỗi tool = 1 function với `@tool`
- `apps/api/app/agent/graph.py` — StateGraph definition
- `apps/api/app/agent/prompts.py` — SYSTEM_PROMPT, WELCOME_PROMPT
- `apps/api/alembic/versions/` — Migrations, định dạng `XXXX_description.py`
- `apps/web/src/lib/api-client.ts` — Axios instance + typed API helpers
- `apps/web/src/stores/` — Zustand stores
- `apps/web/src/components/ui/` — shadcn/ui components

## Khi thêm model mới

1. Tạo file trong `apps/api/app/db/models/`
2. Export trong `__init__.py` của cùng package
3. Tạo migration: `cd apps/api && uv run alembic revision --autogenerate -m "add_xxx"`
4. Tạo Pydantic schemas trong `apps/api/app/schemas/`
5. Tạo service trong `apps/api/app/services/`
6. Tạo route trong `apps/api/app/api/v1/`
7. Đăng ký route trong `apps/api/app/api/v1/__init__.py`
8. Cập nhật `apps/web/src/lib/api-client.ts` với types + API helpers

## Khi thêm tool cho agent

1. Thêm function vào `apps/api/app/agent/tools.py` với `@tool` decorator
2. Thêm vào list `ALL_TOOLS` ở cuối file
3. Tool phải là `async function`, nhận typed args, trả về `str`
4. Tool phải validate input và trả message lỗi rõ ràng nếu invalid

## Khi thêm page mới

1. Tạo folder trong `apps/web/src/app/<route>/page.tsx`
2. Dùng `'use client'` nếu cần state/effects
3. Wrap auth-protected routes bằng `AuthGuard` (đã wrap trong `layout.tsx`)
4. UI components từ `@/components/ui/*`, icons từ `lucide-react`

## Lệnh thường dùng

```bash
# MySQL
docker compose up -d mysql

# Backend
cd apps/api
uv sync
uv run alembic upgrade head
uv run python -m app.scripts.seed
uv run uvicorn app.main:app --reload --port 8000

# Frontend
cd apps/web
pnpm install
pnpm dev

# Health check
curl http://localhost:8000/health
```