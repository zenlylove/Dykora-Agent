import type { Metadata } from "next";
import { Inter } from "next/font/google";

import { Header, MobileNav } from "@/components/layout/header";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthGuard } from "@/components/auth-guard";

import "./globals.css";

const inter = Inter({ subsets: ["latin", "vietnamese"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Dykora — AI gia sư tiếng Trung cho người Việt",
  description:
    "Nền tảng học tiếng Trung cho người Việt với AI gia sư cá nhân hoá, game luyện tập, và hệ thống bài học HSK1-HSK6.",
  keywords: ["tiếng Trung", "học tiếng Trung", "HSK", "AI tutor", "Dykora"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider defaultTheme="system">
          <AuthGuard>
            <div className="flex min-h-screen flex-col">
              <Header />
              <main className="flex-1 pb-16 md:pb-0">{children}</main>
              <MobileNav />
            </div>
          </AuthGuard>
        </ThemeProvider>
      </body>
    </html>
  );
}
