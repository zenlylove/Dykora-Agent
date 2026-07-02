"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bot,
  Brain,
  CheckCircle2,
  Loader2,
  RefreshCcw,
  Sparkles,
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
import type { AIQuizQuestion, GameSessionResult } from "@/types";

const FALLBACK_QUESTIONS: AIQuizQuestion[] = [
  { id: "q1", type: "multiple_choice", question: "'谢谢' nghĩa là gì?", options: [{ id: "a", text: "xin chào" }, { id: "b", text: "cảm ơn" }, { id: "c", text: "tạm biệt" }, { id: "d", text: "xin lỗi" }], correctAnswer: "b", explanation: "谢谢 / xièxie / cảm ơn" },
  { id: "q2", type: "typing", question: "Viết pinyin của 你好", correctAnswer: "nǐ hǎo", explanation: "你= nǐ, 好= hǎo" },
  { id: "q3", type: "translate", question: "Dịch sang tiếng Trung: 'Tôi là học sinh'", correctAnswer: "我是学生", explanation: "我=wǒ, 是=shì, 学生=xuésheng" },
  { id: "q4", type: "multiple_choice", question: "Từ nào nghĩa là 'tạm biệt'?", options: [{ id: "a", text: "你好" }, { id: "b", text: "再见" }, { id: "c", text: "谢谢" }], correctAnswer: "b", explanation: "再见 / zàijiàn = tạm biệt" },
  { id: "q5", type: "typing", question: "Viết pinyin của 再见", correctAnswer: "zàijiàn", explanation: "zài + jiàn" },
  { id: "q6", type: "multiple_choice", question: "Câu nào ĐÚNG?", options: [{ id: "a", text: "我有学生。" }, { id: "b", text: "我是学生。" }, { id: "c", text: "我的学生。" }], correctAnswer: "b", explanation: "是 = là, 用于身份" },
  { id: "q7", type: "translate", question: "'Cảm ơn bạn' = ?", correctAnswer: "谢谢你", explanation: "谢谢你 = xièxie nǐ" },
  { id: "q8", type: "multiple_choice", question: "老师 nghĩa là gì?", options: [{ id: "a", text: "học sinh" }, { id: "b", text: "giáo viên" }, { id: "c", text: "bạn" }], correctAnswer: "b", explanation: "老师 / lǎoshī = giáo viên" },
  { id: "q9", type: "typing", question: "Pinyin của 对不起?", correctAnswer: "duìbùqǐ", explanation: "对不起 = duìbùqǐ" },
  { id: "q10", type: "multiple_choice", question: "Greeting phổ biến nhất?", options: [{ id: "a", text: "晚上好" }, { id: "b", text: "你好" }, { id: "c", text: "吃饭了吗" }], correctAnswer: "b", explanation: "你好 là chào phổ biến nhất" },
];

