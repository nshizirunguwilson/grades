import type { GradeItem, Subject } from "./types";

export const FA_TARGET = 60;
export const SA_TARGET = 40;

export type SubjectStats = {
  faWeightSum: number;
  saWeightSum: number;
  faTotal: number; // /60 (weighted contribution from FA items)
  saTotal: number; // /40 (weighted contribution from SA items)
  overall: number; // /100
  gpa: number; // /5 (linear: overall / 20)
  faComplete: boolean;
  saComplete: boolean;
  weightsValid: boolean;
  hasAnyValue: boolean;
  // counts of items contributing to totals (with effective values)
  effectiveFaCount: number;
  effectiveSaCount: number;
};

function pickValue(item: GradeItem, forecast: boolean): number | null {
  // In forecast mode, the hypothetical mark always wins — that's the whole
  // point of "what-if". When forecast is off, only the real value counts.
  if (forecast && item.whatIf != null) return item.whatIf;
  return item.value;
}

export function computeSubjectStats(
  subject: Subject,
  forecast: boolean,
): SubjectStats {
  let faWeightSum = 0;
  let saWeightSum = 0;
  let faTotal = 0;
  let saTotal = 0;
  let effectiveFaCount = 0;
  let effectiveSaCount = 0;
  let hasAnyValue = false;

  for (const item of subject.items) {
    const w = item.weight ?? 0;
    if (item.type === "FA") faWeightSum += w;
    else saWeightSum += w;

    const v = pickValue(item, forecast);
    if (v == null || w == null) continue;
    hasAnyValue = true;
    const contribution = (v * w) / 100;
    if (item.type === "FA") {
      faTotal += contribution;
      effectiveFaCount++;
    } else {
      saTotal += contribution;
      effectiveSaCount++;
    }
  }

  const overall = faTotal + saTotal;
  const gpa = overall / 20;

  return {
    faWeightSum,
    saWeightSum,
    faTotal,
    saTotal,
    overall,
    gpa,
    faComplete: roughlyEqual(faWeightSum, FA_TARGET),
    saComplete: roughlyEqual(saWeightSum, SA_TARGET),
    weightsValid:
      roughlyEqual(faWeightSum, FA_TARGET) &&
      roughlyEqual(saWeightSum, SA_TARGET),
    hasAnyValue,
    effectiveFaCount,
    effectiveSaCount,
  };
}

export function computeOverallGpa(
  subjects: Subject[],
  forecast: boolean,
): { gpa: number | null; counted: number } {
  const valid = subjects
    .map((s) => computeSubjectStats(s, forecast))
    .filter((s) => s.hasAnyValue);
  if (valid.length === 0) return { gpa: null, counted: 0 };
  const sum = valid.reduce((acc, s) => acc + s.gpa, 0);
  return { gpa: sum / valid.length, counted: valid.length };
}

export function roughlyEqual(a: number, b: number, eps = 0.001): boolean {
  return Math.abs(a - b) < eps;
}

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function fmt(n: number, digits = 2): string {
  return n.toFixed(digits);
}
