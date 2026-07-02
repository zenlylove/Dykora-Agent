/**
 * Progress / mistake mock service.
 */

import { mockMistakes, mockInitialProgress } from "@/mocks";
import type { LessonProgress, Mistake, ReviewSessionResult } from "@/types";

import { localStorageGet, localStorageSet, sleep } from "./utils";

const MISTAKES_KEY = "dykora_mistakes";

export const progressMockService = {
  async listMistakes(params?: { type?: Mistake["type"] | "all" }): Promise<Mistake[]> {
    await sleep(150);
    const all = localStorageGet<Mistake[]>(MISTAKES_KEY, mockMistakes);
    if (!params?.type || params.type === "all") return all;
    return all.filter((m) => m.type === params.type);
  },

  async recordMistake(params: {
    lessonId: string;
    type: Mistake["type"];
    hanzi: string;
    pinyin?: string;
    meaningVi?: string;
    correctAnswer: string;
    userAnswer: string;
    explanation: string;
  }): Promise<Mistake> {
    await sleep(120);
    const all = localStorageGet<Mistake[]>(MISTAKES_KEY, mockMistakes);
    const existing = all.find(
      (m) => m.hanzi === params.hanzi && m.type === params.type,
    );

    if (existing) {
      existing.wrongCount += 1;
      existing.userAnswer = params.userAnswer;
      existing.lastWrongAt = new Date().toISOString();
      existing.status = "needs_review";
      localStorageSet(MISTAKES_KEY, all);
      return existing;
    }

    const newMistake: Mistake = {
      id: `mistake_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`,
      userId: "user_001",
      lessonId: params.lessonId,
      type: params.type,
      hanzi: params.hanzi,
      pinyin: params.pinyin ?? "",
      meaningVi: params.meaningVi ?? "",
      correctAnswer: params.correctAnswer,
      userAnswer: params.userAnswer,
      explanation: params.explanation,
      wrongCount: 1,
      lastWrongAt: new Date().toISOString(),
      status: "needs_review",
    };
    localStorageSet(MISTAKES_KEY, [newMistake, ...all]);
    return newMistake;
  },

  async markReviewed(mistakeId: string, mastered: boolean): Promise<void> {
    await sleep(80);
    const all = localStorageGet<Mistake[]>(MISTAKES_KEY, mockMistakes);
    const m = all.find((x) => x.id === mistakeId);
    if (m) {
      m.status = mastered ? "mastered" : "needs_review";
      localStorageSet(MISTAKES_KEY, all);
    }
  },

  async reviewSession(
    mistakeIds: string[],
    durationSeconds: number,
  ): Promise<ReviewSessionResult> {
    await sleep(280);
    const all = localStorageGet<Mistake[]>(MISTAKES_KEY, mockMistakes);
    let mastered = 0;
    let needsReview = 0;

    for (const id of mistakeIds) {
      const m = all.find((x) => x.id === id);
      if (!m) continue;
      // Mock: 70% mastered
      const isMastered = Math.random() > 0.3;
      if (isMastered) {
        m.status = "mastered";
        mastered += 1;
      } else {
        needsReview += 1;
      }
    }
    localStorageSet(MISTAKES_KEY, all);

    return {
      totalReviewed: mistakeIds.length,
      mastered,
      needsReview,
      xpEarned: mastered * 5,
      durationSeconds,
    };
  },

  async getDashboardProgress(): Promise<LessonProgress[]> {
    await sleep(60);
    return localStorageGet<LessonProgress[]>("dykora_progress", mockInitialProgress);
  },
};