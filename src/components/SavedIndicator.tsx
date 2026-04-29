import { useEffect, useState } from "react";

type Props = { lastSavedAt: number | null };

function relative(ms: number): string {
  if (ms < 3000) return "Saved just now";
  const s = Math.floor(ms / 1000);
  if (s < 60) return `Saved ${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `Saved ${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `Saved ${h}h ago`;
  const d = Math.floor(h / 24);
  return `Saved ${d}d ago`;
}

export function SavedIndicator({ lastSavedAt }: Props) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(id);
  }, []);

  if (!lastSavedAt) return null;
  const diff = Math.max(0, now - lastSavedAt);
  const justSaved = diff < 1500;

  return (
    <span
      className="inline-flex items-center gap-1.5 text-[11px] text-ink-400 dark:text-ink-500"
      title="Your data is auto-saved to this browser on every change."
      aria-live="polite"
    >
      <span
        className={`relative flex h-1.5 w-1.5 ${justSaved ? "" : "opacity-60"}`}
      >
        {justSaved && (
          <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75 animate-ping" />
        )}
        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-600 dark:bg-emerald-400" />
      </span>
      {relative(diff)}
    </span>
  );
}
