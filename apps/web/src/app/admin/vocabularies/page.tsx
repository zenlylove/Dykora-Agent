"use client";

import Link from "next/link";
import { ArrowLeft, Plus, Save, Volume2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { mockLessonsRaw } from "@/mocks";
import { cn } from "@/lib/utils";

export default function AdminVocabulariesPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <Button asChild variant="ghost" className="mb-4">
        <Link href="/admin/lessons"><ArrowLeft className="h-4 w-4" /> Quay lại Admin</Link>
      </Button>

      <div className="mb-6">
        <h1 className="text-3xl font-bold">Quản lý từ vựng</h1>
        <p className="mt-1 text-muted-foreground">Thêm / sửa từ vựng (mock UI)</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Thêm từ vựng mới</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Bài học</Label>
              <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                {mockLessonsRaw.map((l) => <option key={l.id}>{l.title}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Chữ Hán</Label>
              <Input className="cn-font h-10" placeholder="汉字" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Pinyin</Label>
              <Input className="h-10" placeholder="hàn zì" />
            </div>
            <div className="space-y-2">
              <Label>Nghĩa tiếng Việt</Label>
              <Input className="h-10" placeholder="chữ Hán" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Ví dụ câu (CN)</Label>
            <Textarea placeholder="这是汉字。" rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Pinyin ví dụ</Label>
              <Input placeholder="zhè shì hàn zì." />
            </div>
            <div className="space-y-2">
              <Label>Dịch</Label>
              <Input placeholder="Đây là chữ Hán." />
            </div>
          </div>
          <Button className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600">
            <Save className="h-4 w-4" /> Lưu từ vựng
          </Button>
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Danh sách từ vựng hiện có</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {mockLessonsRaw.flatMap((l) => l.vocabularies).slice(0, 8).map((v) => (
              <div key={v.id} className="flex items-center gap-4 p-3 hover:bg-accent">
                <div className="cn-font flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-xl font-bold text-red-700">
                  {v.hanzi}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium">{v.meaningVi}</div>
                  <div className="text-xs italic text-muted-foreground">{v.pinyin}</div>
                </div>
                <Badge variant="outline">{v.lessonId}</Badge>
                <Button variant="ghost" size="icon">
                  <Volume2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

void Plus; void cn(" ", " ");
