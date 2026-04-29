type Props = {
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
};

export function UndoRedoButtons({ canUndo, canRedo, onUndo, onRedo }: Props) {
  return (
    <div className="inline-flex items-center rounded-md border border-ink-200 dark:border-ink-700 overflow-hidden">
      <button
        type="button"
        onClick={onUndo}
        disabled={!canUndo}
        title="Undo (⌘Z / Ctrl+Z)"
        aria-label="Undo"
        className={`px-2.5 py-1.5 transition-colors ${
          canUndo
            ? "text-ink-700 hover:bg-ink-100 dark:text-ink-200 dark:hover:bg-ink-700"
            : "text-ink-300 cursor-not-allowed dark:text-ink-600"
        }`}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 7v6h6" />
          <path d="M3 13a9 9 0 1 0 3-7.7L3 8" />
        </svg>
      </button>
      <span className="w-px self-stretch bg-ink-200 dark:bg-ink-700" />
      <button
        type="button"
        onClick={onRedo}
        disabled={!canRedo}
        title="Redo (⌘⇧Z / Ctrl+Y)"
        aria-label="Redo"
        className={`px-2.5 py-1.5 transition-colors ${
          canRedo
            ? "text-ink-700 hover:bg-ink-100 dark:text-ink-200 dark:hover:bg-ink-700"
            : "text-ink-300 cursor-not-allowed dark:text-ink-600"
        }`}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 7v6h-6" />
          <path d="M21 13a9 9 0 1 1-3-7.7L21 8" />
        </svg>
      </button>
    </div>
  );
}
