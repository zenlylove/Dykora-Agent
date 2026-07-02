/**
 * Mock games — 6 loại game.
 */

import type { Game, GameStats } from "@/types";

export const mockGames: Game[] = [
  {
    id: "game_flashcard",
    slug: "flashcards",
    type: "flashcard",
    title: "Lật thẻ từ vựng",
    description: "Lật thẻ để ghi nhớ chữ Hán, pinyin và nghĩa tiếng Việt.",
    rewardXp: 30,
    difficulty: "easy",
    estimatedMinutes: 5,
    isRecommended: true,
    totalPlays: 0,
    bestScore: 0,
    iconColor: "from-blue-400 to-blue-600",
    glyph: "🎴",
  },
  {
    id: "game_matching",
    slug: "matching",
    type: "matching",
    title: "Ghép cặp",
    description: "Ghép chữ Hán với pinyin và nghĩa — rèn phản xạ liên kết.",
    rewardXp: 40,
    difficulty: "easy",
    estimatedMinutes: 7,
    isRecommended: true,
    totalPlays: 0,
    bestScore: 0,
    iconColor: "from-yellow-400 to-orange-500",
    glyph: "🧩",
  },
  {
    id: "game_listening",
    slug: "listening",
    type: "listening",
    title: "Nghe hiểu",
    description: "Nghe audio, chọn nghĩa đúng — luyện tai nghe thanh điệu.",
    rewardXp: 50,
    difficulty: "medium",
    estimatedMinutes: 7,
    isRecommended: true,
    totalPlays: 0,
    bestScore: 0,
    iconColor: "from-emerald-400 to-teal-500",
    glyph: "🎧",
  },
  {
    id: "game_pinyin_typing",
    slug: "pinyin-typing",
    type: "pinyin_typing",
    title: "Gõ pinyin",
    description: "Cho chữ Hán, gõ lại pinyin chính xác — luyện thanh điệu.",
    rewardXp: 50,
    difficulty: "medium",
    estimatedMinutes: 10,
    isRecommended: true,
    totalPlays: 0,
    bestScore: 0,
    iconColor: "from-red-400 to-rose-500",
    glyph: "⌨️",
  },
  {
    id: "game_hanzi_writing",
    slug: "hanzi-writing",
    type: "hanzi_writing",
    title: "Luyện viết chữ Hán",
    description: "Học số nét, thứ tự nét cho chữ Hán — viết đúng viết đẹp.",
    rewardXp: 60,
    difficulty: "hard",
    estimatedMinutes: 12,
    isRecommended: false,
    totalPlays: 0,
    bestScore: 0,
    iconColor: "from-purple-400 to-pink-500",
    glyph: "✍️",
  },
  {
    id: "game_ai_quiz_battle",
    slug: "ai-quiz-battle",
    type: "ai_quiz_battle",
    title: "AI Quiz Battle",
    description: "Đấu nhanh với AI qua 10 câu hỏi — tổng hợp kỹ năng.",
    rewardXp: 100,
    difficulty: "hard",
    estimatedMinutes: 8,
    isRecommended: true,
    totalPlays: 0,
    bestScore: 0,
    iconColor: "from-cyan-400 to-sky-500",
    glyph: "🤖",
  },
];

export const mockGameStats: GameStats = {
  totalPlayed: 24,
  totalXp: 720,
  bestScores: {
    flashcard: 8,
    matching: 7,
    listening: 6,
    pinyin_typing: 9,
    hanzi_writing: 5,
    ai_quiz_battle: 7,
  },
  recentSessions: [
    {
      gameType: "flashcard",
      lessonId: "lesson_001",
      total: 8,
      correct: 7,
      wrong: 1,
      xpEarned: 30,
      durationSeconds: 240,
      mistakes: ["对不起"],
      completedAt: "2026-06-30T08:30:00",
    },
    {
      gameType: "matching",
      lessonId: "lesson_001",
      total: 8,
      correct: 7,
      wrong: 1,
      xpEarned: 40,
      durationSeconds: 180,
      mistakes: ["再见"],
      completedAt: "2026-06-29T19:00:00",
    },
  ],
};

