import { useEffect, useState } from "react";

export type ThemeMode = "auto" | "light" | "dark";

const KEY = "grades:theme";

function applyTheme(mode: ThemeMode) {
  const root = document.documentElement;
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = mode === "dark" || (mode === "auto" && systemDark);
  root.classList.toggle("dark", isDark);
  // Update the browser theme-color so the address bar matches the surface.
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", isDark ? "#0f0e0a" : "#f7f6f3");
}

function load(): ThemeMode {
  try {
    const v = localStorage.getItem(KEY);
    if (v === "light" || v === "dark" || v === "auto") return v;
  } catch {}
  return "auto";
}

export function useDarkMode(): {
  mode: ThemeMode;
  setMode: (m: ThemeMode) => void;
  isDark: boolean;
} {
  const [mode, setModeState] = useState<ThemeMode>(load);
  const [isDark, setIsDark] = useState<boolean>(() => {
    const m = load();
    if (m === "dark") return true;
    if (m === "light") return false;
    return (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    );
  });

  // Apply on mode change.
  useEffect(() => {
    applyTheme(mode);
    const systemDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;
    setIsDark(mode === "dark" || (mode === "auto" && systemDark));
  }, [mode]);

  // Re-apply on system change while in auto.
  useEffect(() => {
    if (mode !== "auto") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      applyTheme("auto");
      setIsDark(mq.matches);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [mode]);

  const setMode = (m: ThemeMode) => {
    try {
      localStorage.setItem(KEY, m);
    } catch {}
    setModeState(m);
  };

  return { mode, setMode, isDark };
}
