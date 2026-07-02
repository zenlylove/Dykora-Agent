"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  CheckCircle2,
  Edit3,
  Loader2,
  RotateCcw,
  Save,
  Settings as SettingsIcon,
  Sparkles,
  Sun,
  Target,
  Trash2,
  User,
  Volume2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { chineseLevelLabel, cn } from "@/lib/utils";
import type { ChineseLevel } from "@/types";

const DAILY_OPTIONS = [
  { value: 5, emoji: "🌱" },
  { value: 10, emoji: "⏰" },
  { value: 15, emoji: "📚" },
  { value: 30, emoji: "🔥" },
  { value: 60, emoji: "💪" },
];

const LEVELS: ChineseLevel[] = ["beginner", "hsk1", "hsk2", "hsk3", "hsk4", "hsk5", "hsk6"];

export default function SettingsPage() {
  const router = useRouter();
  const { user, updateProfile, logout, resetProgress } = useAuth();

  const [displayName, setDisplayName] = useState(user?.displayName ?? "");
  const [dailyGoal, setDailyGoal] = useState(user?.dailyGoalMinutes ?? 15);
  const [soundEnabled, setSoundEnabled] = useState(user?.preferences.soundEnabled ?? true);
  const [notifEnabled, setNotifEnabled] = useState(user?.preferences.notificationsEnabled ?? true);
  const [level, setLevel] = useState<ChineseLevel>(user?.level ?? "beginner");
  const [theme, setTheme] = useState<"light" | "dark" | "system">(user?.preferences.theme ?? "system");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!user) return null;

  async function save() {
    setSaving(true);
    try {
      await updateProfile({
        displayName,
        preferences: {
          theme,
          soundEnabled,
          notificationsEnabled: notifEnabled,
          dailyGoalMinutes: dailyGoal,
        },
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  }

  function handleReset() {
    if (confirm("Reset toàn bộ tiến độ, XP, streak, mistakes, chat history?\n\nHành động này KHÔNG thể hoàn tác!")) {
      resetProgress();
      router.push("/");
    }
  }

  return (
    <div className="container mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-3xl font-bold">
          <SettingsIcon className="mr-2 inline h-7 w-7" />
          Cài đặt
        </h1>
        <p className="mt-1 text-muted-foreground">Cá nhân hoá trải nghiệm học</p>
      </div>

      {/* Profile */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <User className="h-4 w-4" /> Hồ sơ
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="displayName">Tên hiển thị</Label>
            <Input
              id="displayName"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="h-11"
            />
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input value={user.email} disabled className="h-11" />
          </div>
        </CardContent>
      </Card>

      {/* Learning */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Target className="h-4 w-4" /> Học tập
          </CardTitle>
          <CardDescription>Điều chỉnh theo mục tiêu của bạn</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Trình độ hiện tại</Label>
            <div className="grid grid-cols-3 gap-2 md:grid-cols-7">
              {LEVELS.map((l) => (
                <button
                  key={l}
                  onClick={() => setLevel(l)}
                  className={cn(
                    "rounded-lg border-2 px-2 py-2 text-xs font-medium transition-all",
                    level === l
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/30",
                  )}
                >
                  {chineseLevelLabel(l)}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label>Mục tiêu hằng ngày</Label>
            <div className="grid grid-cols-5 gap-2">
              {DAILY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setDailyGoal(opt.value)}
                  className={cn(
                    "rounded-lg border-2 p-3 text-center transition-all",
                    dailyGoal === opt.value
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/30",
                  )}
                >
                  <div className="text-2xl">{opt.emoji}</div>
                  <div className="text-xs font-semibold">{opt.value}p</div>
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sun className="h-4 w-4" /> Giao diện
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-2">
            {(["light", "dark", "system"] as const).map((t) => (
              <button
                key={t}
                onClick={() => {
                  setTheme(t);
                  if (typeof window !== "undefined") {
                    const root = window.document.documentElement;
                    root.classList.remove("light", "dark");
                    if (t === "dark") root.classList.add("dark");
                    else if (t === "light") root.classList.add("light");
                  }
                }}
                className={cn(
                  "rounded-lg border-2 p-3 transition-all",
                  theme === t ? "border-primary bg-primary/10" : "border-border hover:border-primary/30",
                )}
              >
                <div className="text-2xl">{t === "dark" ? "🌙" : t === "light" ? "☀️" : "💻"}</div>
                <div className="mt-1 text-xs font-medium capitalize">
                  {t === "system" ? "Hệ thống" : t === "dark" ? "Tối" : "Sáng"}
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Bell className="h-4 w-4" /> Thông báo & Âm thanh
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <ToggleRow
            icon={Volume2}
            label="Âm thanh"
            description="Phát âm thanh khi học"
            checked={soundEnabled}
            onChange={setSoundEnabled}
          />
          <ToggleRow
            icon={Bell}
            label="Thông báo"
            description="Nhắc nhở học tập hằng ngày (mock)"
            checked={notifEnabled}
            onChange={setNotifEnabled}
          />
        </CardContent>
      </Card>

      {/* Save */}
      <div className="flex items-center justify-between gap-2">
        <Button onClick={save} loading={saving}>
          <Save className="h-4 w-4" /> Lưu thay đổi
        </Button>
        {saved && (
          <span className="flex items-center gap-1.5 text-sm text-emerald-600">
            <CheckCircle2 className="h-4 w-4" /> Đã lưu!
          </span>
        )}
      </div>

      {/* Danger zone */}
      <Card className="border-red-300 bg-red-50/30 dark:bg-red-950/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base text-red-600">
            <Trash2 className="h-4 w-4" /> Vùng nguy hiểm
          </CardTitle>
          <CardDescription>Hành động không thể hoàn tác</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button variant="outline" onClick={handleReset} className="text-red-600">
            <RotateCcw className="h-4 w-4" /> Reset toàn bộ tiến độ mock
          </Button>
          <Button variant="outline" onClick={logout} className="text-red-600">
            Đăng xuất
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function ToggleRow({
  icon: Icon,
  label,
  description,
  checked,
  onChange,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border bg-card/50 p-3">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <div className="text-sm font-medium">{label}</div>
          <div className="text-xs text-muted-foreground">{description}</div>
        </div>
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-6 w-11 rounded-full transition-colors",
          checked ? "bg-primary" : "bg-muted",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform",
            checked ? "translate-x-5" : "translate-x-0.5",
          )}
        />
      </button>
    </div>
  );
}

void Edit3; void Loader2; void Sparkles;
