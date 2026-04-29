import { useEffect, useMemo, useState } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type {
  AppState,
  Subject,
  StudentInfo,
  PrintTheme,
} from "./types";
import { loadState, saveState, uid, blankStudent } from "./storage";
import { exportToCsv, downloadCsv, importFromCsv } from "./csv";
import { isSubjectComplete } from "./validation";
import { diffStates, mergeStates, type StateDiff } from "./diff";
import { decryptShare, isShareFragment } from "./share";
import { useHistoryState } from "./hooks/useHistoryState";
import { useDarkMode } from "./hooks/useDarkMode";
import { SubjectCard } from "./components/SubjectCard";
import { ReportCard } from "./components/ReportCard";
import { WhatIfBanner } from "./components/WhatIfBanner";
import { Transcript } from "./components/Transcript";
import { ReverseWhatIfDialog } from "./components/ReverseWhatIfDialog";
import { DiffDialog } from "./components/DiffDialog";
import { ShareDialog } from "./components/ShareDialog";
import { SharedView } from "./components/SharedView";
import { ThemeToggle } from "./components/ThemeToggle";
import { UndoRedoButtons } from "./components/UndoRedoButtons";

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
  showMath: false,
  printTheme: "report",
  whatIfBannerDismissed: false,
});

function loadInitial(): AppState {
  const saved = loadState();
  if (saved && (saved.subjects.length > 0 || saved.student.fullName))
    return saved;
  return initial();
}

