import type { GradeItem } from "../types";
import { NumberInput } from "./NumberInput";
import {
  sanitizeItemName,
  clampWeight,
  clampValue,
} from "../validation";

type Props = {
  item: GradeItem;
  forecast: boolean;
  onChange: (patch: Partial<GradeItem>) => void;
  onRemove: () => void;
};

export function GradeRow({ item, forecast, onChange, onRemove }: Props) {
  const isFA = item.type === "FA";
  const weightMax = isFA ? 60 : 40;
  const weightOver = item.weight != null && item.weight > weightMax;
  const valueOver =
    item.value != null && (item.value < 0 || item.value > 100);

  return (
    <div className="grid grid-cols-12 gap-3 items-center py-2.5 group">
      <div className="col-span-12 sm:col-span-5">
        <input
          type="text"
          className="field text-[15px]"
          placeholder="Assessment name (e.g. Quiz 1, Midterm)"
          value={item.name}
          maxLength={80}
          onChange={(e) =>
            onChange({ name: sanitizeItemName(e.target.value) })
          }
        />
      </div>

      <div className="col-span-4 sm:col-span-2">
        <div className="inline-flex bg-ink-100 dark:bg-ink-700 rounded-md p-0.5 text-[12px] font-semibold">
          <button
            type="button"
            onClick={() =>
              onChange({
                type: "FA",
                weight: clampWeight(item.weight, "FA"),
              })
            }
            className={`px-2.5 py-1 rounded transition-colors ${
              isFA
                ? "bg-white dark:bg-ink-900 text-ink-900 dark:text-ink-50 shadow-soft"
                : "text-ink-500 dark:text-ink-300"
            }`}
            aria-pressed={isFA}
          >
            FA
          </button>
          <button
            type="button"
            onClick={() =>
              onChange({
                type: "SA",
                weight: clampWeight(item.weight, "SA"),
              })
            }
            className={`px-2.5 py-1 rounded transition-colors ${
              !isFA
                ? "bg-white dark:bg-ink-900 text-ink-900 dark:text-ink-50 shadow-soft"
                : "text-ink-500 dark:text-ink-300"
            }`}
            aria-pressed={!isFA}
          >
            SA
          </button>
        </div>
      </div>

      <div className="col-span-4 sm:col-span-2">
        <div className="flex items-baseline gap-1">
          <NumberInput
            ariaLabel="Weight"
            value={item.weight}
            onChange={(v) => onChange({ weight: clampWeight(v, item.type) })}
            placeholder="0"
            min={0}
            max={weightMax}
            step={0.5}
            className={`field text-[15px] w-full ${
              weightOver ? "text-red-600" : ""
            }`}
          />
          <span className="text-ink-300 dark:text-ink-500 text-xs">/100</span>
        </div>
        {weightOver && (
          <p className="mt-0.5 text-[10.5px] text-red-600 dark:text-red-400">Max {weightMax}</p>
        )}
      </div>

      <div className="col-span-3 sm:col-span-2">
        {(() => {
          // In forecast mode the input is dedicated to whatIf. When whatIf
          // is null, the field shows empty — the real mark surfaces as a
          // placeholder hint and through the caption beneath. This avoids
          // the "delete the last digit and the real value pops back"
          // surprise, because clearing the input no longer triggers a
          // fallback to value.
          const showingWhatIf = forecast && item.whatIf != null;
          const inputValue = forecast ? item.whatIf : item.value;
          const hasRealValue = item.value != null;
          const placeholder =
            forecast && hasRealValue ? String(item.value) : "—";
          return (
            <>
              <div
                className={`flex items-center gap-1 rounded-md transition-colors ${
                  showingWhatIf
                    ? "bg-amber-50 dark:bg-amber-950/40 border border-dashed border-amber-400 dark:border-amber-500 px-2"
                    : ""
                }`}
              >
                <NumberInput
                  ariaLabel={
                    forecast ? "What-if mark (overrides real grade)" : "Mark"
                  }
                  value={inputValue}
                  onChange={(v) => {
                    const safe = clampValue(v);
                    if (forecast) onChange({ whatIf: safe });
                    else onChange({ value: safe });
                  }}
                  placeholder={placeholder}
                  min={0}
                  max={100}
                  step={0.5}
                  className={`bg-transparent border-0 px-0 py-1.5 placeholder-ink-300 dark:placeholder-ink-500 focus:outline-none transition-colors w-full text-[15px] ${
                    showingWhatIf
                      ? "text-amber-900 dark:text-amber-300 italic font-semibold"
                      : "border-b border-ink-200 dark:border-ink-700 focus:border-ink-700 dark:focus:border-ink-200 text-ink-800 dark:text-ink-100"
                  } ${valueOver ? "text-red-600 dark:text-red-400" : ""}`}
                />
                <span
                  className={`text-xs ${
                    showingWhatIf
                      ? "text-amber-700 dark:text-amber-400"
                      : "text-ink-300 dark:text-ink-500"
                  }`}
                >
                  /100
                </span>
                {showingWhatIf && (
                  <button
                    type="button"
                    onClick={() => onChange({ whatIf: null })}
                    className="p-0.5 rounded hover:bg-amber-200 dark:hover:bg-amber-900/50 text-amber-800 dark:text-amber-300"
                    aria-label={
                      hasRealValue
                        ? "Rewind to real mark"
                        : "Clear what-if mark"
                    }
                    title={
                      hasRealValue
                        ? `Rewind to real mark (${item.value})`
                        : "Clear what-if mark"
                    }
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 12a9 9 0 1 0 3-6.7" />
                      <polyline points="3 4 3 10 9 10" />
                    </svg>
                  </button>
                )}
              </div>
              {showingWhatIf ? (
                <p className="mt-1 text-[10.5px] text-amber-700 dark:text-amber-400 leading-tight">
                  <span className="font-semibold">What-if</span>
                  {hasRealValue ? (
                    <>
                      {" "}· overriding real mark{" "}
                      <span className="text-amber-900 dark:text-amber-300 font-medium">
                        {item.value}
                      </span>
                    </>
                  ) : (
                    " · projection only"
                  )}
                </p>
              ) : forecast && hasRealValue ? (
                <p className="mt-1 text-[10.5px] text-ink-400 dark:text-ink-500 leading-tight">
                  Real mark{" "}
                  <span className="text-ink-700 dark:text-ink-200 font-medium">
                    {item.value}
                  </span>{" "}
                  · type to project
                </p>
              ) : null}
            </>
          );
        })()}
      </div>

      <div className="col-span-1 flex justify-end no-print">
        <button
          type="button"
          onClick={onRemove}
          className="text-ink-300 dark:text-ink-600 hover:text-ink-700 dark:hover:text-ink-200 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity p-1"
          aria-label="Remove item"
          title="Remove"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
