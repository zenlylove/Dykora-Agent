"use client";

import { createContext, useContext, useEffect, useState } from "react";

import { cn } from "@/lib/utils";

type Theme = "light" | "dark" | "system";

interface ThemeContextValue {
  theme: Theme;
  setTheme: (t: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "system",
  setTheme: () => {},
});

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
}

export function ThemeProvider({ children, defaultTheme = "system" }: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(defaultTheme);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const root = window.document.documentElement;
    const stored = (typeof localStorage !== "undefined"
      ? localStorage.getItem("dykora-theme")
      : null) as Theme | null;
    const t = stored ?? theme;
    root.classList.remove("light", "dark");
    if (t === "system") {
      const sys = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      root.classList.add(sys);
    } else {
      root.classList.add(t);
    }
  }, [theme]);

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setMounted(true);
    const root = window.document.documentElement;
    setIsDark(root.classList.contains("dark"));
  }, []);

  function toggle() {
    const root = window.document.documentElement;
    const next = isDark ? "light" : "dark";
    root.classList.remove("light", "dark");
    root.classList.add(next);
    setIsDark(!isDark);
    setTheme(next);
    try {
      localStorage.setItem("dykora-theme", next);
    } catch {
      /* noop */
    }
  }

  if (!mounted) {
    return <div className={cn("h-9 w-9", className)} aria-hidden />;
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-md border border-input bg-background text-base shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground",
        className,
      )}
      aria-label="Toggle theme"
    >
      <span>{isDark ? "🌙" : "☀️"}</span>
    </button>
  );
}
