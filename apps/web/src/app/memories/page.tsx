"use client";

import { useState } from "react";
import { Brain, Filter, Loader2, Plus, Sparkles, Star, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useAgentMemories } from "@/hooks/use-agent";
import { cn, formatDateTime } from "@/lib/utils";
import type { AgentMemory } from "@/types";

const TYPE_META: Record<AgentMemory["memoryType"], { label: string; emoji: string; gradient: string }> = {
  preference: { label: "Sở thích", emoji: "⭐", gradient: "from-blue-400 to-cyan-500" },
  mistake: { label: "Lỗi sai", emoji: "⚠️", gradient: "from-red-400 to-rose-500" },
  level: { label: "Trình độ", emoji: "📚", gradient: "from-yellow-400 to-orange-500" },
  goal: { label: "Mục tiêu", emoji: "🎯", gradient: "from-emerald-400 to-teal-500" },
  note: { label: "Ghi chú", emoji: "📝", gradient: "from-purple-400 to-pink-500" },
};

export default function MemoriesPage() {
  const { memories, loading } = useAgentMemories();
  const [filter, setFilter] = useState<AgentMemory["memoryType"] | "all">("all");
  const [adding, setAdding] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const filtered = filter === "all" ? memories : memories.filter((m) => m.memoryType === filter);

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            <Brain className="mr-2 inline h-7 w-7 text-pink-500" />
            AI Memory
          </h1>
          <p className="mt-1 text-muted-foreground">
            Những điều AI đã ghi nhớ về bạn để cá nhân hoá câu trả lời
          </p>
        </div>
        <Button onClick={() => setAdding(!adding)}>
          <Plus className="h-4 w-4" /> Thêm memory
        </Button>
      </div>

      {adding && (
        <Card className="mb-6 border-pink-300 bg-pink-50/50 dark:bg-pink-950/30">
          <CardContent className="p-4">
            <Textarea placeholder="Mô tả ngắn gọn (tối đa 200 ký tự)..." className="mb-2" rows={2} />
            <div className="flex gap-2">
              <Button size="sm">Lưu</Button>
              <Button size="sm" variant="ghost" onClick={() => setAdding(false)}>
                Huỷ
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filter */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <Filter className="h-4 w-4 text-muted-foreground" />
        <FilterChip type="all" active={filter === "all"} onClick={() => setFilter("all")} label={`Tất cả (${memories.length})`} />
        {(Object.keys(TYPE_META) as AgentMemory["memoryType"][]).map((t) => (
          <FilterChip
            key={t}
            type={t}
            active={filter === t}
            onClick={() => setFilter(t)}
            label={`${TYPE_META[t].emoji} ${TYPE_META[t].label} (${memories.filter((m) => m.memoryType === t).length})`}
          />
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <div className="text-5xl">🧠</div>
            <h3 className="mt-3 font-semibold">Chưa có memory</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              AI sẽ ghi nhớ khi bạn chat ở AI Tutor hoặc khi phát hiện lỗi lặp lại
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((m) => {
            const meta = TYPE_META[m.memoryType];
            return (
              <Card key={m.id} className="group transition-all hover:shadow-lg">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className={cn("flex items-center gap-2 rounded-full bg-gradient-to-r px-3 py-1 text-xs font-semibold text-white shadow", meta.gradient)}>
                      {meta.emoji} {meta.label}
                    </div>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={cn("h-3 w-3", i < m.importance ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30")}
                        />
                      ))}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed">{m.content}</p>
                  <div className="mt-3 flex items-center justify-between border-t pt-2 text-xs text-muted-foreground">
                    <span>{formatDateTime(m.createdAt)}</span>
                    <button className="opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  label,
}: {
  type: AgentMemory["memoryType"] | "all";
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full border-2 px-3 py-1.5 text-xs font-medium transition-all",
        active
          ? "border-primary bg-primary text-primary-foreground shadow"
          : "border-border bg-background text-muted-foreground hover:border-primary/40",
      )}
    >
      {label}
    </button>
  );
}

void CardDescription; void CardTitle; void Badge; void Sparkles;
