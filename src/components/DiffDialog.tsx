import type { StateDiff } from "../diff";
import { Modal } from "./Modal";

type Props = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  diff: StateDiff;
  mode: "replace" | "merge";
  onModeChange: (m: "replace" | "merge") => void;
  fileName: string;
};

const STATUS_COLORS: Record<string, string> = {
  added:
    "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30",
  removed:
    "text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-900/30",
  changed:
    "text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/30",
  unchanged: "text-ink-400 dark:text-ink-500",
};

export function DiffDialog({
  open,
  onClose,
  onConfirm,
  diff,
  mode,
  onModeChange,
  fileName,
}: Props) {
  const t = diff.totals;
  const hasAnyChange =
    t.subjectsAdded +
      t.subjectsRemoved +
      t.subjectsChanged +
      t.itemsAdded +
      t.itemsRemoved +
      t.itemsChanged >
    0;
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Review import"
      subtitle={`From "${fileName}". Review what will change before committing — nothing is written until you confirm.`}
      widthClass="max-w-2xl"
      footer={
        <>
          <button type="button" onClick={onClose} className="btn-ghost text-xs">
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={!hasAnyChange}
            className={`btn-primary ${!hasAnyChange ? "opacity-40 cursor-not-allowed" : ""}`}
          >
            {mode === "replace" ? "Replace data" : "Merge data"}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        {/* Mode picker */}
        <div className="flex items-center gap-3 flex-wrap">
          <span className="stat-label">Strategy</span>
          <div className="inline-flex bg-ink-100 dark:bg-ink-700 rounded-md p-0.5 text-[13px] font-medium">
            <button
              type="button"
              onClick={() => onModeChange("merge")}
              className={`px-3 py-1.5 rounded transition-colors ${
                mode === "merge"
                  ? "bg-white dark:bg-ink-900 text-ink-900 dark:text-ink-50 shadow-soft"
                  : "text-ink-500 dark:text-ink-300"
              }`}
            >
              Merge
            </button>
            <button
              type="button"
              onClick={() => onModeChange("replace")}
              className={`px-3 py-1.5 rounded transition-colors ${
                mode === "replace"
                  ? "bg-white dark:bg-ink-900 text-ink-900 dark:text-ink-50 shadow-soft"
                  : "text-ink-500 dark:text-ink-300"
              }`}
            >
              Replace all
            </button>
          </div>
          <p className="text-[12.5px] text-ink-500 dark:text-ink-400">
            {mode === "merge"
              ? "Add new subjects/items, overwrite matching ones — keep everything else."
              : "Wipe current data and import this file as the source of truth."}
          </p>
        </div>

        {/* Totals strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-[12.5px]">
          <Stat label="Subjects added" n={t.subjectsAdded} tone="added" />
          <Stat
            label="Subjects changed"
            n={t.subjectsChanged}
            tone="changed"
          />
          <Stat
            label="Subjects removed"
            n={t.subjectsRemoved}
            tone={mode === "replace" ? "removed" : "unchanged"}
            disabled={mode !== "replace"}
          />
          <Stat label="Items added" n={t.itemsAdded} tone="added" />
          <Stat label="Items changed" n={t.itemsChanged} tone="changed" />
          <Stat
            label="Items removed"
            n={t.itemsRemoved}
            tone={mode === "replace" ? "removed" : "unchanged"}
            disabled={mode !== "replace"}
          />
        </div>

        {/* Subject details */}
        <div className="rounded-xl border border-ink-200 dark:border-ink-700 divide-y divide-ink-100 dark:divide-ink-700">
          {diff.subjects.length === 0 && (
            <p className="px-4 py-5 text-[13px] text-ink-400 dark:text-ink-500 italic">
              No subject-level changes detected.
            </p>
          )}
          {diff.subjects.map((s) => (
            <details
              key={s.name}
              open={s.status !== "unchanged"}
              className="group"
            >
              <summary className="cursor-pointer list-none px-4 py-3 flex items-center justify-between gap-3 hover:bg-ink-50 dark:hover:bg-ink-700/50">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`chip ${STATUS_COLORS[s.status]} capitalize`}
                  >
                    {s.status}
                  </span>
                  <span className="text-[14px] text-ink-800 dark:text-ink-100 truncate">
                    {s.name}
                  </span>
                </div>
                <span className="text-[11.5px] text-ink-400 dark:text-ink-500 shrink-0">
                  {s.items.filter((i) => i.status !== "unchanged").length}{" "}
                  item-change(s)
                </span>
              </summary>
              <div className="px-4 pb-4 pt-1">
                {s.items.length === 0 ? (
                  <p className="text-[12.5px] text-ink-400 italic">
                    No items.
                  </p>
                ) : (
                  <ul className="text-[12.5px] space-y-1.5">
                    {s.items.map((it) => (
                      <li
                        key={it.name + it.status}
                        className="flex items-start gap-2"
                      >
                        <span
                          className={`chip ${STATUS_COLORS[it.status]} capitalize shrink-0`}
                        >
                          {it.status}
                        </span>
                        <span className="text-ink-700 dark:text-ink-200">
                          {it.name}
                        </span>
                        {it.changes && (
                          <span className="text-ink-400 dark:text-ink-500 text-[11.5px]">
                            · {it.changes.join(" · ")}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </details>
          ))}
        </div>

        {(diff.studentChanged || diff.schoolChanged) && (
          <div className="rounded-md bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 px-4 py-3 text-[12.5px] text-amber-900 dark:text-amber-200">
            {diff.studentChanged && <p>Student name will be updated.</p>}
            {diff.schoolChanged && <p>School will be updated.</p>}
          </div>
        )}
      </div>
    </Modal>
  );
}

function Stat({
  label,
  n,
  tone,
  disabled,
}: {
  label: string;
  n: number;
  tone: keyof typeof STATUS_COLORS;
  disabled?: boolean;
}) {
  return (
    <div
      className={`rounded-md border border-ink-200 dark:border-ink-700 px-3 py-2 ${
        disabled ? "opacity-40" : ""
      }`}
    >
      <div className="stat-label">{label}</div>
      <div
        className={`mt-1 font-serif text-2xl tabular-nums ${
          n > 0 && !disabled
            ? STATUS_COLORS[tone].split(" ")[0]
            : "text-ink-400 dark:text-ink-500"
        }`}
      >
        {n}
      </div>
    </div>
  );
}
