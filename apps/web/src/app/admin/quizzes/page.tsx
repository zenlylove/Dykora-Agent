"use client";

import Link from "next/link";
import { ArrowLeft, Plus, Save, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { mockLessonsRaw } from "@/mocks";
import { cn } from "@/lib/utils";

export default function AdminQuizzesPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <Button asChild variant="ghost" className="mb-4">
        <Link href="/admin/lessons"><ArrowLeft className="h-4 w-4" /> Quay lại Admin</Link>
      </Button>

      <div className="mb-6">
        <h1 className="text-3xl font-bold">Quản lý Quiz</h1>
        <p className="mt-1 text-muted-foreground">Tạo câu hỏi trắc nghiệm, điền, nghe</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Thêm câu hỏi mới</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-2">
              <Label>Bài học</Label>
              <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                {mockLessonsRaw.map((l) => <option key={l.id}>{l.title}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Loại câu hỏi</Label>
              <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option>multiple_choice</option>
                <option>typing</option>
                <option>listening</option>
                <option>matching</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Độ khó</Label>
              <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option>easy</option>
                <option>medium</option>
                <option>hard</option>
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Câu hỏi</Label>
            <Textarea placeholder="'你好' có nghĩa là gì?" rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2"><Label>Đáp án A</Label><Input placeholder="xin chào" /></div>
            <div className="space-y-2"><Label>Đáp án B</Label><Input placeholder="cảm ơn" /></div>
            <div className="space-y-2"><Label>Đáp án C</Label><Input placeholder="tạm biệt" /></div>
            <div className="space-y-2"><Label>Đáp án D</Label><Input placeholder="xin lỗi" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Đáp án đúng</Label>
              <Input placeholder="A" />
            </div>
            <div className="space-y-2">
              <Label>Giải thích</Label>
              <Input placeholder="你好 / nǐ hǎo / xin chào" />
            </div>
          </div>
          <Button className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
            <Sparkles className="h-4 w-4" /> Lưu câu hỏi
          </Button>
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Quiz hiện có ({mockLessonsRaw.reduce((acc, l) => acc + l.quizzes.length, 0)})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {mockLessonsRaw.flatMap((l) => l.quizzes.map((q) => ({ ...q, lessonTitle: l.title }))).slice(0, 6).map((q) => (
              <div key={q.id} className="p-4 hover:bg-accent">
                <div className="flex items-start gap-2">
                  <Badge variant="secondary" className="text-xs">{q.type}</Badge>
                  <Badge variant="outline" className={cn(
                    "text-xs",
                    q.difficulty === "easy" && "bg-emerald-100",
                    q.difficulty === "medium" && "bg-amber-100",
                    q.difficulty === "hard" && "bg-red-100",
                  )}>
                    {q.difficulty}
                  </Badge>
                  <span className="text-xs text-muted-foreground">{q.lessonTitle}</span>
                </div>
                <div className="mt-2 text-sm font-medium">{q.question}</div>
                <div className="mt-1 text-xs text-muted-foreground">
                  Đáp án: <strong className="text-emerald-600">{q.correctAnswer}</strong>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

void Plus; void Save;
