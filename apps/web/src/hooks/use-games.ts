"use client";

import { useEffect, useState } from "react";

import { service } from "@/services/service";
import type { Game, GameSessionResult, GameStats } from "@/types";

export function useGames() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancel = false;
    (async () => {
      try {
        const data = await service.games.list();
        if (!cancel) setGames(data);
      } catch (err) {
        if (!cancel) setError((err as Error).message);
      } finally {
        if (!cancel) setLoading(false);
      }
    })();
    return () => {
      cancel = true;
    };
  }, []);

  return { games, loading, error };
}

export function useGameStats() {
  const [stats, setStats] = useState<GameStats | null>(null);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    setLoading(true);
    try {
      setStats(await service.games.getStats());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  return { stats, loading, refresh };
}

export function useGameBySlug(slug: string | undefined) {
  const [game, setGame] = useState<Game | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    let cancel = false;
    (async () => {
      try {
        const data = await service.games.getBySlug(slug);
        if (!cancel) setGame(data);
      } finally {
        if (!cancel) setLoading(false);
      }
    })();
    return () => {
      cancel = true;
    };
  }, [slug]);

  return { game, loading };
}

export async function submitGameResult(
  result: Omit<GameSessionResult, "completedAt">,
): Promise<GameSessionResult> {
  return service.games.saveSession(result);
}