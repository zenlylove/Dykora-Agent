"use client";

import Link from "next/link";
import {
  Award,
  BookOpen,
  Brain,
  Calendar,
  Edit,
  Flame,
  Gamepad2,
  GraduationCap,
  Mail,
  Settings,
  Sparkles,
  Star,
  Target,
  Trophy,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/use-auth";
import { useAchievements, useUserStats, useActivity } from "@/hooks/use-progress";
import {
  chineseLevelColor,
  chineseLevelLabel,
  relativeTime,
} from "@/lib/utils";
import type { Achievement } from "@/types";

const RARITY_GRADIENT: Record<Achievement["rarity"], string> = {
  common: "from-slate-400 to-slate-500",
  rare: "from-blue-400 to-cyan-500",
  epic: "from-purple-400 to-pink-500",
};

const ICON_MAP = {
  star: Star,
  flame: Flame,
  trophy: Trophy,
  book: BookOpen,
  brain: Brain,
  sparkles: Sparkles,
};

export default function ProfilePage() {
  const { user } = useAuth();
  const { stats } = useUserStats();
  const { items: achievements } = useAchievements();
  const { items: activity } = useActivity();

  if (!user) return null;

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
      {/* Hero */}
      <Card className="mb-6 overflow-hidden">
        <div className={cn("h-32 bg-gradient-to-br", chineseLevelColor(user.level))} />
        <CardContent className="-mt-12 px-6 pb-6">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div className="flex items-end gap-4">
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-background bg-gradient-to-br from-cyan-400 to-blue-600 text-4xl font-bold text-white shadow-xl">
                {user.displayName.charAt(0).toUpperCase()}
              </div>
              <div className="pb-2">
                <h1 className="text-3xl font-bold">{user.displayName}</h1>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="h-3.5 w-3.5" /> {user.email}
                  <span>•</span>
                  <Badge className="border-0 bg-primary/10 text-primary">
                    {chineseLevelLabel(user.level)}
                  </Badge>
                  <span>•</span>
                  <span>Tham gia {relativeTime(user.createdAt)}</span>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button asChild variant="outline">
                <Link href="/settings"><Edit className="h-4 w-4" /> Sửa hồ sơ</Link>
              </Button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            <ProfileStat icon={Trophy} label="Tổng XP" value={(stats?.totalXp ?? user.xp).toLocaleString()} gradient="from-yellow-400 to-orange-500" />
            <ProfileStat icon={Flame} label="Streak" value={`${user.streakDays} ngày`} gradient="from-rose-500 to-pink-500" />
            <ProfileStat icon={GraduationCap} label="Bài hoàn thành" value={stats?.lessonsCompleted ?? 0} gradient="from-emerald-400 to-green-600" />
            <ProfileStat icon={Gamepad2} label="Game đã chơi" value={stats?.gamesPlayed ?? 0} gradient="from-purple-400 to-pink-500" />
          </div>
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Award className="h-5 w-5 text-yellow-500" />
                Huy hiệu ({achievements.length})
              </CardTitle>
              <CardDescription>Thành tích bạn đã mở khoá</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
            {achievements.map((a) => {
              const Icon = ICON_MAP[a.icon];
              return (
                <div
                  key={a.id}
                  className={cn(
                    "relative flex flex-col items-center rounded-xl border bg-card p-4 text-center transition-all hover:-translate-y-1 hover:shadow-lg",
                  )}
                >
                  <div
                    className={cn(
                      "flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br text-white shadow-md",
                      RARITY_GRADIENT[a.rarity],
                    )}
                  >
                    <Icon className="h-7 w-7" />
                  </div>
                  <div className="mt-2 text-xs font-semibold leading-tight">{a.title}</div>
                  <div className="mt-0.5 line-clamp-2 text-[10px] text-muted-foreground">
                    {a.description}
                  </div>
                  <Badge
                    variant="outline"
                    className={cn(
                      "mt-2 text-[10px] capitalize",
                      a.rarity === "epic" && "border-purple-400 text-purple-600",
                      a.rarity === "rare" && "border-blue-400 text-blue-600",
                    )}
                  >
                    {a.rarity}
                  </Badge>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Activity */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Calendar className="h-5 w-5 text-blue-500" />
              Hoạt động gần đây
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {activity.slice(0, 6).map((a) => (
                <li key={a.id} className="flex items-center justify-between rounded-lg bg-muted/30 p-2.5 text-sm">
                  <span>{a.title}</span>
                  <span className="text-xs text-orange-600 font-semibold">+{a.xpEarned} XP</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Target className="h-5 w-5 text-primary" />
              Mục tiêu
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span>Hôm nay</span>
                <span className="text-muted-foreground">{Math.min(user.dailyGoalMinutes, Math.round(user.xp / 20))}/{user.dailyGoalMinutes} phút</span>
              </div>
              <Progress value={(Math.min(user.dailyGoalMinutes, user.xp / 20) / user.dailyGoalMinutes) * 100} className="h-2" />
            </div>
            <div className="rounded-lg bg-gradient-to-r from-cyan-50 to-blue-50 p-3 text-sm dark:from-cyan-950/30 dark:to-blue-950/30">
              <div className="font-medium">Mục tiêu đã chọn</div>
              <div className="mt-1 flex flex-wrap gap-1">
                {user.goals.map((g) => (
                  <Badge key={g} variant="secondary">{g}</Badge>
                ))}
                {user.goals.length === 0 && <span className="text-xs text-muted-foreground">Chưa chọn</span>}
              </div>
            </div>
            <div className="rounded-lg bg-muted/30 p-3 text-sm">
              <div className="font-medium">Chủ đề yêu thích</div>
              <div className="mt-1 flex flex-wrap gap-1">
                {user.favoriteTopics.map((t) => (
                  <Badge key={t} variant="outline">{t}</Badge>
                ))}
                {user.favoriteTopics.length === 0 && <span className="text-xs text-muted-foreground">Chưa chọn</span>}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ProfileStat({
  icon: Icon,
  label,
  value,
  gradient,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
  gradient: string;
}) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="flex items-center gap-3 p-3">
        <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br text-white shadow", gradient)}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <div className="text-xs text-muted-foreground">{label}</div>
          <div className="text-xl font-bold">{value}</div>
        </div>
      </CardContent>
    </Card>
  );
}

function cn(...inputs: (string | boolean | undefined)[]) {
  return inputs.filter(Boolean).join(" ");
}

void Users; void Settings;
