import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Subject, GradeItem } from "../types";
import { uid } from "../storage";
import {
  computeSubjectStats,
  fmt,
  FA_TARGET,
  SA_TARGET,
  explainSectionTotal,
  explainOverall,
  explainGpa,
} from "../calculations";
import { sanitizeSubjectName, validateSubjectName } from "../validation";
import { GradeRow } from "./GradeRow";

type Props = {
  subject: Subject;
  forecast: boolean;
  showMath: boolean;
  onChange: (next: Subject) => void;
  onRemove: () => void;
};

function newItem(type: "FA" | "SA"): GradeItem {
  return {
    id: uid(),
    name: "",
    type,
    weight: null,
    value: null,
    whatIf: null,
  };
}

export function SubjectCard({
  subject,
  forecast,
  showMath,
  onChange,
  onRemove,
}: Props) {
  const stats = computeSubjectStats(subject, forecast);
  const nameCheck = validateSubjectName(subject.name);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: subject.id });

  const updateItem = (id: string, patch: Partial<GradeItem>) => {
    onChange({
      ...subject,
      items: subject.items.map((it) =>
        it.id === id ? { ...it, ...patch } : it,
      ),
    });
  };

  const removeItem = (id: string) => {
    onChange({ ...subject, items: subject.items.filter((it) => it.id !== id) });
  };

  const addItem = (type: "FA" | "SA") => {
    onChange({ ...subject, items: [...subject.items, newItem(type)] });
  };

  const faItems = subject.items.filter((i) => i.type === "FA");
  const saItems = subject.items.filter((i) => i.type === "SA");

  const faRemaining = FA_TARGET - stats.faWeightSum;
  const saRemaining = SA_TARGET - stats.saWeightSum;

  // For show-math, build the actual values used at runtime (real or what-if).
  const effectiveValues: Record<string, number | null> = {};
  for (const it of subject.items) {
    effectiveValues[it.id] =
      forecast && it.whatIf != null ? it.whatIf : it.value;
  }
  const faExplain = explainSectionTotal(
    faItems.map((i) => ({
      ...i,
      value: effectiveValues[i.id] ?? null,
    })),
    "FA",
  );
  const saExplain = explainSectionTotal(
    saItems.map((i) => ({
      ...i,
      value: effectiveValues[i.id] ?? null,
    })),
    "SA",
  );

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <section
      ref={setNodeRef}
      style={style}
      className={`card p-6 sm:p-7 ${isDragging ? "dnd-dragging" : ""}`}
    >
      <header className="flex items-start justify-between gap-4 mb-5">
        {/* Drag handle */}
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="dnd-grip mt-1 -ml-1 p-1 no-print"
          aria-label="Drag to reorder"
          title="Drag to reorder"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="9" cy="6" r="1.5" />
            <circle cx="15" cy="6" r="1.5" />
            <circle cx="9" cy="12" r="1.5" />
            <circle cx="15" cy="12" r="1.5" />
            <circle cx="9" cy="18" r="1.5" />
            <circle cx="15" cy="18" r="1.5" />
          </svg>
        </button>

        <div className="flex-1 min-w-0">
          <input
            type="text"
            value={subject.name}
            maxLength={120}
            onChange={(e) =>
              onChange({
                ...subject,
                name: sanitizeSubjectName(e.target.value),
              })
            }
            placeholder="Subject name"
            aria-invalid={!nameCheck.valid && subject.name.length > 0}
            className={`w-full bg-transparent border-0 px-0 py-0 font-serif text-2xl sm:text-[28px] placeholder-ink-300 focus:outline-none ${
              !nameCheck.valid && subject.name.length > 0
                ? "text-red-700 dark:text-red-400"
                : "text-ink-900 dark:text-ink-50"
            }`}
          />
          {subject.name.length > 0 && !nameCheck.valid && (
            <p className="mt-0.5 text-[11.5px] text-red-600 dark:text-red-400">
              {nameCheck.message}
            </p>
          )}
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[12px] text-ink-400 dark:text-ink-500">
            <span>{subject.items.length} item{subject.items.length === 1 ? "" : "s"}</span>
            <span className="text-ink-200 dark:text-ink-600">·</span>
            <span className={stats.faComplete ? "text-ink-500 dark:text-ink-400" : "text-amber-700 dark:text-amber-400"}>
              FA weights {fmt(stats.faWeightSum, 1)}/60
            </span>
            <span className="text-ink-200 dark:text-ink-600">·</span>
            <span className={stats.saComplete ? "text-ink-500 dark:text-ink-400" : "text-amber-700 dark:text-amber-400"}>
              SA weights {fmt(stats.saWeightSum, 1)}/40
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="btn-ghost text-xs no-print"
          aria-label="Remove subject"
        >
          Remove
        </button>
      </header>

      {/* FA section */}
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="chip bg-ink-100 dark:bg-ink-700 text-ink-600 dark:text-ink-300">
            Formative · /60
          </span>
          {!stats.faComplete && (
            <span className="text-[11px] text-amber-700 dark:text-amber-400">
              {faRemaining > 0
                ? `${fmt(faRemaining, 1)} left`
                : `over by ${fmt(-faRemaining, 1)}`}
            </span>
          )}
        </div>
      </div>
      <div className="divide-y divide-ink-100 dark:divide-ink-700">
        {faItems.length === 0 && (
          <p className="text-sm text-ink-400 dark:text-ink-500 italic py-3">No formative assessments yet.</p>
        )}
        {faItems.map((item) => (
          <GradeRow
            key={item.id}
            item={item}
            forecast={forecast}
            onChange={(patch) => updateItem(item.id, patch)}
            onRemove={() => removeItem(item.id)}
          />
        ))}
      </div>
      <div className="mt-2 no-print">
        <button type="button" onClick={() => addItem("FA")} className="btn-ghost text-xs">
          + Add FA item
        </button>
      </div>

      <div className="divider my-5" />

      {/* SA section */}
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="chip bg-ink-100 dark:bg-ink-700 text-ink-600 dark:text-ink-300">
            Summative · /40
          </span>
          {!stats.saComplete && (
            <span className="text-[11px] text-amber-700 dark:text-amber-400">
              {saRemaining > 0
                ? `${fmt(saRemaining, 1)} left`
                : `over by ${fmt(-saRemaining, 1)}`}
            </span>
          )}
        </div>
      </div>
      <div className="divide-y divide-ink-100 dark:divide-ink-700">
        {saItems.length === 0 && (
          <p className="text-sm text-ink-400 dark:text-ink-500 italic py-3">No summative assessments yet.</p>
        )}
        {saItems.map((item) => (
          <GradeRow
            key={item.id}
            item={item}
            forecast={forecast}
            onChange={(patch) => updateItem(item.id, patch)}
            onRemove={() => removeItem(item.id)}
          />
        ))}
      </div>
      <div className="mt-2 no-print">
        <button type="button" onClick={() => addItem("SA")} className="btn-ghost text-xs">
          + Add SA item
        </button>
      </div>

      {/* Totals */}
      <div className="mt-7 pt-5 border-t border-ink-100 dark:border-ink-700 grid grid-cols-3 gap-x-5 gap-y-3">
        <div>
          <div className="stat-label">Total FA</div>
          <div className="stat-value mt-1 tabular-nums">
            {fmt((stats.faTotal * 100) / FA_TARGET, 2)}
            <span className="text-ink-300 dark:text-ink-500 text-base font-sans">/100</span>
          </div>
        </div>
        <div>
          <div className="stat-label">Total SA</div>
          <div className="stat-value mt-1 tabular-nums">
            {fmt((stats.saTotal * 100) / SA_TARGET, 2)}
            <span className="text-ink-300 dark:text-ink-500 text-base font-sans">/100</span>
          </div>
        </div>
        <div className="row-span-2 self-center">
          <div className="stat-label">Overall</div>
          <div className="stat-value mt-1 tabular-nums">
            {fmt(stats.overall, 2)}
            <span className="text-ink-300 dark:text-ink-500 text-base font-sans">/100</span>
          </div>
        </div>
        <div className="pt-3 border-t border-dashed border-ink-100 dark:border-ink-700">
          <div className="stat-label text-ink-300 dark:text-ink-500">Weighted FA</div>
          <div className="mt-0.5 font-serif text-xl text-ink-700 dark:text-ink-200 leading-none tabular-nums">
            {fmt(stats.faTotal, 2)}
            <span className="text-ink-300 dark:text-ink-500 text-sm font-sans">/60</span>
          </div>
        </div>
        <div className="pt-3 border-t border-dashed border-ink-100 dark:border-ink-700">
          <div className="stat-label text-ink-300 dark:text-ink-500">Weighted SA</div>
          <div className="mt-0.5 font-serif text-xl text-ink-700 dark:text-ink-200 leading-none tabular-nums">
            {fmt(stats.saTotal, 2)}
            <span className="text-ink-300 dark:text-ink-500 text-sm font-sans">/40</span>
          </div>
        </div>
      </div>

      {/* Show-the-math reveal */}
      {showMath && (
        <div className="mt-5 p-4 rounded-md bg-ink-50 dark:bg-ink-900 border border-dashed border-ink-200 dark:border-ink-700 font-mono text-[12px] text-ink-600 dark:text-ink-300 space-y-1.5 leading-relaxed no-print">
          <p className="stat-label font-sans !text-[10.5px] mb-1.5">
            Show the math
          </p>
          <p>{faExplain} = <span className="text-ink-900 dark:text-ink-50 font-semibold">{fmt(stats.faTotal, 2)}</span> /60</p>
          <p>{saExplain} = <span className="text-ink-900 dark:text-ink-50 font-semibold">{fmt(stats.saTotal, 2)}</span> /40</p>
          <p>Total FA /100 = Weighted FA × 100 ÷ 60 = <span className="text-ink-900 dark:text-ink-50 font-semibold">{fmt((stats.faTotal * 100) / FA_TARGET, 2)}</span></p>
          <p>Total SA /100 = Weighted SA × 100 ÷ 40 = <span className="text-ink-900 dark:text-ink-50 font-semibold">{fmt((stats.saTotal * 100) / SA_TARGET, 2)}</span></p>
          <p>{explainOverall(stats.faTotal, stats.saTotal)}</p>
          <p>{explainGpa(stats.overall)}</p>
        </div>
      )}
    </section>
  );
}
