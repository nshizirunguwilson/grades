import type { Subject, GradeItem } from "../types";
import { uid } from "../storage";
import {
  computeSubjectStats,
  fmt,
  FA_TARGET,
  SA_TARGET,
} from "../calculations";
import { sanitizeSubjectName, validateSubjectName } from "../validation";
import { GradeRow } from "./GradeRow";

type Props = {
  subject: Subject;
  forecast: boolean;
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

export function SubjectCard({ subject, forecast, onChange, onRemove }: Props) {
  const stats = computeSubjectStats(subject, forecast);
  const nameCheck = validateSubjectName(subject.name);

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

  return (
    <section className="card p-6 sm:p-7">
      <header className="flex items-start justify-between gap-4 mb-5">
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
                ? "text-red-700"
                : "text-ink-900"
            }`}
          />
          {subject.name.length > 0 && !nameCheck.valid && (
            <p className="mt-0.5 text-[11.5px] text-red-600">
              {nameCheck.message}
            </p>
          )}
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[12px] text-ink-400">
            <span>{subject.items.length} item{subject.items.length === 1 ? "" : "s"}</span>
            <span className="text-ink-200">·</span>
            <span className={stats.faComplete ? "text-ink-500" : "text-amber-700"}>
              FA weights {fmt(stats.faWeightSum, 1)}/60
            </span>
            <span className="text-ink-200">·</span>
            <span className={stats.saComplete ? "text-ink-500" : "text-amber-700"}>
              SA weights {fmt(stats.saWeightSum, 1)}/40
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="btn-ghost text-xs"
          aria-label="Remove subject"
        >
          Remove
        </button>
      </header>

      {/* FA section */}
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="chip bg-ink-100 text-ink-600">Formative · /60</span>
          {!stats.faComplete && (
            <span className="text-[11px] text-amber-700">
              {faRemaining > 0
                ? `${fmt(faRemaining, 1)} left`
                : `over by ${fmt(-faRemaining, 1)}`}
            </span>
          )}
        </div>
      </div>
      <div className="divide-y divide-ink-100">
        {faItems.length === 0 && (
          <p className="text-sm text-ink-400 italic py-3">No formative assessments yet.</p>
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
      <div className="mt-2">
        <button type="button" onClick={() => addItem("FA")} className="btn-ghost text-xs">
          + Add FA item
        </button>
      </div>

      <div className="divider my-5" />

      {/* SA section */}
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="chip bg-ink-100 text-ink-600">Summative · /40</span>
          {!stats.saComplete && (
            <span className="text-[11px] text-amber-700">
              {saRemaining > 0
                ? `${fmt(saRemaining, 1)} left`
                : `over by ${fmt(-saRemaining, 1)}`}
            </span>
          )}
        </div>
      </div>
      <div className="divide-y divide-ink-100">
        {saItems.length === 0 && (
          <p className="text-sm text-ink-400 italic py-3">No summative assessments yet.</p>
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
      <div className="mt-2">
        <button type="button" onClick={() => addItem("SA")} className="btn-ghost text-xs">
          + Add SA item
        </button>
      </div>

      {/* Totals — Total FA / Total SA on the left two columns, Weighted
          variants stacked beneath them; Overall spans both rows on the right
          and self-centres vertically. */}
      <div className="mt-7 pt-5 border-t border-ink-100 grid grid-cols-3 gap-x-5 gap-y-3">
        {/* Row 1: Total FA */}
        <div>
          <div className="stat-label">Total FA</div>
          <div className="stat-value mt-1 tabular-nums">
            {fmt((stats.faTotal * 100) / FA_TARGET, 2)}
            <span className="text-ink-300 text-base font-sans">/100</span>
          </div>
        </div>
        {/* Row 1: Total SA */}
        <div>
          <div className="stat-label">Total SA</div>
          <div className="stat-value mt-1 tabular-nums">
            {fmt((stats.saTotal * 100) / SA_TARGET, 2)}
            <span className="text-ink-300 text-base font-sans">/100</span>
          </div>
        </div>
        {/* Right column: Overall, vertically centred across both rows */}
        <div className="row-span-2 self-center">
          <div className="stat-label">Overall</div>
          <div className="stat-value mt-1 tabular-nums">
            {fmt(stats.overall, 2)}
            <span className="text-ink-300 text-base font-sans">/100</span>
          </div>
        </div>
        {/* Row 2: Weighted FA */}
        <div className="pt-3 border-t border-dashed border-ink-100">
          <div className="stat-label text-ink-300">Weighted FA</div>
          <div className="mt-0.5 font-serif text-xl text-ink-700 leading-none tabular-nums">
            {fmt(stats.faTotal, 2)}
            <span className="text-ink-300 text-sm font-sans">/60</span>
          </div>
        </div>
        {/* Row 2: Weighted SA */}
        <div className="pt-3 border-t border-dashed border-ink-100">
          <div className="stat-label text-ink-300">Weighted SA</div>
          <div className="mt-0.5 font-serif text-xl text-ink-700 leading-none tabular-nums">
            {fmt(stats.saTotal, 2)}
            <span className="text-ink-300 text-sm font-sans">/40</span>
          </div>
        </div>
      </div>
    </section>
  );
}
