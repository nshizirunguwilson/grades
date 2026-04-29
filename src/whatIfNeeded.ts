// Reverse what-if: given a target overall (per subject) or a target
// cumulative GPA, compute the uniform mark needed on every empty
// assessment to reach it. Two unknowns means infinite solutions, so we
// pin the model: assume all empty items get the same score x.

import type { Subject, GradeItem } from "./types";
import { computeSubjectStats, FA_TARGET, SA_TARGET } from "./calculations";

export type ReverseResult =
  | {
      kind: "ok";
      requiredEach: number; // /100, the same value on each empty item
      emptyItemCount: number;
      totalEmptyWeight: number; // sum of weights, scaled to /100 of subject
    }
  | { kind: "already"; current: number; target: number }
  | { kind: "unreachable"; required: number; max: number }
  | { kind: "impossible"; reason: string };

/**
 * Per-subject solver. Empty (value == null) items take the unknown x.
 * Items with a value are kept fixed.
 *
 * known       = Σ over filled items: (value × weight) / 100
 * emptyWeight = Σ over empty items: weight
 * target      = known + emptyWeight × x / 100
 *  ⇒ x        = (target − known) × 100 / emptyWeight
 */
export function reverseForSubject(
  subject: Subject,
  targetOverall: number,
): ReverseResult {
  if (targetOverall < 0 || targetOverall > 100) {
    return {
      kind: "impossible",
      reason: "Target must be between 0 and 100.",
    };
  }
  if (subject.items.length === 0) {
    return {
      kind: "impossible",
      reason: "This subject has no assessments yet.",
    };
  }

  const stats = computeSubjectStats(subject, false);
  const empties = subject.items.filter((i) => i.value == null);
  const emptyWeight = empties.reduce((acc, i) => acc + (i.weight ?? 0), 0);
  // The known contribution is what's already locked in.
  const known = stats.faTotal + stats.saTotal;
  const current = known; // per-subject overall today
  if (current >= targetOverall) {
    return { kind: "already", current, target: targetOverall };
  }
  if (emptyWeight === 0) {
    return {
      kind: "impossible",
      reason: "No empty assessments left to fill in.",
    };
  }
  const required = ((targetOverall - known) * 100) / emptyWeight;
  if (required > 100) {
    // Even scoring 100 on every empty item won't reach the target.
    const max = known + emptyWeight; // since 100 × emptyWeight / 100 = emptyWeight
    return { kind: "unreachable", required, max };
  }
  return {
    kind: "ok",
    requiredEach: required,
    emptyItemCount: empties.length,
    totalEmptyWeight: emptyWeight,
  };
}

/**
 * Cumulative-GPA solver. Goal: average of subject GPAs ≥ target.
 *
 * Approach: assume all empty assessments across all subjects get the
 * same uniform score x. This collapses the problem to a single
 * unknown. Solve algebraically by binary search over [0, 100], because
 * the relationship is piecewise but monotonic in x.
 *
 * (Some subjects may have no empties; they contribute their fixed GPA.)
 */
export function reverseForCumulative(
  subjects: Subject[],
  targetGpa: number,
): ReverseResult {
  if (targetGpa < 0 || targetGpa > 5) {
    return {
      kind: "impossible",
      reason: "Target GPA must be between 0 and 5.",
    };
  }
  if (subjects.length === 0) {
    return { kind: "impossible", reason: "No subjects to reason about." };
  }

  // Compute current cumulative GPA for the "already-reached" check.
  const currentGpas = subjects
    .map((s) => computeSubjectStats(s, false))
    .filter((s) => s.hasAnyValue)
    .map((s) => s.gpa);
  const currentCumulative =
    currentGpas.length > 0
      ? currentGpas.reduce((a, b) => a + b, 0) / currentGpas.length
      : 0;

  // gpa(x): cumulative GPA assuming every empty mark = x.
  const gpa = (x: number): number => {
    const subjectGpas: number[] = [];
    for (const s of subjects) {
      // Apply x to empties, real values to filled, then run the
      // standard formula. Inline for clarity.
      let faTotal = 0;
      let saTotal = 0;
      let any = false;
      for (const item of s.items) {
        const w = item.weight ?? 0;
        const v = item.value == null ? x : item.value;
        if (item.value != null) any = true;
        const c = (v * w) / 100;
        if (item.type === "FA") faTotal += c;
        else saTotal += c;
      }
      const overall = faTotal + saTotal;
      // Only count subjects that contribute (any real value) OR have
      // empties that we're hypothetically filling. Either way, if a
      // subject has weight, it counts. Match the runtime behaviour:
      // skip subjects with literally nothing entered.
      const hasWeight = s.items.some((it) => (it.weight ?? 0) > 0);
      if (any || hasWeight) {
        subjectGpas.push(overall / 20);
      }
    }
    if (subjectGpas.length === 0) return 0;
    return subjectGpas.reduce((a, b) => a + b, 0) / subjectGpas.length;
  };

  if (currentCumulative >= targetGpa) {
    return {
      kind: "already",
      current: currentCumulative,
      target: targetGpa,
    };
  }

  const totalEmpties = subjects.reduce(
    (acc, s) => acc + s.items.filter((i) => i.value == null).length,
    0,
  );
  const totalEmptyWeight = subjects.reduce(
    (acc, s) =>
      acc +
      s.items
        .filter((i) => i.value == null)
        .reduce((w, i) => w + (i.weight ?? 0), 0),
    0,
  );

  if (totalEmpties === 0) {
    return {
      kind: "impossible",
      reason: "No empty assessments left across any subject.",
    };
  }

  const maxAchievable = gpa(100);
  if (maxAchievable < targetGpa) {
    return {
      kind: "unreachable",
      required: NaN,
      max: maxAchievable,
    };
  }

  // Monotonic in x ⇒ bisect.
  let lo = 0;
  let hi = 100;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (gpa(mid) < targetGpa) lo = mid;
    else hi = mid;
  }
  const x = hi;
  return {
    kind: "ok",
    requiredEach: x,
    emptyItemCount: totalEmpties,
    totalEmptyWeight,
  };
}

// Tiny human-friendly helper for the dialog copy.
export function describeWeights(itemCount: number, totalWeight: number) {
  return `${itemCount} empty item${itemCount === 1 ? "" : "s"} totalling ${totalWeight.toFixed(1)} weight`;
}

export const REVERSE_TARGETS = { FA_TARGET, SA_TARGET };
