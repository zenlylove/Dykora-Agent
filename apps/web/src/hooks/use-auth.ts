"use client";

import { useEffect, useState } from "react";

import { service } from "@/services/service";
import type { User, LearningGoal, LearningTopic, ChineseLevel, UserPreferences } from "@/types";

/**
 * Hook quản lý auth state hiện tại.
 */
export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const session = await service.auth.getCurrentSession();
        setUser(session?.user ?? null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return {
    user,
    loading,
    isAuthenticated: !!user,
    async login(email: string, password: string) {
      const session = await service.auth.login({ email, password });
      setUser(session.user);
    },
    async register(params: { email: string; password: string; displayName: string }) {
      const session = await service.auth.register(params);
      setUser(session.user);
    },
    async completeOnboarding(params: {
      level: ChineseLevel;
      goals: LearningGoal[];
      topics: LearningTopic[];
      dailyGoalMinutes: number;
    }) {
      const updated = await service.auth.completeOnboarding(params);
      setUser(updated);
    },
    async updateProfile(params: { displayName?: string; preferences?: Partial<UserPreferences> }) {
      const updated = await service.auth.updateProfile(params);
      setUser(updated);
    },
    async addXp(delta: number) {
      const updated = await service.auth.addXp(delta);
      setUser(updated);
    },
    async logout() {
      await service.auth.logout();
      setUser(null);
    },
    async resetProgress() {
      await service.auth.resetProgress();
      setUser(null);
    },
  };
}