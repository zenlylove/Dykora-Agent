"use client";

import Link from "next/link";
import { ArrowRight, Gamepad2, Star, Trophy } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Game } from "@/types";
import { cn } from "@/lib/utils";

interface Props {
  game: Game;
  variant?: "default" | "compact";
}

const difficultyLabel: Record<Game["difficulty"], string> = {
  easy: "Dễ",
  medium: "Trung bình",
  hard: "Khó",
};

const difficultyColor: Record<Game["difficulty"], string> = {
  easy: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  medium: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  hard: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
};

export function GameCard({ game, variant = "default" }: Props) {
  if (variant === "compact") {
    return (
      <Link href={`/games/${game.slug}`} className="block">
        <Card className="flex items-center gap-3 p-3 transition-all hover:shadow-lg">
          <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-2xl text-white shadow", game.iconColor)}>
            <span>{game.glyph}</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-semibold">{game.title}</div>
            <div className="line-clamp-1 text-xs text-muted-foreground">
              {game.description}
            </div>
          </div>
          <div className="text-right text-xs">
            <div className="font-semibold text-orange-600">+{game.rewardXp} XP</div>
          </div>
        </Card>
      </Link>
    );
  }

  return (
    <Link href={`/games/${game.slug}`} className="group block h-full">
      <Card className="relative h-full overflow-hidden transition-all group-hover:-translate-y-1 group-hover:shadow-2xl">
        {/* Decorative blob */}
        <div className={cn("absolute -right-12 -top-12 h-32 w-32 rounded-full bg-gradient-to-br opacity-30 blur-2xl transition-all group-hover:opacity-50 group-hover:scale-150", game.iconColor)} />

        <CardContent className="relative space-y-4 p-5">
          <div className="flex items-start justify-between">
            <div className={cn("flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br text-3xl text-white shadow-lg", game.iconColor)}>
              {game.glyph}
            </div>
            {game.isRecommended && (
              <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white">
                <Star className="mr-1 h-3 w-3 fill-white" />
                Hot
              </Badge>
            )}
          </div>

          <div>
            <h3 className="text-lg font-bold leading-tight">{game.title}</h3>
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
              {game.description}
            </p>
          </div>

          <div className="flex items-center justify-between border-t pt-3">
            <Badge variant="outline" className={cn("font-normal", difficultyColor[game.difficulty])}>
              {difficultyLabel[game.difficulty]}
            </Badge>
            <div className="flex items-center gap-1 text-xs font-semibold text-orange-600">
              <Trophy className="h-3.5 w-3.5" />
              +{game.rewardXp} XP
            </div>
          </div>

          {game.totalPlays > 0 && (
            <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
              <Gamepad2 className="h-3 w-3" />
              Đã chơi {game.totalPlays} lần • Best: {game.bestScore}
            </div>
          )}

          <div className="flex items-center justify-between border-t pt-3 text-xs">
            <span className="text-muted-foreground">~{game.estimatedMinutes} phút</span>
            <span className="inline-flex items-center gap-1 font-medium text-primary transition-all group-hover:translate-x-1">
              Chơi ngay <ArrowRight className="h-3 w-3" />
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}