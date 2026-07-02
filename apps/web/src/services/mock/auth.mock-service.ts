/**
 * Auth mock service.
 */

import {
  mockAllUsers,
  mockDemoUser,
} from "@/mocks";
import type { AuthSession, LearningGoal, LearningTopic, User, UserPreferences, ChineseLevel } from "@/types";

import { localStorageGet, localStorageSet, nowIso, sleep, uuid } from "./utils";

const SESSION_KEY = "dykora_session";
const USERS_KEY = "dykora_users";

export const authMockService = {
  async login(params: { email: string; password: string }): Promise<AuthSession> {
    await sleep(450);
    const users = localStorageGet<User[]>(USERS_KEY, mockAllUsers);

    // Demo account bypass
    if (
      params.email === mockDemoUser.email &&
      (params.password === "123456" || params.password === "demo1234")
    ) {
      const session: AuthSession = { user: mockDemoUser, token: uuid() };
      localStorageSet(SESSION_KEY, session);
      return session;
    }

    const found = users.find(
      (u) => u.email.toLowerCase() === params.email.toLowerCase(),
    );
    if (!found) throw new Error("Email không tồn tại. Thử demo@nihao.ai / 123456");

    const session: AuthSession = { user: found, token: uuid() };
    localStorageSet(SESSION_KEY, session);
    return session;
  },

  async register(params: {
    email: string;
    password: string;
    displayName: string;
  }): Promise<AuthSession> {
    await sleep(600);
    if (!params.email.includes("@")) throw new Error("Email không hợp lệ");
    if (params.password.length < 6) throw new Error("Mật khẩu tối thiểu 6 ký tự");

    const users = localStorageGet<User[]>(USERS_KEY, mockAllUsers);
    if (users.some((u) => u.email === params.email)) {
      throw new Error("Email đã được sử dụng");
    }

    const newUser: User = {
      id: uuid(),
      email: params.email,
      displayName: params.displayName,
      role: "student",
      level: "beginner",
      xp: 0,
      streakDays: 0,
      dailyGoalMinutes: 15,
      preferences: {
        theme: "system",
        soundEnabled: true,
        notificationsEnabled: true,
        dailyGoalMinutes: 15,
      },
      goals: [],
      favoriteTopics: [],
      createdAt: nowIso(),
    };

    const updated = [...users, newUser];
    localStorageSet(USERS_KEY, updated);

    const session: AuthSession = { user: newUser, token: uuid() };
    localStorageSet(SESSION_KEY, session);
    return session;
  },

  async completeOnboarding(params: {
    level: ChineseLevel;
    goals: LearningGoal[];
    topics: LearningTopic[];
    dailyGoalMinutes: number;
  }): Promise<User> {
    await sleep(350);
    const session = localStorageGet<AuthSession | null>(SESSION_KEY, null);
    if (!session) throw new Error("Phiên đã hết hạn, vui lòng đăng nhập lại");

    const updatedUser: User = {
      ...session.user,
      level: params.level,
      goals: params.goals,
      favoriteTopics: params.topics,
      dailyGoalMinutes: params.dailyGoalMinutes,
      preferences: {
        ...session.user.preferences,
        dailyGoalMinutes: params.dailyGoalMinutes,
      },
    };

    const next: AuthSession = { user: updatedUser, token: session.token };
    localStorageSet(SESSION_KEY, next);
    return updatedUser;
  },

  async getCurrentSession(): Promise<AuthSession | null> {
    await sleep(80);
    return localStorageGet<AuthSession | null>(SESSION_KEY, null);
  },

  async logout(): Promise<void> {
    await sleep(120);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(SESSION_KEY);
    }
  },

  async updateProfile(params: {
    displayName?: string;
    preferences?: Partial<UserPreferences>;
  }): Promise<User> {
    await sleep(300);
    const session = localStorageGet<AuthSession | null>(SESSION_KEY, null);
    if (!session) throw new Error("Phiên đã hết hạn");

    const updated: User = {
      ...session.user,
      displayName: params.displayName ?? session.user.displayName,
      preferences: {
        ...session.user.preferences,
        ...(params.preferences ?? {}),
      },
    };
    const next: AuthSession = { user: updated, token: session.token };
    localStorageSet(SESSION_KEY, next);
    return updated;
  },

  async addXp(delta: number): Promise<User> {
    await sleep(150);
    const session = localStorageGet<AuthSession | null>(SESSION_KEY, null);
    if (!session) throw new Error("Phiên đã hết hạn");

    const updated: User = {
      ...session.user,
      xp: Math.max(0, session.user.xp + delta),
    };
    const next: AuthSession = { user: updated, token: session.token };
    localStorageSet(SESSION_KEY, next);
    return updated;
  },

  async resetProgress(): Promise<void> {
    await sleep(300);
    const session = localStorageGet<AuthSession | null>(SESSION_KEY, null);
    if (!session) return;

    const reseted: User = {
      ...session.user,
      xp: 0,
      streakDays: 0,
      lastStudyDate: undefined,
    };
    const next: AuthSession = { user: reseted, token: session.token };
    localStorageSet(SESSION_KEY, next);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("dykora_progress");
      window.localStorage.removeItem("dykora_mistakes");
      window.localStorage.removeItem("dykora_chat");
      window.localStorage.removeItem("dykora_game_results");
    }
  },
};