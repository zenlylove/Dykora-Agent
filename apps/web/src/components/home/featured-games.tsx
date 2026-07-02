"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { GameCard } from "@/components/games/game-card";
import { useGames } from "@/hooks/use-games";

export function FeaturedGames() {
  const { games, loading } = useGames();

  if (loading) {
    return (
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-48 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  const featured = games.filter((g) => g.isRecommended).slice(0, 3);

  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {featured.map((g) => (
        <GameCard key={g.id} game={g} />
      ))}
      <Link
        href="/games"
        className="group flex items-center justify-center rounded-xl border-2 border-dashed border-border bg-card/30 p-8 text-sm font-medium text-muted-foreground transition-all hover:border-primary hover:text-primary"
      >
        Khám phá 6 game
        <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
      </Link>
    </div>
  );
}