/**
 * Progress / Mistake types — cho trang Review.
 */

export type MistakeType = "vocab" | "pinyin" | "listening" | "grammar" | "writing";

export interface Mistake {
  id: string;
  userId: string;
  lessonId: string;
  type: MistakeType;
  hanzi: string;
  pinyin: string;
  meaningVi: string;
  correctAnswer: string;
  userAnswer: string;
  explanation: string;
  wrongCount: number;
  lastWrongAt: string;
  status: "needs_review" | "reviewed" | "mastered";
}

export interface ReviewSessionResult {
  totalReviewed: number;
  mastered: number;
  needsReview: number;
  xpEarned: number;
  durationSeconds: number;
}