"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Brain,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  Lock,
  PlayCircle,
} from "lucide-react";

import { cn, chineseLevelLabel, statusLabel, statusColor } from "@/lib/utils";
import { useLessons } from "@/hooks/use-lessons";
import type { ChineseLevel, LessonSummary } from "@/types";

function chineseLevelColor(level: ChineseLevel): string {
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

export function LearningSidebar() {
  const pathname = usePathname();
  const { lessons } = useLessons();

  const grouped = groupByLevel(lessons);

  return (
    <aside className="bg-card hidden w-72 shrink-0 flex-col border-r md:flex">
      <div className="border-b p-4">
        <Link href="/lessons" className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-primary" />
          <div className="font-semibold">Lộ trình học</div>
        </Link>
        <p className="mt-1 text-xs text-muted-foreground">
          Theo HSK, mở khoá từng bài
        </p>
      </div>

      <div className="scrollbar-thin flex-1 overflow-y-auto p-3">
        {Object.entries(grouped).map(([level, items]) => (
          <div key={level} className="mb-4">
            <div className="mb-2 flex items-center gap-2 px-2">
              <div className={cn("h-2 w-2 rounded-full bg-gradient-to-r", chineseLevelColor(level as ChineseLevel))} />
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {chineseLevelLabel(level as ChineseLevel)}
              </div>
              <div className="ml-auto text-xs text-muted-foreground">{items.length}</div>
            </div>
            <div className="space-y-1">
              {items.map((l) => (
                <SidebarLessonItem
                  key={l.id}
                  lesson={l}
                  active={pathname === `/lessons/${l.id}`}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t p-4">
        <Link
          href="/review"
          className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-amber-50 to-orange-50 px-3 py-2 text-sm font-medium text-orange-700 transition-colors hover:from-amber-100 hover:to-orange-100 dark:from-amber-950/40 dark:to-orange-950/40 dark:text-orange-300"
        >
          <Brain className="h-4 w-4" />
          Ôn tập lỗi sai
        </Link>
      </div>
    </aside>
  );
}

function SidebarLessonItem({ lesson, active }: { lesson: LessonSummary; active: boolean }) {
  const isLocked = lesson.status === "locked";
  const isCompleted = lesson.status === "completed";
  const isInProgress = lesson.status === "in_progress";

  return (
    <Link
      href={isLocked ? "#" : `/lessons/${lesson.id}`}
      className={cn(
        "group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-all",
        active && "bg-primary/10 font-medium text-primary",
        !active && !isLocked && "hover:bg-accent",
        isLocked && "cursor-not-allowed opacity-60",
      )}
      onClick={(e) => isLocked && e.preventDefault()}
    >
      <div className="flex h-6 w-6 shrink-0 items-center justify-center">
        {isLocked && <Lock className="h-3.5 w-3.5 text-muted-foreground" />}
        {isCompleted && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
        {isInProgress && (
          <div className="relative">
            <PlayCircle className="h-4 w-4 text-amber-500" />
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 animate-ping rounded-full bg-amber-500" />
          </div>
        )}
        {!isLocked && !isCompleted && !isInProgress && (
          <div className="h-2 w-2 rounded-full bg-blue-500" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-xs font-medium">{lesson.title}</div>
        <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
          <span>{lesson.vocabularyCount} từ</span>
          <span>•</span>
          <span>{lesson.estimatedMinutes}p</span>
        </div>
      </div>
      <span className={cn("shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-medium", statusColor(lesson.status))}>
        {statusLabel(lesson.status)}
      </span>
      {!isLocked && (
        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/0 transition-all group-hover:text-muted-foreground" />
      )}
    </Link>
  );
}

function groupByLevel(lessons: LessonSummary[]): Record<string, LessonSummary[]> {
  const grouped: Record<string, LessonSummary[]> = {};
  for (const l of lessons) {
    if (!grouped[l.level]) grouped[l.level] = [];
    grouped[l.level].push(l);
  }
  for (const k in grouped) {
    grouped[k].sort((a, b) => a.orderIndex - b.orderIndex);
  }
  return grouped;
}
