import { useRef } from "react";
import type { AppState, Subject, StudentInfo, PrintTheme } from "../types";
import {
  computeSubjectStats,
  computeOverallGpa,
  fmt,
  FA_TARGET,
  SA_TARGET,
  explainCumulative,
} from "../calculations";
import {
  sanitizeSubjectName,
  validateFullName,
  validateSchool,
} from "../validation";
import { SavedIndicator } from "./SavedIndicator";

type Props = {
  state: AppState;
  onUpdateStudent: (patch: Partial<StudentInfo>) => void;
  onToggleForecast: () => void;
  onAddSubject: () => void;
  onReset: () => void;
  onExportCsv: () => void;
  onImportCsv: (file: File) => void;
  onShare: () => void;
  onOpenReverse: () => void;
  onToggleShowMath: () => void;
  onSetPrintTheme: (theme: PrintTheme) => void;
  onPrint: () => void;
  lastSavedAt: number | null;
  canAddSubject: boolean;
  addSubjectBlockedReasons: string[];
};

function gpaNote(gpa: number | null, forecast: boolean): string {
  if (gpa == null)
    return "Add a few marks to your subjects and your report will take shape here.";
  const prefix = forecast ? "If those what-if marks hold: " : "";
  if (gpa >= 4.5)
    return prefix + "Outstanding work — you're operating at the very top of the scale.";
  if (gpa >= 4.0)
    return prefix + "Excellent. Sustained focus is paying off — keep the momentum.";
  if (gpa >= 3.5)
    return prefix + "Strong performance with clear room to push higher.";
  if (gpa >= 3.0)
    return prefix + "Solid footing. Trim the weaker subjects to lift the average.";
  if (gpa >= 2.0)
    return (
      prefix +
      "You're passing — but there is real room to grow. Identify the subjects pulling you down."
    );
  return prefix + "Time to regroup. Talk to your tutors and rebuild your study plan.";
}

function gpaBand(gpa: number | null): string {
  if (gpa == null) return "—";
  if (gpa >= 4.5) return "Excellent";
  if (gpa >= 4.0) return "Very Good";
  if (gpa >= 3.5) return "Good";
  if (gpa >= 3.0) return "Satisfactory";
  if (gpa >= 2.0) return "Sufficient";
  return "Needs Improvement";
}

function buildRows(subjects: Subject[], forecast: boolean) {
  return subjects.map((s) => {
    const stats = computeSubjectStats(s, forecast);
    return {
      id: s.id,
      name: s.name?.trim() || "Untitled subject",
      fa100: (stats.faTotal * 100) / FA_TARGET,
      sa100: (stats.saTotal * 100) / SA_TARGET,
      overall: stats.overall,
      gpa: stats.gpa,
      hasAny: stats.hasAnyValue,
    };
  });
}

