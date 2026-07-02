"use client";

import { useCallback, useEffect, useState } from "react";

import { service } from "@/services/service";
import type { Achievement, ActivityLog, Mistake, ReviewSessionResult, UserStats } from "@/types";

export function useUserStats() {
  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);
  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const { mockUserStats } = await import("@/mocks");
      setStats(mockUserStats);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    refresh();
  }, [refresh]);
  return { stats, loading, refresh };
}

export function useAchievements() {
  const [items, setItems] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    (async () => {
      const { mockAchievements } = await import("@/mocks");
      setItems(mockAchievements);
      setLoading(false);
    })();
  }, []);
  return { items, loading };
}

export function useActivity() {
  const [items, setItems] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    (async () => {
      const { mockActivityLogs } = await import("@/mocks");
      setItems(mockActivityLogs);
      setLoading(false);
    })();
  }, []);
  return { items, loading };
}

export function useMistakes(filter?: { type?: Mistake["type"] | "all" }) {
  const [items, setItems] = useState<Mistake[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await service.progress.listMistakes(filter);
      setItems(data);
    } finally {
      setLoading(false);
    }
  }, [filter?.type]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function markReviewed(id: string, mastered: boolean) {
    await service.progress.markReviewed(id, mastered);
    await refresh();
  }

  async function reviewSession(ids: string[], durationSeconds: number): Promise<ReviewSessionResult> {
    const res = await service.progress.reviewSession(ids, durationSeconds);
    await refresh();
    return res;
  }

  return { items, loading, refresh, markReviewed, reviewSession };
}