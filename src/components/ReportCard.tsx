import type { Subject } from "../types";
import {
  computeSubjectStats,
  computeOverallGpa,
  fmt,
  FA_TARGET,
  SA_TARGET,
} from "../calculations";

type Props = {
  subjects: Subject[];
  forecast: boolean;
  onToggleForecast: () => void;
  onAddSubject: () => void;
  onReset: () => void;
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
    return prefix + "You're passing — but there is real room to grow. Identify the subjects pulling you down.";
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

export function ReportCard({
  subjects,
  forecast,
  onToggleForecast,
  onAddSubject,
  onReset,
}: Props) {
  const today = new Date().toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const rows = subjects.map((s) => {
    const stats = computeSubjectStats(s, forecast);
    return {
      id: s.id,
      name: s.name?.trim() || "Untitled subject",
      fa100: (stats.faTotal * 100) / FA_TARGET,
      sa100: (stats.saTotal * 100) / SA_TARGET,
      overall: stats.overall,
      hasAny: stats.hasAnyValue,
    };
  });

  const { gpa, counted } = computeOverallGpa(subjects, forecast);
  const total = subjects.length;

  return (
    <article className="card p-6 sm:p-9 mb-8 report-card-print">
      <header className="flex items-start justify-between gap-4 mb-7 flex-wrap">
        <div>
          <p className="stat-label mb-1.5">
            {forecast ? "Projected report" : "Report card"}
          </p>
          <h2 className="font-serif text-3xl sm:text-[40px] text-ink-900 leading-[1.05] tracking-tight">
            Academic Summary
            <span className="italic text-ink-400">.</span>
          </h2>
          <p className="mt-2.5 text-[13px] text-ink-500">
            Generated {today}
            <span className="text-ink-200"> · </span>
            {counted} of {total} subject{total === 1 ? "" : "s"} with marks recorded
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap no-print">
          <button
            type="button"
            onClick={onToggleForecast}
            className={`btn ${
              forecast
                ? "bg-ink-800 text-ink-50 hover:bg-ink-700"
                : "btn-outline"
            }`}
            aria-pressed={forecast}
            title="Preview your GPA with hypothetical marks"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 12c3-7 15-7 18 0" />
              <circle cx="12" cy="12" r="2" />
            </svg>
            What-if {forecast ? "on" : "off"}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-outline"
            title="Save your report as PDF"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Download PDF
          </button>
        </div>
      </header>

      {/* Table */}
      <div>
        <div className="grid grid-cols-12 gap-3 pb-2.5 border-b border-ink-300 stat-label">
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
              className="grid grid-cols-12 gap-3 py-3.5 border-b border-ink-100 items-baseline"
            >
              <div className="col-span-6 min-w-0">
                <span className="text-[15px] text-ink-800 font-medium truncate block">
                  {r.name}
                </span>
              </div>
              <div className="col-span-2 text-right tabular-nums">
                {r.hasAny ? (
                  <>
                    <span className="font-serif text-lg text-ink-900">
                      {fmt(r.fa100, 2)}
                    </span>
                    <span className="text-ink-300 text-xs"> /100</span>
                  </>
                ) : (
                  <span className="text-ink-300">—</span>
                )}
              </div>
              <div className="col-span-2 text-right tabular-nums">
                {r.hasAny ? (
                  <>
                    <span className="font-serif text-lg text-ink-900">
                      {fmt(r.sa100, 2)}
                    </span>
                    <span className="text-ink-300 text-xs"> /100</span>
                  </>
                ) : (
                  <span className="text-ink-300">—</span>
                )}
              </div>
              <div className="col-span-2 text-right tabular-nums">
                {r.hasAny ? (
                  <>
                    <span className="font-serif text-lg text-ink-900">
                      {fmt(r.overall, 2)}
                    </span>
                    <span className="text-ink-300 text-xs"> /100</span>
                  </>
                ) : (
                  <span className="text-ink-300">—</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* GPA footer */}
      <div className="mt-7 pt-7 border-t-2 border-ink-800 flex items-end justify-between gap-6 flex-wrap">
        <div className="min-w-0">
          <div className="flex items-baseline gap-3 flex-wrap">
            <div className="stat-label">
              {forecast ? "Projected cumulative GPA" : "Cumulative GPA"}
            </div>
            <span className="chip bg-ink-100 text-ink-600">{gpaBand(gpa)}</span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-serif text-6xl sm:text-7xl text-ink-900 leading-none tracking-tight">
              {gpa == null ? "—" : fmt(gpa, 2)}
            </span>
            <span className="text-ink-300 font-sans text-lg">/5</span>
          </div>
          <p className="mt-3 max-w-lg font-serif italic text-[15px] text-ink-600 leading-relaxed">
            {gpaNote(gpa, forecast)}
          </p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={onReset}
            className="btn-ghost text-xs"
          >
            Reset
          </button>
          <button type="button" onClick={onAddSubject} className="btn-primary">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            Add subject
          </button>
        </div>
      </div>

      {/* Print-only signature line */}
      <div className="hidden print:block mt-10 pt-6 border-t border-ink-200 text-[11px] text-ink-400 leading-relaxed">
        <p>
          <span className="font-medium text-ink-600">Methodology.</span>{" "}
          Each subject is graded over Formative Assessments (FA, weighted to 60
          of 100) and Summative Assessments (SA, weighted to 40 of 100). FA and
          SA columns are normalised to /100 to read like school marks. Overall =
          ΣFA + ΣSA. GPA per subject = Overall ÷ 20 on a five-point linear
          scale. Cumulative GPA = arithmetic mean of subject GPAs across
          subjects with at least one mark recorded.
        </p>
      </div>
    </article>
  );
}
