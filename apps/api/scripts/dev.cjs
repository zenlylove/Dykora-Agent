#!/usr/bin/env node
/**
 * Backend dev wrapper: tự động setup venv nếu chưa có, sau đó start uvicorn.
 *
 * - Nếu .venv chưa có → chạy `uv sync` trước
 * - Sau đó `uv run uvicorn app.main:app --reload --port 8000 --host 0.0.0.0`
 *
 * Cross-platform: chạy được trên Windows, macOS, Linux.
 */

const { spawn, spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const VENV = path.join(ROOT, ".venv");
const PYPROJECT = path.join(ROOT, "pyproject.toml");
const isWindows = process.platform === "win32";

function log(msg) {
  console.log(`\x1b[35m[BE]\x1b[0m ${msg}`);
}

function error(msg) {
  console.error(`\x1b[31m[BE] ERROR:\x1b[0m ${msg}`);
}

// 1. Kiểm tra uv
const uvCheck = spawnSync(isWindows ? "uv.exe" : "uv", ["--version"], {
  stdio: "pipe",
  shell: true,
});

if (uvCheck.status !== 0) {
  error("uv chưa được cài đặt. Cài đặt:");
  console.error("  Windows: powershell -ExecutionPolicy ByPass -c \"irm https://astral.sh/uv/install.ps1 | iex\"");
  console.error("  macOS/Linux: curl -LsSf https://astral.sh/uv/install.sh | sh");
  process.exit(1);
}

// 2. Tự động `uv sync` nếu .venv chưa tồn tại
if (!fs.existsSync(VENV) && fs.existsSync(PYPROJECT)) {
  log("🔧 Virtual env chưa có, đang chạy `uv sync`...");
  const sync = spawnSync(isWindows ? "uv.exe" : "uv", ["sync"], {
    cwd: ROOT,
    stdio: "inherit",
    shell: true,
  });
  if (sync.status !== 0) {
    error("`uv sync` thất bại. Kiểm tra log ở trên.");
    process.exit(sync.status ?? 1);
  }
  log("✅ Python deps đã sẵn sàng.");
}

// 3. Start uvicorn
log("🚀 Starting FastAPI on http://localhost:8000");

const server = spawn(
  isWindows ? "uv.exe" : "uv",
  ["run", "uvicorn", "app.main:app", "--reload", "--port", "8000", "--host", "0.0.0.0"],
  {
    cwd: ROOT,
    stdio: "inherit",
    shell: true,
  },
);

// Forward signals
const cleanup = (signal) => {
  log(`Nhận ${signal}, đang tắt server...`);
  try {
    server.kill(signal);
  } catch {
    /* ignore */
  }
  process.exit(0);
};

process.on("SIGINT", () => cleanup("SIGINT"));
process.on("SIGTERM", () => cleanup("SIGTERM"));

server.on("exit", (code) => {
  if (code && code !== 0) {
    error(`Server exited với code ${code}`);
    error("Có thể do:");
    error("  - MySQL chưa chạy → chạy: pnpm db:up");
    error("  - .env chưa có OPENAI_API_KEY");
    error("  - Port 8000 đã bị chiếm");
  }
  process.exit(code ?? 0);
});