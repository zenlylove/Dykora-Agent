/**
 * Game types (6 loại game).
 */

import type { ChineseLevel, LearningTopic } from "./user";

export type GameType =
  | "flashcard"
  | "matching"
  | "listening"
  | "pinyin_typing"
  | "hanzi_writing"
  | "ai_quiz_battle";

export type GameDifficulty = "easy" | "medium" | "hard";

export interface Game {
  id: string;
  slug: string;
  type: GameType;
  title: string;
  description: string;
  rewardXp: number;
  difficulty: GameDifficulty;
  estimatedMinutes: number;
  isRecommended: boolean;
  totalPlays: number;
  bestScore?: number;
  iconColor: string;
  glyph: string;
}

export interface FlashcardDeck {
  id: string;
  lessonId: string;
  title: string;
  cards: { id: string; hanzi: string; pinyin: string; meaning: string }[];
}

export interface MatchingPair {
  id: string;
  left: { type: "hanzi" | "pinyin" | "meaning"; value: string };
  right: { type: "hanzi" | "pinyin" | "meaning"; value: string };
}

export interface ListeningQuestion {
  id: string;
  lessonId: string;
  audioText: string;
  pinyin: string;
  meaningVi: string;
  question: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
}

export interface PinyinQuestion {
  id: string;
  lessonId: string;
  hanzi: string;
  answerWithTone: string;
  answerWithoutTone: string;
  meaningVi: string;
  hint?: string;
}

export interface HanziWritingItem {
  id: string;
  lessonId: string;
  hanzi: string;
  pinyin: string;
  meaningVi: string;
  strokeCount: number;
  radical: string;
  hint?: string;
}

export interface AIQuizQuestion {
  id: string;
  type: "multiple_choice" | "typing" | "translate";
  question: string;
  options?: { id: string; text: string }[];
  correctAnswer: string;
  explanation: string;
}

export interface GameSessionResult {
  gameType: GameType;
  lessonId?: string;
  total: number;
  correct: number;
  wrong: number;
  xpEarned: number;
  durationSeconds: number;
  mistakes: string[];
  completedAt: string;
}

export interface GameStats {
  totalPlayed: number;
  totalXp: number;
  bestScores: Record<GameType, number>;
  recentSessions: GameSessionResult[];
}