import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Brain,
  Gamepad2,
  GraduationCap,
  MessageCircle,
  Sparkles,
  Star,
  Trophy,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { mockHomeStats } from "@/mocks";
import { LessonCard } from "@/components/lesson/lesson-card";
import { FeaturedGames } from "@/components/home/featured-games";
import { FeaturedLessons } from "@/components/home/featured-lessons";

export default function HomePage() {
  return (
    <div className="overflow-hidden">
      {/* ===================== HERO ===================== */}
      <section className="relative">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -left-1/4 top-0 h-[500px] w-[500px] rounded-full bg-gradient-to-r from-red-400/30 to-pink-400/20 blur-3xl" />
          <div className="absolute -right-1/4 top-1/4 h-[500px] w-[500px] rounded-full bg-gradient-to-r from-yellow-400/30 to-orange-400/20 blur-3xl" />
          <div className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-cyan-300/10 to-purple-400/10 blur-3xl" />
        </div>

        <div className="container mx-auto grid items-center gap-12 px-4 py-16 md:grid-cols-2 md:py-24 lg:gap-20">
          <div className="space-y-7">
            <Badge variant="outline" className="border-primary/30 bg-primary/5 text-primary">
              <Sparkles className="mr-1.5 h-3 w-3" />
              AI gia sư tiếng Trung cho người Việt
            </Badge>
            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight md:text-6xl lg:text-7xl">
              Học tiếng Trung
              <br />
              <span className="bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 bg-clip-text text-transparent">
                thông minh hơn
              </span>
              <br />
              cùng Dykora
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground">
              AI gia sư cá nhân hoá lộ trình, ghi nhớ lỗi sai, nhắc lại đúng lúc.
              Học từ vựng, ngữ pháp HSK1 → HSK6, chơi game và trò chuyện với AI — tất cả trong một nền tảng.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600">
                <Link href="/register">
                  Bắt đầu miễn phí <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/ai-tutor">
                  <MessageCircle className="h-4 w-4" /> Hỏi AI ngay
                </Link>
              </Button>
            </div>

            {/* Social proof */}
            <div className="flex flex-wrap items-center gap-6 pt-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-1.5">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-background bg-gradient-to-br from-pink-400 to-rose-500 text-[10px] font-bold text-white"
                    >
                      {String.fromCharCode(64 + i)}
                    </div>
                  ))}
                </div>
                <span>
                  <strong className="text-foreground">{mockHomeStats.activeLearners.toLocaleString()}</strong>{" "}
                  học viên
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className="ml-1">4.9/5</span>
              </div>
            </div>
          </div>

          {/* Decorative card */}
          <div className="relative">
            <div className="cn-font absolute -top-8 -right-8 flex h-20 w-20 rotate-12 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500 to-rose-500 text-3xl font-bold text-white shadow-xl">
              你好
            </div>
            <div className="cn-font absolute -bottom-6 -left-6 flex h-20 w-20 -rotate-12 items-center justify-center rounded-2xl bg-gradient-to-br from-yellow-400 to-orange-500 text-3xl font-bold text-white shadow-xl">
              谢谢
            </div>
            <Card className="relative border-2 shadow-2xl">
              <CardHeader className="bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 dark:from-red-950/30 dark:via-orange-950/30 dark:to-yellow-950/30">
                <div className="flex items-center justify-between">
                  <Badge className="bg-gradient-to-r from-red-500 to-orange-500 text-white">BÀI 1</Badge>
                  <div className="flex items-center gap-1 text-xs">
                    <Trophy className="h-3.5 w-3.5 text-yellow-500" />
                    <span className="font-semibold">+50 XP</span>
                  </div>
                </div>
                <CardTitle className="cn-font mt-3 text-2xl">Chào hỏi cơ bản</CardTitle>
                <CardDescription>Học 你好, 谢谢, 再见</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 pt-6">
                <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
                  <div className="cn-font text-3xl font-bold text-red-600">你好</div>
                  <div className="flex-1">
                    <div className="text-sm italic text-muted-foreground">nǐ hǎo</div>
                    <div className="text-sm font-medium">xin chào</div>
                  </div>
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                    <BookOpen className="h-4 w-4 text-primary" />
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
                  <div className="cn-font text-3xl font-bold text-yellow-600">谢谢</div>
                  <div className="flex-1">
                    <div className="text-sm italic text-muted-foreground">xièxie</div>
                    <div className="text-sm font-medium">cảm ơn</div>
                  </div>
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                    <BookOpen className="h-4 w-4 text-primary" />
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
                  <div className="cn-font text-3xl font-bold text-emerald-600">再见</div>
                  <div className="flex-1">
                    <div className="text-sm italic text-muted-foreground">zàijiàn</div>
                    <div className="text-sm font-medium">tạm biệt</div>
                  </div>
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                    <BookOpen className="h-4 w-4 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ===================== STATS BAND ===================== */}
      <section className="border-y bg-muted/30 py-10">
        <div className="container mx-auto grid grid-cols-2 gap-8 px-4 md:grid-cols-4">
          <StatBlock label="Bài học" value={mockHomeStats.totalLessons} suffix="+" />
          <StatBlock label="Từ vựng" value={mockHomeStats.totalWords} suffix="+" />
          <StatBlock label="Trò chơi" value={mockHomeStats.totalGames} />
          <StatBlock label="AI trả lời" value={mockHomeStats.aiQuestionsAnswered} suffix="+" />
        </div>
      </section>

      {/* ===================== 3 ĐIỂM MẠNH ===================== */}
      <section className="container mx-auto px-4 py-20 md:py-28">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold md:text-4xl">Học không chỉ là nhớ</h2>
          <p className="mt-3 text-muted-foreground">
            3 cách Dykora giúp bạn tiến bộ mỗi ngày
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          <PillarCard
            icon={BookOpen}
            gradient="from-red-500 to-rose-500"
            title="Học theo bài"
            description="Lộ trình HSK1 → HSK6 với từ vựng, ngữ pháp, ví dụ, quiz. Mở khoá từng bài, tích luỹ XP."
            href="/lessons"
            label="Khám phá bài học"
          />
          <PillarCard
            icon={MessageCircle}
            gradient="from-cyan-500 to-blue-500"
            title="Hỏi AI gia sư"
            description="Trò chuyện với AI hiểu context bài học. Giải thích, tạo quiz, sửa lỗi sai — như một gia sư thật."
            href="/ai-tutor"
            label="Hỏi AI ngay"
          />
          <PillarCard
            icon={Gamepad2}
            gradient="from-purple-500 to-pink-500"
            title="Chơi game nhận XP"
            description="Flashcard, Matching, Listening, Pinyin typing... 6 game hấp dẫn, vừa chơi vừa học."
            href="/games"
            label="Vào game"
          />
        </div>
      </section>

      {/* ===================== FEATURED LESSONS ===================== */}
      <section className="container mx-auto px-4 pb-20">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-bold">Bài học nổi bật</h2>
            <p className="mt-2 text-muted-foreground">
              Bắt đầu ngay với những bài phổ biến nhất
            </p>
          </div>
          <Button asChild variant="ghost">
            <Link href="/lessons">
              Xem tất cả <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        <FeaturedLessons />
      </section>

      {/* ===================== FEATURED GAMES ===================== */}
      <section className="bg-gradient-to-b from-muted/30 to-background py-20">
        <div className="container mx-auto px-4">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="text-3xl font-bold">Game để giải trí & học</h2>
              <p className="mt-2 text-muted-foreground">
                6 trò chơi cho mọi phong cách học
              </p>
            </div>
            <Button asChild variant="ghost">
              <Link href="/games">
                Xem tất cả <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <FeaturedGames />
        </div>
      </section>

      {/* ===================== AI PREVIEW ===================== */}
      <section className="container mx-auto px-4 py-20">
        <Card className="overflow-hidden border-2 bg-gradient-to-br from-cyan-50 via-blue-50 to-indigo-50 dark:from-cyan-950/30 dark:via-blue-950/30 dark:to-indigo-950/30">
          <div className="grid md:grid-cols-2">
            <div className="space-y-6 p-8 md:p-12">
              <Badge className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white">
                <Brain className="mr-1 h-3 w-3" /> AI Tutor
              </Badge>
              <h2 className="text-3xl font-bold">
                AI không chỉ trả lời — AI <em className="text-primary">dạy</em>
              </h2>
              <ul className="space-y-3 text-sm text-muted-foreground">
                {[
                  "Tra cứu bài học + ví dụ thực tế",
                  "Tự động tạo quiz theo level của bạn",
                  "Sửa lỗi sai & ghi nhớ để lần sau không lặp lại",
                  "Gợi ý bài tiếp theo dựa trên tiến độ",
                ].map((s) => (
                  <li key={s} className="flex items-center gap-2">
                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white">
                      <span className="text-[10px]">✓</span>
                    </div>
                    {s}
                  </li>
                ))}
              </ul>
              <Button asChild size="lg">
                <Link href="/ai-tutor">
                  Thử chat với AI <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="relative min-h-[280px] p-8 md:p-12">
              <div className="space-y-4">
                <div className="flex justify-end">
                  <div className="max-w-[80%] rounded-2xl bg-primary px-4 py-2.5 text-sm text-primary-foreground shadow">
                    Giải thích từ 你好 giúp mình
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 text-xs font-bold text-white">
                    AI
                  </div>
                  <div className="rounded-2xl bg-card px-4 py-3 text-sm shadow">
                    <p className="cn-font text-base font-semibold">你好 / nǐ hǎo</p>
                    <p className="mt-1">Nghĩa là "xin chào" — câu chào phổ biến nhất trong tiếng Trung.</p>
                    <p className="cn-font mt-2 text-sm">
                      例: 你好！我是明。<br />
                      <span className="text-xs italic text-muted-foreground">(Nǐ hǎo! Wǒ shì Míng.)</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </section>

      {/* ===================== CTA ===================== */}
      <section className="container mx-auto px-4 pb-20">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 p-10 text-center text-white shadow-2xl md:p-16">
          <div className="mx-auto max-w-2xl space-y-5">
            <GraduationCap className="mx-auto h-12 w-12" />
            <h2 className="text-3xl font-bold md:text-4xl">Sẵn sàng nói tiếng Trung?</h2>
            <p className="text-lg opacity-90">
              Tham gia cùng hàng nghìn học viên đang học mỗi ngày với Dykora
            </p>
            <Button asChild size="lg" variant="secondary" className="bg-white text-orange-600 hover:bg-white/90">
              <Link href="/register">
                Bắt đầu miễn phí <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ===================== FOOTER ===================== */}
      <footer className="border-t bg-muted/20 py-12">
        <div className="container mx-auto grid gap-8 px-4 md:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-red-500 to-orange-500 text-sm font-bold text-white">
                你
              </div>
              <span className="text-lg font-bold">Dykora</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              AI gia sư tiếng Trung cho người Việt.
            </p>
          </div>
          <FooterCol title="Học tập" links={[
            { href: "/lessons", label: "Bài học" },
            { href: "/games", label: "Game" },
            { href: "/review", label: "Ôn tập" },
            { href: "/dashboard", label: "Dashboard" },
          ]} />
          <FooterCol title="AI" links={[
            { href: "/ai-tutor", label: "AI Tutor" },
            { href: "/memories", label: "Memory" },
          ]} />
          <FooterCol title="Tài khoản" links={[
            { href: "/profile", label: "Hồ sơ" },
            { href: "/settings", label: "Cài đặt" },
            { href: "/login", label: "Đăng nhập" },
            { href: "/register", label: "Đăng ký" },
          ]} />
        </div>
        <div className="container mx-auto mt-10 border-t pt-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Dykora Agent — Built with Next.js + Tailwind + AI.
        </div>
      </footer>
    </div>
  );
}

function StatBlock({ label, value, suffix }: { label: string; value: number; suffix?: string }) {
  return (
    <div className="text-center md:text-left">
      <div className="bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-3xl font-extrabold text-transparent md:text-4xl">
        {value.toLocaleString()}{suffix}
      </div>
      <div className="mt-1 text-sm text-muted-foreground">{label}</div>
    </div>
  );
}

function PillarCard({
  icon: Icon,
  gradient,
  title,
  description,
  href,
  label,
}: {
  icon: React.ComponentType<{ className?: string }>;
  gradient: string;
  title: string;
  description: string;
  href: string;
  label: string;
}) {
  return (
    <Card className="group transition-all hover:-translate-y-1 hover:shadow-2xl">
      <CardHeader>
        <div className={`mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} text-white shadow-lg`}>
          <Icon className="h-6 w-6" />
        </div>
        <CardTitle className="text-xl">{title}</CardTitle>
        <CardDescription className="text-sm leading-relaxed">{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild variant="ghost" className="px-0 group-hover:translate-x-1 transition-transform">
          <Link href={href}>
            {label} <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold">{title}</h3>
      <ul className="space-y-2 text-sm text-muted-foreground">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="transition-colors hover:text-primary">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Avoid unused warning for Users icon
void Users;