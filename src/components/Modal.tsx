import { useEffect, type ReactNode } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  widthClass?: string;
};

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  widthClass = "max-w-xl",
}: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 no-print">
      <div
        className="absolute inset-0 bg-ink-900/40 dark:bg-ink-900/70 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={`relative w-full ${widthClass} max-h-[85vh] overflow-y-auto card p-6 sm:p-8`}
      >
        <header className="flex items-start justify-between gap-4 mb-5">
          <div className="min-w-0">
            <h2
              id="modal-title"
              className="font-serif text-2xl sm:text-3xl text-ink-900 dark:text-ink-50 leading-tight tracking-tight"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1.5 text-[13px] text-ink-500 dark:text-ink-400">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-ghost text-xs"
            aria-label="Close"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </header>
        <div>{children}</div>
        {footer && (
          <footer className="mt-6 flex flex-wrap items-center justify-end gap-2 pt-5 border-t border-ink-200 dark:border-ink-700">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
}
