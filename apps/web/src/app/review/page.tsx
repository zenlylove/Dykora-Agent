"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Brain,
  CheckCircle2,
  Filter,
  Loader2,
  RotateCcw,
  Sparkles,
  Target,
  Volume2,
  X,
  XCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMistakes } from "@/hooks/use-progress";
import { useAuth } from "@/hooks/use-auth";
import { cn, playChineseAudio, relativeTime } from "@/lib/utils";
import type { Mistake, MistakeType } from "@/types";

const TYPE_META: Record<MistakeType, { label: string; emoji: string; color: string }> = {
  vocab: { label: "Từ vựng", emoji: "📚", color: "from-blue-400 to-cyan-500" },
  pinyin: { label: "Pinyin", emoji: "🗣️", color: "from-red-400 to-rose-500" },
  listening: { label: "Nghe", emoji: "🎧", color: "from-emerald-400 to-teal-500" },
  grammar: { label: "Ngữ pháp", emoji: "📝", color: "from-purple-400 to-pink-500" },
  writing: { label: "Viết chữ", emoji: "✍️", color: "from-amber-400 to-orange-500" },
};

export default function ReviewPage() {
  const { items: mistakes, loading, markReviewed, reviewSession } = useMistakes({ type: "all" });
  const { addXp } = useAuth();
  const [filter, setFilter] = useState<MistakeType | "all">("all");
  const [reviewed, setReviewed] = useState<string[]>([]);
  const [done, setDone] = useState<null | { total: number; mastered: number; xpEarned: number }>(null);

  const filtered = useMemo(() => {
    if (filter === "all") return mistakes.filter((m) => m.status !== "mastered");
    return mistakes.filter((m) => m.type === filter && m.status !== "mastered");
  }, [mistakes, filter]);

  const counts = useMemo(() => ({
    all: mistakes.filter((m) => m.status !== "mastered").length,
    vocab: mistakes.filter((m) => m.type === "vocab" && m.status !== "mastered").length,
    pinyin: mistakes.filter((m) => m.type === "pinyin" && m.status !== "mastered").length,
    listening: mistakes.filter((m) => m.type === "listening" && m.status !== "mastered").length,
    grammar: mistakes.filter((m) => m.type === "grammar" && m.status !== "mastered").length,
    writing: mistakes.filter((m) => m.type === "writing" && m.status !== "mastered").length,
  }), [mistakes]);

  async function finishReview() {
    const res = await reviewSession(reviewed, 240);
    if (res.xpEarned > 0) await addXp(res.xpEarned);
    setDone({ total: res.totalReviewed, mastered: res.mastered, xpEarned: res.xpEarned });
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (done) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-12 text-center">
        <div className="text-6xl">🎓</div>
        <h2 className="mt-4 text-3xl font-bold">Ôn tập xong!</h2>
        <p className="mt-2 text-muted-foreground">
          Đã nhớ {done.mastered}/{done.total} — +{done.xpEarned} XP
        </p>
        <Button onClick={() => { setDone(null); setReviewed([]); }} className="mt-6">
          <RotateCcw className="h-4 w-4" /> Ôn tiếp
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold md:text-4xl">
          <Brain className="mr-2 inline h-7 w-7 text-orange-500" />
          Ôn tập lỗi sai
        </h1>
        <p className="mt-1 text-muted-foreground">
          Tập trung ôn lại các từ, câu, ngữ pháp bạn hay sai
        </p>
      </div>

      {/* Filter */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <Filter className="h-4 w-4 text-muted-foreground" />
        <FilterChip type="all" label="Tất cả" count={counts.all} active={filter === "all"} onClick={() => setFilter("all")} />
        {(["vocab", "pinyin", "listening", "grammar", "writing"] as MistakeType[]).map((t) => {
          const meta = TYPE_META[t];
          return (
            <FilterChip
              key={t}
              type={t}
              label={`${meta.emoji} ${meta.label}`}
              count={counts[t]}
              active={filter === t}
              onClick={() => setFilter(t)}
            />
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <div className="text-6xl">🎉</div>
            <h3 className="mt-3 text-xl font-bold">Tuyệt vời!</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Bạn không có lỗi sai nào đang chờ ôn tập
            </p>
            <Button asChild className="mt-4">
              <Link href="/lessons">Học tiếp nhé →</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="space-y-3">
            {filtered.map((m) => (
              <MistakeCard
                key={m.id}
                m={m}
                onReview={(mastered) => {
                  markReviewed(m.id, mastered);
                  if (mastered) {
                    setReviewed([...reviewed, m.id]);
                  }
                }}
                reviewed={reviewed.includes(m.id)}
              />
            ))}
          </div>

          {reviewed.length > 0 && (
            <Card className="mt-6 border-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/30">
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <div className="font-semibold">Đã ôn {reviewed.length}/{filtered.length}</div>
                  <div className="text-sm text-muted-foreground">Nhấn "Hoàn thành" để nhận XP</div>
                </div>
                <Button onClick={finishReview} className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600">
                  <Target className="h-4 w-4" /> Hoàn thành ôn tập
                </Button>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

function FilterChip({
  type,
  label,
  count,
  active,
  onClick,
}: {
  type: MistakeType | "all";
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  const meta = type === "all" ? null : TYPE_META[type];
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
      {label} <span className="ml-1.5 rounded-full bg-background/30 px-1.5 text-[10px]">{count}</span>
    </button>
  );
}

function MistakeCard({
  m,
  onReview,
  reviewed,
}: {
  m: Mistake;
  onReview: (mastered: boolean) => void;
  reviewed: boolean;
}) {
  const meta = TYPE_META[m.type];
  return (
    <Card className={cn("transition-all", reviewed && "opacity-60")}>
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <div className={cn("cn-font flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-3xl font-bold text-white shadow", meta.color)}>
            {m.hanzi}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="text-xs">
                {meta.emoji} {meta.label}
              </Badge>
              <span className="text-xs text-muted-foreground">
                Sai {m.wrongCount} lần • {relativeTime(m.lastWrongAt)}
              </span>
            </div>
            <div className="mt-2 grid gap-2 text-sm md:grid-cols-2">
              <div className="rounded-lg bg-red-50 p-2 dark:bg-red-950/30">
                <div className="text-[10px] text-red-600">Bạn đã trả lời</div>
                <div className="font-medium text-red-700">{m.userAnswer || "(bỏ qua)"}</div>
              </div>
              <div className="rounded-lg bg-emerald-50 p-2 dark:bg-emerald-950/30">
                <div className="text-[10px] text-emerald-600">Đáp án đúng</div>
                <div className="font-medium text-emerald-700">{m.correctAnswer}</div>
              </div>
            </div>
            <div className="mt-2 text-xs italic text-muted-foreground">💡 {m.explanation}</div>
          </div>
          <Button variant="ghost" size="icon" onClick={() => playChineseAudio(m.hanzi)}>
            <Volume2 className="h-4 w-4" />
          </Button>
        </div>

        {!reviewed && (
          <div className="mt-3 flex justify-end gap-2 border-t pt-3">
            <Button variant="outline" size="sm" onClick={() => onReview(false)}>
              <X className="h-4 w-4" /> Vẫn sai
            </Button>
            <Button size="sm" onClick={() => onReview(true)} className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600">
              <CheckCircle2 className="h-4 w-4" /> Đã nhớ
            </Button>
          </div>
        )}
        {reviewed && (
          <div className="mt-3 flex justify-end text-xs text-emerald-600">
            <CheckCircle2 className="mr-1 h-3 w-3" /> Đã ghi nhận
          </div>
        )}
      </CardContent>
    </Card>
  );
}

void Sparkles; void XCircle; void ArrowLeft;
