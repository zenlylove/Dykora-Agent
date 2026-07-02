"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  ChevronDown,
  GraduationCap,
  Loader2,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
  Square,
  Trash2,
  Wrench,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAgent, useAgentMemories } from "@/hooks/use-agent";
import { cn, relativeTime, truncate } from "@/lib/utils";
import type { AgentToolName } from "@/types";

const TOOL_LABEL: Record<AgentToolName, { label: string; emoji: string; color: string }> = {
  search_lesson_context: { label: "Tra bài học", emoji: "📚", color: "from-blue-400 to-cyan-500" },
  generate_quiz: { label: "Tạo quiz", emoji: "📝", color: "from-purple-400 to-pink-500" },
  check_answer: { label: "Chấm bài", emoji: "✅", color: "from-emerald-400 to-teal-500" },
  save_progress: { label: "Lưu tiến độ", emoji: "💾", color: "from-amber-400 to-orange-500" },
  save_user_memory: { label: "Ghi nhớ", emoji: "🧠", color: "from-pink-400 to-rose-500" },
  get_user_profile: { label: "Đọc hồ sơ", emoji: "👤", color: "from-slate-400 to-slate-500" },
  get_user_memories: { label: "Đọc memory", emoji: "💭", color: "from-slate-400 to-slate-500" },
  list_lessons: { label: "Danh sách bài", emoji: "📋", color: "from-slate-400 to-slate-500" },
  save_game_score: { label: "Lưu điểm game", emoji: "🎮", color: "from-fuchsia-400 to-purple-500" },
};

const QUICK_PROMPTS = [
  { emoji: "📖", label: "Giải thích bài học", prompt: "Giải thích các từ vựng trong bài học hiện tại" },
  { emoji: "📝", label: "Tạo 5 quiz", prompt: "Tạo cho mình 5 câu quiz về bài học này" },
  { emoji: "✍️", label: "Sửa câu", prompt: "Sửa giúp mình câu này: 我是越南人，我想喝茶" },
  { emoji: "📚", label: "Bài tiếp theo", prompt: "Mình nên học bài nào tiếp theo?" },
];

