import type { AppState } from "../types";
import {
  computeOverallGpa,
  computeSubjectStats,
  fmt,
  FA_TARGET,
  SA_TARGET,
} from "../calculations";

type Props = {
  state: AppState;
  onAdoptToMine: () => void;
};

export function SharedView({ state, onAdoptToMine }: Props) {
  const { gpa, counted } = computeOverallGpa(state.subjects, false);
  const today = new Date().toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
        <header className="mb-8 sm:mb-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-200 text-[11.5px] uppercase tracking-[0.16em] px-3 py-1 mb-3">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            Shared report — read-only
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl text-ink-900 dark:text-ink-50 tracking-tight leading-none">
            Grades<span className="italic text-ink-400">.</span>
          </h1>
          <p className="mt-2 text-ink-500 dark:text-ink-400 text-[15px] max-w-md">
            Someone shared their report with you via an encrypted link.
            Decrypted locally in your browser — no data is sent to a
            server.
          </p>
        </header>

        <article className="card p-6 sm:p-9 mb-8">
          <header className="mb-6">
            <p className="stat-label mb-1.5">Report card</p>
            <h2 className="font-serif text-3xl sm:text-[40px] text-ink-900 dark:text-ink-50 leading-[1.05] tracking-tight">
              Academic Summary
              <span className="italic text-ink-400">.</span>
            </h2>
            <p className="mt-2.5 text-[13px] text-ink-500 dark:text-ink-400">
              Viewed {today}
            </p>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 pb-6 mb-6 border-b border-ink-200 dark:border-ink-700">
            <div>
              <p className="stat-label">Student</p>
              <p className="font-serif text-xl text-ink-900 dark:text-ink-50 mt-1">
                {state.student.fullName || "—"}
              </p>
            </div>
            <div>
              <p className="stat-label">University / School</p>
              <p className="font-serif text-xl text-ink-900 dark:text-ink-50 mt-1">
                {state.student.school || "—"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-3 pb-2.5 border-b border-ink-300 dark:border-ink-600 stat-label">
            <div className="col-span-6">Subject</div>
            <div className="col-span-2 text-right">Formative</div>
            <div className="col-span-2 text-right">Summative</div>
            <div className="col-span-2 text-right">Overall</div>
          </div>
          {state.subjects.length === 0 ? (
            <p className="py-8 text-center text-ink-400 italic font-serif text-lg">
              No subjects.
            </p>
          ) : (
            state.subjects.map((s) => {
              const stats = computeSubjectStats(s, false);
              const fa = (stats.faTotal * 100) / FA_TARGET;
              const sa = (stats.saTotal * 100) / SA_TARGET;
              return (
                <div
                  key={s.id}
                  className="grid grid-cols-12 gap-3 py-3.5 border-b border-ink-100 dark:border-ink-700 items-baseline"
                >
                  <div className="col-span-6 truncate text-[15px] text-ink-800 dark:text-ink-100 font-medium">
                    {s.name || "Untitled"}
                  </div>
                  <Cell on={stats.hasAnyValue} value={fa} />
                  <Cell on={stats.hasAnyValue} value={sa} />
                  <Cell on={stats.hasAnyValue} value={stats.overall} />
                </div>
              );
            })
          )}

          <div className="mt-7 pt-7 border-t-2 border-ink-800 dark:border-ink-200">
            <div className="stat-label">Cumulative GPA</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-serif text-6xl sm:text-7xl text-ink-900 dark:text-ink-50 leading-none tracking-tight">
                {gpa == null ? "—" : fmt(gpa, 2)}
              </span>
              <span className="text-ink-300 dark:text-ink-500 font-sans text-lg">
                /5
              </span>
            </div>
            <p className="mt-3 text-[13px] text-ink-500 dark:text-ink-400">
              Across {counted} subject{counted === 1 ? "" : "s"} with marks recorded.
            </p>
          </div>
        </article>

        <div className="flex flex-wrap items-center gap-3 mb-12">
          <button
            type="button"
            onClick={onAdoptToMine}
            className="btn-primary"
          >
            Open my own report
          </button>
          <p className="text-[12px] text-ink-500 dark:text-ink-400">
            Returns you to the editable app — your own data is preserved
            in this browser.
          </p>
        </div>

        <footer className="border-t border-ink-200 dark:border-ink-700 pt-6 text-[12px] text-ink-400 dark:text-ink-500 leading-relaxed">
          <p>
            Decrypted entirely in your browser using AES-GCM-256. The
            encryption key was passed in the URL fragment, which never
            reaches a server.
          </p>
        </footer>
      </div>
    </div>
  );
}

function Cell({ on, value }: { on: boolean; value: number }) {
  return (
    <div className="col-span-2 text-right tabular-nums">
      {on ? (
        <>
          <span className="font-serif text-lg text-ink-900 dark:text-ink-50">
            {fmt(value, 2)}
          </span>
          <span className="text-ink-300 dark:text-ink-500 text-xs"> /100</span>
        </>
      ) : (
        <span className="text-ink-300 dark:text-ink-500">—</span>
      )}
    </div>
  );
}
