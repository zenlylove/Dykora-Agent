"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Clock,
  Filter,
  Grid3X3,
  List,
  Loader2,
  Search,
  SlidersHorizontal,
  Trophy,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { LessonCard } from "@/components/lesson/lesson-card";
import { useLessons } from "@/hooks/use-lessons";
import {
  chineseLevelLabel,
  cn,
  statusColor,
  statusLabel,
} from "@/lib/utils";
import type { ChineseLevel, LessonStatus, LessonTopic } from "@/types";

const LEVELS: { value: ChineseLevel | "all"; label: string; gradient: string }[] = [
  { value: "all", label: "Tất cả", gradient: "from-slate-400 to-slate-500" },
  { value: "beginner", label: "Sơ cấp", gradient: "from-emerald-400 to-green-600" },
  { value: "hsk1", label: "HSK 1", gradient: "from-lime-400 to-green-600" },
  { value: "hsk2", label: "HSK 2", gradient: "from-yellow-400 to-amber-600" },
  { value: "hsk3", label: "HSK 3", gradient: "from-orange-400 to-red-500" },
];

const TOPICS: { value: LessonTopic | "all"; emoji: string; label: string }[] = [
  { value: "all", emoji: "🌐", label: "Tất cả" },
  { value: "greetings", emoji: "👋", label: "Chào hỏi" },
  { value: "numbers", emoji: "🔢", label: "Số đếm" },
  { value: "family", emoji: "👨‍👩‍👧", label: "Gia đình" },
  { value: "food", emoji: "🍜", label: "Ăn uống" },
  { value: "shopping", emoji: "🛍️", label: "Mua sắm" },
  { value: "travel", emoji: "✈️", label: "Du lịch" },
  { value: "work", emoji: "💼", label: "Công việc" },
];

const STATUSES: { value: LessonStatus | "all"; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "not_started", label: "Chưa học" },
  { value: "in_progress", label: "Đang học" },
  { value: "completed", label: "Hoàn thành" },
  { value: "locked", label: "Chưa mở" },
];

export default function LessonsPage() {
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState<ChineseLevel | "all">("all");
  const [topic, setTopic] = useState<LessonTopic | "all">("all");
  const [status, setStatus] = useState<LessonStatus | "all">("all");
  const [view, setView] = useState<"grid" | "list">("grid");

  const { lessons, loading } = useLessons({ level, topic, status, search });

  const counts = useMemo(() => {
    return {
      all: lessons.length,
      in_progress: lessons.filter((l) => l.status === "in_progress").length,
      completed: lessons.filter((l) => l.status === "completed").length,
      locked: lessons.filter((l) => l.status === "locked").length,
    };
  }, [lessons]);

  if (loading && lessons.length === 0) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="text-3xl font-bold md:text-4xl">Bài học</h1>
        <p className="text-muted-foreground">
          {counts.all} bài học — chọn bài phù hợp với bạn
        </p>
      </div>

      {/* Status cards */}
      <div className="mb-6 grid grid-cols-4 gap-3">
        <StatusPill label="Tổng" value={counts.all} gradient="from-slate-400 to-slate-500" />
        <StatusPill label="Đang học" value={counts.in_progress} gradient="from-amber-400 to-orange-500" />
        <StatusPill label="Hoàn thành" value={counts.completed} gradient="from-emerald-400 to-green-600" />
        <StatusPill label="Sắp mở" value={counts.locked} gradient="from-slate-300 to-slate-400" />
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="space-y-4 p-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Tìm bài học..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* Level */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <SlidersHorizontal className="h-3 w-3" />
              Trình độ
            </div>
            <div className="flex flex-wrap gap-2">
              {LEVELS.map((l) => (
                <button
                  key={l.value}
                  onClick={() => setLevel(l.value)}
                  className={cn(
                    "rounded-full border-2 px-3.5 py-1.5 text-sm font-medium transition-all",
                    level === l.value
                      ? cn("border-transparent bg-gradient-to-r text-white shadow-md", l.gradient)
                      : "border-border bg-background hover:border-primary/50",
                  )}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {/* Topic */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Filter className="h-3 w-3" />
              Chủ đề
            </div>
            <div className="flex flex-wrap gap-2">
              {TOPICS.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setTopic(t.value)}
                  className={cn(
                    "rounded-full border-2 px-3 py-1.5 text-xs font-medium transition-all",
                    topic === t.value
                      ? "border-primary bg-primary text-primary-foreground shadow"
                      : "border-border hover:border-primary/40",
                  )}
                >
                  <span className="mr-1">{t.emoji}</span>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Status */}
          <div className="flex flex-wrap items-center gap-2">
            {STATUSES.map((s) => (
              <button
                key={s.value}
                onClick={() => setStatus(s.value)}
                className={cn(
                  "rounded-md px-2.5 py-1 text-xs transition-all",
                  status === s.value
                    ? cn(statusColor(s.value === "all" ? "in_progress" : s.value), "ring-2 ring-offset-1 ring-primary/30")
                    : "bg-muted text-muted-foreground hover:bg-muted/70",
                )}
              >
                {s.label}
              </button>
            ))}
            <div className="ml-auto flex rounded-md border">
              <button
                onClick={() => setView("grid")}
                className={cn(
                  "flex h-7 w-7 items-center justify-center text-xs transition-colors",
                  view === "grid" ? "bg-primary text-primary-foreground" : "text-muted-foreground",
                )}
                aria-label="Grid view"
              >
                <Grid3X3 className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setView("list")}
                className={cn(
                  "flex h-7 w-7 items-center justify-center text-xs transition-colors",
                  view === "list" ? "bg-primary text-primary-foreground" : "text-muted-foreground",
                )}
                aria-label="List view"
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* List */}
      {lessons.length === 0 ? (
        <EmptyState />
      ) : view === "grid" ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {lessons.map((l) => (
            <LessonCard key={l.id} lesson={l} variant="detailed" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {lessons.map((l) => (
            <Link key={l.id} href={`/lessons/${l.id}`}>
              <Card className="group transition-all hover:shadow-md">
                <CardContent className="flex items-center gap-4 p-4">
                  <div className={cn("cn-font flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-2xl font-bold text-white shadow", l.thumbnailColor)}>
                    {l.thumbnailHanzi}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate font-semibold">{l.title}</h3>
                      <Badge className="border-0 bg-primary/10 text-primary">
                        {chineseLevelLabel(l.level)}
                      </Badge>
                    </div>
                    <p className="line-clamp-1 mt-0.5 text-sm text-muted-foreground">
                      {l.description}
                    </p>
                    <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {l.estimatedMinutes} phút
                      </span>
                      <span className="flex items-center gap-1 text-orange-600">
                        <Trophy className="h-3 w-3" /> +{l.rewardXp} XP
                      </span>
                    </div>
                  </div>
                  <Badge variant="outline" className={cn(statusColor(l.status))}>
                    {statusLabel(l.status)}
                  </Badge>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusPill({ label, value, gradient }: { label: string; value: number; gradient: string }) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-3">
        <div className="flex items-center gap-2">
          <div className={cn("h-8 w-2 rounded-full bg-gradient-to-b", gradient)} />
          <div>
            <div className="text-xs text-muted-foreground">{label}</div>
            <div className="text-xl font-bold">{value}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyState() {
  return (
    <div className="rounded-xl border border-dashed py-16 text-center">
      <div className="text-5xl">📭</div>
      <p className="mt-2 text-sm text-muted-foreground">Không có bài học nào phù hợp với bộ lọc.</p>
    </div>
  );
}