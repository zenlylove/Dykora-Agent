"use client";

import { useEffect, useState } from "react";

import { service } from "@/services/service";
import type { Lesson, LessonSummary, LessonProgress, ChineseLevel, LessonTopic, LessonStatus } from "@/types";

export function useLessons(filter?: {
  level?: ChineseLevel | "all";
  topic?: LessonTopic | "all";
  search?: string;
  status?: LessonStatus | "all";
}) {
  const [lessons, setLessons] = useState<LessonSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancel = false;
    (async () => {
      setLoading(true);
      try {
        const data = await service.lessons.list(filter);
        if (!cancel) {
          setLessons(data);
          setError(null);
        }
      } catch (err) {
        if (!cancel) setError((err as Error).message);
      } finally {
        if (!cancel) setLoading(false);
      }
    })();
    return () => {
      cancel = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter?.level, filter?.topic, filter?.search, filter?.status]);

  return { lessons, loading, error };
}

export function useLessonDetail(lessonId: string | undefined) {
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!lessonId) return;
    let cancel = false;
    (async () => {
      setLoading(true);
      try {
        const data = await service.lessons.getById(lessonId);
        if (!cancel) setLesson(data);
      } catch (err) {
        if (!cancel) setError((err as Error).message);
      } finally {
        if (!cancel) setLoading(false);
      }
    })();
    return () => {
      cancel = true;
    };
  }, [lessonId]);

  return { lesson, loading, error };
}

export function useFeaturedLessons() {
  const [lessons, setLessons] = useState<LessonSummary[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let cancel = false;
    (async () => {
      try {
        const data = await service.lessons.getFeaturedLessons();
        if (!cancel) setLessons(data);
      } finally {
        if (!cancel) setLoading(false);
      }
    })();
    return () => {
      cancel = true;
    };
  }, []);
  return { lessons, loading };
}

export function useLessonProgress() {
  const [items, setItems] = useState<LessonProgress[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let cancel = false;
    (async () => {
      try {
        const data = await service.lessons.getProgress();
        if (!cancel) setItems(data);
      } finally {
        if (!cancel) setLoading(false);
      }
    })();
    return () => {
      cancel = true;
    };
  }, []);

  async function refresh() {
    setItems(await service.lessons.getProgress());
  }

  return { items, loading, refresh };
}