export default function AITutorPage() {
  const searchParams = useSearchParams();
  const initialLesson = searchParams?.get("lesson") ?? undefined;

  const {
    threads,
    currentThreadId,
    messages,
    isStreaming,
    toolEvents,
    refreshThreads,
    selectThread,
    newThread,
    deleteThread,
    sendMessage,
    cancelStream,
  } = useAgent();

  const [input, setInput] = useState("");
  const [selectedLesson, setSelectedLesson] = useState<string | undefined>(initialLesson);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    refreshThreads();
  }, [refreshThreads]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function handleSend() {
    const text = input.trim();
    if (!text || isStreaming) return;
    setInput("");
    await sendMessage({ content: text, lessonId: selectedLesson });
  }

  return (
    <div className="container mx-auto flex h-[calc(100vh-4rem)] gap-4 px-0 py-0 md:px-4 md:py-4">
      {/* LEFT SIDEBAR - Threads */}
      <aside className="bg-card hidden w-72 shrink-0 flex-col border-r md:flex">
        <div className="border-b p-3">
          <Button
            className="w-full bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600"
            onClick={async () => {
              await newThread();
            }}
          >
            <Plus className="h-4 w-4" /> Cuộc trò chuyện mới
          </Button>
        </div>
        <div className="scrollbar-thin flex-1 overflow-y-auto p-2">
          {threads.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
              <MessageSquare className="h-10 w-10 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">Chưa có cuộc trò chuyện</p>
            </div>
          ) : (
            threads.map((t) => {
              const active = t.id === currentThreadId;
              return (
                <div
                  key={t.id}
                  className={cn(
                    "group mb-1 flex cursor-pointer items-start gap-2 rounded-lg p-2.5 text-sm transition-colors",
                    active ? "bg-primary text-primary-foreground" : "hover:bg-accent",
                  )}
                  onClick={() => selectThread(t.id)}
                >
                  <MessageSquare className={cn("h-4 w-4 shrink-0", active ? "" : "text-muted-foreground")} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{truncate(t.title, 30)}</div>
                    <div className={cn("line-clamp-1 text-xs", active ? "text-primary-foreground/80" : "text-muted-foreground")}>
                      {truncate(t.preview || "Chưa có nội dung", 40)}
                    </div>
                    <div className={cn("mt-0.5 text-xs", active ? "text-primary-foreground/60" : "text-muted-foreground/70")}>
                      {relativeTime(t.updatedAt)}
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm("Xoá cuộc trò chuyện này?")) deleteThread(t.id);
                    }}
                    className={cn(
                      "shrink-0 rounded p-1 transition-opacity",
                      active
                        ? "opacity-100 hover:bg-white/20"
                        : "opacity-0 group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive",
                    )}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </aside>

      {/* CENTER - Chat */}
      <main className="bg-card flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border">
        {/* Header */}
        <div className="flex items-center justify-between border-b bg-muted/30 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 text-xs font-bold text-white shadow">
              <Brain className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-semibold">AI Tutor (Dykora)</div>
              <div className="text-xs text-muted-foreground">LangGraph Agent — Mock</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isStreaming && (
              <Badge className="bg-amber-500/10 text-amber-700">
                <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                Streaming
              </Badge>
            )}
          </div>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="scrollbar-thin flex-1 overflow-y-auto px-4 py-6">
          {messages.length === 0 ? (
            <div className="mx-auto flex h-full max-w-2xl flex-col items-center justify-center gap-6 text-center">
              <div className="text-6xl">🧑‍🏫</div>
              <h2 className="text-2xl font-bold">Xin chào! Mình là Dykora</h2>
              <p className="text-sm text-muted-foreground">
                AI gia sư tiếng Trung. Mình giải thích, tạo quiz, sửa lỗi, ghi nhớ — tất cả trong 1 chat.
              </p>
              <div className="grid w-full grid-cols-2 gap-2 md:grid-cols-4">
                {QUICK_PROMPTS.map((p) => (
                  <button
                    key={p.label}
                    onClick={() => setInput(p.prompt)}
                    className="rounded-lg border bg-card px-3 py-2.5 text-left text-xs transition-all hover:border-primary hover:shadow"
                  >
                    <div className="text-base">{p.emoji}</div>
                    <div className="mt-1 font-medium">{p.label}</div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto flex max-w-3xl flex-col gap-4">
              {messages.map((m) => (
                <MessageBlock key={m.id} m={m} />
              ))}
              {isStreaming && toolEvents.some((t) => t.status === "running") && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  AI đang chạy tool: {toolEvents.find((t) => t.status === "running")?.toolName}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Input */}
        <div className="border-t bg-background p-4">
          <div className="mx-auto flex max-w-3xl items-end gap-2">
            <div className="flex-1 space-y-2">
              <QuickPromptBar onSelect={(p) => setInput(p)} />
              <div className="flex items-end gap-2 rounded-xl border bg-muted/30 p-2 transition-all focus-within:border-primary focus-within:shadow-md">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="Hỏi AI bất cứ điều gì..."
                  rows={1}
                  className="flex-1 resize-none bg-transparent px-2 py-1.5 text-sm focus:outline-none"
                />
                {isStreaming ? (
                  <Button variant="destructive" size="icon" onClick={cancelStream}>
                    <Square className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button onClick={handleSend} disabled={!input.trim()} className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600">
                    <Send className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* RIGHT SIDEBAR - Context + Tools */}
      <aside className="bg-card hidden w-80 shrink-0 flex-col gap-3 border-l p-3 xl:flex">
        <ContextSection
          lessonId={selectedLesson}
          onSelect={(id) => setSelectedLesson(id)}
        />
        <MemorySection />
        <ToolSection toolEvents={toolEvents} />
      </aside>
    </div>
  );
}

function MessageBlock({ m }: { m: any }) {
  const isUser = m.role === "user";
  return (
    <div className={cn("flex gap-3", isUser ? "justify-end" : "justify-start")}>
      {!isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 text-xs font-bold text-white shadow">
          <Brain className="h-4 w-4" />
        </div>
      )}
      <div className={cn("flex max-w-[80%] flex-col gap-2", isUser && "items-end")}>
        <div className={cn(
          "rounded-2xl px-4 py-2.5 shadow-sm",
          isUser ? "bg-primary text-primary-foreground" : "bg-muted",
        )}>
          <div className="whitespace-pre-wrap text-sm leading-relaxed">{m.content || <span className="opacity-50">...</span>}</div>
        </div>
        {!isUser && m.usedTools && m.usedTools.length > 0 && (
          <div className="flex flex-wrap gap-1 text-[10px]">
            {m.usedTools.map((t: AgentToolName) => {
              const meta = TOOL_LABEL[t];
              return (
                <span
                  key={t}
                  className={cn("flex items-center gap-1 rounded-full bg-gradient-to-r px-2 py-0.5 font-medium text-white", meta.color)}
                >
                  {meta.emoji} {meta.label}
                </span>
              );
            })}
          </div>
        )}
      </div>
      {isUser && (
        <div className="bg-secondary text-secondary-foreground flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
          U
        </div>
      )}
    </div>
  );
}

function QuickPromptBar({ onSelect }: { onSelect: (p: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 rounded-md bg-muted px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted/70"
      >
        <Sparkles className="h-3 w-3" />
        Gợi ý nhanh
        <ChevronDown className="h-3 w-3" />
      </button>
      {open && (
        <div className="absolute bottom-full left-0 z-10 mb-2 w-72 rounded-lg border bg-popover p-2 shadow-xl">
          {QUICK_PROMPTS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                onSelect(p.prompt);
                setOpen(false);
              }}
              className="block w-full rounded-md px-2 py-1.5 text-left text-xs hover:bg-accent"
            >
              <span className="mr-1.5">{p.emoji}</span>
              {p.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ContextSection({ lessonId, onSelect }: { lessonId?: string; onSelect: (id: string) => void }) {
  return (
    <Card>
      <CardContent className="p-3">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
          <GraduationCap className="h-3.5 w-3.5" />
          NGỮ CẢNH BÀI HỌC
        </div>
        <select
          value={lessonId ?? ""}
          onChange={(e) => onSelect(e.target.value || "")}
          className="w-full rounded-md border bg-background px-2 py-1.5 text-xs"
        >
          <option value="">Không chọn bài</option>
          <option value="lesson_001">Chào hỏi cơ bản</option>
          <option value="lesson_002">Số đếm 1-10</option>
          <option value="lesson_003">Gia đình cơ bản</option>
          <option value="lesson_004">Đồ ăn & thức uống</option>
        </select>
        {lessonId && (
          <Link
            href={`/lessons/${lessonId}`}
            className="mt-2 inline-flex items-center gap-1 text-xs text-primary hover:underline"
          >
            Mở bài học <ArrowRight className="h-3 w-3" />
          </Link>
        )}
      </CardContent>
    </Card>
  );
}

function MemorySection() {
  const { memories } = useAgentMemories();
  return (
    <Card>
      <CardContent className="p-3">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <Brain className="h-3.5 w-3.5" /> AI MEMORY
          </div>
          <Link href="/memories" className="text-[10px] text-primary hover:underline">
            Xem tất cả
          </Link>
        </div>
        <ul className="space-y-2">
          {memories.slice(0, 3).map((m) => (
            <li key={m.id} className="rounded-md bg-muted/50 p-2 text-xs">
              <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                {m.memoryType}
                <span className="ml-auto">⭐{m.importance}</span>
              </div>
              <div className="mt-0.5 line-clamp-2">{m.content}</div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function ToolSection({ toolEvents }: { toolEvents: { toolName: AgentToolName; status: "running" | "success" | "error"; input?: Record<string, unknown>; output?: Record<string, unknown> }[] }) {
  return (
    <Card>
      <CardContent className="p-3">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
          <Wrench className="h-3.5 w-3.5" />
          TOOL CALLS
        </div>
        {toolEvents.length === 0 ? (
          <p className="text-xs text-muted-foreground">Chưa có tool nào được gọi.</p>
        ) : (
          <ul className="space-y-2">
            {toolEvents.map((t, i) => {
              const meta = TOOL_LABEL[t.toolName];
              return (
                <li
                  key={i}
                  className={cn(
                    "rounded-lg border p-2 text-xs transition-all",
                    t.status === "running" && "animate-pulse border-amber-400 bg-amber-50 dark:bg-amber-950/30",
                    t.status === "success" && "border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30",
                    t.status === "error" && "border-red-400 bg-red-50 dark:bg-red-950/30",
                  )}
                >
                  <div className="flex items-center gap-1.5 font-medium">
                    <span className={cn("rounded bg-gradient-to-r p-0.5 text-white", meta.color)}>
                      {meta.emoji}
                    </span>
                    {meta.label}
                    {t.status === "success" && <CheckCircle2 className="ml-auto h-3 w-3 text-emerald-600" />}
                    {t.status === "running" && <Loader2 className="ml-auto h-3 w-3 animate-spin text-amber-600" />}
                  </div>
                  {t.input && Object.keys(t.input).length > 0 && (
                    <div className="mt-1 line-clamp-2 font-mono text-[10px] text-muted-foreground">
                      IN: {JSON.stringify(t.input)}
                    </div>
                  )}
                  {t.output && Object.keys(t.output).length > 0 && (
                    <div className="mt-1 line-clamp-2 font-mono text-[10px] text-muted-foreground">
                      OUT: {JSON.stringify(t.output)}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
