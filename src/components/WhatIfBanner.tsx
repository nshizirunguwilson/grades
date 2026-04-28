type Props = {
  forecast: boolean;
  onToggle: () => void;
};

export function WhatIfBanner({ forecast, onToggle }: Props) {
  if (!forecast) {
    return (
      <div className="no-print mb-6 rounded-xl border border-ink-200 bg-white px-5 py-4 flex items-start gap-4">
        <div className="hidden sm:flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink-100 text-ink-700">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4M12 8h.01" />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[13.5px] text-ink-700 leading-relaxed">
            <span className="font-medium text-ink-900">What-if mode</span> lets
            you preview a future GPA. Turn it on, type hypothetical scores into
            empty mark fields, and your projected report updates live —
            without overwriting any real grades.
          </p>
        </div>
        <button
          type="button"
          onClick={onToggle}
          className="btn-outline text-xs shrink-0"
        >
          Try it
        </button>
      </div>
    );
  }

  return (
    <div className="no-print mb-6 rounded-xl border border-amber-300 bg-amber-50/80 px-5 py-4">
      <div className="flex items-start gap-4">
        <div className="hidden sm:flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-200 text-amber-900">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12c3-7 15-7 18 0" />
            <circle cx="12" cy="12" r="2" />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[13.5px] text-amber-900 leading-relaxed">
            <span className="font-medium">What-if mode is on.</span> Type
            hypothetical scores into any empty mark field — they appear in
            italic and feed the projected GPA above. Your real grades stay
            untouched. Toggle off to return to your actual report.
          </p>
        </div>
        <button
          type="button"
          onClick={onToggle}
          className="btn text-xs shrink-0 bg-amber-900 text-amber-50 hover:bg-amber-950"
        >
          Turn off
        </button>
      </div>
    </div>
  );
}