export const mockFlashcardDecks = [
  {
    id: "deck_001",
    lessonId: "lesson_001",
    title: "Chào hỏi cơ bản",
    cards: [
      { id: "c1", hanzi: "你好", pinyin: "nǐ hǎo", meaning: "xin chào" },
      { id: "c2", hanzi: "谢谢", pinyin: "xièxie", meaning: "cảm ơn" },
      { id: "c3", hanzi: "再见", pinyin: "zàijiàn", meaning: "tạm biệt" },
      { id: "c4", hanzi: "对不起", pinyin: "duìbùqǐ", meaning: "xin lỗi" },
    ],
  },
];

export const mockListeningQuestions = [
  {
    id: "listen_001",
    lessonId: "lesson_001",
    audioText: "你好",
    pinyin: "nǐ hǎo",
    meaningVi: "xin chào",
    question: "Bạn nghe thấy từ nào?",
    options: [
      { id: "a", text: "xin chào" },
      { id: "b", text: "cảm ơn" },
      { id: "c", text: "tạm biệt" },
    ],
    correctOptionId: "a",
  },
  {
    id: "listen_002",
    lessonId: "lesson_001",
    audioText: "谢谢",
    pinyin: "xièxie",
    meaningVi: "cảm ơn",
    question: "Bạn nghe thấy từ nào?",
    options: [
      { id: "a", text: "xin chào" },
      { id: "b", text: "cảm ơn" },
      { id: "c", text: "xin lỗi" },
    ],
    correctOptionId: "b",
  },
];

export const mockPinyinQuestions = [
  {
    id: "pinyin_001",
    lessonId: "lesson_001",
    hanzi: "你好",
    answerWithTone: "nǐ hǎo",
    answerWithoutTone: "ni hao",
    meaningVi: "xin chào",
    hint: "Đây là câu chào phổ biến nhất.",
  },
  {
    id: "pinyin_002",
    lessonId: "lesson_001",
    hanzi: "谢谢",
    answerWithTone: "xièxie",
    answerWithoutTone: "xiexie",
    meaningVi: "cảm ơn",
    hint: "Từ này có thanh nhẹ ở âm thứ hai.",
  },
];

export const mockHanziWritingItems = [
  {
    id: "hanzi_001",
    lessonId: "lesson_001",
    hanzi: "你",
    pinyin: "nǐ",
    meaningVi: "bạn",
    strokeCount: 7,
    radical: "亻",
    hint: "Chữ này thường dùng trong 你好.",
  },
  {
    id: "hanzi_002",
    lessonId: "lesson_001",
    hanzi: "好",
    pinyin: "hǎo",
    meaningVi: "tốt",
    strokeCount: 6,
    radical: "女",
    hint: "Chữ này có bộ 女 + 子.",
  },
];

export const mockAiQuizQuestions = [
  {
    id: "ai_quiz_001",
    type: "multiple_choice" as const,
    question: "'谢谢' nghĩa là gì?",
    options: [
      { id: "a", text: "xin chào" },
      { id: "b", text: "cảm ơn" },
      { id: "c", text: "tạm biệt" },
      { id: "d", text: "xin lỗi" },
    ],
    correctAnswer: "b",
    explanation: "谢谢 / xièxie / nghĩa là cảm ơn.",
  },
  {
    id: "ai_quiz_002",
    type: "typing" as const,
    question: "Viết pinyin của 你好",
    correctAnswer: "nǐ hǎo",
    explanation: "你 đọc là nǐ, 好 đọc là hǎo.",
  },
  {
    id: "ai_quiz_003",
    type: "translate" as const,
    question: "Dịch sang tiếng Trung: 'Tôi là học sinh'",
    correctAnswer: "我是学生",
    explanation: "我是学生 / Wǒ shì xuésheng / Tôi là học sinh.",
  },
];