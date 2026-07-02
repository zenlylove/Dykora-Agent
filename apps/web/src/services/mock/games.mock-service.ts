/**
 * Game + progress mock service.
 */

import {
  mockAiQuizQuestions,
  mockFlashcardDecks,
  mockGameStats,
  mockGames,
  mockHanziWritingItems,
  mockListeningQuestions,
  mockPinyinQuestions,
} from "@/mocks";
import type {
  AIQuizQuestion,
  FlashcardDeck,
  Game,
  GameSessionResult,
  GameStats,
  GameType,
  HanziWritingItem,
  ListeningQuestion,
  PinyinQuestion,
} from "@/types";

import { localStorageGet, localStorageSet, sleep, uuid } from "./utils";

const GAME_RESULTS_KEY = "dykora_game_results";

export const gamesMockService = {
  async list(): Promise<Game[]> {
    await sleep(180);
    const all = localStorageGet<GameSessionResult[]>(GAME_RESULTS_KEY, []);
    const statsByType = new Map<GameType, { plays: number; best: number }>();
    for (const r of all) {
      const cur = statsByType.get(r.gameType) ?? { plays: 0, best: 0 };
      cur.plays += 1;
      cur.best = Math.max(cur.best, r.correct);
      statsByType.set(r.gameType, cur);
    }
    return mockGames.map((g) => ({
      ...g,
      totalPlays: statsByType.get(g.type)?.plays ?? 0,
      bestScore: statsByType.get(g.type)?.best ?? 0,
    }));
  },

  async getBySlug(slug: string): Promise<Game | null> {
    await sleep(80);
    return mockGames.find((g) => g.slug === slug) ?? null;
  },

  async getStats(): Promise<GameStats> {
    await sleep(120);
    const all = localStorageGet<GameSessionResult[]>(GAME_RESULTS_KEY, []);
    if (all.length === 0) return mockGameStats;

    const totalPlayed = all.length;
    const totalXp = all.reduce((acc, r) => acc + r.xpEarned, 0);
    const bestScores: Record<GameType, number> = {
      flashcard: 0,
      matching: 0,
      listening: 0,
      pinyin_typing: 0,
      hanzi_writing: 0,
      ai_quiz_battle: 0,
    };
    for (const r of all) {
      bestScores[r.gameType] = Math.max(bestScores[r.gameType], r.correct);
    }
    return {
      totalPlayed,
      totalXp,
      bestScores,
      recentSessions: all.slice(-10),
    };
  },

  async saveSession(result: Omit<GameSessionResult, "completedAt">): Promise<GameSessionResult> {
    await sleep(150);
    const all = localStorageGet<GameSessionResult[]>(GAME_RESULTS_KEY, []);
    const final: GameSessionResult = { ...result, completedAt: new Date().toISOString() };
    localStorageSet(GAME_RESULTS_KEY, [...all, final]);
    return final;
  },

  async getFlashcardDeck(lessonId: string): Promise<FlashcardDeck> {
    await sleep(180);
    const deck = mockFlashcardDecks.find((d) => d.lessonId === lessonId);
    if (!deck) throw new Error("Chưa có bộ thẻ cho bài này");
    return deck;
  },

  async getListeningQuestions(lessonId: string): Promise<ListeningQuestion[]> {
    await sleep(150);
    return mockListeningQuestions.filter((q) => q.lessonId === lessonId);
  },

  async getPinyinQuestions(lessonId: string): Promise<PinyinQuestion[]> {
    await sleep(150);
    return mockPinyinQuestions.filter((q) => q.lessonId === lessonId);
  },

  async getHanziWritingItems(lessonId: string): Promise<HanziWritingItem[]> {
    await sleep(150);
    return mockHanziWritingItems.filter((q) => q.lessonId === lessonId);
  },

  async generateAiQuiz(lessonId: string): Promise<AIQuizQuestion[]> {
    await sleep(900);
    // Giả lập: chỉ trả về mock questions; production sẽ gọi agent.
    const base = mockAiQuizQuestions;
    const extras: AIQuizQuestion[] = base.map((q, i) => ({
      ...q,
      id: `aiq_${lessonId}_${i}_${uuid()}`,
    }));
    return [...base, ...extras].slice(0, 8);
  },
};