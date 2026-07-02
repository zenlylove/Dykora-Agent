/**
 * Mock users, achievements, activities, stats.
 */

import type {
  Achievement,
  ActivityLog,
  LearningGoal,
  LearningTopic,
  User,
  UserStats,
} from "@/types";

export const mockDemoUser: User = {
  id: "user_001",
  email: "demo@nihao.ai",
  displayName: "Nguyễn Minh",
  avatarUrl: undefined,
  role: "student",
  level: "hsk1",
  xp: 1280,
  streakDays: 7,
  lastStudyDate: "2026-06-30",
  dailyGoalMinutes: 15,
  preferences: {
    theme: "system",
    soundEnabled: true,
    notificationsEnabled: true,
    dailyGoalMinutes: 15,
  },
  goals: ["communication", "travel"],
  favoriteTopics: ["greetings", "food"],
  createdAt: "2026-04-15T08:00:00",
};

export const mockSecondaryUsers: User[] = [
  {
    id: "user_002",
    email: "linh@nihao.ai",
    displayName: "Trần Linh",
    role: "student",
    level: "hsk2",
    xp: 2450,
    streakDays: 14,
    dailyGoalMinutes: 20,
    preferences: {
      theme: "light",
      soundEnabled: true,
      notificationsEnabled: false,
      dailyGoalMinutes: 20,
    },
    goals: ["hsk_exam"],
    favoriteTopics: ["family", "work"],
    createdAt: "2026-03-10T08:00:00",
  },
];

export const mockAllUsers: User[] = [mockDemoUser, ...mockSecondaryUsers];

export const mockUserStats: UserStats = {
  totalXp: 1280,
  streakDays: 7,
  lessonsCompleted: 8,
  lessonsInProgress: 2,
  gamesPlayed: 24,
  totalStudyMinutes: 320,
  wordsLearned: 86,
  lastStudyDate: "2026-06-30",
};

export const mockAchievements: Achievement[] = [
  {
    id: "badge_001",
    title: "Người mới chăm chỉ",
    description: "Hoàn thành 3 bài học đầu tiên",
    icon: "star",
    unlockedAt: "2026-06-18T08:30:00",
    rarity: "common",
  },
  {
    id: "badge_002",
    title: "Streak 7 ngày",
    description: "Học liên tục 7 ngày liên tiếp",
    icon: "flame",
    unlockedAt: "2026-06-30T08:30:00",
    rarity: "rare",
  },
  {
    id: "badge_003",
    title: "Thợ săn từ vựng",
    description: "Học 50+ từ vựng",
    icon: "book",
    unlockedAt: "2026-06-25T10:30:00",
    rarity: "common",
  },
  {
    id: "badge_004",
    title: "Chiến binh game",
    description: "Chơi 20+ game",
    icon: "trophy",
    unlockedAt: "2026-06-28T18:30:00",
    rarity: "rare",
  },
  {
    id: "badge_005",
    title: "Thanh điệu chuẩn",
    description: "Đạt 95% chính xác trong Pinyin Typing",
    icon: "sparkles",
    unlockedAt: "2026-06-29T21:30:00",
    rarity: "epic",
  },
  {
    id: "badge_006",
    title: "AI cộng tác",
    description: "Hỏi AI Tutor 30+ lần",
    icon: "brain",
    unlockedAt: "2026-06-30T09:00:00",
    rarity: "common",
  },
];

export const mockActivityLogs: ActivityLog[] = [
  {
    id: "activity_001",
    type: "lesson_completed",
    title: "Hoàn thành bài: Chào hỏi cơ bản",
    description: "Đạt 100% chính xác",
    xpEarned: 50,
    createdAt: "2026-06-30T09:00:00",
  },
  {
    id: "activity_002",
    type: "game_played",
    title: "Chơi Flashcard — Đạt 7/8 từ",
    xpEarned: 30,
    createdAt: "2026-06-30T08:45:00",
  },
  {
    id: "activity_003",
    type: "quiz_completed",
    title: "Quiz bài Số đếm — Đạt 8/10",
    xpEarned: 25,
    createdAt: "2026-06-29T21:15:00",
  },
  {
    id: "activity_004",
    type: "streak_extended",
    title: "Streak 7 ngày 🔥",
    xpEarned: 50,
    createdAt: "2026-06-29T07:00:00",
  },
  {
    id: "activity_005",
    type: "review_completed",
    title: "Ôn tập 5 từ — Đã nhớ 3 từ",
    xpEarned: 15,
    createdAt: "2026-06-28T20:00:00",
  },
];

export const mockHomeStats = {
  totalLessons: 48,
  totalWords: 1200,
  totalGames: 6,
  aiQuestionsAnswered: 3200,
  activeLearners: 8500,
};

export const onboardingOptions = {
  levels: [
    { value: "beginner" as const, label: "Mới bắt đầu", emoji: "🌱", description: "Chưa biết gì về tiếng Trung" },
    { value: "hsk1" as const, label: "HSK 1", emoji: "📗", description: "Khoảng 150 từ cơ bản" },
    { value: "hsk2" as const, label: "HSK 2", emoji: "📘", description: "Khoảng 300 từ" },
    { value: "hsk3" as const, label: "HSK 3", emoji: "📙", description: "Khoảng 600 từ" },
    { value: "hsk4" as const, label: "HSK 4", emoji: "📕", description: "Khoảng 1200 từ" },
  ],
  goals: [
    { value: "communication" as LearningGoal, label: "Giao tiếp hằng ngày", emoji: "💬" },
    { value: "hsk_exam" as LearningGoal, label: "Thi chứng chỉ HSK", emoji: "🎓" },
    { value: "travel" as LearningGoal, label: "Du lịch Trung Quốc", emoji: "✈️" },
    { value: "work" as LearningGoal, label: "Công việc / kinh doanh", emoji: "💼" },
    { value: "writing" as LearningGoal, label: "Học chữ Hán", emoji: "✍️" },
  ],
  dailyGoalOptions: [
    { value: 5, label: "5 phút", emoji: "🌱" },
    { value: 10, label: "10 phút", emoji: "⏰" },
    { value: 15, label: "15 phút", emoji: "📚" },
    { value: 30, label: "30 phút", emoji: "🔥" },
    { value: 60, label: "60 phút", emoji: "💪" },
  ],
  topics: [
    { value: "greetings" as LearningTopic, label: "Chào hỏi", emoji: "👋" },
    { value: "food" as LearningTopic, label: "Ăn uống", emoji: "🍜" },
    { value: "shopping" as LearningTopic, label: "Mua sắm", emoji: "🛍️" },
    { value: "family" as LearningTopic, label: "Gia đình", emoji: "👨‍👩‍👧" },
    { value: "work" as LearningTopic, label: "Công việc", emoji: "💼" },
  ],
};