export function ReportCard({
  state,
  onUpdateStudent,
  onToggleForecast,
  onAddSubject,
  onReset,
  onExportCsv,
  onImportCsv,
  onShare,
  onOpenReverse,
  onToggleShowMath,
  onSetPrintTheme,
  onPrint,
  lastSavedAt,
  canAddSubject,
  addSubjectBlockedReasons,
}: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const today = new Date().toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const rows = buildRows(state.subjects, state.forecast);
  const { gpa, counted } = computeOverallGpa(state.subjects, state.forecast);
  const total = state.subjects.length;

  const handleImportClick = () => fileRef.current?.click();
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onImportCsv(file);
    e.target.value = "";
  };

  return (
    <article className="card p-6 sm:p-9 mb-8 report-card-print">
      {/* Top row: title block + actions */}
      <header className="flex items-start justify-between gap-4 mb-6 flex-wrap">
        <div>
          <p className="stat-label mb-1.5">
            {state.forecast ? "Projected report" : "Report card"}
          </p>
          <h2 className="font-serif text-3xl sm:text-[40px] text-ink-900 dark:text-ink-50 leading-[1.05] tracking-tight">
            Academic Summary
            <span className="italic text-ink-400">.</span>
          </h2>
          <div className="mt-2.5 flex items-center gap-3 flex-wrap text-[13px] text-ink-500 dark:text-ink-400">
            <span>Generated {today}</span>
            <span className="text-ink-200 dark:text-ink-600">·</span>
            <span>
              {counted} of {total} subject{total === 1 ? "" : "s"} with marks
            </span>
            <span className="text-ink-200 dark:text-ink-600 hidden sm:inline no-print">·</span>
            <span className="no-print">
              <SavedIndicator lastSavedAt={lastSavedAt} />
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap no-print">
          <button
            type="button"
            onClick={onToggleForecast}
            className={`btn ${
              state.forecast
                ? "bg-amber-900 text-amber-50 hover:bg-amber-950 dark:bg-amber-700 dark:hover:bg-amber-600"
                : "btn-outline"
            }`}
            aria-pressed={state.forecast}
            title="Preview your GPA with hypothetical marks"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12c3-7 15-7 18 0" />
              <circle cx="12" cy="12" r="2" />
            </svg>
            What-if {state.forecast ? "on" : "off"}
          </button>
          <button
            type="button"
            onClick={onOpenReverse}
            className="btn-outline"
            title="Compute the mark needed to hit a target GPA or overall"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <circle cx="12" cy="12" r="5" />
              <circle cx="12" cy="12" r="1" />
            </svg>
            What do I need?
          </button>
          <button
            type="button"
            onClick={onToggleShowMath}
            aria-pressed={state.showMath}
            className={`btn ${state.showMath ? "btn-primary" : "btn-outline"}`}
            title="Reveal the formula behind every total"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 5l8 14M19 5l-8 14M5 12h14" />
            </svg>
            Math
          </button>
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={onExportCsv}
              className="btn-outline"
              title="Download a spreadsheet of your grades (opens in Excel & Sheets)"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Export
            </button>
            <button
              type="button"
              onClick={handleImportClick}
              className="btn-outline"
              title="Import a CSV — you'll review the diff before anything changes"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              Import
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={handleFile}
            />
          </div>
          <button
            type="button"
            onClick={onShare}
            className="btn-outline"
            title="Generate an encrypted read-only link"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
            Share
          </button>
          {/* PDF dropdown — choose theme then print */}
          <div className="inline-flex items-center rounded-md border border-ink-200 dark:border-ink-700 overflow-hidden">
            <select
              value={state.printTheme}
              onChange={(e) =>
                onSetPrintTheme(e.target.value as PrintTheme)
              }
              className="appearance-none bg-transparent text-[13px] text-ink-700 dark:text-ink-200 px-2.5 py-1.5 pr-1 focus:outline-none cursor-pointer"
              title="Print theme"
            >
              <option value="report">Report</option>
              <option value="transcript">Transcript</option>
            </select>
            <span className="w-px self-stretch bg-ink-200 dark:bg-ink-700" />
            <button
              type="button"
              onClick={onPrint}
              className="px-3 py-1.5 text-[13px] font-medium text-ink-700 dark:text-ink-200 hover:bg-ink-100 dark:hover:bg-ink-700 inline-flex items-center gap-1.5"
              title="Save as PDF. Disable 'Headers and footers' in the print dialog for a cleaner export."
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 6 2 18 2 18 9" />
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                <rect x="6" y="14" width="12" height="8" />
              </svg>
              PDF
            </button>
          </div>
        </div>
      </header>

      {/* Student / school */}
      {(() => {
        const nameCheck = validateFullName(state.student.fullName);
        const schoolCheck = validateSchool(state.student.school);
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 pb-6 mb-6 border-b border-ink-200 dark:border-ink-700">
            <div>
              <label className="stat-label">Student</label>
              <input
                type="text"
                value={state.student.fullName}
                maxLength={120}
                onChange={(e) =>
                  onUpdateStudent({
                    fullName: sanitizeSubjectName(e.target.value),
                  })
                }
                placeholder="Your full name"
                aria-invalid={!nameCheck.valid}
                className={`w-full mt-1 bg-transparent border-0 border-b transition-colors px-0 py-1.5 font-serif text-xl placeholder-ink-300 dark:placeholder-ink-500 focus:outline-none print:border-none ${
                  nameCheck.valid
                    ? "border-ink-100 dark:border-ink-700 focus:border-ink-700 dark:focus:border-ink-200 text-ink-900 dark:text-ink-50"
                    : "border-red-400 focus:border-red-600 text-red-700 dark:text-red-400"
                }`}
              />
              {!nameCheck.valid && (
                <p className="mt-1 text-[11.5px] text-red-600 dark:text-red-400">
                  {nameCheck.message}
                </p>
              )}
            </div>
            <div>
              <label className="stat-label">University / School</label>
              <input
                type="text"
                value={state.student.school}
                maxLength={120}
                onChange={(e) =>
                  onUpdateStudent({
                    school: sanitizeSubjectName(e.target.value),
                  })
                }
                placeholder="Institution"
                aria-invalid={!schoolCheck.valid}
                className={`w-full mt-1 bg-transparent border-0 border-b transition-colors px-0 py-1.5 font-serif text-xl placeholder-ink-300 dark:placeholder-ink-500 focus:outline-none print:border-none ${
                  schoolCheck.valid
                    ? "border-ink-100 dark:border-ink-700 focus:border-ink-700 dark:focus:border-ink-200 text-ink-900 dark:text-ink-50"
                    : "border-red-400 focus:border-red-600 text-red-700 dark:text-red-400"
                }`}
              />
              {!schoolCheck.valid && (
                <p className="mt-1 text-[11.5px] text-red-600 dark:text-red-400">
                  {schoolCheck.message}
                </p>
              )}
            </div>
          </div>
        );
      })()}

      {/* Table */}
      <div>
        <div className="grid grid-cols-12 gap-3 pb-2.5 border-b border-ink-300 dark:border-ink-600 stat-label">
          <div className="col-span-6">Subject</div>
          <div className="col-span-2 text-right">Formative</div>
          <div className="col-span-2 text-right">Summative</div>
          <div className="col-span-2 text-right">Overall</div>
        </div>
        {rows.length === 0 ? (
          <p className="py-8 text-center text-ink-400 italic font-serif text-lg">
            No subjects yet.
          </p>
        ) : (
          rows.map((r) => (
            <div
              key={r.id}
              className="grid grid-cols-12 gap-3 py-3.5 border-b border-ink-100 dark:border-ink-700 items-baseline"
            >
              <div className="col-span-6 min-w-0">
                <span className="text-[15px] text-ink-800 dark:text-ink-100 font-medium truncate block">
                  {r.name}
                </span>
              </div>
              <Cell on={r.hasAny} value={r.fa100} />
              <Cell on={r.hasAny} value={r.sa100} />
              <Cell on={r.hasAny} value={r.overall} />
            </div>
          ))
        )}
      </div>

      {/* GPA footer */}
      <div className="mt-7 pt-7 border-t-2 border-ink-800 dark:border-ink-200 flex items-end justify-between gap-6 flex-wrap">
        <div className="min-w-0">
          <div className="flex items-baseline gap-3 flex-wrap">
            <div className="stat-label">
              {state.forecast ? "Projected cumulative GPA" : "Cumulative GPA"}
            </div>
            <span className="chip bg-ink-100 dark:bg-ink-700 text-ink-600 dark:text-ink-300">
              {gpaBand(gpa)}
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-serif text-6xl sm:text-7xl text-ink-900 dark:text-ink-50 leading-none tracking-tight">
              {gpa == null ? "—" : fmt(gpa, 2)}
            </span>
            <span className="text-ink-300 dark:text-ink-500 font-sans text-lg">/5</span>
          </div>
          <p className="mt-3 max-w-lg font-serif italic text-[15px] text-ink-600 dark:text-ink-300 leading-relaxed">
            {gpaNote(gpa, state.forecast)}
          </p>
          {state.showMath && (
            <p className="mt-3 font-mono text-[12px] text-ink-500 dark:text-ink-400 no-print">
              {explainCumulative(
                state.subjects
                  .map((s) => computeSubjectStats(s, state.forecast))
                  .filter((s) => s.hasAnyValue)
                  .map((s) => s.gpa),
              )}
            </p>
          )}
        </div>
        <div className="flex flex-col items-end gap-1.5 no-print">
          <div className="flex items-center gap-2">
            <button type="button" onClick={onReset} className="btn-ghost text-xs">
              Reset
            </button>
            <button
              type="button"
              onClick={onAddSubject}
              disabled={!canAddSubject}
              title={
                canAddSubject
                  ? "Add a new subject"
                  : `Finish the previous subject first: ${addSubjectBlockedReasons.join(", ")}`
              }
              className={`btn-primary ${
                !canAddSubject
                  ? "opacity-40 cursor-not-allowed"
                  : ""
              }`}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Add subject
            </button>
          </div>
          {!canAddSubject && (
            <p className="text-[11px] text-amber-700 dark:text-amber-400 max-w-[14rem] text-right">
              {addSubjectBlockedReasons.join(" · ")}
            </p>
          )}
        </div>
      </div>

      {/* Print-only methodology */}
      <div className="hidden print:block mt-10 pt-6 border-t border-ink-200 text-[11px] text-ink-400 leading-relaxed">
        <p>
          <span className="font-medium text-ink-600">Methodology.</span> Each
          subject is graded over Formative Assessments (FA, weighted to 60 of
          100) and Summative Assessments (SA, weighted to 40 of 100). FA and SA
          columns are normalised to /100 to read like school marks. Overall =
          ΣFA + ΣSA. GPA per subject = Overall ÷ 20 on a five-point linear
          scale. Cumulative GPA = arithmetic mean of subject GPAs across
          subjects with at least one mark recorded.
        </p>
      </div>
    </article>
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
