"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Brain, Eye, EyeOff, Loader2, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams?.get("next") ?? "/dashboard";

  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      router.push(next);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  function loginDemo() {
    setEmail("demo@nihao.ai");
    setPassword("123456");
  }

  return (
    <div className="container mx-auto grid min-h-[88vh] items-center px-4 py-8 lg:grid-cols-2 lg:gap-12">
      {/* Left visual */}
      <div className="hidden lg:block">
        <div className="relative h-full overflow-hidden rounded-3xl bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 p-10 text-white shadow-2xl">
          <div className="absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute -top-20 -left-20 h-72 w-72 rounded-full bg-yellow-300/30 blur-3xl" />
          <div className="relative flex h-full flex-col">
            <Link href="/" className="inline-flex items-center gap-2 text-2xl font-bold">
              <span className="rounded-lg bg-white/20 p-2 backdrop-blur">你</span>
              Dykora
            </Link>
            <div className="mt-auto space-y-4">
              <Sparkles className="h-10 w-10" />
              <h2 className="text-3xl font-bold leading-tight">
                Chào mừng quay lại! 👋
              </h2>
              <p className="text-lg text-white/95">
                Tiếp tục hành trình học tiếng Trung cùng AI gia sư cá nhân hoá.
              </p>
              <div className="grid grid-cols-3 gap-3 pt-4">
                <Stat label="Bài học" value="48+" />
                <Stat label="Game" value="6" />
                <Stat label="Học viên" value="8K+" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right form */}
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 text-2xl font-bold text-white shadow-lg cn-font">
            你
          </div>
          <h1 className="text-3xl font-bold">Đăng nhập</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Tiếp tục hành trình học tiếng Trung
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-11"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Mật khẩu</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground transition-colors hover:bg-accent"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-lg bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
              {error}
            </div>
          )}

          <Button type="submit" loading={loading} className="h-11 w-full bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600">
            Đăng nhập <ArrowRight className="h-4 w-4" />
          </Button>

          <button
            type="button"
            onClick={loginDemo}
            className={cn(
              "flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-primary/30 bg-primary/5 px-3 py-2.5 text-sm font-medium text-primary transition-all",
              "hover:border-primary hover:bg-primary/10",
            )}
          >
            <Sparkles className="h-4 w-4" />
            Đăng nhập demo (demo@nihao.ai / 123456)
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Chưa có tài khoản?{" "}
          <Link href="/register" className="font-medium text-primary hover:underline">
            Đăng ký ngay
          </Link>
        </p>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/15 p-3 text-center backdrop-blur">
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs opacity-90">{label}</div>
    </div>
  );
}

void Loader2; void Brain;
