import { useEffect, useMemo, useState } from "react";
import type { AppState, Subject } from "./types";
import { loadState, saveState, uid } from "./storage";
import { computeOverallGpa, fmt } from "./calculations";
import { SubjectCard } from "./components/SubjectCard";

const sample = (): Subject => ({
  id: uid(),
  name: "Introduction to Python Programming and Databases",
  items: [
    { id: uid(), name: "Quiz 1", type: "FA", weight: 10, value: null, whatIf: null },
    { id: uid(), name: "Assignment 1", type: "FA", weight: 20, value: null, whatIf: null },
    { id: uid(), name: "Project", type: "FA", weight: 30, value: null, whatIf: null },
    { id: uid(), name: "Midterm", type: "SA", weight: 15, value: null, whatIf: null },
    { id: uid(), name: "Final Exam", type: "SA", weight: 25, value: null, whatIf: null },
  ],
});

const blankSubject = (): Subject => ({
  id: uid(),
  name: "",
  items: [],
});

export default function App() {
  const [state, setState] = useState<AppState>(() => {
    const saved = loadState();
    if (saved && saved.subjects.length > 0) return saved;
    return { subjects: [sample()], forecast: false };
  });

  useEffect(() => {
    saveState(state);
  }, [state]);

  const { gpa, counted } = useMemo(
    () => computeOverallGpa(state.subjects, state.forecast),
    [state.subjects, state.forecast],
  );

  const updateSubject = (next: Subject) => {
    setState((s) => ({
      ...s,
      subjects: s.subjects.map((sub) => (sub.id === next.id ? next : sub)),
    }));
  };

  const removeSubject = (id: string) => {
    setState((s) => ({
      ...s,
      subjects: s.subjects.filter((sub) => sub.id !== id),
    }));
  };

  const addSubject = () => {
    setState((s) => ({ ...s, subjects: [...s.subjects, blankSubject()] }));
  };

  const toggleForecast = () => {
    setState((s) => ({ ...s, forecast: !s.forecast }));
  };

  const clearAll = () => {
    if (!confirm("Remove all subjects and grades?")) return;
    setState({ subjects: [blankSubject()], forecast: false });
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
        {/* Header */}
        <header className="mb-10 sm:mb-14">
          <div className="flex items-baseline justify-between gap-4 flex-wrap">
            <div>
              <h1 className="font-serif text-4xl sm:text-5xl text-ink-900 tracking-tight leading-none">
                Grades<span className="italic text-ink-400">.</span>
              </h1>
              <p className="mt-2 text-ink-500 text-[15px] max-w-md">
                A quiet calculator for marks, weighted across formative and
                summative work, expressed as GPA on a 5-point scale.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleForecast}
                className={`btn ${
                  state.forecast
                    ? "bg-ink-800 text-ink-50 hover:bg-ink-700"
                    : "btn-outline"
                }`}
                aria-pressed={state.forecast}
                title="Fill empty marks with hypothetical values to preview your GPA"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 12c3-7 15-7 18 0" />
                  <circle cx="12" cy="12" r="2" />
                </svg>
                What-if {state.forecast ? "on" : "off"}
              </button>
            </div>
          </div>
        </header>

        {/* Cumulative summary */}
        <section className="card p-6 sm:p-8 mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
          <div>
            <div className="stat-label">
              {state.forecast ? "Projected GPA" : "Cumulative GPA"}
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-serif text-6xl sm:text-7xl text-ink-900 leading-none tracking-tight">
                {gpa == null ? "—" : fmt(gpa, 2)}
              </span>
              <span className="text-ink-300 font-sans text-lg">/5</span>
            </div>
            <p className="mt-2 text-[13px] text-ink-400">
              {counted === 0
                ? "Add marks to see your GPA."
                : `Averaged across ${counted} subject${counted === 1 ? "" : "s"}.`}
              {state.forecast && counted > 0 && (
                <span className="italic text-ink-500">
                  {" "}
                  · Includes what-if marks for empty items.
                </span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button type="button" onClick={addSubject} className="btn-primary">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Add subject
            </button>
            <button type="button" onClick={clearAll} className="btn-ghost text-xs">
              Reset
            </button>
          </div>
        </section>

        {/* Subjects */}
        <div className="space-y-6">
          {state.subjects.map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              forecast={state.forecast}
              onChange={updateSubject}
              onRemove={() => removeSubject(subject.id)}
            />
          ))}
          {state.subjects.length === 0 && (
            <div className="text-center py-16 text-ink-400">
              <p className="font-serif text-2xl italic mb-3">No subjects yet.</p>
              <button type="button" onClick={addSubject} className="btn-outline">
                Add your first subject
              </button>
            </div>
          )}
        </div>

        {/* Legend */}
        <footer className="mt-14 pt-8 border-t border-ink-200 text-[12.5px] text-ink-400 leading-relaxed space-y-1">
          <p>
            <span className="font-medium text-ink-600">FA</span> formative · weights sum to 60.{" "}
            <span className="font-medium text-ink-600">SA</span> summative · weights sum to 40.
          </p>
          <p>
            Overall = ΣFA + ΣSA, both weighted by mark/100. GPA = Overall ÷ 20 (linear).
            Cumulative GPA = average of subject GPAs.
          </p>
          <p>What-if mode previews empty marks without overwriting them. Data is saved locally in your browser.</p>
        </footer>
      </div>
    </div>
  );
}
