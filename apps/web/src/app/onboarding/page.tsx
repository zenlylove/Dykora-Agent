"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { onboardingOptions } from "@/mocks";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import type { ChineseLevel, LearningGoal, LearningTopic } from "@/types";

const STEPS = [
  { id: 1, label: "Trình độ", icon: BookOpen },
  { id: 2, label: "Mục tiêu", icon: Target },
  { id: 3, label: "Thời gian", icon: Calendar },
  { id: 4, label: "Chủ đề", icon: Sparkles },
] as const;

export default function OnboardingPage() {
  const router = useRouter();
  const { user, completeOnboarding } = useAuth();
  const [step, setStep] = useState(1);

  const [level, setLevel] = useState<ChineseLevel>("beginner");
  const [goals, setGoals] = useState<LearningGoal[]>([]);
  const [dailyMinutes, setDailyMinutes] = useState(15);
  const [topics, setTopics] = useState<LearningTopic[]>([]);
  const [loading, setLoading] = useState(false);

  function toggle<T>(arr: T[], v: T, set: (next: T[]) => void) {
    set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  }

  async function finish() {
    setLoading(true);
    try {
      await completeOnboarding({ level, goals, topics, dailyGoalMinutes: dailyMinutes });
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  }

  const progress = (step / STEPS.length) * 100;

  return (
    <div className="container mx-auto min-h-[88vh] px-4 py-8">
      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-pink-500 text-2xl shadow-lg">
            🎯
          </div>
          <h1 className="text-3xl font-bold">Chào {user?.displayName?.split(" ")[0] ?? "bạn"}!</h1>
          <p className="mt-2 text-muted-foreground">
            Hãy cho AI biết về bạn để mình cá nhân hoá lộ trình học nhé
          </p>
        </div>

        {/* Progress */}
        <div className="mb-8 flex items-center justify-between gap-2">
          {STEPS.map((s) => {
            const Icon = s.icon;
            const done = step > s.id;
            const active = step === s.id;
            return (
              <div key={s.id} className="flex flex-1 items-center gap-2">
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-all",
                    done && "bg-emerald-500 text-white shadow",
                    active && "bg-primary text-primary-foreground shadow-md ring-4 ring-primary/20",
                    !done && !active && "bg-muted text-muted-foreground",
                  )}
                >
                  {done ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                </div>
                <span className={cn("text-sm", active || done ? "font-medium" : "text-muted-foreground")}>
                  {s.label}
                </span>
                {s.id < STEPS.length && (
                  <div className={cn("ml-2 h-0.5 flex-1", done ? "bg-emerald-500" : "bg-muted")} />
                )}
              </div>
            );
          })}
        </div>

        <Progress value={progress} className="mb-8 h-1.5" />

        {/* Step content */}
        <Card>
          <CardContent className="p-6">
            {step === 1 && (
              <StepLayout
                title="Trình độ của bạn?"
                description="Chọn trình độ gần nhất với bạn"
              >
                <div className="grid gap-3 md:grid-cols-2">
                  {onboardingOptions.levels.map((opt) => (
                    <OptionCard
                      key={opt.value}
                      active={level === opt.value}
                      onClick={() => setLevel(opt.value)}
                      emoji={opt.emoji}
                      title={opt.label}
                      description={opt.description}
                    />
                  ))}
                </div>
              </StepLayout>
            )}

            {step === 2 && (
              <StepLayout
                title="Bạn học tiếng Trung để làm gì?"
                description="Chọn 1 hoặc nhiều mục tiêu"
              >
                <div className="grid gap-3 md:grid-cols-2">
                  {onboardingOptions.goals.map((g) => (
                    <OptionCard
                      key={g.value}
                      active={goals.includes(g.value)}
                      onClick={() => toggle(goals, g.value, setGoals)}
                      emoji={g.emoji}
                      title={g.label}
                      multi
                    />
                  ))}
                </div>
              </StepLayout>
            )}

            {step === 3 && (
              <StepLayout
                title="Bạn muốn học bao lâu mỗi ngày?"
                description="Có thể điều chỉnh sau trong Settings"
              >
                <div className="grid gap-3 md:grid-cols-5">
                  {onboardingOptions.dailyGoalOptions.map((opt) => (
                    <OptionCard
                      key={opt.value}
                      active={dailyMinutes === opt.value}
                      onClick={() => setDailyMinutes(opt.value)}
                      emoji={opt.emoji}
                      title={opt.label}
                    />
                  ))}
                </div>
              </StepLayout>
            )}

            {step === 4 && (
              <StepLayout
                title="Chủ đề bạn thích?"
                description="AI sẽ gợi ý bài học theo chủ đề này"
              >
                <div className="grid gap-3 md:grid-cols-3">
                  {onboardingOptions.topics.map((t) => (
                    <OptionCard
                      key={t.value}
                      active={topics.includes(t.value)}
                      onClick={() => toggle(topics, t.value, setTopics)}
                      emoji={t.emoji}
                      title={t.label}
                      multi
                    />
                  ))}
                </div>
              </StepLayout>
            )}
          </CardContent>
        </Card>

        {/* Nav */}
        <div className="mt-6 flex items-center justify-between">
          <Button variant="ghost" onClick={() => setStep((s) => Math.max(1, s - 1))} disabled={step === 1}>
            <ArrowLeft className="h-4 w-4" /> Quay lại
          </Button>
          {step < STEPS.length ? (
            <Button
              onClick={() => setStep((s) => Math.min(STEPS.length, s + 1))}
              disabled={
                (step === 2 && goals.length === 0) ||
                (step === 4 && topics.length === 0)
              }
              className="bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600"
            >
              Tiếp tục <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              onClick={finish}
              loading={loading}
              className="bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600"
            >
              <Trophy className="h-4 w-4" /> Hoàn tất & bắt đầu học
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function StepLayout({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h2 className="text-2xl font-bold">{title}</h2>
      <p className="mb-6 mt-1 text-sm text-muted-foreground">{description}</p>
      {children}
    </div>
  );
}

function OptionCard({
  emoji,
  title,
  description,
  active,
  onClick,
  multi,
}: {
  emoji: string;
  title: string;
  description?: string;
  active: boolean;
  onClick: () => void;
  multi?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      type="button"
      className={cn(
        "relative flex items-start gap-3 rounded-xl border-2 p-4 text-left transition-all",
        active
          ? "border-primary bg-primary/5 shadow-md"
          : "border-border hover:border-primary/30 hover:bg-accent",
      )}
    >
      <div className="text-3xl">{emoji}</div>
      <div className="flex-1">
        <div className="font-semibold">{title}</div>
        {description && (
          <div className="mt-0.5 text-xs text-muted-foreground">{description}</div>
        )}
      </div>
      {active && (
        <div className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check className="h-3 w-3" />
        </div>
      )}
      {multi && active && (
        <div className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
          ✓
        </div>
      )}
    </button>
  );
}
