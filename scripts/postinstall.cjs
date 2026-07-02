#!/usr/bin/env node
/**
 * Postinstall script: tự động cài Python deps nếu có uv.
 * Chạy sau khi `pnpm install` xong.
 *
 * - Nếu uv có sẵn → chạy `pnpm api:install` (gọi `uv sync`)
 * - Nếu uv chưa có → in cảnh báo, không lỗi (FE vẫn chạy được với mock)
 */

const { spawnSync } = require("node:child_process");
const path = require("node:path");

const isWindows = process.platform === "win32";

console.log("\n📦 Postinstall: kiểm tra Python deps...");

const uvCheck = spawnSync(isWindows ? "uv.exe" : "uv", ["--version"], {
  stdio: "pipe",
  shell: true,
});

if (uvCheck.status !== 0) {
  console.log("⚠️  uv chưa được cài đặt — bỏ qua cài Python deps.");
  console.log("    Frontend vẫn chạy được với mock data.");
  console.log("    Để cài backend Python:");
  console.log("    Windows: powershell -ExecutionPolicy ByPass -c \"irm https://astral.sh/uv/install.ps1 | iex\"");
  console.log("    macOS/Linux: curl -LsSf https://astral.sh/uv/install.sh | sh");
  console.log("    Sau đó chạy: pnpm api:install");
  process.exit(0);
}

console.log("✅ uv đã cài, đang chạy `pnpm api:install` (uv sync)...");
const result = spawnSync("pnpm", ["api:install"], {
  stdio: "inherit",
  shell: true,
  cwd: path.resolve(__dirname, ".."),
});

if (result.status !== 0) {
  console.log("❌ Cài Python deps thất bại.");
  console.log("    Chạy thủ công: cd apps/api && uv sync");
  process.exit(result.status ?? 1);
}

console.log("✅ Python deps đã được cài.\n");
process.exit(0);