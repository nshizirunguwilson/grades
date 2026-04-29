import type { AppState, StudentInfo } from "./types";

const KEY = "grades:v2";
const LEGACY_KEY = "grades:v1";

const emptyStudent = (): StudentInfo => ({ fullName: "", school: "" });

export function loadState(): AppState | null {
  try {
    const raw =
      localStorage.getItem(KEY) ?? localStorage.getItem(LEGACY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.subjects)) return null;
    return {
      student: {
        fullName: typeof parsed.student?.fullName === "string"
          ? parsed.student.fullName
          : "",
        school: typeof parsed.student?.school === "string"
          ? parsed.student.school
          : "",
      },
      subjects: parsed.subjects,
      forecast: !!parsed.forecast,
      showMath: !!parsed.showMath,
      printTheme: parsed.printTheme === "transcript" ? "transcript" : "report",
      whatIfBannerDismissed: !!parsed.whatIfBannerDismissed,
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

export const blankStudent = emptyStudent;