export default function App() {
  // Detect a shared link in the URL fragment first.
  const [sharedState, setSharedState] = useState<AppState | null | "loading">(
    () => (isShareFragment(window.location.hash) ? "loading" : null),
  );

  useEffect(() => {
    if (sharedState !== "loading") return;
    decryptShare(window.location.hash).then((s) => setSharedState(s));
  }, [sharedState]);

  // Theme.
  const { mode: themeMode, setMode: setThemeMode } = useDarkMode();

  // History-aware state.
  const {
    state,
    setState,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useHistoryState<AppState>(loadInitial);

  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [importMessage, setImportMessage] = useState<{
    tone: "ok" | "error";
    text: string;
  } | null>(null);

  // Pending import (held until the diff is confirmed).
  const [pendingImport, setPendingImport] = useState<{
    state: AppState;
    fileName: string;
    diff: StateDiff;
    mode: "replace" | "merge";
  } | null>(null);

  const [reverseOpen, setReverseOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  // Persist to localStorage on every change.
  useEffect(() => {
    saveState(state);
    setLastSavedAt(Date.now());
  }, [state]);

  useEffect(() => {
    if (!importMessage) return;
    const id = setTimeout(() => setImportMessage(null), 6000);
    return () => clearTimeout(id);
  }, [importMessage]);

  const updateSubject = (next: Subject) =>
    setState((s) => ({
      ...s,
      subjects: s.subjects.map((sub) => (sub.id === next.id ? next : sub)),
    }));

  const removeSubject = (id: string) =>
    setState((s) => ({
      ...s,
      subjects: s.subjects.filter((sub) => sub.id !== id),
    }));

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

  const toggleForecast = () =>
    setState((s) => ({ ...s, forecast: !s.forecast }));

  const toggleShowMath = () =>
    setState((s) => ({ ...s, showMath: !s.showMath }));

  const setPrintTheme = (theme: PrintTheme) =>
    setState((s) => ({ ...s, printTheme: theme }));

  const dismissBanner = () =>
    setState((s) => ({ ...s, whatIfBannerDismissed: true }));

  const clearAll = () => {
    if (
      !confirm(
        "Remove all subjects and grades? Your name and school will be kept.",
      )
    )
      return;
    setState((s) => ({ ...s, subjects: [blankSubject()], forecast: false }));
  };

  const updateStudent = (patch: Partial<StudentInfo>) =>
    setState((s) => ({ ...s, student: { ...s.student, ...patch } }));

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
      const initialMode: "replace" | "merge" = "merge";
      setPendingImport({
        state: result.state,
        fileName: file.name,
        diff: diffStates(state, result.state, initialMode),
        mode: initialMode,
      });
    } catch {
      setImportMessage({
        tone: "error",
        text: "Failed to read file. Make sure it's a valid CSV.",
      });
    }
  };

  const setImportMode = (mode: "replace" | "merge") => {
    setPendingImport((p) =>
      p ? { ...p, mode, diff: diffStates(state, p.state, mode) } : null,
    );
  };

  const confirmImport = () => {
    if (!pendingImport) return;
    if (pendingImport.mode === "replace") {
      setState({
        student: {
          fullName:
            pendingImport.state.student.fullName || state.student.fullName,
          school:
            pendingImport.state.student.school || state.student.school,
        },
        subjects:
          pendingImport.state.subjects.length > 0
            ? pendingImport.state.subjects
            : [blankSubject()],
        forecast: false,
        showMath: state.showMath,
        printTheme: state.printTheme,
        whatIfBannerDismissed: state.whatIfBannerDismissed,
      });
    } else {
      const merged = mergeStates(state, pendingImport.state);
      setState(merged);
    }
    setImportMessage({
      tone: "ok",
      text: `${pendingImport.mode === "merge" ? "Merged" : "Imported"} ${pendingImport.diff.totals.itemsAdded + pendingImport.diff.totals.itemsChanged} item-change(s) across ${pendingImport.diff.totals.subjectsAdded + pendingImport.diff.totals.subjectsChanged} subject(s).`,
    });
    setPendingImport(null);
  };

  // Drag-and-drop reorder.
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 4 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setState((s) => {
      const oldIndex = s.subjects.findIndex((sub) => sub.id === active.id);
      const newIndex = s.subjects.findIndex((sub) => sub.id === over.id);
      if (oldIndex < 0 || newIndex < 0) return s;
      return { ...s, subjects: arrayMove(s.subjects, oldIndex, newIndex) };
    });
  };

  const handlePrint = () => window.print();

  const adoptSharedView = () => {
    // Strip the share fragment and reload the editable app.
    history.replaceState(null, "", window.location.pathname);
    setSharedState(null);
  };

  const sortableIds = useMemo(
    () => state.subjects.map((s) => s.id),
    [state.subjects],
  );

  // Render the read-only shared view if applicable.
  if (sharedState === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-ink-500 dark:text-ink-400 font-serif italic text-lg">
          Decrypting shared report…
        </p>
      </div>
    );
  }
  if (sharedState && sharedState !== null) {
    return (
      <SharedView state={sharedState as AppState} onAdoptToMine={adoptSharedView} />
    );
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
        {/* Header */}
        <header className="mb-8 sm:mb-10 no-print flex items-start justify-between gap-4">
          <div>
            <h1 className="font-serif text-4xl sm:text-5xl text-ink-900 dark:text-ink-50 tracking-tight leading-none">
              Grades<span className="italic text-ink-400">.</span>
            </h1>
            <p className="mt-2 text-ink-500 dark:text-ink-400 text-[15px] max-w-md">
              A quiet calculator for marks, weighted across formative and
              summative work, expressed as GPA on a 5-point scale.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end">
            <UndoRedoButtons
              canUndo={canUndo}
              canRedo={canRedo}
              onUndo={undo}
              onRedo={redo}
            />
            <ThemeToggle mode={themeMode} onChange={setThemeMode} />
          </div>
        </header>

        {importMessage && (
          <div
            className={`no-print mb-6 rounded-xl border px-5 py-3.5 text-[13.5px] ${
              importMessage.tone === "ok"
                ? "border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-900 dark:text-emerald-200"
                : "border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/30 text-red-900 dark:text-red-200"
            }`}
            role="status"
          >
            {importMessage.text}
          </div>
        )}

        <WhatIfBanner
          forecast={state.forecast}
          dismissed={state.whatIfBannerDismissed}
          onToggle={toggleForecast}
          onDismiss={dismissBanner}
          onOpenReverse={() => setReverseOpen(true)}
        />

        <ReportCard
          state={state}
          onUpdateStudent={updateStudent}
          onToggleForecast={toggleForecast}
          onAddSubject={addSubject}
          onReset={clearAll}
          onExportCsv={handleExport}
          onImportCsv={handleImport}
          onShare={() => setShareOpen(true)}
          onOpenReverse={() => setReverseOpen(true)}
          onToggleShowMath={toggleShowMath}
          onSetPrintTheme={setPrintTheme}
          onPrint={handlePrint}
          lastSavedAt={lastSavedAt}
          canAddSubject={canAddSubject}
          addSubjectBlockedReasons={lastCompletion.reasons}
        />

        {state.printTheme === "transcript" && <Transcript state={state} />}

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={sortableIds}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-6 no-print">
              {state.subjects.map((subject) => (
                <SubjectCard
                  key={subject.id}
                  subject={subject}
                  forecast={state.forecast}
                  showMath={state.showMath}
                  onChange={updateSubject}
                  onRemove={() => removeSubject(subject.id)}
                />
              ))}
              {state.subjects.length === 0 && (
                <div className="text-center py-16 text-ink-400 dark:text-ink-500">
                  <p className="font-serif text-2xl italic mb-3">
                    No subjects yet.
                  </p>
                  <button
                    type="button"
                    onClick={addSubject}
                    className="btn-outline"
                  >
                    Add your first subject
                  </button>
                </div>
              )}
            </div>
          </SortableContext>
        </DndContext>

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
                  ? "border-ink-300 dark:border-ink-600 text-ink-500 dark:text-ink-400 hover:border-ink-700 dark:hover:border-ink-200 hover:text-ink-900 dark:hover:text-ink-50 hover:bg-white dark:hover:bg-ink-800 cursor-pointer"
                  : "border-ink-200 dark:border-ink-700 text-ink-300 dark:text-ink-600 cursor-not-allowed bg-ink-50 dark:bg-ink-800/50"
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

        <footer className="mt-12 pt-8 border-t border-ink-200 dark:border-ink-700 text-[12.5px] text-ink-400 dark:text-ink-500 leading-relaxed space-y-1 no-print">
          <p>
            <span className="font-medium text-ink-600 dark:text-ink-300">FA</span> formative · weights sum to 60.{" "}
            <span className="font-medium text-ink-600 dark:text-ink-300">SA</span> summative · weights sum to 40.
          </p>
          <p>
            Overall = ΣFA + ΣSA, both weighted by mark/100. GPA = Overall ÷ 20 (linear).
            Cumulative GPA = average of subject GPAs across subjects with marks.
          </p>
          <p>
            Auto-saves to your browser. Press ⌘Z to undo, ⌘⇧Z to redo. Drag the
            handle on a subject card to reorder. Share an encrypted read-only
            link with the Share button.
          </p>
        </footer>
      </div>

      {/* Dialogs */}
      <ReverseWhatIfDialog
        open={reverseOpen}
        onClose={() => setReverseOpen(false)}
        subjects={state.subjects}
      />
      <ShareDialog
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        state={state}
      />
      {pendingImport && (
        <DiffDialog
          open={true}
          onClose={() => setPendingImport(null)}
          onConfirm={confirmImport}
          diff={pendingImport.diff}
          mode={pendingImport.mode}
          onModeChange={setImportMode}
          fileName={pendingImport.fileName}
        />
      )}
    </div>
  );
}

