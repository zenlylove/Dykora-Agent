"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Flame,
  Loader2,
  RotateCcw,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trophy,
  Volume2,
  XCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/use-auth";
import { service } from "@/services/service";
import { useLessonDetail } from "@/hooks/use-lessons";
import { cn, playChineseAudio } from "@/lib/utils";
import type { FlashcardDeck, Lesson, GameSessionResult } from "@/types";

interface Props {
  gameSlug: string;
}

export function FlashcardGameClient({ gameSlug }: Props) {
  const router = useRouter();
  const { addXp } = useAuth();

  const [lessonId, setLessonId] = useState("lesson_001");
  const [deck, setDeck] = useState<FlashcardDeck | null>(null);
  const [loadingDeck, setLoadingDeck] = useState(false);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [startTime] = useState(Date.now());
  const [known, setKnown] = useState<string[]>([]);
  const [unknown, setUnknown] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const [xpEarned, setXpEarned] = useState(0);

  async function loadDeck(id: string) {
    setLoadingDeck(true);
    setIndex(0);
    setFlipped(false);
    setFinished(false);
    setKnown([]);
    setUnknown([]);
    setXpEarned(0);
    try {
      const d = await service.games.getFlashcardDeck(id);
      setDeck(d);
    } catch {
      setDeck(null);
    } finally {
      setLoadingDeck(false);
    }
  }

  async function finish() {
    if (!deck) return;
    const result: Omit<GameSessionResult, "completedAt"> = {
      gameType: "flashcard",
      lessonId: deck.lessonId,
      total: deck.cards.length,
      correct: known.length,
      wrong: unknown.length,
      xpEarned,
      durationSeconds: Math.round((Date.now() - startTime) / 1000),
      mistakes: unknown,
    };
    await service.games.saveSession(result);
    if (xpEarned > 0) await addXp(xpEarned);
    setFinished(true);
  }

  if (!deck && !loadingDeck) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-12">
        <Card>
          <CardHeader>
            <CardTitle>Chọn bài học để bắt đầu</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <LessonPicker lessonId={lessonId} onPick={setLessonId} />
            <Button onClick={() => loadDeck(lessonId)} className="w-full">
              Bắt đầu lật thẻ <ArrowRight className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loadingDeck) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!deck) return null;

  if (finished) {
    const total = deck.cards.length;
    const correct = known.length;
    const pct = Math.round((correct / total) * 100);
    return (
      <div className="container mx-auto max-w-2xl px-4 py-12">
        <Card className="overflow-hidden">
          <CardContent className="p-8 text-center">
            <div className="text-6xl">{pct >= 80 ? "🎉" : pct >= 50 ? "👍" : "💪"}</div>
            <h2 className="mt-4 text-3xl font-bold">
              {pct >= 80 ? "Tuyệt vời!" : pct >= 50 ? "Khá tốt!" : "Cần luyện thêm!"}
            </h2>
            <div className="mt-4 grid grid-cols-3 gap-3">
              <ResultStat label="Đúng" value={correct} gradient="from-emerald-400 to-green-500" />
              <ResultStat label="Sai" value={unknown.length} gradient="from-red-400 to-rose-500" />
              <ResultStat label="XP" value={`+${xpEarned}`} gradient="from-yellow-400 to-orange-500" />
            </div>
            {unknown.length > 0 && (
              <Card className="mt-6 bg-amber-50/50 dark:bg-amber-950/20">
                <CardContent className="p-4 text-left">
                  <h3 className="font-semibold">Từ cần ôn lại</h3>
                  <ul className="mt-2 space-y-1 text-sm">
                    {unknown.map((h) => (
                      <li key={h} className="flex items-center gap-2">
                        <XCircle className="h-3.5 w-3.5 text-red-500" />
                        <span className="cn-font">{h}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Button onClick={() => { setIndex(0); setFlipped(false); setFinished(false); setKnown([]); setUnknown([]); }}>
                <RotateCcw className="h-4 w-4" /> Chơi lại
              </Button>
              <Button variant="outline" onClick={() => router.push("/games")}>
                <ArrowLeft className="h-4 w-4" /> Trung tâm game
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const card = deck.cards[index];
  const progress = ((index + 1) / deck.cards.length) * 100;

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <Button variant="ghost" onClick={() => router.push("/games")} className="mb-4">
        <ArrowLeft className="h-4 w-4" /> Trung tâm game
      </Button>

      <div className="mb-4 flex items-center justify-between">
        <Badge variant="outline">{deck.title}</Badge>
        <span className="text-sm text-muted-foreground">
          Thẻ {index + 1} / {deck.cards.length}
        </span>
      </div>
      <Progress value={progress} className="mb-6 h-1.5" />

      <div
        className="group relative h-80 cursor-pointer perspective"
        onClick={() => setFlipped(!flipped)}
      >
        <div
          className={cn(
            "absolute inset-0 transition-transform duration-500 preserve-3d",
            flipped && "rotate-y-180",
          )}
        >
          {/* Front */}
          <div className="cn-font absolute inset-0 flex flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-blue-500 via-cyan-500 to-teal-500 p-6 text-white shadow-2xl backface-hidden">
            <div className="absolute top-4 right-4 rounded-full bg-white/20 px-2 py-0.5 text-xs backdrop-blur">
              {flipped ? "Đáp án" : "Mặt trước"}
            </div>
            <div className="text-7xl font-bold drop-shadow-lg">{card.hanzi}</div>
            <div className="mt-3 text-xl italic opacity-90">{card.pinyin}</div>
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-4 bottom-4 text-white hover:bg-white/20"
              onClick={(e) => {
                e.stopPropagation();
                playChineseAudio(card.hanzi);
              }}
            >
              <Volume2 className="h-5 w-5" />
            </Button>
          </div>
          {/* Back */}
          <div className="cn-font absolute inset-0 rotate-y-180 flex flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-500 p-6 text-white shadow-2xl backface-hidden">
            <div className="absolute top-4 right-4 rounded-full bg-white/20 px-2 py-0.5 text-xs backdrop-blur">
              Nghĩa
            </div>
            <div className="text-4xl font-bold drop-shadow-lg">{card.meaning}</div>
            <div className="mt-3 text-sm opacity-90">Click để lật lại</div>
          </div>
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-muted-foreground">
        💡 Click thẻ để lật. Dùng nút bên dưới để đánh dấu nhớ / quên.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Button
          size="lg"
          variant="outline"
          className="h-14 border-2 border-red-300 text-red-700 hover:bg-red-50"
          onClick={async () => {
            if (!known.includes(card.id)) setUnknown([...unknown, card.id]);
            const xp = Math.max(0, 5 - Math.floor(unknown.length / 2));
            setXpEarned(xpEarned + (card.id && known.includes(card.id) ? 0 : 0));
            if (index + 1 < deck.cards.length) {
              setIndex(index + 1);
              setFlipped(false);
            } else {
              await finish();
            }
          }}
        >
          <ThumbsDown className="h-4 w-4" />
          Chưa nhớ
        </Button>
        <Button
          size="lg"
          className="h-14 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
          onClick={async () => {
            if (!known.includes(card.id)) {
              setKnown([...known, card.id]);
              setXpEarned(xpEarned + 10);
            }
            if (index + 1 < deck.cards.length) {
              setIndex(index + 1);
              setFlipped(false);
            } else {
              await finish();
            }
          }}
        >
          <ThumbsUp className="h-4 w-4" />
          Đã nhớ +10 XP
        </Button>
      </div>

      <div className="mt-4 flex items-center justify-center gap-4 text-xs">
        <span className="flex items-center gap-1 text-emerald-600">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {known.length} đã nhớ
        </span>
        <span className="flex items-center gap-1 text-red-500">
          <XCircle className="h-3.5 w-3.5" />
          {unknown.length} chưa nhớ
        </span>
        <span className="flex items-center gap-1 text-orange-600">
          <Flame className="h-3.5 w-3.5" />
          +{xpEarned} XP
        </span>
      </div>
    </div>
  );
}

function ResultStat({ label, value, gradient }: { label: string; value: string | number; gradient: string }) {
  return (
    <div className="space-y-1 rounded-xl border bg-card/50 p-3">
      <div className={cn("bg-gradient-to-r bg-clip-text text-3xl font-extrabold text-transparent", gradient)}>
        {value}
      </div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function LessonPicker({ lessonId, onPick }: { lessonId: string; onPick: (id: string) => void }) {
  return (
    <div className="grid gap-2">
      {[
        { id: "lesson_001", title: "Chào hỏi cơ bản", emoji: "你好", color: "from-red-500 to-rose-500" },
        { id: "lesson_002", title: "Số đếm 1-10", emoji: "一二三", color: "from-amber-400 to-orange-500" },
        { id: "lesson_003", title: "Gia đình cơ bản", emoji: "家", color: "from-pink-400 to-fuchsia-500" },
        { id: "lesson_004", title: "Đồ ăn & thức uống", emoji: "米饭", color: "from-yellow-400 to-amber-500" },
      ].map((l) => (
        <button
          key={l.id}
          onClick={() => onPick(l.id)}
          className={cn(
            "flex items-center gap-3 rounded-lg border-2 p-3 text-left transition-all",
            lessonId === l.id
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/30",
          )}
        >
          <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br text-lg text-white shadow", l.color)}>
            <span className="cn-font">{l.emoji}</span>
          </div>
          <div className="flex-1 font-medium text-sm">{l.title}</div>
          {lessonId === l.id && <CheckCircle2 className="h-4 w-4 text-primary" />}
        </button>
      ))}
    </div>
  );
}

void Trophy; void Sparkles; void Lesson;
