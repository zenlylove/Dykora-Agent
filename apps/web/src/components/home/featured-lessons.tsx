"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { LessonCard } from "@/components/lesson/lesson-card";
import { useFeaturedLessons } from "@/hooks/use-lessons";
import { Skeleton } from "@/components/ui/skeleton";

export function FeaturedLessons() {
  const { lessons, loading } = useFeaturedLessons();

  if (loading) {
    return (
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-64 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {lessons.map((l) => (
        <LessonCard key={l.id} lesson={l} variant="detailed" />
      ))}
      <Link
        href="/lessons"
        className="group flex items-center justify-center rounded-xl border-2 border-dashed border-border bg-card/30 p-8 text-sm font-medium text-muted-foreground transition-all hover:border-primary hover:text-primary"
      >
        Xem tất cả bài học
        <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
      </Link>
    </div>
  );
}