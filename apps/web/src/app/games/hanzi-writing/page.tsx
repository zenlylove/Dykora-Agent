"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Hand,
  Loader2,
  PenLine,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/use-auth";
import { service } from "@/services/service";
import { cn } from "@/lib/utils";
import type { GameSessionResult } from "@/types";

const SAMPLE_HANZI = [
  { id: "h1", hanzi: "你", pinyin: "nǐ", meaningVi: "bạn", strokeCount: 7, radical: "亻", hint: "Chữ này thường dùng trong 你好" },
  { id: "h2", hanzi: "好", pinyin: "hǎo", meaningVi: "tốt", strokeCount: 6, radical: "女", hint: "Có bộ 女 + 子" },
  { id: "h3", hanzi: "学", pinyin: "xué", meaningVi: "học", strokeCount: 8, radical: "子", hint: "Học — quan trọng!" },
  { id: "h4", hanzi: "习", pinyin: "xí", meaningVi: "tập", strokeCount: 3, radical: "白", hint: "Luyện tập" },
];

export default function HanziWritingPage() {
  const router = useRouter();
  const { addXp } = useAuth();
  const [phase, setPhase] = useState<"play" | "done">("play");
  const [index, setIndex] = useState(0);
  const [showStrokes, setShowStrokes] = useState(false);
  const [xpEarned, setXpEarned] = useState(0);
  const [startTime] = useState(Date.now());

  function next() {
    setShowStrokes(false);
    if (index + 1 < SAMPLE_HANZI.length) {
      setIndex(index + 1);
      setXpEarned(xpEarned + 12);
    } else {
      finish();
    }
  }

  async function finish() {
    const finalXp = xpEarned + 12;
    const result: Omit<GameSessionResult, "completedAt"> = {
      gameType: "hanzi_writing",
      total: SAMPLE_HANZI.length,
      correct: SAMPLE_HANZI.length,
      wrong: 0,
      xpEarned: finalXp,
      durationSeconds: Math.round((Date.now() - startTime) / 1000),
      mistakes: [],
    };
    await service.games.saveSession(result);
    if (finalXp > 0) await addXp(finalXp);
    setPhase("done");
  }

  if (phase === "done") {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-12 text-center">
        <div className="text-6xl">✍️</div>
        <h2 className="mt-4 text-3xl font-bold">Hoàn thành!</h2>
        <p className="mt-2 text-muted-foreground">Đã luyện {SAMPLE_HANZI.length} chữ — +{xpEarned} XP</p>
        <Button className="mt-6" onClick={() => router.push("/games")}>Trung tâm game</Button>
      </div>
    );
  }

  const h = SAMPLE_HANZI[index];
  const progress = ((index + 1) / SAMPLE_HANZI.length) * 100;

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <Button variant="ghost" onClick={() => router.push("/games")} className="mb-4">
        <ArrowLeft className="h-4 w-4" /> Trung tâm game
      </Button>

      <div className="mb-4 flex items-center justify-between">
        <Badge variant="outline">{index + 1} / {SAMPLE_HANZI.length}</Badge>
        <span className="text-xs flex items-center gap-1"><Trophy className="h-3.5 w-3.5 text-orange-500" />+{xpEarned} XP</span>
      </div>
      <Progress value={progress} className="mb-6 h-1.5" />

      <Card className="overflow-hidden">
        <CardHeader className="bg-gradient-to-br from-purple-500 to-pink-500 text-white">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Luyện viết chữ Hán</CardTitle>
            <Badge className="bg-white/25 text-white backdrop-blur">
              {h.strokeCount} nét
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 p-8">
          {/* Hanzi display */}
          <div className="cn-font mx-auto flex h-64 w-64 items-center justify-center rounded-2xl border-4 border-dashed bg-gradient-to-br from-purple-50 to-pink-50 text-[180px] font-bold text-red-700 shadow-inner dark:from-purple-950/40 dark:to-pink-950/40">
            {h.hanzi}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-lg bg-muted/50 p-3 text-center">
              <div className="text-xs text-muted-foreground">Pinyin</div>
              <div className="cn-font font-semibold">{h.pinyin}</div>
            </div>
            <div className="rounded-lg bg-muted/50 p-3 text-center">
              <div className="text-xs text-muted-foreground">Nghĩa</div>
              <div className="font-semibold">{h.meaningVi}</div>
            </div>
            <div className="rounded-lg bg-muted/50 p-3 text-center">
              <div className="text-xs text-muted-foreground">Bộ thủ</div>
              <div className="cn-font text-xl font-bold">{h.radical}</div>
            </div>
          </div>

          <div className="rounded-lg bg-muted/30 p-3 text-center text-sm">
            💡 {h.hint}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              className="h-12"
              onClick={() => setShowStrokes(!showStrokes)}
            >
              <PenLine className="h-4 w-4" />
              {showStrokes ? "Ẩn" : "Xem"} thứ tự nét
            </Button>
            <Button onClick={next} className="h-12 bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600">
              <CheckCircle2 className="h-4 w-4" /> Tôi đã luyện xong
            </Button>
          </div>

          {showStrokes && (
            <div className="rounded-lg border bg-muted/30 p-4">
              <div className="mb-2 text-sm font-medium">Thứ tự nét:</div>
              <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                <li>Nét 1: 一 (ngang)</li>
                <li>Nét 2: 丿 (phẩy)</li>
                <li>Nét 3: ... (các nét tiếp theo)</li>
                <li>Hoàn thành {h.strokeCount} nét</li>
              </ol>
              <p className="mt-2 text-xs text-muted-foreground italic">
                * Demo — phiên bản sau sẽ tích hợp thư viện luyện nét
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

void Loader2; void Target; void Hand; void Sparkles;
