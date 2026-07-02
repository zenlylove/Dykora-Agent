"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Headphones,
  Loader2,
  RefreshCcw,
  Sparkles,
  Target,
  Trophy,
  Volume2,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/use-auth";
import { service } from "@/services/service";
import { cn, playChineseAudio } from "@/lib/utils";
import type { ListeningQuestion, GameSessionResult } from "@/types";

const SAMPLE_QUESTIONS: ListeningQuestion[] = [
  {
    id: "l1",
    lessonId: "lesson_001",
    audioText: "你好",
    pinyin: "nǐ hǎo",
    meaningVi: "xin chào",
    question: "Bạn nghe thấy từ nào?",
    options: [
      { id: "a", text: "xin chào" },
      { id: "b", text: "cảm ơn" },
      { id: "c", text: "tạm biệt" },
    ],
    correctOptionId: "a",
  },
  {
    id: "l2",
    lessonId: "lesson_001",
    audioText: "谢谢",
    pinyin: "xièxie",
    meaningVi: "cảm ơn",
    question: "Bạn nghe thấy từ nào?",
    options: [
      { id: "a", text: "xin chào" },
      { id: "b", text: "cảm ơn" },
      { id: "c", text: "xin lỗi" },
    ],
    correctOptionId: "b",
  },
  {
    id: "l3",
    lessonId: "lesson_001",
    audioText: "再见",
    pinyin: "zàijiàn",
    meaningVi: "tạm biệt",
    question: "Bạn nghe thấy từ nào?",
    options: [
      { id: "a", text: "xin chào" },
      { id: "b", text: "cảm ơn" },
      { id: "c", text: "tạm biệt" },
    ],
    correctOptionId: "c",
  },
  {
    id: "l4",
    lessonId: "lesson_001",
    audioText: "对不起",
    pinyin: "duìbùqǐ",
    meaningVi: "xin lỗi",
    question: "Bạn nghe thấy từ nào?",
    options: [
      { id: "a", text: "xin lỗi" },
      { id: "b", text: "cảm ơn" },
      { id: "c", text: "tạm biệt" },
    ],
    correctOptionId: "a",
  },
  {
    id: "l5",
    lessonId: "lesson_001",
    audioText: "老师",
    pinyin: "lǎoshī",
    meaningVi: "giáo viên",
    question: "Bạn nghe thấy từ nào?",
    options: [
      { id: "a", text: "học sinh" },
      { id: "b", text: "giáo viên" },
      { id: "c", text: "bạn bè" },
    ],
    correctOptionId: "b",
  },
];

