"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Filter,
  Flame,
  Loader2,
  Sparkles,
  Star,
  Trophy,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GameCard } from "@/components/games/game-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGames } from "@/hooks/use-games";
import { cn } from "@/lib/utils";
import type { Game } from "@/types";

const FILTERS = [
  { value: "all", label: "Tất cả", emoji: "🎯" },
  { value: "recommended", label: "Đề xuất", emoji: "⭐" },
  { value: "easy", label: "Dễ", emoji: "🌱" },
  { value: "medium", label: "Trung bình", emoji: "🔥" },
  { value: "hard", label: "Khó", emoji: "💪" },
];

export default function GamesHubPage() {
  const { games, loading } = useGames();
  const [filter, setFilter] = useState("all");

  if (loading) {
    return (
      <div className="container mx-auto grid gap-4 px-4 py-8 md:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-64 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  const filtered = filterGames(games, filter);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero */}
      <div className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-purple-500 via-pink-500 to-rose-500 p-8 text-white shadow-2xl md:p-12">
        <div className="absolute -top-12 -right-12 h-48 w-48 rounded-full bg-white/15 blur-3xl" />
        <div className="absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-yellow-300/30 blur-3xl" />
        <div className="relative grid items-center gap-6 md:grid-cols-2">
          <div>
            <Badge className="bg-white/20 text-white backdrop-blur">
              <Sparkles className="mr-1 h-3 w-3" />
              GAMIFIED LEARNING
            </Badge>
            <h1 className="mt-3 text-3xl font-bold md:text-5xl">
              Trung tâm trò chơi
            </h1>
            <p className="mt-3 max-w-lg text-white/95">
              6 game hấp dẫn — vừa giải trí vừa học. Cộng XP, giữ streak, mở khoá thành tích!
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {games.slice(0, 6).map((g) => (
              <Link
                key={g.id}
                href={`/games/${g.slug}`}
                className={cn(
                  "flex aspect-square items-center justify-center rounded-2xl bg-white/15 text-4xl backdrop-blur transition-all hover:scale-110 hover:bg-white/25",
                )}
              >
                {g.glyph}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatBox icon={Trophy} label="Game đã chơi" value={games.reduce((acc, g) => acc + g.totalPlays, 0)} />
        <StatBox icon={Sparkles} label="Tổng XP" value={games.reduce((acc, g) => acc + g.rewardXp * g.totalPlays, 0)} />
        <StatBox icon={Star} label="Điểm cao" value={Math.max(0, ...games.map((g) => g.bestScore ?? 0))} />
        <StatBox icon={Flame} label="Đang hot" value={games.filter((g) => g.isRecommended).length} />
      </div>

      {/* Filter */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <Filter className="h-3 w-3" /> Lọc
        </div>
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-medium transition-all",
              filter === f.value
                ? "bg-primary text-primary-foreground shadow"
                : "bg-muted text-muted-foreground hover:bg-muted/70",
            )}
          >
            <span className="mr-1">{f.emoji}</span>
            {f.label}
          </button>
        ))}
      </div>

      {/* Game grid */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((g) => (
          <GameCard key={g.id} game={g} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-xl border border-dashed py-16 text-center">
          <div className="text-5xl">🔎</div>
          <p className="mt-2 text-sm text-muted-foreground">Không có game nào.</p>
        </div>
      )}
    </div>
  );
}

function filterGames(games: Game[], filter: string): Game[] {
  if (filter === "all") return games;
  if (filter === "recommended") return games.filter((g) => g.isRecommended);
  return games.filter((g) => g.difficulty === filter);
}

function StatBox({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 p-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-purple-400 to-pink-500 text-white shadow">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <div className="text-xs text-muted-foreground">{label}</div>
          <div className="text-xl font-bold">{value.toLocaleString()}</div>
        </div>
      </CardContent>
    </Card>
  );
}

void Loader2;
