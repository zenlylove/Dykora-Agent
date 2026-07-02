"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Clock,
  Lock,
  Sparkles,
  Trophy,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { LessonSummary } from "@/types";
import {
  chineseLevelColor,
  chineseLevelLabel,
  cn,
  statusColor,
  statusLabel,
} from "@/lib/utils";

interface Props {
  lesson: LessonSummary;
  variant?: "default" | "detailed" | "compact";
}

export function LessonCard({ lesson, variant = "default" }: Props) {
  const isLocked = lesson.status === "locked";
  const isCompleted = lesson.status === "completed";

  if (variant === "compact") {
    return (
      <Link
        href={isLocked ? "#" : `/lessons/${lesson.id}`}
        className={cn(
          "group flex items-center gap-3 rounded-lg border p-3 transition-all",
          isLocked && "cursor-not-allowed opacity-60",
          !isLocked && "hover:border-primary/30 hover:bg-accent",
        )}
        onClick={(e) => isLocked && e.preventDefault()}
      >
        <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-base font-bold text-white cn-font", chineseLevelColor(lesson.level))}>
          {lesson.thumbnailHanzi.charAt(0)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium">{lesson.title}</div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {chineseLevelLabel(lesson.level)}
            <ArrowRight className="h-3 w-3" />
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={isLocked ? "#" : `/lessons/${lesson.id}`}
      className={cn(
        "group relative block h-full",
        isLocked && "cursor-not-allowed",
      )}
      onClick={(e) => isLocked && e.preventDefault()}
    >
      <Card className="h-full overflow-hidden transition-all group-hover:-translate-y-1 group-hover:shadow-2xl">
        {/* Thumbnail */}
        <div className={cn(
          "relative flex h-32 items-center justify-center bg-gradient-to-br cn-font text-5xl font-bold text-white shadow-inner",
          lesson.thumbnailColor,
        )}>
          <span className="drop-shadow-lg">{lesson.thumbnailHanzi}</span>
          <div className="absolute left-3 top-3">
            <Badge className="bg-white/90 text-foreground hover:bg-white">
              {chineseLevelLabel(lesson.level)}
            </Badge>
          </div>
          {isCompleted && (
            <div className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg">
              ✓
            </div>
          )}
          {isLocked && (
            <div className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur">
              <Lock className="h-3.5 w-3.5" />
            </div>
          )}
          {lesson.status === "in_progress" && (
            <div className="absolute right-3 top-3 flex h-7 items-center gap-1 rounded-full bg-amber-500/95 px-2.5 text-xs font-semibold text-white shadow-lg">
              <Sparkles className="h-3 w-3" />
              {Math.round(Math.random() * 60 + 20)}%
            </div>
          )}
        </div>

        <CardContent className="space-y-3 p-5">
          <div>
            <h3 className="line-clamp-2 text-base font-bold leading-tight">
              {lesson.title}
            </h3>
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
              {lesson.description}
            </p>
          </div>

          {variant === "detailed" && (
            <div className="flex flex-wrap gap-1.5 text-xs">
              <span className={cn("rounded-md px-2 py-0.5 font-medium", statusColor(lesson.status))}>
                {statusLabel(lesson.status)}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <BookOpen className="h-3.5 w-3.5" />
                {lesson.vocabularyCount} từ
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {lesson.estimatedMinutes}p
              </div>
            </div>
            <div className="flex items-center gap-1 font-semibold text-orange-600">
              <Trophy className="h-3.5 w-3.5" />+{lesson.rewardXp} XP
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}