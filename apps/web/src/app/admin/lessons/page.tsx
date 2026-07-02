"use client";

import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Brain,
  GraduationCap,
  Plus,
  Settings,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { mockLessons, mockLessonsRaw } from "@/mocks";
import { cn, statusColor, statusLabel, chineseLevelLabel, statusLabel as _ } from "@/lib/utils";

export default function AdminLessonsPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <Button asChild variant="ghost" className="mb-4">
        <Link href="/"><ArrowLeft className="h-4 w-4" /> Về trang chủ</Link>
      </Button>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-3xl font-bold">
            <Settings className="h-7 w-7" />
            Admin — Bài học
          </h1>
          <p className="mt-1 text-muted-foreground">
            Quản lý bài học mock. Phiên bản sau sẽ kết nối FastAPI.
          </p>
        </div>
        <Button className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600">
          <Plus className="h-4 w-4" /> Tạo bài học
        </Button>
      </div>

      <div className="mb-4 grid grid-cols-3 gap-3">
        <AdminStat icon={BookOpen} label="Tổng bài" value={mockLessonsRaw.length} gradient="from-cyan-400 to-blue-500" />
        <AdminStat icon={Sparkles} label="Đã publish" value={mockLessonsRaw.filter((l) => l.isPublished).length} gradient="from-emerald-400 to-green-500" />
        <AdminStat icon={Brain} label="Tổng từ vựng" value={mockLessonsRaw.reduce((acc, l) => acc + l.vocabularies.length, 0)} gradient="from-purple-400 to-pink-500" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Danh sách bài học</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {mockLessonsRaw.map((l) => (
              <div key={l.id} className="flex items-center gap-4 p-4 hover:bg-accent">
                <div className={cn("cn-font flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-xl font-bold text-white shadow", "from-red-400 to-rose-500")}>
                  {l.vocabularies[0]?.hanzi ?? "学"}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <div className="font-medium">{l.title}</div>
                    <Badge variant="secondary" className="text-xs">{chineseLevelLabel(l.level)}</Badge>
                    <Badge variant="outline" className={cn("text-xs", statusColor(l.status))}>
                      {statusLabel(l.status)}
                    </Badge>
                    {l.isPublished ? null : <Badge variant="outline" className="text-xs bg-amber-100">Draft</Badge>}
                  </div>
                  <div className="mt-0.5 text-xs text-muted-foreground">
                    /{l.slug} • {l.vocabularies.length} từ • {l.grammarPoints.length} ngữ pháp • {l.quizzes.length} quiz
                  </div>
                </div>
                <Button asChild variant="ghost" size="sm">
                  <Link href={`/lessons/${l.id}`}>Xem</Link>
                </Button>
                <Button variant="ghost" size="icon" className="text-destructive">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Link href="/admin/vocabularies">
          <Card className="cursor-pointer transition-all hover:shadow-md">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white">
                📖
              </div>
              <div>
                <div className="font-semibold">Quản lý từ vựng</div>
                <div className="text-xs text-muted-foreground">Bulk import / export CSV</div>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/admin/quizzes">
          <Card className="cursor-pointer transition-all hover:shadow-md">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-400 to-pink-500 text-white">
                📝
              </div>
              <div>
                <div className="font-semibold">Quản lý quiz</div>
                <div className="text-xs text-muted-foreground">Trắc nghiệm / Typing / Nghe</div>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Card className="opacity-50">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-slate-400 to-slate-500 text-white">
              👥
            </div>
            <div>
              <div className="font-semibold">Quản lý user</div>
              <div className="text-xs text-muted-foreground">Sắp có</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function AdminStat({
  icon: Icon,
  label,
  value,
  gradient,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  gradient: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 p-4">
        <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br text-white shadow", gradient)}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <div className="text-xs text-muted-foreground">{label}</div>
          <div className="text-2xl font-bold">{value}</div>
        </div>
      </CardContent>
    </Card>
  );
}

void Users; void GraduationCap; void _;
