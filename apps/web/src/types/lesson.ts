/**
 * Lesson / Vocabulary / Grammar / Quiz types.
 */

import type { ChineseLevel } from "./user";

export type LessonStatus = "locked" | "not_started" | "in_progress" | "completed";

export type LessonTopic =
  | "greetings"
  | "numbers"
  | "family"
  | "food"
  | "shopping"
  | "travel"
  | "work"
  | "time"
  | "weather";

export interface Vocabulary {
  id: string;
  lessonId: string;
  hanzi: string;
  pinyin: string;
  meaningVi: string;
  exampleCn?: string;
  examplePinyin?: string;
  exampleVi?: string;
  audioText?: string;
  strokeCount?: number;
}

export interface GrammarPoint {
  id: string;
  lessonId: string;
  title: string;
  pattern: string;
  explanationVi: string;
  examples: { cn: string; pinyin: string; vi: string }[];
}

export type QuizType =
  | "multiple_choice"
  | "typing"
  | "matching"
  | "listening";

export type QuizDifficulty = "easy" | "medium" | "hard";

export interface QuizOption {
  id: string;
  text: string;
}

export interface QuizQuestion {
  id: string;
  lessonId: string;
  type: QuizType;
  question: string;
  options?: QuizOption[];
  correctAnswer: string | string[];
  explanation: string;
  difficulty: QuizDifficulty;
}

export interface Lesson {
  id: string;
  slug: string;
  title: string;
  level: ChineseLevel;
  topic: LessonTopic;
  description: string;
  content: string;
  estimatedMinutes: number;
  rewardXp: number;
  orderIndex: number;
  status: LessonStatus;
  isPublished: boolean;
  prerequisites?: string[];
  vocabularies: Vocabulary[];
  grammarPoints: GrammarPoint[];
  quizzes: QuizQuestion[];
  createdAt: string;
}

export interface LessonSummary {
  id: string;
  slug: string;
  title: string;
  level: ChineseLevel;
  topic: LessonTopic;
  description: string;
  estimatedMinutes: number;
  rewardXp: number;
  orderIndex: number;
  status: LessonStatus;
  vocabularyCount: number;
  quizCount: number;
  isPublished: boolean;
  thumbnailHanzi: string;
  thumbnailColor: string;
}

export interface LessonProgress {
  id: string;
  userId: string;
  lessonId: string;
  status: LessonStatus;
  score: number;
  xpEarned: number;
  completedAt?: string;
  lastSeenAt: string;
  mistakeSummary?: { hanzi: string; reason: string }[];
}