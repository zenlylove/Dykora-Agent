#!/usr/bin/env node
/**
 * Backend start wrapper cho production: chạy uvicorn không --reload.
 */

const { spawn } = require("node:child_process");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const isWindows = process.platform === "win32";

const server = spawn(
  isWindows ? "uv.exe" : "uv",
  ["run", "uvicorn", "app.main:app", "--port", "8000", "--host", "0.0.0.0"],
  {
    cwd: ROOT,
    stdio: "inherit",
    shell: true,
  },
);

const cleanup = (signal) => {
  try {
    server.kill(signal);
  } catch { /* ignore */ }
  process.exit(0);
};

process.on("SIGINT", () => cleanup("SIGINT"));
process.on("SIGTERM", () => cleanup("SIGTERM"));

server.on("exit", (code) => process.exit(code ?? 0));