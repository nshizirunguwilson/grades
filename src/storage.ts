import type { AppState } from "./types";

const KEY = "grades:v1";

export function loadState(): AppState | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.subjects)) return null;
    return {
      subjects: parsed.subjects,
      forecast: !!parsed.forecast,
    };
  } catch {
    return null;
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}
