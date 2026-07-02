/**
 * Lesson mock service.
 */

import {
  mockLessons,
  mockLessonSummaries,
  THUMBNAIL_BY_TOPIC,
  toLessonSummary,
} from "@/mocks";
import type {
  ChineseLevel,
  Lesson,
  LessonProgress,
  LessonStatus,
  LessonSummary,
  LessonTopic,
} from "@/types";

import { localStorageGet, localStorageSet, sleep, uuid } from "./utils";

const PROGRESS_KEY = "dykora_progress";

/**
 * Tính status của 1 lesson dựa trên progress của user.
 */
function resolveStatus(
  lesson: Lesson,
  progressMap: Map<string, LessonProgress>,
): LessonStatus {
  if (lesson.status === "locked") return "locked";
  const p = progressMap.get(lesson.id);
  if (!p) return lesson.status;
  return p.status;
}

function computeSummaries(progressMap: Map<string, LessonProgress>): LessonSummary[] {
  return mockLessons.map((lesson) => {
    const status = resolveStatus(lesson, progressMap);
    const summary = toLessonSummary(lesson);
    return { ...summary, status };
  });
}

export const lessonsMockService = {
  async list(params?: {
    level?: ChineseLevel | "all";
    topic?: LessonTopic | "all";
    search?: string;
    status?: LessonStatus | "all";
  }): Promise<LessonSummary[]> {
    await sleep(220);
    const progress = localStorageGet<LessonProgress[]>(PROGRESS_KEY, []);
    const progressMap = new Map(progress.map((p) => [p.lessonId, p]));
    let summaries = computeSummaries(progressMap);

    if (params?.level && params.level !== "all") {
      summaries = summaries.filter((l) => l.level === params.level);
    }
    if (params?.topic && params.topic !== "all") {
      summaries = summaries.filter((l) => l.topic === params.topic);
    }
    if (params?.status && params.status !== "all") {
      summaries = summaries.filter((l) => l.status === params.status);
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      summaries = summaries.filter(
        (l) =>
          l.title.toLowerCase().includes(q) ||
          l.description.toLowerCase().includes(q),
      );
    }
    return summaries.sort((a, b) => a.orderIndex - b.orderIndex);
  },

  async getById(lessonId: string): Promise<Lesson> {
    await sleep(180);
    const lesson = mockLessons.find((l) => l.id === lessonId);
    if (!lesson) throw new Error("Không tìm thấy bài học");

    const progress = localStorageGet<LessonProgress[]>(PROGRESS_KEY, []);
    const myProgress = progress.find((p) => p.lessonId === lessonId);
    if (myProgress) {
      return { ...lesson, status: myProgress.status };
    }
    return lesson;
  },

  async markInProgress(lessonId: string): Promise<LessonProgress> {
    await sleep(180);
    const progress = localStorageGet<LessonProgress[]>(PROGRESS_KEY, []);
    const idx = progress.findIndex((p) => p.lessonId === lessonId);
    const now = new Date().toISOString();

    if (idx >= 0) {
      progress[idx] = {
        ...progress[idx],
        status: progress[idx].status === "completed" ? "completed" : "in_progress",
        lastSeenAt: now,
      };
      localStorageSet(PROGRESS_KEY, progress);
      return progress[idx];
    }

    const newProgress: LessonProgress = {
      id: uuid(),
      userId: "user_001",
      lessonId,
      status: "in_progress",
      score: 0,
      xpEarned: 0,
      lastSeenAt: now,
    };
    localStorageSet(PROGRESS_KEY, [...progress, newProgress]);
    return newProgress;
  },

  async complete(params: {
    lessonId: string;
    score: number;
    xpEarned: number;
    mistakes?: { hanzi: string; reason: string }[];
  }): Promise<LessonProgress> {
    await sleep(280);
    const progress = localStorageGet<LessonProgress[]>(PROGRESS_KEY, []);
    const now = new Date().toISOString();
    const idx = progress.findIndex((p) => p.lessonId === params.lessonId);

    const newItem: LessonProgress = {
      id: idx >= 0 ? progress[idx].id : uuid(),
      userId: "user_001",
      lessonId: params.lessonId,
      status: "completed",
      score: params.score,
      xpEarned: params.xpEarned,
      completedAt: now,
      lastSeenAt: now,
      mistakeSummary: params.mistakes,
    };

    if (idx >= 0) {
      progress[idx] = newItem;
    } else {
      progress.push(newItem);
    }
    localStorageSet(PROGRESS_KEY, progress);
    return newItem;
  },

  async getProgress(): Promise<LessonProgress[]> {
    await sleep(80);
    return localStorageGet<LessonProgress[]>(PROGRESS_KEY, []);
  },

  async getTopics(): Promise<{ value: LessonTopic | "all"; label: string }[]> {
    await sleep(20);
    return [
      { value: "all", label: "Tất cả chủ đề" },
      { value: "greetings", label: "Chào hỏi" },
      { value: "numbers", label: "Số đếm" },
      { value: "family", label: "Gia đình" },
      { value: "food", label: "Ăn uống" },
      { value: "shopping", label: "Mua sắm" },
      { value: "travel", label: "Du lịch" },
      { value: "work", label: "Công việc" },
      { value: "time", label: "Thời gian" },
      { value: "weather", label: "Thời tiết" },
    ];
  },

  getThumbnail(topic: LessonTopic): { hanzi: string; color: string } {
    return THUMBNAIL_BY_TOPIC[topic] ?? { hanzi: "学", color: "from-slate-400 to-slate-500" };
  },

  /** Helper: featured lessons cho trang chủ */
  async getFeaturedLessons(): Promise<LessonSummary[]> {
    await sleep(120);
    return [mockLessonSummaries[0], mockLessonSummaries[2], mockLessonSummaries[3]];
  },
};