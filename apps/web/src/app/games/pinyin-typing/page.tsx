"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Keyboard,
  Loader2,
  RefreshCcw,
  Sparkles,
  Target,
  Trophy,
  XCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/use-auth";
import { service } from "@/services/service";
import { cn } from "@/lib/utils";
import type { PinyinQuestion, GameSessionResult } from "@/types";

const SAMPLE_QUESTIONS: PinyinQuestion[] = [
  { id: "p1", lessonId: "lesson_001", hanzi: "你好", answerWithTone: "nǐ hǎo", answerWithoutTone: "ni hao", meaningVi: "xin chào", hint: "Câu chào phổ biến nhất" },
  { id: "p2", lessonId: "lesson_001", hanzi: "谢谢", answerWithTone: "xièxie", answerWithoutTone: "xiexie", meaningVi: "cảm ơn", hint: "Có thanh nhẹ ở âm thứ 2" },
  { id: "p3", lessonId: "lesson_001", hanzi: "再见", answerWithTone: "zàijiàn", answerWithoutTone: "zaijian", meaningVi: "tạm biệt", hint: "zài + jiàn" },
  { id: "p4", lessonId: "lesson_001", hanzi: "对不起", answerWithTone: "duìbùqǐ", answerWithoutTone: "duibuqi", meaningVi: "xin lỗi", hint: "Câu xin lỗi lịch sự" },
  { id: "p5", lessonId: "lesson_001", hanzi: "老师", answerWithTone: "lǎoshī", answerWithoutTone: "laoshi", meaningVi: "giáo viên", hint: "Lão + sư" },
  { id: "p6", lessonId: "lesson_001", hanzi: "学生", answerWithTone: "xuésheng", answerWithoutTone: "xuesheng", meaningVi: "học sinh", hint: "xué + sheng" },
];

