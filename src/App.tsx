import { useEffect, useState } from "react";
import type { AppState, Subject, StudentInfo } from "./types";
import { loadState, saveState, uid, blankStudent } from "./storage";
import { exportToCsv, downloadCsv, importFromCsv } from "./csv";
import { isSubjectComplete } from "./validation";
import { SubjectCard } from "./components/SubjectCard";
import { ReportCard } from "./components/ReportCard";
import { WhatIfBanner } from "./components/WhatIfBanner";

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

const initial = (): AppState => ({
  student: blankStudent(),
  subjects: [sample()],
  forecast: false,
});

export default function App() {
  const [state, setState] = useState<AppState>(() => {
    const saved = loadState();
    if (saved && (saved.subjects.length > 0 || saved.student.fullName))
      return saved;
    return initial();
  });
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [importMessage, setImportMessage] = useState<{
    tone: "ok" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    saveState(state);
    setLastSavedAt(Date.now());
  }, [state]);

  // auto-dismiss import banner
  useEffect(() => {
    if (!importMessage) return;
    const id = setTimeout(() => setImportMessage(null), 6000);
    return () => clearTimeout(id);
  }, [importMessage]);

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

  const lastSubject =
    state.subjects.length > 0
      ? state.subjects[state.subjects.length - 1]
      : null;
  const lastCompletion = lastSubject
    ? isSubjectComplete(lastSubject)
    : { complete: true, reasons: [] };
  const canAddSubject = state.subjects.length === 0 || lastCompletion.complete;

  const addSubject = () => {
    if (!canAddSubject) return;
    setState((s) => ({ ...s, subjects: [...s.subjects, blankSubject()] }));
  };

  const toggleForecast = () => {
    setState((s) => ({ ...s, forecast: !s.forecast }));
  };

  const clearAll = () => {
    if (!confirm("Remove all subjects and grades? Your name and school will be kept."))
      return;
    setState((s) => ({ ...s, subjects: [blankSubject()], forecast: false }));
  };

  const updateStudent = (patch: Partial<StudentInfo>) => {
    setState((s) => ({ ...s, student: { ...s.student, ...patch } }));
  };

  const handleExport = () => {
    const csv = exportToCsv(state);
    const stamp = new Date().toISOString().slice(0, 10);
    const stem =
      state.student.fullName?.trim().replace(/\s+/g, "_").toLowerCase() ||
      "grades";
    downloadCsv(`${stem}_${stamp}.csv`, csv);
  };

  const handleImport = async (file: File) => {
    try {
      const text = await file.text();
      const result = importFromCsv(text);
      if (!result.ok || !result.state) {
        setImportMessage({
          tone: "error",
          text:
            result.errors[0] ??
            "Couldn't read that file. Expected columns: Student, School, Subject, Item, Type, Weight, Value.",
        });
        return;
      }
      const proceed = confirm(
        `Replace your current data with ${result.state.subjects.length} subject(s) and ${result.rowsImported} grade item(s) from "${file.name}"?`,
      );
      if (!proceed) return;
      setState({
        student: {
          fullName: result.state.student.fullName || state.student.fullName,
          school: result.state.student.school || state.student.school,
        },
        subjects:
          result.state.subjects.length > 0
            ? result.state.subjects
            : [blankSubject()],
        forecast: false,
      });
      const notes =
        result.errors.length > 0
          ? ` (${result.errors.length} row${result.errors.length === 1 ? "" : "s"} skipped)`
          : "";
      setImportMessage({
        tone: "ok",
        text: `Imported ${result.rowsImported} item(s) across ${result.state.subjects.length} subject(s)${notes}.`,
      });
    } catch (err) {
      setImportMessage({
        tone: "error",
        text: "Failed to read file. Make sure it's a valid CSV.",
      });
    }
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

        {/* Import status */}
        {importMessage && (
          <div
            className={`no-print mb-6 rounded-xl border px-5 py-3.5 text-[13.5px] ${
              importMessage.tone === "ok"
                ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                : "border-red-300 bg-red-50 text-red-900"
            }`}
            role="status"
          >
            {importMessage.text}
          </div>
        )}

        {/* What-if explainer / status */}
        <WhatIfBanner forecast={state.forecast} onToggle={toggleForecast} />

        {/* Report card */}
        <ReportCard
          state={state}
          onUpdateStudent={updateStudent}
          onToggleForecast={toggleForecast}
          onAddSubject={addSubject}
          onReset={clearAll}
          onExportCsv={handleExport}
          onImportCsv={handleImport}
          lastSavedAt={lastSavedAt}
          canAddSubject={canAddSubject}
          addSubjectBlockedReasons={lastCompletion.reasons}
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
              disabled={!canAddSubject}
              title={
                canAddSubject
                  ? "Add another subject"
                  : `Finish the previous subject first: ${lastCompletion.reasons.join(", ")}`
              }
              className={`w-full flex items-center justify-center gap-2 py-5 rounded-xl border border-dashed transition-colors text-sm font-medium ${
                canAddSubject
                  ? "border-ink-300 text-ink-500 hover:border-ink-700 hover:text-ink-900 hover:bg-white cursor-pointer"
                  : "border-ink-200 text-ink-300 cursor-not-allowed bg-ink-50"
              }`}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
              {canAddSubject
                ? "Add another subject"
                : `Finish previous subject — ${lastCompletion.reasons.join(", ")}`}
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
          <p>
            Auto-saves to your browser on every change. Export a CSV to back up
            or share with friends; importing replaces your current data.
          </p>
        </footer>
      </div>
    </div>
  );
}
