import type { AppState } from "../types";
import {
  computeOverallGpa,
  computeSubjectStats,
  fmt,
  FA_TARGET,
  SA_TARGET,
} from "../calculations";

type Props = { state: AppState };

function letter(gpa: number): string {
  if (gpa >= 4.5) return "A";
  if (gpa >= 4.0) return "A−";
  if (gpa >= 3.5) return "B+";
  if (gpa >= 3.0) return "B";
  if (gpa >= 2.5) return "C+";
  if (gpa >= 2.0) return "C";
  if (gpa >= 1.0) return "D";
  return "F";
}

/**
 * Formal "Transcript of Records" view, only rendered when the user
 * picks the Transcript print theme. Hidden on screen by default — a
 * print-time stylesheet flips its visibility along with `.transcript-print`.
 */
export function Transcript({ state }: Props) {
  const today = new Date().toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const { gpa, counted } = computeOverallGpa(state.subjects, false);

  return (
    <article
      className="transcript-print hidden print:block bg-white text-ink-900"
      // Inline style ensures correct padding at print time even if Tailwind misses.
      style={{ padding: "0", color: "#1a1813", background: "#fff" }}
    >
      {/* Header */}
      <div className="border-b-4 border-double border-ink-800 pb-6 mb-8 text-center">
        <p className="text-[11px] tracking-[0.3em] uppercase text-ink-500 font-medium">
          {state.student.school || "—"}
        </p>
        <h1 className="font-serif text-[40px] leading-none tracking-tight mt-3">
          Transcript of Records
        </h1>
        <p className="mt-3 text-[12.5px] text-ink-500">
          Issued {today}
        </p>
      </div>

      {/* Student */}
      <div className="grid grid-cols-2 gap-x-12 gap-y-2 mb-8 text-[13px]">
        <div>
          <p className="text-[10.5px] uppercase tracking-[0.18em] text-ink-500">
            Student
          </p>
          <p className="font-serif text-2xl mt-1">
            {state.student.fullName || "—"}
          </p>
        </div>
        <div>
          <p className="text-[10.5px] uppercase tracking-[0.18em] text-ink-500">
            Institution
          </p>
          <p className="font-serif text-2xl mt-1">
            {state.student.school || "—"}
          </p>
        </div>
      </div>

      {/* Table */}
      <table className="w-full border-collapse text-[12.5px]">
        <thead>
          <tr className="border-y-2 border-ink-800 text-[10.5px] uppercase tracking-[0.16em] text-ink-600">
            <th className="text-left py-2 font-medium">Course</th>
            <th className="text-right py-2 font-medium px-3">FA / 100</th>
            <th className="text-right py-2 font-medium px-3">SA / 100</th>
            <th className="text-right py-2 font-medium px-3">Overall / 100</th>
            <th className="text-right py-2 font-medium px-3">GPA / 5</th>
            <th className="text-right py-2 font-medium pl-3">Letter</th>
          </tr>
        </thead>
        <tbody>
          {state.subjects.map((s) => {
            const stats = computeSubjectStats(s, false);
            const fa = (stats.faTotal * 100) / FA_TARGET;
            const sa = (stats.saTotal * 100) / SA_TARGET;
            const has = stats.hasAnyValue;
            return (
              <tr
                key={s.id}
                className="border-b border-ink-200 align-baseline"
              >
                <td className="py-2.5 pr-3">{s.name?.trim() || "—"}</td>
                <td className="py-2.5 px-3 text-right tabular-nums font-serif text-base">
                  {has ? fmt(fa, 2) : "—"}
                </td>
                <td className="py-2.5 px-3 text-right tabular-nums font-serif text-base">
                  {has ? fmt(sa, 2) : "—"}
                </td>
                <td className="py-2.5 px-3 text-right tabular-nums font-serif text-base">
                  {has ? fmt(stats.overall, 2) : "—"}
                </td>
                <td className="py-2.5 px-3 text-right tabular-nums font-serif text-base">
                  {has ? fmt(stats.gpa, 2) : "—"}
                </td>
                <td className="py-2.5 pl-3 text-right tabular-nums font-serif text-base">
                  {has ? letter(stats.gpa) : "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="border-y-2 border-ink-800">
            <td className="pt-3 pb-1 font-medium tracking-wide uppercase text-[10.5px]">
              Cumulative
            </td>
            <td colSpan={3}></td>
            <td className="pt-3 pb-1 text-right tabular-nums font-serif text-2xl">
              {gpa == null ? "—" : fmt(gpa, 2)}
            </td>
            <td className="pt-3 pb-1 pl-3 text-right tabular-nums font-serif text-2xl">
              {gpa == null ? "—" : letter(gpa)}
            </td>
          </tr>
        </tfoot>
      </table>

      {/* Footer */}
      <div className="mt-12 grid grid-cols-2 gap-12">
        <div>
          <p className="text-[10.5px] uppercase tracking-[0.18em] text-ink-500">
            Issued by
          </p>
          <div className="mt-12 border-t border-ink-400 pt-1.5">
            <p className="text-[11px] text-ink-600">Authorised signature</p>
          </div>
        </div>
        <div>
          <p className="text-[10.5px] uppercase tracking-[0.18em] text-ink-500">
            Date
          </p>
          <div className="mt-12 border-t border-ink-400 pt-1.5">
            <p className="text-[11px] text-ink-600">{today}</p>
          </div>
        </div>
      </div>

      <p className="mt-12 text-[10px] text-ink-500 leading-relaxed border-t border-ink-200 pt-3">
        <span className="font-medium text-ink-700">Methodology.</span> Each
        course graded over Formative Assessments (60 / 100) and Summative
        Assessments (40 / 100). Overall = ΣFA + ΣSA. GPA = Overall ÷ 20
        on a five-point linear scale. Cumulative GPA = arithmetic mean of
        course GPAs across courses with at least one mark recorded.
        Counted: {counted} course{counted === 1 ? "" : "s"}.
      </p>
    </article>
  );
}
