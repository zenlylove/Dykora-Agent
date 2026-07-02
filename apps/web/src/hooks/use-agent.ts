"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { service, type AgentStreamEvent } from "@/services/mock/agent.mock-service";
import type { AgentMessage, AgentThread, AgentMemory, AgentToolName } from "@/types";

/**
 * Hook quản lý chat agent + threads.
 */
export function useAgent() {
  const [threads, setThreads] = useState<AgentThread[]>([]);
  const [currentThreadId, setCurrentThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [toolEvents, setToolEvents] = useState<{
    toolName: AgentToolName;
    status: "running" | "success" | "error";
    input?: Record<string, unknown>;
    output?: Record<string, unknown>;
  }[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  const refreshThreads = useCallback(async () => {
    const data = await service.agent.listThreads();
    setThreads(data);
  }, []);

  const selectThread = useCallback(async (id: string) => {
    setCurrentThreadId(id);
    setToolEvents([]);
    const msgs = await service.agent.getMessages(id);
    setMessages(msgs);
  }, []);

  const newThread = useCallback(async (params?: { lessonId?: string; title?: string }) => {
    const t = await service.agent.createThread(params);
    await refreshThreads();
    setCurrentThreadId(t.id);
    setMessages([]);
    return t;
  }, [refreshThreads]);

  const deleteThread = useCallback(async (id: string) => {
    await service.agent.deleteThread(id);
    if (currentThreadId === id) {
      setCurrentThreadId(null);
      setMessages([]);
    }
    await refreshThreads();
  }, [currentThreadId, refreshThreads]);

  const sendMessage = useCallback(
    async (params: { content: string; lessonId?: string }) => {
      let threadId = currentThreadId;
      if (!threadId) {
        const t = await service.agent.createThread({
          lessonId: params.lessonId,
          title: params.content.slice(0, 40),
        });
        threadId = t.id;
        setCurrentThreadId(t.id);
        await refreshThreads();
      }

      // Append user message tạm
      const tempUser: AgentMessage = {
        id: `tmp_${Date.now()}`,
        threadId,
        role: "user",
        content: params.content,
        createdAt: new Date().toISOString(),
      };
      const tempAi: AgentMessage = {
        id: `tmp_ai_${Date.now()}`,
        threadId,
        role: "assistant",
        content: "",
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, tempUser, tempAi]);

      // Reset tool events của turn này
      setToolEvents([]);

      const abort = new AbortController();
      abortRef.current = abort;
      setIsStreaming(true);

      let accContent = "";

      try {
        await service.agent.streamReply({
          threadId,
          message: params.content,
          lessonId: params.lessonId,
          signal: abort.signal,
          onEvent: (ev: AgentStreamEvent) => {
            if (ev.type === "tool_start" && ev.toolName) {
              setToolEvents((prev) => [
                ...prev.filter((p) => p.toolName !== ev.toolName),
                {
                  toolName: ev.toolName,
                  status: "running",
                  input: ev.toolInput,
                },
              ]);
            } else if (ev.type === "tool_end" && ev.toolName) {
              setToolEvents((prev) => [
                ...prev.filter((p) => p.toolName !== ev.toolName),
                {
                  toolName: ev.toolName,
                  status: ev.toolStatus ?? "success",
                  input: ev.toolInput,
                  output: ev.toolOutput,
                },
              ]);
            } else if (ev.type === "token") {
              accContent += ev.delta ?? "";
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === tempAi.id
                    ? { ...m, content: accContent }
                    : m,
                ),
              );
            } else if (ev.type === "message" && ev.message) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === tempAi.id
                    ? { ...ev.message!, content: ev.message!.content || m.content }
                    : m,
                ),
              );
            }
          },
        });
      } finally {
        setIsStreaming(false);
        abortRef.current = null;
        // Reload messages thật từ store
        const fresh = await service.agent.getMessages(threadId);
        setMessages(fresh);
        await refreshThreads();
      }
    },
    [currentThreadId, refreshThreads],
  );

  const cancelStream = useCallback(() => {
    abortRef.current?.abort();
    setIsStreaming(false);
  }, []);

  return {
    threads,
    currentThreadId,
    messages,
    isStreaming,
    toolEvents,
    refreshThreads,
    selectThread,
    newThread,
    deleteThread,
    sendMessage,
    cancelStream,
  };
}

export function useAgentMemories() {
  const [memories, setMemories] = useState<AgentMemory[]>([]);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    setLoading(true);
    try {
      setMemories(await service.agent.listMemories());
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    refresh();
  }, []);

  return { memories, loading, refresh };
}