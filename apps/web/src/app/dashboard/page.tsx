"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  Calendar,
  Flame,
  Gamepad2,
  GraduationCap,
  MessageCircle,
  Sparkles,
  Target,
  Timer,
  TrendingUp,
  Trophy,
  Zap,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { LessonCard } from "@/components/lesson/lesson-card";
import { GameCard } from "@/components/games/game-card";
import { useAuth } from "@/hooks/use-auth";
import { useFeaturedLessons } from "@/hooks/use-lessons";
import { useGames } from "@/hooks/use-games";
import { useMistakes } from "@/hooks/use-progress";
import { useActivity } from "@/hooks/use-progress";
import {
  chineseLevelColor,
  chineseLevelLabel,
  cn,
  relativeTime,
} from "@/lib/utils";
import type { ActivityLog, ChineseLevel, Mistake } from "@/types";

export default function DashboardPage() {
  const { user } = useAuth();
  const { lessons: featured } = useFeaturedLessons();
  const { games } = useGames();
  const { items: mistakes } = useMistakes({ type: "all" });
  const { items: activities } = useActivity();
  const [greeting, setGreeting] = useState("Chào");

  useEffect(() => {
    const h = new Date().getHours();
    if (h < 5) setGreeting("Khuya rồi");
    else if (h < 12) setGreeting("Chào buổi sáng");
    else if (h < 18) setGreeting("Chào buổi chiều");
    else setGreeting("Chào buổi tối");
  }, []);

  if (!user) return null;

  const xpForNextLevel = xpNeeded(user.level, user.xp);
  const xpProgress = (user.xp / xpForNextLevel) * 100;
  const dailyProgress = Math.min(100, Math.round((user.xp % 100) / 1));
  const _ = dailyProgress; void _;
  const todayMinutes = Math.min(user.dailyGoalMinutes, Math.round(user.xp / 20));

  return (
    <div className="container mx-auto space-y-8 px-4 py-8">
      {/* Greeting */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold md:text-4xl">
          {greeting}, <span className={cn("bg-gradient-to-r bg-clip-text text-transparent", chineseLevelColor(user.level))}>
            {user.displayName.split(" ")[0]}
          </span>{" "}
          👋
        </h1>
        <p className="text-muted-foreground">
          Hôm nay là một ngày tuyệt vời để học tiếng Trung!
        </p>
      </div>

      {/* Stats top */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatTile
          gradient="from-yellow-400 to-orange-500"
          icon={Trophy}
          label="Tổng XP"
          value={user.xp.toLocaleString()}
        />
        <StatTile
          gradient="from-rose-500 to-pink-600"
          icon={Flame}
          label="Streak"
          value={`${user.streakDays} ngày`}
        />
        <StatTile
          gradient={chineseLevelColor(user.level)}
          icon={GraduationCap}
          label="Level"
          value={chineseLevelLabel(user.level)}
        />
        <StatTile
          gradient="from-emerald-400 to-teal-500"
          icon={Target}
          label="Mục tiêu hôm nay"
          value={`${todayMinutes}/${user.dailyGoalMinutes}p`}
        />
      </div>

      {/* Hero Card: Continue learning */}
      <Card className="overflow-hidden border-0 bg-gradient-to-br from-red-500 via-orange-500 to-amber-500 text-white shadow-2xl">
        <CardContent className="grid gap-6 p-6 md:grid-cols-2 md:p-8">
          <div className="space-y-4">
            <Badge className="bg-white/20 text-white backdrop-blur">
              <Sparkles className="mr-1 h-3 w-3" /> BÀI ĐANG HỌC
            </Badge>
            <div>
              <h2 className="text-3xl font-bold">
                {featured.find((l) => l.status === "in_progress")?.title ?? "Chào hỏi cơ bản"}
              </h2>
              <p className="mt-1 text-white/90">
                Bạn đang học dở — tiếp tục nào!
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Tiến độ</span>
                <span className="font-semibold">53%</span>
              </div>
              <Progress value={53} className="h-2 bg-white/30" />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild size="lg" className="bg-white text-orange-600 hover:bg-white/90">
                <Link href="/lessons/lesson_001">
                  <BookOpen className="h-5 w-5" /> Tiếp tục học
                </Link>
              </Button>
              <Button asChild size="lg" variant="ghost" className="text-white hover:bg-white/10">
                <Link href="/ai-tutor?lesson=lesson_001">
                  <MessageCircle className="h-5 w-5" /> Hỏi AI
                </Link>
              </Button>
            </div>
          </div>
          <div className="relative hidden md:flex items-center justify-center">
            <div className="cn-font grid grid-cols-3 gap-3">
              {["你好", "谢谢", "再见", "对不起", "老师", "学生"].map((h, i) => (
                <div
                  key={h}
                  className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-2xl font-bold backdrop-blur transition-transform hover:scale-110"
                  style={{ animationDelay: `${i * 0.1}s` }}
                >
                  {h}
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Daily + Level up */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Timer className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">Mục tiêu hôm nay</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <Progress value={(todayMinutes / user.dailyGoalMinutes) * 100} className="h-2" />
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {todayMinutes}/{user.dailyGoalMinutes} phút
              </span>
              <Badge variant="secondary">
                {Math.round((todayMinutes / user.dailyGoalMinutes) * 100)}%
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Học {Math.max(0, user.dailyGoalMinutes - todayMinutes)} phút nữa để hoàn thành!
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-yellow-500" />
              <CardTitle className="text-base">Lên level</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <Progress value={xpProgress} className="h-2" />
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{user.xp.toLocaleString()} XP</span>
              <span className="font-semibold">{xpForNextLevel.toLocaleString()} XP</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Còn {Math.max(0, xpForNextLevel - user.xp).toLocaleString()} XP để lên level tiếp
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-orange-500" />
              <CardTitle className="text-base">Streak {user.streakDays} ngày 🔥</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: 7 }).map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex h-8 items-center justify-center rounded-lg text-xs font-bold",
                    i < user.streakDays
                      ? i === user.streakDays - 1
                        ? "bg-gradient-to-br from-red-500 to-orange-500 text-white shadow"
                        : "bg-gradient-to-br from-orange-400 to-yellow-400 text-white"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {i + 1}
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Đừng để streak bị đứt — học gì đó hôm nay!
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Mistakes + Quick games */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-orange-500" />
                <CardTitle className="text-base">Lỗi sai cần ôn</CardTitle>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link href="/review">Xem tất cả <ArrowRight className="h-3.5 w-3.5" /></Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {mistakes.length === 0 ? (
              <EmptyHint emoji="🎉" message="Không có lỗi sai nào — tuyệt vời!" />
            ) : (
              <div className="grid gap-2 md:grid-cols-2">
                {mistakes.slice(0, 4).map((m) => <MistakeRow key={m.id} m={m} />)}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Gamepad2 className="h-5 w-5 text-purple-500" />
                <CardTitle className="text-base">Game đề xuất</CardTitle>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link href="/games">Tất cả</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {games.filter((g) => g.isRecommended).slice(0, 2).map((g) => (
              <GameCard key={g.id} game={g} variant="compact" />
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Featured lessons */}
      <div>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-xl font-bold">Bài học gợi ý</h2>
          <Button asChild variant="ghost" size="sm">
            <Link href="/lessons">Xem tất cả <ArrowRight className="h-3.5 w-3.5" /></Link>
          </Button>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {featured.slice(0, 3).map((l) => <LessonCard key={l.id} lesson={l} variant="detailed" />)}
        </div>
      </div>

      {/* Recent activity */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-blue-500" />
            <CardTitle className="text-base">Hoạt động gần đây</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {activities.slice(0, 5).map((a) => <ActivityRow key={a.id} a={a} />)}
          </ul>
        </CardContent>
      </Card>

      {/* Floating AI button */}
      <Link
        href="/ai-tutor"
        className="fixed bottom-20 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-red-500 to-orange-500 text-white shadow-2xl transition-transform hover:scale-110 md:bottom-6"
        aria-label="Chat với AI"
      >
        <MessageCircle className="h-6 w-6" />
        <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] ring-2 ring-background">
          🔥
        </span>
      </Link>
    </div>
  );
}

function xpNeeded(level: ChineseLevel, xp: number): number {
  const tiers: Record<ChineseLevel, number> = {
    beginner: 500,
    hsk1: 1500,
    hsk2: 3000,
    hsk3: 5000,
    hsk4: 8000,
    hsk5: 12000,
    hsk6: 18000,
  };
  return tiers[level] ?? 1000;
}

function StatTile({
  gradient,
  icon: Icon,
  label,
  value,
}: {
  gradient: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="text-xs text-muted-foreground">{label}</div>
            <div className="text-2xl font-bold">{value}</div>
          </div>
          <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br text-white shadow", gradient)}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function MistakeRow({ m }: { m: Mistake }) {
  return (
    <Link
      href="/review"
      className="group flex items-center gap-3 rounded-lg border bg-card/50 p-3 transition-all hover:border-primary/30 hover:shadow-md"
    >
      <div className="cn-font flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-2xl font-bold text-white shadow">
        {m.hanzi}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">{m.meaningVi}</span>
          <span className="text-xs italic text-muted-foreground">{m.pinyin}</span>
        </div>
        <div className="line-clamp-1 text-xs text-muted-foreground">
          Sai {m.wrongCount} lần • {relativeTime(m.lastWrongAt)}
        </div>
      </div>
      <Badge variant="secondary" className="shrink-0 text-xs">
        {m.type}
      </Badge>
    </Link>
  );
}

function ActivityRow({ a }: { a: ActivityLog }) {
  const icon = getActivityIcon(a.type);
  return (
    <li className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-accent/50">
      <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br text-white shadow", icon.gradient)}>
        {icon.glyph}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">{a.title}</div>
        <div className="text-xs text-muted-foreground">{relativeTime(a.createdAt)}</div>
      </div>
      <div className="text-sm font-semibold text-orange-600">+{a.xpEarned} XP</div>
    </li>
  );
}

function getActivityIcon(type: ActivityLog["type"]): { gradient: string; glyph: string } {
  switch (type) {
    case "lesson_completed":
      return { gradient: "from-emerald-400 to-green-600", glyph: "📚" };
    case "game_played":
      return { gradient: "from-purple-400 to-pink-500", glyph: "🎮" };
    case "quiz_completed":
      return { gradient: "from-cyan-400 to-blue-500", glyph: "✅" };
    case "review_completed":
      return { gradient: "from-amber-400 to-orange-500", glyph: "🔁" };
    case "streak_extended":
      return { gradient: "from-red-500 to-pink-500", glyph: "🔥" };
  }
}

function EmptyHint({ emoji, message }: { emoji: string; message: string }) {
  return (
    <div className="rounded-lg border border-dashed bg-muted/30 px-4 py-8 text-center">
      <div className="text-3xl">{emoji}</div>
      <div className="mt-1 text-sm text-muted-foreground">{message}</div>
    </div>
  );
}

void Award; void BookOpen; void Sparkles; void Trophy; void TrendingUp;
