"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  RefreshCcw,
  Sparkles,
  Target,
  Timer,
  Trophy,
  X,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/use-auth";
import { service } from "@/services/service";
import { cn } from "@/lib/utils";
import type { Vocabulary, GameSessionResult } from "@/types";

const SAMPLE_LESSON = {
  id: "lesson_001",
  title: "Chào hỏi cơ bản",
  vocabularies: [
    { id: "v1", hanzi: "你好", pinyin: "nǐ hǎo", meaningVi: "xin chào" },
    { id: "v2", hanzi: "谢谢", pinyin: "xièxie", meaningVi: "cảm ơn" },
    { id: "v3", hanzi: "再见", pinyin: "zàijiàn", meaningVi: "tạm biệt" },
    { id: "v4", hanzi: "对不起", pinyin: "duìbùqǐ", meaningVi: "xin lỗi" },
    { id: "v5", hanzi: "老师", pinyin: "lǎoshī", meaningVi: "giáo viên" },
    { id: "v6", hanzi: "学生", pinyin: "xuésheng", meaningVi: "học sinh" },
  ] as Pick<Vocabulary, "id" | "hanzi" | "pinyin" | "meaningVi">[],
};

interface Tile {
  id: string;
  pairId: string;
  type: "hanzi" | "meaning";
  value: string;
}