function normalize(p: string) {
  return p
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export default function PinyinTypingPage() {
  const router = useRouter();
  const { addXp } = useAuth();
  const [phase, setPhase] = useState<"pick" | "play" | "done">("pick");
  const [questions] = useState(SAMPLE_QUESTIONS);
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"withTone" | "withoutTone">("withTone");
  const [answered, setAnswered] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [xpEarned, setXpEarned] = useState(0);
  const [mistakes, setMistakes] = useState<string[]>([]);
  const [startTime, setStartTime] = useState(0);

  useEffect(() => {
    if (phase === "play") inputRef.current?.focus();
  }, [phase, index]);

  function start() {
    setIndex(0);
    setAnswered(null);
    setInput("");
    setXpEarned(0);
    setMistakes([]);
    setStartTime(Date.now());
    setPhase("play");
  }

  function submit() {
    if (answered || !input.trim()) return;
    const q = questions[index];
    const target = mode === "withTone" ? q.answerWithTone : q.answerWithoutTone;
    const correct = normalize(input) === normalize(target);
    if (correct) {
      setXpEarned(xpEarned + 15);
    } else {
      setMistakes([...mistakes, `${q.hanzi}=${q.answerWithTone}`]);
    }
    setAnswered(correct ? "correct" : "wrong");
    setTimeout(() => {
      setAnswered(null);
      setInput("");
      if (index + 1 < questions.length) {
        setIndex(index + 1);
      } else {
        finish();
      }
    }, 1500);
  }

  async function finish() {
    const correct = questions.filter((q, i) => {
      // Approximation for result — we tracked correct by xp
      return false; // not strictly needed
    });
    const totalRight = Math.round(xpEarned / 15);
    const result: Omit<GameSessionResult, "completedAt"> = {
      gameType: "pinyin_typing",
      lessonId: "lesson_001",
      total: questions.length,
      correct: totalRight,
      wrong: questions.length - totalRight,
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
        <Card className="overflow-hidden bg-gradient-to-br from-red-500 via-rose-500 to-pink-500 text-white">
          <CardContent className="p-8 text-center">
            <Keyboard className="mx-auto h-12 w-12" />
            <h2 className="mt-4 text-2xl font-bold">Gõ Pinyin</h2>
            <p className="mt-2 text-white/90">Cho chữ Hán — gõ lại pinyin chính xác</p>
          </CardContent>
        </Card>
        <Card className="mt-4">
          <CardContent className="p-6 space-y-4">
            <div>
              <div className="text-sm font-semibold mb-2">Chọn chế độ:</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setMode("withTone")}
                  className={cn(
                    "rounded-lg border-2 p-3 text-left transition-all",
                    mode === "withTone" ? "border-primary bg-primary/5" : "border-border",
                  )}
                >
                  <div className="font-medium text-sm">Có thanh điệu</div>
                  <div className="text-xs text-muted-foreground">nǐ hǎo</div>
                </button>
                <button
                  onClick={() => setMode("withoutTone")}
                  className={cn(
                    "rounded-lg border-2 p-3 text-left transition-all",
                    mode === "withoutTone" ? "border-primary bg-primary/5" : "border-border",
                  )}
                >
                  <div className="font-medium text-sm">Không thanh</div>
                  <div className="text-xs text-muted-foreground">ni hao</div>
                </button>
              </div>
            </div>
            <Button onClick={start} className="w-full bg-gradient-to-r from-red-500 to-rose-500 hover:from-red-600 hover:to-rose-600">
              <Sparkles className="h-4 w-4" /> Bắt đầu ({questions.length} câu)
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (phase === "done") {
    const correct = Math.round(xpEarned / 15);
    return (
      <div className="container mx-auto max-w-2xl px-4 py-12 text-center">
        <div className="text-6xl">⌨️</div>
        <h2 className="mt-4 text-3xl font-bold">Hoàn thành!</h2>
        <p className="mt-2 text-muted-foreground">{correct}/{questions.length} đúng — +{xpEarned} XP</p>
        <div className="mt-6 flex justify-center gap-2">
          <Button onClick={start}><RefreshCcw className="h-4 w-4" /> Chơi lại</Button>
          <Button variant="outline" onClick={() => router.push("/games")}>Trung tâm game</Button>
        </div>
      </div>
    );
  }

  const q = questions[index];
  const progress = ((index + 1) / questions.length) * 100;
  const expected = mode === "withTone" ? q.answerWithTone : q.answerWithoutTone;

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <Button variant="ghost" onClick={() => router.push("/games")} className="mb-4">
        <ArrowLeft className="h-4 w-4" /> Trung tâm game
      </Button>

      <div className="mb-4 flex items-center justify-between">
        <Badge variant="outline">{index + 1} / {questions.length}</Badge>
        <span className="text-xs flex items-center gap-1"><Trophy className="h-3.5 w-3.5 text-orange-500" />+{xpEarned} XP</span>
      </div>
      <Progress value={progress} className="mb-6 h-1.5" />

      <Card>
        <CardContent className="space-y-5 p-6">
          <div className="cn-font text-center text-7xl font-bold text-red-700 drop-shadow">
            {q.hanzi}
          </div>
          <p className="text-center text-sm text-muted-foreground">"{q.meaningVi}" — {q.hint}</p>

          <div>
            <Input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              placeholder={`Gõ pinyin ${mode === "withTone" ? "(có dấu thanh)" : "(không dấu)"}...`}
              className="h-14 cn-font text-xl text-center"
              disabled={!!answered}
              autoFocus
            />
          </div>

          {answered && (
            <div className={cn(
              "rounded-lg p-4 text-center",
              answered === "correct" ? "bg-emerald-50 dark:bg-emerald-950/30" : "bg-red-50 dark:bg-red-950/30",
            )}>
              {answered === "correct" ? (
                <div className="space-y-1">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
                  <div className="font-semibold text-emerald-700">Chính xác! +15 XP</div>
                </div>
              ) : (
                <div className="space-y-1">
                  <XCircle className="mx-auto h-8 w-8 text-red-600" />
                  <div className="font-semibold text-red-700">Đáp án đúng:</div>
                  <div className="cn-font text-2xl font-bold">{q.answerWithTone}</div>
                  <div className="text-xs italic text-muted-foreground">{q.answerWithoutTone}</div>
                </div>
              )}
              <div className="mt-2 text-xs text-muted-foreground">{q.meaningVi}</div>
            </div>
          )}

          {!answered && (
            <Button onClick={submit} disabled={!input.trim()} className="w-full bg-gradient-to-r from-red-500 to-rose-500 hover:from-red-600 hover:to-rose-600">
              Kiểm tra
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

void Loader2; void Target;