function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export default function AIQuizBattlePage() {
  const router = useRouter();
  const { addXp } = useAuth();
  const [phase, setPhase] = useState<"loading" | "play" | "result">("loading");
  const [questions, setQuestions] = useState<AIQuizQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [input, setInput] = useState("");
  const [xpEarned, setXpEarned] = useState(0);
  const [mistakes, setMistakes] = useState<{ q: AIQuizQuestion; user: string }[]>([]);
  const [startTime, setStartTime] = useState(0);

  useEffect(() => {
    (async () => {
      const qs = await service.games.generateAiQuiz("lesson_001");
      const data = (qs.length > 0 ? qs.slice(0, 10) : FALLBACK_QUESTIONS) as AIQuizQuestion[];
      setQuestions(data);
      setPhase("play");
      setStartTime(Date.now());
    })();
  }, []);

  function answer(value: string) {
    const q = questions[index];
    setAnswers({ ...answers, [q.id]: value });
    const isCorrect =
      q.type === "multiple_choice"
        ? value === q.correctAnswer
        : normalize(value) === normalize(q.correctAnswer);
    if (isCorrect) {
      setXpEarned(xpEarned + 15);
    } else {
      setMistakes([...mistakes, { q, user: value }]);
    }
    setInput("");
    if (index + 1 < questions.length) {
      setTimeout(() => setIndex(index + 1), 800);
    } else {
      setTimeout(() => finish(), 800);
    }
  }

  async function finish() {
    const totalCorrect = Object.keys(answers).filter((qid) => {
      const q = questions.find((x) => x.id === qid)!;
      const userAnswer = answers[qid];
      return q.type === "multiple_choice"
        ? userAnswer === q.correctAnswer
        : normalize(userAnswer) === normalize(q.correctAnswer);
    }).length;
    const result: Omit<GameSessionResult, "completedAt"> = {
      gameType: "ai_quiz_battle",
      total: questions.length,
      correct: totalCorrect,
      wrong: questions.length - totalCorrect,
      xpEarned,
      durationSeconds: Math.round((Date.now() - startTime) / 1000),
      mistakes: mistakes.map((m) => m.q.correctAnswer),
    };
    await service.games.saveSession(result);
    if (xpEarned > 0) await addXp(xpEarned);
    setPhase("result");
  }

  if (phase === "loading") {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <Brain className="h-12 w-12 animate-pulse text-primary" />
        <div className="text-center">
          <p className="font-semibold">AI đang tạo câu hỏi...</p>
          <p className="text-xs text-muted-foreground">(Mô phỏLangGraph gọi tool generate_quiz)</p>
        </div>
      </div>
    );
  }

  if (phase === "result") {
    const totalCorrect = Object.keys(answers).filter((qid) => {
      const q = questions.find((x) => x.id === qid)!;
      const userAnswer = answers[qid];
      return q.type === "multiple_choice"
        ? userAnswer === q.correctAnswer
        : normalize(userAnswer) === normalize(q.correctAnswer);
    }).length;
    return (
      <div className="container mx-auto max-w-2xl px-4 py-12 text-center">
        <div className="text-6xl">🤖</div>
        <h2 className="mt-4 text-3xl font-bold">Battle kết thúc!</h2>
        <p className="mt-2 text-muted-foreground">
          {totalCorrect}/{questions.length} đúng — +{xpEarned} XP
        </p>

        {mistakes.length > 0 && (
          <Card className="mt-6 text-left">
            <CardHeader>
              <CardTitle className="text-base">Phân tích lỗi sai</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {mistakes.slice(0, 5).map((m, i) => (
                <div key={i} className="rounded-lg border bg-red-50/50 p-3 dark:bg-red-950/20">
                  <div className="text-sm font-medium">{m.q.question}</div>
                  <div className="mt-1 text-xs">
                    <span className="text-red-600">Bạn: {m.user || "(bỏ qua)"}</span>
                    <br />
                    <span className="text-emerald-600">Đúng: {m.q.correctAnswer}</span>
                  </div>
                  {m.q.explanation && (
                    <div className="mt-1 text-xs italic text-muted-foreground">
                      {m.q.explanation}
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button onClick={() => { setPhase("loading"); setIndex(0); setAnswers({}); setXpEarned(0); setMistakes([]); }}>
            <RefreshCcw className="h-4 w-4" /> Chơi lại
          </Button>
          <Button variant="outline" onClick={() => router.push("/ai-tutor")}>
            Hỏi AI thêm
          </Button>
          <Button variant="outline" onClick={() => router.push("/games")}>
            Trung tâm game
          </Button>
        </div>
      </div>
    );
  }

  const q = questions[index];
  const progress = ((index + 1) / questions.length) * 100;

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <Button variant="ghost" onClick={() => router.push("/games")} className="mb-4">
        <ArrowLeft className="h-4 w-4" /> Trung tâm game
      </Button>

      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white">
            <Bot className="mr-1 h-3 w-3" /> AI
          </Badge>
          <span className="text-sm">{index + 1} / {questions.length}</span>
        </div>
        <span className="text-xs flex items-center gap-1"><Trophy className="h-3.5 w-3.5 text-orange-500" />+{xpEarned} XP</span>
      </div>
      <Progress value={progress} className="mb-6 h-1.5" />

      <Card>
        <CardContent className="space-y-5 p-6">
          <div className="cn-font rounded-lg bg-muted/30 p-4 text-center text-lg font-medium">
            {q.question}
          </div>

          {q.type === "multiple_choice" && q.options && (
            <div className="grid gap-2">
              {q.options.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => answer(opt.id)}
                  className="rounded-lg border-2 p-3 text-left transition-all hover:border-primary hover:bg-accent"
                >
                  <span className="text-sm font-semibold">{opt.id.toUpperCase()}.</span>
                  <span className="ml-2 text-sm">{opt.text}</span>
                </button>
              ))}
            </div>
          )}

          {(q.type === "typing" || q.type === "translate") && (
            <div className="space-y-3">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && input.trim() && answer(input)}
                placeholder="Gõ câu trả lời..."
                className="h-12 cn-font"
                autoFocus
              />
              <Button onClick={() => answer(input)} disabled={!input.trim()} className="w-full">
                Gửi
              </Button>
            </div>
          )}

          {answers[q.id] && (
            <div className={cn(
              "rounded-lg p-3 text-center text-sm",
              (q.type === "multiple_choice" ? answers[q.id] === q.correctAnswer : normalize(answers[q.id] ?? "") === normalize(q.correctAnswer))
                ? "bg-emerald-50 dark:bg-emerald-950/30"
                : "bg-red-50 dark:bg-red-950/30",
            )}>
              {(q.type === "multiple_choice" ? answers[q.id] === q.correctAnswer : normalize(answers[q.id] ?? "") === normalize(q.correctAnswer)) ? (
                <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-600" />
              ) : (
                <XCircle className="mx-auto h-6 w-6 text-red-600" />
              )}
              <div className="mt-1 text-xs">{q.explanation}</div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

void Loader2; void Sparkles;