export default function MatchingPage() {
  const router = useRouter();
  const { addXp } = useAuth();
  const [phase, setPhase] = useState<"pick" | "play" | "done">("pick");
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [wrongFlash, setWrongFlash] = useState<string[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [startTime, setStartTime] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [mistakes, setMistakes] = useState<string[]>([]);

  function start() {
    const vocab = SAMPLE_LESSON.vocabularies.slice(0, 6);
    const newTiles: Tile[] = [];
    vocab.forEach((v, i) => {
      newTiles.push({ id: `t_${i}_h`, pairId: v.id, type: "hanzi", value: v.hanzi });
      newTiles.push({ id: `t_${i}_m`, pairId: v.id, type: "meaning", value: v.meaningVi });
    });
    setTiles(shuffleArray(newTiles));
    setSelectedIds([]);
    setMatched([]);
    setWrongFlash([]);
    setAttempts(0);
    setXpEarned(0);
    setMistakes([]);
    setStartTime(Date.now());
    setPhase("play");
  }

  function handleClick(tile: Tile) {
    if (matched.includes(tile.id)) return;
    if (selectedIds.length === 2) {
      setSelectedIds([tile.id]);
      return;
    }
    const next = [...selectedIds, tile.id];
    setSelectedIds(next);
    if (next.length === 2) {
      const a = tiles.find((t) => t.id === next[0])!;
      const b = tiles.find((t) => t.id === next[1])!;
      setAttempts(attempts + 1);
      if (a.pairId === b.pairId && a.type !== b.type) {
        setMatched([...matched, ...next]);
        setSelectedIds([]);
        setXpEarned((p) => p + 8);
      } else {
        setWrongFlash(next);
        setMistakes([...mistakes, a.value]);
        setTimeout(() => {
          setSelectedIds([]);
          setWrongFlash([]);
        }, 600);
      }
    }
  }

  useEffect(() => {
    if (matched.length > 0 && matched.length === tiles.length && tiles.length > 0 && phase === "play") {
      finish();
    }
  }, [matched]);

  async function finish() {
    const rightCount = matched.length / 2;
    const result: Omit<GameSessionResult, "completedAt"> = {
      gameType: "matching",
      lessonId: SAMPLE_LESSON.id,
      total: tiles.length / 2,
      correct: rightCount,
      wrong: tiles.length / 2 - rightCount,
      xpEarned,
      durationSeconds: Math.round((Date.now() - startTime) / 1000),
      mistakes,
    };
    await service.games.saveSession(result);
    if (xpEarned > 0) await addXp(xpEarned);
    setPhase("done");
  }

  if (phase === "pick") {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-12">
        <Button variant="ghost" onClick={() => router.push("/games")} className="mb-4">
          <ArrowLeft className="h-4 w-4" /> Trung tâm game
        </Button>
        <Card>
          <CardHeader>
            <CardTitle>Ghép cặp — Bài "{SAMPLE_LESSON.title}"</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Click 2 ô: 1 ô chữ Hán + 1 ô nghĩa. Ghép đúng để ghi điểm.
            </p>
            <ul className="space-y-1.5 text-xs">
              <li className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />+8 XP / cặp đúng</li>
              <li className="flex items-center gap-2"><Timer className="h-3.5 w-3.5 text-blue-500" />Không giới hạn thời gian</li>
              <li className="flex items-center gap-2"><Target className="h-3.5 w-3.5 text-red-500" />Ghép sai sẽ trừ streak</li>
            </ul>
            <Button onClick={start} className="w-full">
              <Sparkles className="h-4 w-4" /> Bắt đầu ghép cặp
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (phase === "done") {
    const correct = matched.length / 2;
    const total = tiles.length / 2;
    return (
      <div className="container mx-auto max-w-2xl px-4 py-12 text-center">
        <div className="text-6xl">🧩</div>
        <h2 className="mt-4 text-3xl font-bold">Hoàn thành!</h2>
        <p className="mt-2 text-muted-foreground">
          {correct}/{total} cặp đúng • {attempts} lần thử • +{xpEarned} XP
        </p>
        {mistakes.length > 0 && (
          <Card className="mt-6 text-left">
            <CardContent className="p-4">
              <h3 className="font-semibold">Từ hay ghép sai</h3>
              <ul className="mt-2 space-y-1 text-sm">
                {Array.from(new Set(mistakes)).map((m, i) => (
                  <li key={i} className="cn-font flex items-center gap-2">
                    <XCircle className="h-3.5 w-3.5 text-red-500" />
                    {m}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
        <div className="mt-6 flex justify-center gap-2">
          <Button onClick={start}>
            <RefreshCcw className="h-4 w-4" /> Chơi lại
          </Button>
          <Button variant="outline" onClick={() => router.push("/games")}>
            Trung tâm game
          </Button>
        </div>
      </div>
    );
  }

  const totalPairs = tiles.length / 2;
  const matchedPairs = matched.length / 2;
  const progress = totalPairs > 0 ? (matchedPairs / totalPairs) * 100 : 0;

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <Button variant="ghost" onClick={() => router.push("/games")} className="mb-4">
        <ArrowLeft className="h-4 w-4" /> Trung tâm game
      </Button>

      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-bold">Ghép cặp — {SAMPLE_LESSON.title}</h1>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1 text-emerald-600">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {matchedPairs}/{totalPairs}
          </span>
          <span className="flex items-center gap-1 text-red-500">
            <XCircle className="h-3.5 w-3.5" />
            {attempts - matchedPairs}
          </span>
          <span className="flex items-center gap-1 font-semibold text-orange-600">
            <Trophy className="h-3.5 w-3.5" />
            +{xpEarned} XP
          </span>
        </div>
      </div>
      <Progress value={progress} className="mb-6 h-1.5" />

      <div className="grid grid-cols-3 gap-3 md:grid-cols-4">
        {tiles.map((t) => {
          const isSelected = selectedIds.includes(t.id);
          const isMatched = matched.includes(t.id);
          const isWrong = wrongFlash.includes(t.id);
          return (
            <button
              key={t.id}
              onClick={() => handleClick(t)}
              disabled={isMatched}
              className={cn(
                "cn-font relative aspect-[4/3] rounded-xl border-2 p-3 text-center transition-all",
                isMatched && "border-emerald-400 bg-emerald-100 opacity-50",
                !isMatched && isSelected && "border-primary bg-primary/10 shadow-md scale-105",
                !isMatched && !isSelected && "border-border hover:border-primary/30 hover:bg-accent",
                isWrong && "border-red-400 bg-red-100 animate-shake",
              )}
            >
              {isMatched ? (
                <CheckCircle2 className="absolute right-2 top-2 h-4 w-4 text-emerald-600" />
              ) : isWrong ? (
                <X className="absolute right-2 top-2 h-4 w-4 text-red-600" />
              ) : null}
              <div className={cn("flex h-full items-center justify-center font-bold",
                t.type === "hanzi" ? "text-3xl text-red-700" : "text-base text-blue-700"
              )}>
                {t.value}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

void Loader2;
