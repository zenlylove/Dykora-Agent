"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Bell,
  Brain,
  Calendar,
  ChevronDown,
  Flame,
  Gamepad2,
  GraduationCap,
  Home,
  LogOut,
  MessageCircle,
  RotateCcw,
  Settings,
  Sparkles,
  Trophy,
  User,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-provider";
import { useAuth } from "@/hooks/use-auth";
import { chineseLevelLabel, cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/lessons", label: "Bài học", icon: GraduationCap },
  { href: "/games", label: "Game", icon: Gamepad2 },
  { href: "/ai-tutor", label: "AI Tutor", icon: MessageCircle },
  { href: "/review", label: "Ôn tập", icon: Brain },
];

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between gap-3 px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 text-base text-white shadow-md">
            你
          </div>
          <div>
            <div className="text-base font-bold leading-tight">Dykora</div>
            <div className="hidden text-[10px] text-muted-foreground md:block">
              Học tiếng Trung cùng AI
            </div>
          </div>
        </Link>

        {/* Nav */}
        {user && (
          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}

        {/* Right */}
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="hidden items-center gap-1.5 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 px-3 py-1 text-sm font-bold text-white shadow-sm transition-transform hover:scale-105 md:inline-flex"
              >
                <Trophy className="h-3.5 w-3.5" />
                {user.xp.toLocaleString()} XP
              </Link>
              <Link
                href="/dashboard"
                className="hidden items-center gap-1.5 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 px-3 py-1 text-sm font-bold text-white shadow-sm transition-transform hover:scale-105 lg:inline-flex"
                title="Streak"
              >
                <Flame className="h-3.5 w-3.5" />
                {user.streakDays}
              </Link>
              <button
                type="button"
                className="hidden h-9 w-9 items-center justify-center rounded-md border border-input bg-background text-sm transition-colors hover:bg-accent md:inline-flex"
                aria-label="Thông báo"
              >
                <Bell className="h-4 w-4" />
              </button>
              <ThemeToggle />

              {/* User menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-full border border-border/60 bg-background py-1 pl-1 pr-2 text-sm transition-colors hover:bg-accent"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 text-xs font-bold text-white">
                    {user.displayName.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden font-medium md:inline">
                    {user.displayName.split(" ")[0]}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                </button>

                {menuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setMenuOpen(false)}
                    />
                    <div className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-border bg-popover shadow-xl">
                      <div className="border-b bg-muted/40 p-3">
                        <div className="font-medium">{user.displayName}</div>
                        <div className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </div>
                        <div className="mt-1 flex items-center gap-1.5">
                          <Badge variant="secondary" className="text-xs">
                            {chineseLevelLabel(user.level)}
                          </Badge>
                          <span className="text-xs font-semibold text-orange-600">
                            {user.xp.toLocaleString()} XP
                          </span>
                        </div>
                      </div>
                      <div className="p-1.5 text-sm">
                        <UserMenuItem href="/profile" icon={User} label="Hồ sơ" onClick={() => setMenuOpen(false)} />
                        <UserMenuItem href="/dashboard" icon={Calendar} label="Dashboard" onClick={() => setMenuOpen(false)} />
                        <UserMenuItem href="/settings" icon={Settings} label="Cài đặt" onClick={() => setMenuOpen(false)} />
                        <UserMenuItem href="/memories" icon={Sparkles} label="AI Memory" onClick={() => setMenuOpen(false)} />
                        <button
                          onClick={() => {
                            if (confirm("Reset toàn bộ tiến độ mock?")) {
                              logout();
                              router.push("/");
                            }
                          }}
                          className="flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left text-destructive transition-colors hover:bg-destructive/10"
                        >
                          <RotateCcw className="h-4 w-4" />
                          Reset dữ liệu
                        </button>
                        <button
                          onClick={() => {
                            logout();
                            router.push("/");
                            setMenuOpen(false);
                          }}
                          className="flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left transition-colors hover:bg-accent"
                        >
                          <LogOut className="h-4 w-4" />
                          Đăng xuất
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              <ThemeToggle />
              <Button variant="ghost" asChild>
                <Link href="/login">Đăng nhập</Link>
              </Button>
              <Button asChild>
                <Link href="/register">Đăng ký</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function UserMenuItem({
  href,
  icon: Icon,
  label,
  onClick,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center gap-2.5 rounded-md px-2 py-2 transition-colors hover:bg-accent"
    >
      <Icon className="h-4 w-4 text-muted-foreground" />
      {label}
    </Link>
  );
}

// Inline import để tránh circular ở Header mà cần Badge
import { Badge } from "@/components/ui/badge";

export function MobileNav() {
  const pathname = usePathname();
  const { user } = useAuth();
  if (!user) return null;
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-border/60 bg-background/95 pb-safe backdrop-blur md:hidden">
      <div className="grid grid-cols-5 px-1.5 py-1.5">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-[10px] font-medium transition-colors",
                active ? "text-primary" : "text-muted-foreground",
              )}
            >
              <Icon className={cn("h-5 w-5", active && "scale-110")} />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