export default function ListeningPage() {
  const router = useRouter();
  const { addXp } = useAuth();
  const [phase, setPhase] = useState<"pick" | "play" | "done">("pick");
  const [questions] = useState(SAMPLE_QUESTIONS);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResult, setShowResult] = useState<string | null>(null);
  const [xpEarned, setXpEarned] = useState(0);
  const [startTime, setStartTime] = useState(0);
  const [mistakes, setMistakes] = useState<string[]>([]);

  function start() {
    setIndex(0);
    setAnswers({});
    setShowResult(null);
    setXpEarned(0);
    setMistakes([]);
    setStartTime(Date.now());
    setPhase("play");
  }

  function answer(optId: string) {
    if (showResult) return;
    const q = questions[index];
    setAnswers({ ...answers, [q.id]: optId });
    setShowResult(optId);
    if (optId === q.correctOptionId) {
      setXpEarned(xpEarned + 15);
    } else {
      setMistakes([...mistakes, q.audioText]);
    }
  }

  function next() {
    setShowResult(null);
    if (index + 1 < questions.length) {
      setIndex(index + 1);
    } else {
      finish();
    }
  }

  async function finish() {
    const correct = questions.filter((q) => answers[q.id] === q.correctOptionId).length;
    const result: Omit<GameSessionResult, "completedAt"> = {
      gameType: "listening",
      lessonId: "lesson_001",
      total: questions.length,
      correct,
      wrong: questions.length - correct,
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
        <Card className="overflow-hidden bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 text-white">
          <CardContent className="p-8 text-center">
            <Headphones className="mx-auto h-12 w-12" />
            <h2 className="mt-4 text-2xl font-bold">Luyện nghe</h2>
            <p className="mt-2 text-white/90">Nghe từ tiếng Trung và chọn nghĩa đúng</p>
          </CardContent>
        </Card>
        <Card className="mt-4">
          <CardContent className="p-6">
            <Button onClick={start} className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600">
              <Sparkles className="h-4 w-4" /> Bắt đầu ({questions.length} câu)
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (phase === "done") {
    const correct = questions.filter((q) => answers[q.id] === q.correctOptionId).length;
    return (
      <div className="container mx-auto max-w-2xl px-4 py-12 text-center">
        <div className="text-6xl">🎧</div>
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
  const userAnswer = answers[q.id];
  const isCorrect = userAnswer === q.correctOptionId;
  const progress = ((index + 1) / questions.length) * 100;

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <Button variant="ghost" onClick={() => router.push("/games")} className="mb-4">
        <ArrowLeft className="h-4 w-4" /> Trung tâm game
      </Button>

      <div className="mb-4 flex items-center justify-between">
        <Badge variant="outline">{index + 1} / {questions.length}</Badge>
        <div className="text-xs text-muted-foreground flex items-center gap-3">
          <span className="flex items-center gap-1"><Trophy className="h-3.5 w-3.5 text-orange-500" /> +{xpEarned} XP</span>
        </div>
      </div>
      <Progress value={progress} className="mb-6 h-1.5" />

      <Card>
        <CardHeader>
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-xl">
              <Button
                variant="ghost"
                size="icon"
                className="h-full w-full rounded-full text-white hover:bg-white/20"
                onClick={() => playChineseAudio(q.audioText)}
              >
                <Volume2 className="h-12 w-12" />
              </Button>
            </div>
            <CardTitle className="text-center text-base">{q.question}</CardTitle>
            <p className="text-xs text-muted-foreground">Click để nghe lại</p>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2">
            {q.options.map((opt) => {
              const isUserPick = userAnswer === opt.id;
              const isAnswer = q.correctOptionId === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => answer(opt.id)}
                  disabled={!!showResult}
                  className={cn(
                    "flex items-center gap-3 rounded-lg border-2 p-3 text-left transition-all",
                    !showResult && "hover:border-primary/30 hover:bg-accent",
                    showResult && isAnswer && "border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30",
                    showResult && isUserPick && !isAnswer && "border-red-400 bg-red-50 dark:bg-red-950/30",
                    showResult && !isAnswer && !isUserPick && "opacity-50",
                  )}
                >
                  <div className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-bold",
                    isUserPick && isAnswer && "border-emerald-500 bg-emerald-500 text-white",
                    isUserPick && !isAnswer && "border-red-500 bg-red-500 text-white",
                  )}>
                    {opt.id.toUpperCase()}
                  </div>
                  <span className="flex-1 text-sm">{opt.text}</span>
                  {showResult && isAnswer && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                  {showResult && isUserPick && !isAnswer && <XCircle className="h-4 w-4 text-red-600" />}
                </button>
              );
            })}
          </div>

          {showResult && (
            <div className="mt-4 rounded-lg bg-muted p-3 text-sm">
              <div className="cn-font text-2xl font-bold">{q.audioText}</div>
              <div className="text-sm italic text-muted-foreground">{q.pinyin}</div>
              <div className="mt-1 text-sm">{q.meaningVi}</div>
              <Button onClick={next} className="mt-3 w-full">
                {index + 1 < questions.length ? "Câu tiếp theo" : "Hoàn thành"}
                <Target className="h-4 w-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

void Loader2;
