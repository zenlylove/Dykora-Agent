# 🚀 Dykora Agent — Quick Start

> Toàn bộ dự án dùng **pnpm workspace** — một công cụ duy nhất cho cả FE và BE.

## 0. Yêu cầu (lần đầu tiên)

```powershell
# 1. Cài Node.js >= 20: https://nodejs.org

# 2. Cài pnpm
npm install -g pnpm

# 3. (Tuỳ chọn) Cài uv cho Python backend
# Windows PowerShell:
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
# macOS/Linux:
# curl -LsSf https://astral.sh/uv/install.sh | sh

# 4. (Tuỳ chọn) Cài Docker Desktop cho MySQL: https://docker.com
```

> **Không có uv?** FE vẫn chạy đầy đủ với mock data, không cần backend.
> **Không có Docker?** FE mock vẫn chạy, chỉ cần Docker khi muốn tích hợp MySQL.

---

## 1. Cài lần đầu

```powershell
cd E:\Dykora-Agent
pnpm install
```

Lệnh này:
- Cài JS deps cho root + `apps/web`
- Tự động chạy `uv sync` nếu có uv (cài Python deps cho `apps/api`)
- Không lỗi nếu chưa có uv (chỉ cảnh báo)

---

## 2. Chạy dev

### Chế độ 1: Chỉ FE (mock data, không cần backend/MySQL)

```powershell
pnpm dev:web
```

Mở http://localhost:3000. Tài khoản demo: `demo@nihao.ai` / `123456`

### Chế độ 2: FE + BE (cần có uv + Docker)

```powershell
# Setup MySQL + migrations (lần đầu)
pnpm db:up
pnpm api:migrate

# Chạy cả 2
pnpm dev
```

Output:
```
@dykora/web: ▲ Next.js 15 ready on http://localhost:3000
@dykora/api: 🚀 Starting FastAPI on http://localhost:8000
```

---

## 3. Các lệnh thường dùng

### Phát triển

| Lệnh | Mô tả |
|-------|-------|
| `pnpm dev` | Chạy FE + BE song song |
| `pnpm dev:web` | Chỉ frontend |
| `pnpm dev:api` | Chỉ backend |
| `pnpm build` | Build FE production |
| `pnpm start` | Chạy bản production |

### Database

| Lệnh | Mô tả |
|-------|-------|
| `pnpm db:up` | Bật MySQL container |
| `pnpm db:down` | Tắt MySQL |
| `pnpm db:reset` | Xoá data + khởi tạo lại |
| `pnpm db:logs` | Xem log MySQL |

### Backend

| Lệnh | Mô tả |
|-------|-------|
| `pnpm api:install` | Cài Python deps (uv sync) |
| `pnpm api:migrate` | Chạy Alembic migrations |
| `pnpm api:migrate:new "msg"` | Tạo migration mới |
| `pnpm api:seed` | Seed data mẫu |
| `pnpm api:shell` | Mở Python shell |
| `pnpm api:test` | Chạy pytest |
| `pnpm api:lint` | Ruff check |

### Setup nhanh

| Lệnh | Mô tả |
|-------|-------|
| `pnpm setup` | install + uv sync + db:up + migrate |
| `pnpm setup:full` | setup + seed |
| `pnpm clean` | Xoá cache/node_modules/.venv |

---

## 4. Workflow mỗi ngày

```powershell
# Mở terminal
cd E:\Dykora-Agent

# Bật MySQL (nếu cần BE)
pnpm db:up

# Chạy dev
pnpm dev

# Ctrl+C để tắt
```

---

## 5. Troubleshooting

### ❌ `'concurrently' is not recognized`
Đã fix — dự án không dùng concurrently nữa, dùng `pnpm -r --parallel` built-in.

### ❌ `uv: command not found`
```powershell
# Cài uv
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
# Restart terminal
# Hoặc bỏ qua và dùng pnpm dev:web (chỉ FE)
```

### ❌ `Cannot connect to MySQL`
```powershell
pnpm db:logs         # xem log
pnpm db:up           # bật MySQL
# Hoặc reset:
pnpm db:reset
```

### ❌ Port 3000 / 8000 bận
```powershell
netstat -ano | findstr :3000
netstat -ano | findstr :8000

# Đổi port FE: sửa apps/web/package.json → "dev": "next dev -p 3001"
# Đổi port BE: sửa apps/api/scripts/dev.cjs → --port 8001
```

### ❌ FE báo lỗi TypeScript / build
```powershell
# Trong apps/web
Remove-Item .next -Recurse -Force
pnpm dev
```

### ❌ BE lỗi `ModuleNotFoundError`
```powershell
pnpm api:install     # chạy lại uv sync
```

### Reset toàn bộ
```powershell
pnpm clean           # xoá node_modules, .venv, .next
pnpm install         # cài lại
pnpm api:install     # cài lại Python
```