/**
 * Agent mock service — simulate LangGraph streaming.
 */

import {
  mockAgentMessagesByThread,
  mockAgentThreads,
  mockAgentToolEvents,
  mockQuickPrompts,
  mockUserMemories,
  mockAgentReply,
} from "@/mocks";
import type {
  AgentMemory,
  AgentMessage,
  AgentThread,
  AgentToolEvent,
  AgentToolName,
  QuickPrompt,
} from "@/types";

import { localStorageGet, localStorageSet, sleep, uuid } from "./utils";

const THREADS_KEY = "dykora_threads";
const MESSAGES_KEY = "dykora_messages";
const TOOL_EVENTS_KEY = "dykora_tool_events";

function getThreads(): AgentThread[] {
  return localStorageGet<AgentThread[]>(THREADS_KEY, mockAgentThreads);
}
function setThreads(arr: AgentThread[]) {
  localStorageSet(THREADS_KEY, arr);
}
function getMessages(): AgentMessage[] {
  return localStorageGet<AgentMessage[]>(MESSAGES_KEY, [
    ...Object.values(mockAgentMessagesByThread).flat(),
  ]);
}
function setMessages(arr: AgentMessage[]) {
  localStorageSet(MESSAGES_KEY, arr);
}

export interface AgentStreamEvent {
  type: "tool_start" | "tool_end" | "token" | "message" | "done";
  toolName?: AgentToolName;
  toolInput?: Record<string, unknown>;
  toolOutput?: Record<string, unknown>;
  toolStatus?: "running" | "success" | "error";
  delta?: string;
  message?: AgentMessage;
}

export const agentMockService = {
  async listThreads(): Promise<AgentThread[]> {
    await sleep(140);
    return getThreads().sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  },

  async createThread(params: {
    lessonId?: string;
    title?: string;
  }): Promise<AgentThread> {
    await sleep(120);
    const now = new Date().toISOString();
    const thread: AgentThread = {
      id: uuid(),
      userId: "user_001",
      lessonId: params.lessonId,
      title: params.title ?? "Cuộc hội thoại mới",
      status: "active",
      createdAt: now,
      updatedAt: now,
      preview: "",
    };
    const next = [thread, ...getThreads()];
    setThreads(next);
    return thread;
  },

  async getThread(threadId: string): Promise<AgentThread | null> {
    await sleep(80);
    return getThreads().find((t) => t.id === threadId) ?? null;
  },

  async deleteThread(threadId: string): Promise<void> {
    await sleep(120);
    setThreads(getThreads().filter((t) => t.id !== threadId));
    setMessages(getMessages().filter((m) => m.threadId !== threadId));
  },

  async getMessages(threadId: string): Promise<AgentMessage[]> {
    await sleep(140);
    return getMessages()
      .filter((m) => m.threadId === threadId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  },

  async listMemories(): Promise<AgentMemory[]> {
    await sleep(120);
    return mockUserMemories.sort((a, b) => b.importance - a.importance);
  },

  async addMemory(params: {
    memoryType: AgentMemory["memoryType"];
    content: string;
    importance?: number;
  }): Promise<AgentMemory> {
    await sleep(200);
    const newMem: AgentMemory = {
      id: uuid(),
      userId: "user_001",
      memoryType: params.memoryType,
      content: params.content,
      importance: (params.importance ?? 3) as AgentMemory["importance"],
      createdAt: new Date().toISOString(),
    };
    mockUserMemories.unshift(newMem);
    return newMem;
  },

  getQuickPrompts(): QuickPrompt[] {
    return mockQuickPrompts;
  },

  getToolEvents(): AgentToolEvent[] {
    return mockAgentToolEvents;
  },

  /**
   * Stream reply — dùng cho chat realtime.
   * onEvent được gọi liên tục với các event token/tool.
   */
  async streamReply(params: {
    threadId: string;
    message: string;
    lessonId?: string;
    onEvent: (ev: AgentStreamEvent) => void;
    signal?: AbortSignal;
  }): Promise<void> {
    // 1. Lưu user message
    const userMsg: AgentMessage = {
      id: uuid(),
      threadId: params.threadId,
      role: "user",
      content: params.message,
      createdAt: new Date().toISOString(),
    };
    const messages = getMessages();
    setMessages([...messages, userMsg]);

    // 2. Update thread preview
    const threads = getThreads();
    const tIdx = threads.findIndex((t) => t.id === params.threadId);
    if (tIdx >= 0) {
      threads[tIdx] = {
        ...threads[tIdx],
        preview: params.message.slice(0, 80),
        title: threads[tIdx].title === "Cuộc hội thoại mới" ? params.message.slice(0, 40) : threads[tIdx].title,
        updatedAt: new Date().toISOString(),
      };
      setThreads(threads);
    }

    // 3. Tool events (giả lập search_lesson_context đầu tiên)
    const mockResult = mockAgentReply({
      message: params.message,
      lessonId: params.lessonId,
    });

    const toolCallsUsed: AgentToolName[] = [];
    for (const t of mockResult.toolEvents) {
      if (params.signal?.aborted) return;
      toolCallsUsed.push(t.toolName);
      params.onEvent({
        type: "tool_start",
        toolName: t.toolName,
        toolInput: t.input,
        toolStatus: "running",
      });
      await sleep(450);
      if (params.signal?.aborted) return;
      params.onEvent({
        type: "tool_end",
        toolName: t.toolName,
        toolInput: t.input,
        toolOutput:
          t.toolName === "search_lesson_context"
            ? { matchedLesson: "Chào hỏi cơ bản", items: ["你好", "谢谢", "再见"] }
            : t.toolName === "generate_quiz"
              ? { numQuestions: 5 }
              : { result: "ok" },
        toolStatus: "success",
      });
    }

    // 4. Stream token từ AI
    const content = mockResult.content;
    let accumulator = "";

    // Tách theo từng ký tự / cụm 3 ký tự để mô phỏng stream
    const chunks: string[] = [];
    for (let i = 0; i < content.length; i += 3) {
      chunks.push(content.slice(i, i + 3));
    }

    for (const chunk of chunks) {
      if (params.signal?.aborted) return;
      await sleep(35);
      accumulator += chunk;
      params.onEvent({ type: "token", delta: chunk });
    }

    // 5. Lưu AI message
    const aiMsg: AgentMessage = {
      id: uuid(),
      threadId: params.threadId,
      role: "assistant",
      content: accumulator,
      createdAt: new Date().toISOString(),
      usedTools: toolCallsUsed,
    };
    const allMessages = getMessages();
    setMessages([...allMessages, aiMsg]);

    params.onEvent({ type: "message", message: aiMsg });
    params.onEvent({ type: "done" });
  },
};