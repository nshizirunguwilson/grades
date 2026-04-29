// Plain-old diff between two AppStates so the user can preview an
// import before committing to it. Match by name (case-insensitive,
// trimmed) for both subjects and items so reorderings don't read as
// "added + removed".

import type { AppState, Subject, GradeItem } from "./types";

const norm = (s: string) => s.trim().toLowerCase();

export type ItemDiff = {
  name: string;
  status: "added" | "removed" | "changed" | "unchanged";
  before?: GradeItem;
  after?: GradeItem;
  changes?: string[];
};

export type SubjectDiff = {
  name: string;
  status: "added" | "removed" | "changed" | "unchanged";
  items: ItemDiff[];
};

export type StateDiff = {
  studentChanged: boolean;
  schoolChanged: boolean;
  subjects: SubjectDiff[];
  totals: {
    subjectsAdded: number;
    subjectsRemoved: number;
    subjectsChanged: number;
    itemsAdded: number;
    itemsRemoved: number;
    itemsChanged: number;
  };
};

function diffItems(before: GradeItem[], after: GradeItem[]): ItemDiff[] {
  const out: ItemDiff[] = [];
  const beforeMap = new Map(before.map((i) => [norm(i.name), i]));
  const afterMap = new Map(after.map((i) => [norm(i.name), i]));

  // walk after in order so we keep a stable display
  for (const a of after) {
    const b = beforeMap.get(norm(a.name));
    if (!b) {
      out.push({ name: a.name, status: "added", after: a });
      continue;
    }
    const changes: string[] = [];
    if (b.type !== a.type)
      changes.push(`type ${b.type} → ${a.type}`);
    if ((b.weight ?? null) !== (a.weight ?? null))
      changes.push(`weight ${b.weight ?? "—"} → ${a.weight ?? "—"}`);
    if ((b.value ?? null) !== (a.value ?? null))
      changes.push(`mark ${b.value ?? "—"} → ${a.value ?? "—"}`);
    out.push({
      name: a.name,
      status: changes.length > 0 ? "changed" : "unchanged",
      before: b,
      after: a,
      changes: changes.length > 0 ? changes : undefined,
    });
  }
  for (const b of before) {
    if (!afterMap.has(norm(b.name)))
      out.push({ name: b.name, status: "removed", before: b });
  }
  return out;
}

export function diffStates(
  before: AppState,
  after: AppState,
  mode: "replace" | "merge",
): StateDiff {
  const beforeMap = new Map(before.subjects.map((s) => [norm(s.name), s]));
  const afterMap = new Map(after.subjects.map((s) => [norm(s.name), s]));

  const subjectDiffs: SubjectDiff[] = [];

  // After-side first (preserves order from import).
  for (const a of after.subjects) {
    const b = beforeMap.get(norm(a.name));
    if (!b) {
      subjectDiffs.push({
        name: a.name,
        status: "added",
        items: a.items.map((it) => ({
          name: it.name,
          status: "added",
          after: it,
        })),
      });
      continue;
    }
    const items = diffItems(b.items, a.items);
    const changed = items.some((i) => i.status !== "unchanged");
    subjectDiffs.push({
      name: a.name,
      status: changed ? "changed" : "unchanged",
      items,
    });
  }

  // Subjects in before that aren't in after — only "removed" in replace mode.
  if (mode === "replace") {
    for (const b of before.subjects) {
      if (!afterMap.has(norm(b.name))) {
        subjectDiffs.push({
          name: b.name,
          status: "removed",
          items: b.items.map((it) => ({
            name: it.name,
            status: "removed",
            before: it,
          })),
        });
      }
    }
  }

  const totals = {
    subjectsAdded: subjectDiffs.filter((s) => s.status === "added").length,
    subjectsRemoved: subjectDiffs.filter((s) => s.status === "removed").length,
    subjectsChanged: subjectDiffs.filter((s) => s.status === "changed").length,
    itemsAdded: subjectDiffs.reduce(
      (acc, s) => acc + s.items.filter((i) => i.status === "added").length,
      0,
    ),
    itemsRemoved: subjectDiffs.reduce(
      (acc, s) => acc + s.items.filter((i) => i.status === "removed").length,
      0,
    ),
    itemsChanged: subjectDiffs.reduce(
      (acc, s) => acc + s.items.filter((i) => i.status === "changed").length,
      0,
    ),
  };

  return {
    studentChanged:
      (before.student.fullName || "") !== (after.student.fullName || ""),
    schoolChanged:
      (before.student.school || "") !== (after.student.school || ""),
    subjects: subjectDiffs,
    totals,
  };
}

/**
 * Apply an imported state to the current state under a given mode.
 * - replace: returns the imported state directly (caller decides about
 *   preserving student fields if the import left them blank).
 * - merge: keeps current subjects, then walks imported subjects:
 *     • new subject (no name match) → append
 *     • existing subject → merge items by name
 *         - new item → append
 *         - existing item → overwrite type/weight/value with imported
 */
export function mergeStates(
  current: AppState,
  imported: AppState,
): AppState {
  const out: AppState = {
    student: {
      fullName: imported.student.fullName || current.student.fullName,
      school: imported.student.school || current.student.school,
    },
    subjects: current.subjects.map((s) => ({ ...s, items: [...s.items] })),
    forecast: current.forecast,
    showMath: current.showMath,
    printTheme: current.printTheme,
    whatIfBannerDismissed: current.whatIfBannerDismissed,
  };

  for (const incoming of imported.subjects) {
    const target = out.subjects.find(
      (s) => norm(s.name) === norm(incoming.name),
    );
    if (!target) {
      out.subjects.push({
        ...incoming,
        items: incoming.items.map((it) => ({ ...it })),
      });
      continue;
    }
    for (const item of incoming.items) {
      const existing = target.items.find(
        (it) => norm(it.name) === norm(item.name),
      );
      if (!existing) {
        target.items.push({ ...item });
      } else {
        existing.type = item.type;
        existing.weight = item.weight;
        existing.value = item.value;
      }
    }
  }
  return out;
}
