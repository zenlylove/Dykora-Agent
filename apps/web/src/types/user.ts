/**
 * User / Auth types — khớp 1:1 với backend models.
 * Sau này đổi sang API thật chỉ cần map field names.
 */

export type ChineseLevel =
  | "beginner"
  | "hsk1"
  | "hsk2"
  | "hsk3"
  | "hsk4"
  | "hsk5"
  | "hsk6";

export type UserRole = "student" | "admin";

export type LearningGoal =
  | "communication"
  | "hsk_exam"
  | "travel"
  | "work"
  | "writing";

export type LearningTopic =
  | "greetings"
  | "food"
  | "shopping"
  | "family"
  | "work";

export interface UserPreferences {
  theme: "light" | "dark" | "system";
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  dailyGoalMinutes: number;
}

export interface User {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  role: UserRole;
  level: ChineseLevel;
  xp: number;
  streakDays: number;
  lastStudyDate?: string;
  dailyGoalMinutes: number;
  preferences: UserPreferences;
  goals: LearningGoal[];
  favoriteTopics: LearningTopic[];
  createdAt: string;
}

export interface AuthSession {
  user: User;
  token: string;
}

export interface UserStats {
  totalXp: number;
  streakDays: number;
  lessonsCompleted: number;
  lessonsInProgress: number;
  gamesPlayed: number;
  totalStudyMinutes: number;
  wordsLearned: number;
  lastStudyDate?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: "star" | "flame" | "trophy" | "book" | "brain" | "sparkles";
  unlockedAt: string;
  rarity: "common" | "rare" | "epic";
}

export interface ActivityLog {
  id: string;
  type:
    | "lesson_completed"
    | "game_played"
    | "quiz_completed"
    | "review_completed"
    | "streak_extended";
  title: string;
  description?: string;
  xpEarned: number;
  createdAt: string;
}