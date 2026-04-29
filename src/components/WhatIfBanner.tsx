type Props = {
  forecast: boolean;
  dismissed: boolean;
  onToggle: () => void;
  onDismiss: () => void;
  onOpenReverse: () => void;
};

export function WhatIfBanner({
  forecast,
  dismissed,
  onToggle,
  onDismiss,
  onOpenReverse,
}: Props) {
  if (!forecast) {
    if (dismissed) return null;
    return (
      <div className="no-print mb-6 rounded-xl border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 px-5 py-4 flex items-start gap-4">
        <div className="hidden sm:flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink-100 dark:bg-ink-700 text-ink-700 dark:text-ink-200">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4M12 8h.01" />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[13.5px] text-ink-700 dark:text-ink-200 leading-relaxed">
            <span className="font-medium text-ink-900 dark:text-ink-50">
              What-if mode
            </span>{" "}
            lets you preview a future GPA. Turn it on, type hypothetical
            scores into mark fields, and your projected report updates
            live — without overwriting any real grades. Looking for a
            target instead?{" "}
            <button
              type="button"
              onClick={onOpenReverse}
              className="underline underline-offset-2 hover:text-ink-900 dark:hover:text-ink-50"
            >
              Try "what do I need?"
            </button>
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button type="button" onClick={onToggle} className="btn-outline text-xs">
            Try it
          </button>
          <button
            type="button"
            onClick={onDismiss}
            className="btn-ghost text-xs p-1.5"
            aria-label="Dismiss"
            title="Dismiss this hint"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="no-print mb-6 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50/80 dark:bg-amber-900/30 px-5 py-4">
      <div className="flex items-start gap-4">
        <div className="hidden sm:flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-200 dark:bg-amber-800 text-amber-900 dark:text-amber-200">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12c3-7 15-7 18 0" />
            <circle cx="12" cy="12" r="2" />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[13.5px] text-amber-900 dark:text-amber-200 leading-relaxed">
            <span className="font-medium">What-if mode is on.</span> Type
            hypothetical scores into any mark field — they appear in
            italic and feed the projected GPA above. Real grades stay
            untouched. Toggle off to return to your actual report.
          </p>
        </div>
        <button
          type="button"
          onClick={onToggle}
          className="btn text-xs shrink-0 bg-amber-900 dark:bg-amber-700 text-amber-50 hover:bg-amber-950 dark:hover:bg-amber-600"
        >
          Turn off
        </button>
      </div>
    </div>
  );
}
