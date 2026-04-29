import { useState, useMemo } from "react";
import type { Subject } from "../types";
import {
  reverseForSubject,
  reverseForCumulative,
  type ReverseResult,
} from "../whatIfNeeded";
import { fmt } from "../calculations";
import { Modal } from "./Modal";

type Mode = "subject" | "cumulative";

type Props = {
  open: boolean;
  onClose: () => void;
  subjects: Subject[];
};

export function ReverseWhatIfDialog({ open, onClose, subjects }: Props) {
  const [mode, setMode] = useState<Mode>("cumulative");
  const [subjectId, setSubjectId] = useState<string>(
    subjects[0]?.id ?? "",
  );
  const [targetOverall, setTargetOverall] = useState<number>(80);
  const [targetGpa, setTargetGpa] = useState<number>(4);

  const result: ReverseResult = useMemo(() => {
    if (mode === "subject") {
      const subj = subjects.find((s) => s.id === subjectId);
      if (!subj)
        return { kind: "impossible", reason: "Pick a subject above." };
      return reverseForSubject(subj, targetOverall);
    }
    return reverseForCumulative(subjects, targetGpa);
  }, [mode, subjects, subjectId, targetOverall, targetGpa]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="What do I need?"
      subtitle="Pick a goal and we'll compute the uniform mark you need on each remaining empty assessment to reach it."
      footer={
        <button type="button" onClick={onClose} className="btn-primary">
          Done
        </button>
      }
    >
      <div className="flex flex-col gap-5">
        {/* Mode picker */}
        <div className="inline-flex bg-ink-100 dark:bg-ink-700 rounded-md p-0.5 text-[13px] font-medium self-start">
          <button
            type="button"
            onClick={() => setMode("cumulative")}
            className={`px-3 py-1.5 rounded transition-colors ${
              mode === "cumulative"
                ? "bg-white dark:bg-ink-900 text-ink-900 dark:text-ink-50 shadow-soft"
                : "text-ink-500 dark:text-ink-300"
            }`}
          >
            Cumulative GPA
          </button>
          <button
            type="button"
            onClick={() => setMode("subject")}
            className={`px-3 py-1.5 rounded transition-colors ${
              mode === "subject"
                ? "bg-white dark:bg-ink-900 text-ink-900 dark:text-ink-50 shadow-soft"
                : "text-ink-500 dark:text-ink-300"
            }`}
          >
            One subject
          </button>
        </div>

        {/* Inputs */}
        {mode === "cumulative" ? (
          <div className="flex items-end gap-4 flex-wrap">
            <label className="flex flex-col gap-1">
              <span className="stat-label">Target GPA</span>
              <input
                type="number"
                min={0}
                max={5}
                step={0.05}
                value={targetGpa}
                onChange={(e) => setTargetGpa(Number(e.target.value))}
                className="field-pill w-32 text-lg font-serif"
              />
            </label>
            <span className="text-[13px] text-ink-500 dark:text-ink-400 pb-2">
              out of 5, across all subjects
            </span>
          </div>
        ) : (
          <div className="flex items-end gap-4 flex-wrap">
            <label className="flex flex-col gap-1">
              <span className="stat-label">Subject</span>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="field-pill min-w-[220px]"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name?.trim() || "Untitled"}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="stat-label">Target overall</span>
              <input
                type="number"
                min={0}
                max={100}
                step={0.5}
                value={targetOverall}
                onChange={(e) => setTargetOverall(Number(e.target.value))}
                className="field-pill w-28 text-lg font-serif"
              />
            </label>
            <span className="text-[13px] text-ink-500 dark:text-ink-400 pb-2">
              out of 100
            </span>
          </div>
        )}

        {/* Result */}
        <div className="mt-1 rounded-xl border border-ink-200 dark:border-ink-700 p-5 bg-ink-50 dark:bg-ink-900">
          <ResultBlock result={result} mode={mode} />
        </div>

        <p className="text-[12px] text-ink-400 dark:text-ink-500 leading-relaxed">
          The model assumes every empty assessment scores the same value.
          If you'd score differently across them, the average just has to
          land on the number shown.
        </p>
      </div>
    </Modal>
  );
}

function ResultBlock({
  result,
  mode,
}: {
  result: ReverseResult;
  mode: Mode;
}) {
  if (result.kind === "already") {
    return (
      <p className="text-[14px] text-emerald-700 dark:text-emerald-400 leading-relaxed">
        <span className="font-semibold">You're already there.</span> Your
        current{" "}
        {mode === "cumulative" ? "GPA is " : "overall is "}
        <span className="font-serif text-xl text-ink-900 dark:text-ink-50">
          {fmt(result.current, 2)}
        </span>{" "}
        — past the target of {fmt(result.target, 2)}.
      </p>
    );
  }
  if (result.kind === "unreachable") {
    return (
      <div className="text-[14px] text-amber-800 dark:text-amber-400 leading-relaxed">
        <p>
          <span className="font-semibold">Just out of reach.</span> Even
          scoring 100 on every remaining empty assessment, the maximum
          you can hit is{" "}
          <span className="font-serif text-xl text-ink-900 dark:text-ink-50">
            {fmt(result.max, 2)}
          </span>
          .
        </p>
        <p className="mt-2 text-[12.5px] text-ink-500 dark:text-ink-400">
          Lowering the target or completing more weighted assessments
          would help.
        </p>
      </div>
    );
  }
  if (result.kind === "impossible") {
    return (
      <p className="text-[14px] text-ink-600 dark:text-ink-300">
        {result.reason}
      </p>
    );
  }
  return (
    <div>
      <p className="stat-label">You need</p>
      <div className="mt-1.5 flex items-baseline gap-2">
        <span className="font-serif text-5xl text-ink-900 dark:text-ink-50 tracking-tight tabular-nums">
          {fmt(result.requiredEach, 2)}
        </span>
        <span className="text-ink-300 dark:text-ink-500 text-base">/100</span>
      </div>
      <p className="mt-2 text-[13.5px] text-ink-600 dark:text-ink-300 leading-relaxed">
        on each of the{" "}
        <span className="font-medium text-ink-900 dark:text-ink-50">
          {result.emptyItemCount}
        </span>{" "}
        remaining empty assessment{result.emptyItemCount === 1 ? "" : "s"}{" "}
        ({fmt(result.totalEmptyWeight, 1)} weight).
      </p>
    </div>
  );
}
