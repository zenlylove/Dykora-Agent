import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

import type { ChineseLevel } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(input: string | Date): string {
  const d = typeof input === "string" ? new Date(input) : input;
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("vi-VN", { year: "numeric", month: "long", day: "numeric" });
}

export function formatDateTime(input: string | Date): string {
  const d = typeof input === "string" ? new Date(input) : input;
  if (isNaN(d.getTime())) return "";
  return d.toLocaleString("vi-VN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function relativeTime(input: string | Date): string {
  const d = typeof input === "string" ? new Date(input) : input;
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return "vừa xong";
  if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
  if (diff < 86_400) return `${Math.floor(diff / 3600)} giờ trước`;
  if (diff < 86_400 * 7) return `${Math.floor(diff / 86_400)} ngày trước`;
  return formatDate(d);
}

export function chineseLevelLabel(level: ChineseLevel): string {
  const map: Record<ChineseLevel, string> = {
    beginner: "Sơ cấp",
    hsk1: "HSK 1",
    hsk2: "HSK 2",
    hsk3: "HSK 3",
    hsk4: "HSK 4",
    hsk5: "HSK 5",
    hsk6: "HSK 6",
  };
  return map[level] ?? level;
}

export function chineseLevelColor(level: ChineseLevel): string {
  const map: Record<ChineseLevel, string> = {
    beginner: "from-emerald-400 to-green-600",
    hsk1: "from-lime-400 to-green-600",
    hsk2: "from-yellow-400 to-amber-600",
    hsk3: "from-orange-400 to-red-500",
    hsk4: "from-red-400 to-rose-600",
    hsk5: "from-purple-400 to-violet-600",
    hsk6: "from-indigo-500 to-blue-700",
  };
  return map[level] ?? "from-slate-400 to-slate-600";
}

export function statusLabel(status: string): string {
  const map: Record<string, string> = {
    locked: "Chưa mở",
    not_started: "Chưa học",
    in_progress: "Đang học",
    completed: "Hoàn thành",
  };
  return map[status] ?? status;
}

export function statusColor(status: string): string {
  const map: Record<string, string> = {
    locked: "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
    not_started: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
    in_progress: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
    completed: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  };
  return map[status] ?? "bg-slate-100 text-slate-700";
}

export function truncate(text: string, max = 80): string {
  if (text.length <= max) return text;
  return text.slice(0, max - 1).trimEnd() + "…";
}

export function playChineseAudio(text: string, lang = "zh-CN"): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = 0.85;
    utter.pitch = 1;
    window.speechSynthesis.speak(utter);
  } catch {
    /* noop */
  }
}
