import { useEffect, useState } from "react";
import type { AppState, Subject } from "./types";
import { loadState, saveState, uid } from "./storage";
import { SubjectCard } from "./components/SubjectCard";
import { ReportCard } from "./components/ReportCard";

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
        <header className="mb-8 sm:mb-10 no-print">
          <h1 className="font-serif text-4xl sm:text-5xl text-ink-900 tracking-tight leading-none">
            Grades<span className="italic text-ink-400">.</span>
          </h1>
          <p className="mt-2 text-ink-500 text-[15px] max-w-md">
            A quiet calculator for marks, weighted across formative and
            summative work, expressed as GPA on a 5-point scale.
          </p>
        </header>

        {/* Report card (top) */}
        <ReportCard
          subjects={state.subjects}
          forecast={state.forecast}
          onToggleForecast={toggleForecast}
          onAddSubject={addSubject}
          onReset={clearAll}
        />

        {/* Subjects */}
        <div className="space-y-6 no-print">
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

        {/* Bottom add-subject (so you don't scroll back up) */}
        {state.subjects.length > 0 && (
          <div className="mt-6 no-print">
            <button
              type="button"
              onClick={addSubject}
              className="w-full flex items-center justify-center gap-2 py-5 rounded-xl border border-dashed border-ink-300 text-ink-500 hover:border-ink-700 hover:text-ink-900 hover:bg-white transition-colors text-sm font-medium"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Add another subject
            </button>
          </div>
        )}

        {/* Legend */}
        <footer className="mt-12 pt-8 border-t border-ink-200 text-[12.5px] text-ink-400 leading-relaxed space-y-1 no-print">
          <p>
            <span className="font-medium text-ink-600">FA</span> formative · weights sum to 60.{" "}
            <span className="font-medium text-ink-600">SA</span> summative · weights sum to 40.
          </p>
          <p>
            Overall = ΣFA + ΣSA, both weighted by mark/100. GPA = Overall ÷ 20 (linear).
            Cumulative GPA = average of subject GPAs across subjects with marks.
          </p>
          <p>What-if mode previews empty marks without overwriting them. Data is saved locally in your browser.</p>
        </footer>
      </div>
    </div>
  );
}
