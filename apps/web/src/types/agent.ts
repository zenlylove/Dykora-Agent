/**
 * AI Agent types — mô phỏng LangGraph.
 */

export type AgentRole = "user" | "assistant" | "tool" | "system";

export type AgentToolName =
  | "search_lesson_context"
  | "generate_quiz"
  | "check_answer"
  | "save_progress"
  | "save_user_memory"
  | "get_user_profile"
  | "get_user_memories"
  | "list_lessons"
  | "save_game_score";

export type ToolStatus = "running" | "success" | "error";

export interface AgentMessage {
  id: string;
  threadId: string;
  role: AgentRole;
  content: string;
  createdAt: string;
  metadata?: Record<string, unknown>;
  usedTools?: AgentToolName[];
}

export interface AgentToolEvent {
  id: string;
  threadId: string;
  messageId?: string;
  toolName: AgentToolName;
  status: ToolStatus;
  input?: Record<string, unknown>;
  output?: Record<string, unknown>;
  durationMs?: number;
  createdAt: string;
}

export interface AgentThread {
  id: string;
  userId: string;
  lessonId?: string;
  title: string;
  status: "active" | "archived";
  createdAt: string;
  updatedAt: string;
  preview: string;
}

export interface AgentMemory {
  id: string;
  userId: string;
  memoryType: "preference" | "mistake" | "level" | "goal" | "note";
  content: string;
  importance: 1 | 2 | 3 | 4 | 5;
  createdAt: string;
}

export interface QuickPrompt {
  id: string;
  emoji: string;
  label: string;
  prompt: string;
}