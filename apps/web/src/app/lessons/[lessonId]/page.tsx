"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  GraduationCap,
  Loader2,
  Lock,
  MessageCircle,
  PlayCircle,
  Sparkles,
  ThumbsUp,
  Trophy,
  Volume2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useLessonDetail } from "@/hooks/use-lessons";
import { useAuth } from "@/hooks/use-auth";
import { service } from "@/services/service";
import {
  chineseLevelColor,
  chineseLevelLabel,
  cn,
  playChineseAudio,
  statusColor,
  statusLabel,
} from "@/lib/utils";
import type { Lesson, QuizQuestion } from "@/types";

const TABS = [
  { id: "overview", label: "Tổng quan", icon: BookOpen },
  { id: "vocab", label: "Từ vựng", icon: Sparkles },
  { id: "grammar", label: "Ngữ pháp", icon: GraduationCap },
  { id: "examples", label: "Ví dụ", icon: ChevronRight },
  { id: "quiz", label: "Quiz", icon: CheckCircle2 },
  { id: "ai", label: "Hỏi AI", icon: MessageCircle },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function LessonDetailPage() {
  const params = useParams();
  const router = useRouter();
  const lessonId = params?.lessonId as string;
  const { user, addXp } = useAuth();
  const { lesson, loading } = useLessonDetail(lessonId);
  const [tab, setTab] = useState<TabId>("overview");
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (lesson && lesson.status === "locked") {
      // Auto-redirect nếu locked
      const t = setTimeout(() => router.replace("/lessons"), 800);
      return () => clearTimeout(t);
    }
  }, [lesson, router]);

  async function handleComplete() {
    if (!lesson || completed) return;
    await service.lessons.complete({
      lessonId: lesson.id,
      score: 100,
      xpEarned: lesson.rewardXp,
    });
    if (user) await addXp(lesson.rewardXp);
    setCompleted(true);
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p>Không tìm thấy bài học.</p>
        <Button asChild className="mt-4" variant="outline">
          <Link href="/lessons"><ArrowLeft className="h-4 w-4" /> Quay lại</Link>
        </Button>
      </div>
    );
  }

  if (lesson.status === "locked") {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <Lock className="mx-auto h-16 w-16 text-muted-foreground/50" />
        <h2 className="mt-4 text-2xl font-bold">Bài học chưa mở khoá</h2>
        <p className="mt-2 text-muted-foreground">Hoàn thành bài trước để mở khoá.</p>
        <Button asChild className="mt-6">
          <Link href="/lessons"><ArrowLeft className="h-4 w-4" /> Danh sách bài học</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Button asChild variant="ghost" className="mb-4">
        <Link href="/lessons">
          <ArrowLeft className="h-4 w-4" /> Quay lại
        </Link>
      </Button>

      {/* Header card */}
      <Card className={cn("mb-6 overflow-hidden border-2", chineseLevelColor(lesson.level))}>
        <CardContent className={cn("p-6 bg-gradient-to-br text-white", chineseLevelColor(lesson.level))}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-white/25 text-white backdrop-blur">
                  BÀI {lesson.orderIndex}
                </Badge>
                <Badge className="bg-white/20 text-white backdrop-blur">
                  {chineseLevelLabel(lesson.level)}
                </Badge>
                <Badge className="bg-white/20 text-white backdrop-blur">
                  {statusLabel(lesson.status)}
                </Badge>
              </div>
              <h1 className="text-3xl font-bold md:text-4xl">{lesson.title}</h1>
              <p className="max-w-3xl text-white/95">{lesson.description}</p>
              <div className="flex flex-wrap items-center gap-4 text-sm text-white/90">
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" /> {lesson.estimatedMinutes} phút
                </span>
                <span className="flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4" /> {lesson.vocabularies.length} từ vựng
                </span>
                <span className="flex items-center gap-1.5">
                  <GraduationCap className="h-4 w-4" /> {lesson.grammarPoints.length} ngữ pháp
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" /> {lesson.quizzes.length} quiz
                </span>
                <span className="flex items-center gap-1.5 font-bold text-yellow-200">
                  <Trophy className="h-4 w-4" /> +{lesson.rewardXp} XP
                </span>
              </div>
            </div>
            <div className={cn("cn-font flex h-24 w-24 items-center justify-center rounded-3xl bg-white/15 text-5xl font-bold backdrop-blur shadow-xl")}>
              {lesson.vocabularies[0]?.hanzi ?? "学"}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <div className="sticky top-16 z-30 -mx-4 mb-6 border-b bg-background/80 px-4 py-2 backdrop-blur md:mx-0 md:rounded-lg md:px-2 md:shadow-sm">
        <div className="scrollbar-thin flex gap-1 overflow-x-auto">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all",
                  tab === t.id
                    ? "bg-primary text-primary-foreground shadow"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab content */}
      {tab === "overview" && <OverviewTab lesson={lesson} />}
      {tab === "vocab" && <VocabTab lesson={lesson} />}
      {tab === "grammar" && <GrammarTab lesson={lesson} />}
      {tab === "examples" && <ExamplesTab lesson={lesson} />}
      {tab === "quiz" && <QuizTab lesson={lesson} onComplete={async (score, xp) => {
        if (!lesson) return;
        await service.lessons.complete({
          lessonId: lesson.id,
          score,
          xpEarned: xp,
        });
        if (user) await addXp(xp);
        setCompleted(true);
      }} />}
      {tab === "ai" && <AiTab lesson={lesson} />}

      {/* Complete bar */}
      <Card className="mt-8 border-2 border-emerald-300 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30">
        <CardContent className="flex flex-col items-center gap-3 p-6 md:flex-row md:justify-between">
          <div>
            <h3 className="font-bold text-emerald-900 dark:text-emerald-200">
            Hoàn thành bài học để nhận XP
            </h3>
            <p className="text-sm text-emerald-800/80 dark:text-emerald-300/80">
              +{lesson.rewardXp} XP + ghi nhớ tiến độ vào hồ sơ của bạn
            </p>
          </div>
          <Button
            onClick={handleComplete}
            disabled={completed}
            size="lg"
            className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
          >
            {completed ? (
              <>
                <CheckCircle2 className="h-5 w-5" /> Đã hoàn thành +{lesson.rewardXp} XP
              </>
            ) : (
              <>
                <Trophy className="h-5 w-5" /> Hoàn thành bài
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function OverviewTab({ lesson }: { lesson: Lesson }) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Mục tiêu bài học</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="whitespace-pre-wrap text-sm leading-relaxed">{lesson.content}</p>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">📖 Bạn sẽ học</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {lesson.vocabularies.slice(0, 5).map((v) => (
                <li key={v.id} className="flex items-center gap-2 text-sm">
                  <div className="cn-font flex h-7 w-7 items-center justify-center rounded bg-red-50 text-base font-bold text-red-700">
                    {v.hanzi}
                  </div>
                  <span className="text-xs italic text-muted-foreground">{v.pinyin}</span>
                  <span className="flex-1">{v.meaningVi}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">🎮 Game liên quan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="/games/flashcards" className="block">
              <div className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-accent">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 text-white">
                  🎴
                </div>
                <div>
                  <div className="font-medium text-sm">Flashcard</div>
                  <div className="text-xs text-muted-foreground">Luyện từ vựng</div>
                </div>
              </div>
            </Link>
            <Link href="/games/pinyin-typing" className="block">
              <div className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-accent">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-red-400 to-rose-500 text-white">
                  ⌨️
                </div>
                <div>
                  <div className="font-medium text-sm">Pinyin Typing</div>
                  <div className="text-xs text-muted-foreground">Luyện gõ pinyin</div>
                </div>
              </div>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function VocabTab({ lesson }: { lesson: Lesson }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <Sparkles className="h-4 w-4" />
        Click vào biểu tượng 🔊 để nghe phát âm
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {lesson.vocabularies.map((v) => (
          <Card key={v.id} className="overflow-hidden transition-all hover:shadow-md">
            <CardContent className="space-y-3 p-5">
              <div className="flex items-start justify-between">
                <div className="cn-font text-4xl font-bold tracking-wide">{v.hanzi}</div>
                {v.audioText && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => playChineseAudio(v.audioText!)}
                    aria-label="Nghe"
                  >
                    <Volume2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
              <div className="text-base italic text-muted-foreground">{v.pinyin}</div>
              <Badge variant="outline" className="font-normal">{v.meaningVi}</Badge>
              {v.exampleCn && (
                <div className="border-t pt-3 text-sm">
                  <div className="cn-font font-medium">{v.exampleCn}</div>
                  <div className="text-xs italic text-muted-foreground">{v.examplePinyin}</div>
                  <div className="mt-1 text-xs text-muted-foreground">{v.exampleVi}</div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function GrammarTab({ lesson }: { lesson: Lesson }) {
  if (lesson.grammarPoints.length === 0) {
    return <EmptyTab emoji="📝" message="Chưa có ngữ pháp trong bài này." />;
  }
  return (
    <div className="space-y-4">
      {lesson.grammarPoints.map((g) => (
        <Card key={g.id}>
          <CardHeader>
            <CardTitle>{g.title}</CardTitle>
            <div className="cn-font mt-2 rounded-md bg-muted px-3 py-2 font-mono text-sm">
              {g.pattern}
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm leading-relaxed">{g.explanationVi}</p>
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Ví dụ</h4>
              {g.examples.map((ex, i) => (
                <div key={i} className="border-l-4 border-primary/40 bg-primary/5 pl-3 py-2">
                  <div className="cn-font font-medium">{ex.cn}</div>
                  <div className="text-xs italic text-muted-foreground">{ex.pinyin}</div>
                  <div className="mt-1 text-xs">{ex.vi}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function ExamplesTab({ lesson }: { lesson: Lesson }) {
  const examples = lesson.vocabularies.filter((v) => v.exampleCn);
  if (examples.length === 0) {
    return <EmptyTab emoji="💬" message="Chưa có ví dụ." />;
  }
  return (
    <div className="space-y-4">
      {examples.map((v) => (
        <Card key={v.id}>
          <CardContent className="space-y-3 p-5">
            <div className="flex items-center gap-3">
              <div className="cn-font text-3xl font-bold text-red-600">{v.hanzi}</div>
              <div>
                <div className="text-sm italic text-muted-foreground">{v.pinyin}</div>
                <div className="text-sm font-medium">{v.meaningVi}</div>
              </div>
            </div>
            <div className="border-t pt-3 space-y-2">
              <div className="cn-font text-lg">{v.exampleCn}</div>
              <div className="text-sm italic text-muted-foreground">{v.examplePinyin}</div>
              <div className="text-sm">{v.exampleVi}</div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => v.exampleCn && playChineseAudio(v.exampleCn)}
                className="-ml-2"
              >
                <Volume2 className="h-4 w-4" /> Nghe ví dụ
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function QuizTab({ lesson, onComplete }: { lesson: Lesson; onComplete: (score: number, xp: number) => void }) {
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [finished, setFinished] = useState(false);

  const q = lesson.quizzes[currentQ];

  if (lesson.quizzes.length === 0) {
    return <EmptyTab emoji="📝" message="Chưa có quiz cho bài này." />;
  }

  if (finished) {
    const correct = lesson.quizzes.filter((qi) => answers[qi.id] === qi.correctAnswer).length;
    const score = Math.round((correct / lesson.quizzes.length) * 100);
    const xp = Math.round((correct / lesson.quizzes.length) * lesson.rewardXp);
    return (
      <Card>
        <CardContent className="space-y-4 p-8 text-center">
          <div className="text-6xl">{score >= 80 ? "🎉" : score >= 50 ? "👍" : "💪"}</div>
          <h3 className="text-2xl font-bold">
            {score >= 80 ? "Xuất sắc!" : score >= 50 ? "Khá tốt!" : "Cần luyện thêm!"}
          </h3>
          <p className="text-muted-foreground">
            Bạn đúng <strong>{correct}/{lesson.quizzes.length}</strong> câu ({score}%)
          </p>
          <Progress value={score} className="h-3" />
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button onClick={() => { onComplete(score, xp); }}>
              <Trophy className="h-4 w-4" /> Nhận +{xp} XP
            </Button>
            <Button variant="outline" onClick={() => { setCurrentQ(0); setAnswers({}); setFinished(false); }}>
              Làm lại
            </Button>
          </div>

          <div className="mt-6 space-y-3 text-left">
            {lesson.quizzes.map((qi) => {
              const userAns = answers[qi.id];
              const isCorrect = userAns === qi.correctAnswer;
              return (
                <div
                  key={qi.id}
                  className={cn(
                    "rounded-lg border p-3",
                    isCorrect ? "border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30" : "border-red-300 bg-red-50 dark:bg-red-950/30",
                  )}
                >
                  <div className="flex items-start gap-2">
                    {isCorrect ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    ) : (
                      <span className="text-base">❌</span>
                    )}
                    <div className="flex-1 text-sm">
                      <div className="font-medium">{qi.question}</div>
                      <div className="mt-1 text-xs">
                        Đáp án đúng: <strong>{qi.correctAnswer}</strong>
                        {!isCorrect && (
                          <> • Bạn chọn: <span className="text-red-600">{userAns ?? "(bỏ qua)"}</span></>
                        )}
                      </div>
                      {qi.explanation && (
                        <div className="mt-1 text-xs italic text-muted-foreground">{qi.explanation}</div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Câu {currentQ + 1} / {lesson.quizzes.length}
        </div>
        <Badge variant="secondary">{q.difficulty}</Badge>
      </div>
      <Progress value={((currentQ + 1) / lesson.quizzes.length) * 100} className="h-1.5" />

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{q.question}</CardTitle>
          {q.type === "listening" && (
            <Button
              variant="outline"
              size="sm"
              className="mt-2 w-fit"
              onClick={() => playChineseAudio(lesson.vocabularies.find((v) => v.id)?.audioText ?? q.question)}
            >
              <Volume2 className="h-4 w-4" /> Nghe
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <QuizInput
            question={q}
            value={answers[q.id]}
            onChange={(v) => setAnswers({ ...answers, [q.id]: v })}
          />

          <div className="mt-6 flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => setCurrentQ(Math.max(0, currentQ - 1))}
              disabled={currentQ === 0}
            >
              <ArrowLeft className="h-4 w-4" /> Trước
            </Button>
            {currentQ === lesson.quizzes.length - 1 ? (
              <Button onClick={() => setFinished(true)} disabled={!answers[q.id]}>
                Nộp bài <ThumbsUp className="h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={() => setCurrentQ(currentQ + 1)} disabled={!answers[q.id]}>
                Tiếp theo <ChevronRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function QuizInput({ question, value, onChange }: { question: QuizQuestion; value: string | undefined; onChange: (v: string) => void }) {
  if (question.type === "multiple_choice" || question.type === "listening") {
    return (
      <div className="grid gap-2">
        {question.options?.map((opt) => (
          <button
            key={opt.id}
            onClick={() => onChange(opt.id)}
            className={cn(
              "flex items-center gap-3 rounded-lg border-2 p-3 text-left transition-all hover:border-primary",
              value === opt.id && "border-primary bg-primary/10",
            )}
          >
            <div className={cn(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold",
              value === opt.id ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/30",
            )}>
              {opt.id.toUpperCase()}
            </div>
            <span className="flex-1 text-sm">{opt.text}</span>
          </button>
        ))}
      </div>
    );
  }
  return (
    <Input
      placeholder="Gõ câu trả lời..."
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      className="h-12"
    />
  );
}

function AiTab({ lesson }: { lesson: Lesson }) {
  const [messages, setMessages] = useState([
    {
      id: "init",
      role: "assistant" as const,
      content: `Xin chào! Mình là AI Tutor của bạn. Mình đang xem bài "${lesson.title}". Bạn có thể hỏi mình về từ vựng, ngữ pháp, hoặc nhờ tạo quiz nhé!`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function send() {
    if (!input.trim() || loading) return;
    const userMsg = { id: `u_${Date.now()}`, role: "user" as const, content: input };
    setMessages((prev) => [...prev, userMsg]);
    const userInput = input;
    setInput("");
    setLoading(true);
    try {
      const toolEvents: { toolName: string; status: "running" | "success"; input?: Record<string, unknown>; output?: Record<string, unknown> }[] = [];
      toolEvents.push({ toolName: "search_lesson_context", status: "running", input: { lessonId: lesson.id, query: userInput } });
      await new Promise((r) => setTimeout(r, 600));
      toolEvents[0].status = "success";
      toolEvents[0].output = { matchedItems: lesson.vocabularies.slice(0, 3).map((v) => v.hanzi) };

      let answer = "";
      const lower = userInput.toLowerCase();
      const matchedVocab = lesson.vocabularies.find(
        (v) =>
          userInput.includes(v.hanzi) ||
          userInput.toLowerCase().includes(v.pinyin.toLowerCase()) ||
          userInput.toLowerCase().includes(v.meaningVi.toLowerCase()),
      );
      if (matchedVocab) {
        answer = `${matchedVocab.hanzi} / ${matchedVocab.pinyin} / nghĩa là "${matchedVocab.meaningVi}".\n\n${matchedVocab.exampleCn ? `Ví dụ: ${matchedVocab.exampleCn} (${matchedVocab.examplePinyin}) — ${matchedVocab.exampleVi}` : "Bạn muốn mình tạo thêm ví dụ không?"}`;
      } else if (lower.includes("quiz") || lower.includes("câu hỏi")) {
        answer = `Được rồi, mình tạo cho bạn ${Math.min(3, lesson.quizzes.length)} câu quiz về bài này:\n\n` +
          lesson.quizzes.slice(0, 3).map((qi, i) => `${i + 1}. ${qi.question}\n→ ${qi.options?.slice(0, 2).map((o) => o.text).join(" / ")} ...`).join("\n\n");
      } else if (lower.includes("sửa") || lower.includes("đúng không")) {
        answer = "Mình đã xem. Nhìn chung câu của bạn ĐÚNG về cấu trúc! 👍\n\nMột số gợi ý nhỏ:\n- Thanh điệu: kiểm tra kỹ\n- Có thể thêm từ tình huống cho tự nhiên hơn\n\nBạn muốn mình chấm chi tiết không?";
      } else if (lower.includes("gợi ý") || lower.includes("tiếp")) {
        answer = "📚 Bài tiếp theo bạn nên học:\n- Học kỹ từ vựng bài này (5 phút)\n- Chơi Flashcard (5 phút)\n- Pinyin Typing (10 phút)\n\nLàm xong hết bạn sẽ tự tin hơn nhiều!";
      } else {
        answer = `Mình đã tra bài "${lesson.title}". Bạn có thể hỏi mình:\n\n📖 Từ vựng: "${lesson.vocabularies[0]?.hanzi}" nghĩa là gì?\n📝 Quiz: Tạo 3 câu quiz\n✍️ Sửa: Dán câu bạn viết\n📚 Gợi ý bài tiếp theo`;
      }
      await new Promise((r) => setTimeout(r, 350));
      setMessages((prev) => [...prev, { id: `a_${Date.now()}`, role: "assistant" as const, content: answer, toolEvents } as any]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 text-sm font-bold text-white">
              AI
            </div>
            <div>
              <CardTitle className="text-base">AI Tutor — Bài "{lesson.title}"</CardTitle>
              <CardDescription>Mô phỏng LangGraph Agent</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
            {messages.map((m: any) => (
              <div
                key={m.id}
                className={cn("flex gap-2", m.role === "user" ? "justify-end" : "justify-start")}
              >
                {m.role === "assistant" && (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 text-xs font-bold text-white">
                    AI
                  </div>
                )}
                <div className={cn(
                  "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-sm",
                  m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted",
                )}>
                  <div className="whitespace-pre-wrap">{m.content}</div>
                  {m.toolEvents && m.toolEvents.length > 0 && (
                    <div className="mt-2 space-y-1 border-t pt-2">
                      {m.toolEvents.map((t: any, i: number) => (
                        <div key={i} className="flex items-center gap-1.5 text-[10px] opacity-80">
                          <span className="rounded bg-background/40 px-1 py-0.5 font-mono">{t.toolName}</span>
                          <span className="text-muted-foreground">{t.status === "success" ? "✓" : "..."}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="h-3 w-3 animate-spin" />
                AI đang tra bài học...
              </div>
            )}
          </div>

          <div className="mt-4 flex items-end gap-2 border-t pt-4">
            <Input
              placeholder="Hỏi AI về từ vựng, ngữ pháp..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send()}
              disabled={loading}
            />
            <Button onClick={send} disabled={!input.trim() || loading}>
              <PlayCircle className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Prompt gợi ý</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {[
            `${lesson.vocabularies[0]?.hanzi} nghĩa là gì?`,
            "Tạo cho mình 3 câu quiz",
            "Sửa câu này: 我是越南人",
            "Gợi ý bài tiếp theo",
          ].map((s) => (
            <button
              key={s}
              onClick={() => setInput(s)}
              className="rounded-full bg-secondary px-3 py-1.5 text-xs transition-colors hover:bg-secondary/70"
            >
              💡 {s}
            </button>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function EmptyTab({ emoji, message }: { emoji: string; message: string }) {
  return (
    <div className="rounded-xl border border-dashed py-16 text-center">
      <div className="text-5xl">{emoji}</div>
      <p className="mt-2 text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
