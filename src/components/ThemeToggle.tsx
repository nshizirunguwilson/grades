import type { ThemeMode } from "../hooks/useDarkMode";

type Props = {
  mode: ThemeMode;
  onChange: (m: ThemeMode) => void;
};

export function ThemeToggle({ mode, onChange }: Props) {
  const cycle = () => {
    onChange(mode === "auto" ? "light" : mode === "light" ? "dark" : "auto");
  };
  const label =
    mode === "auto" ? "Auto" : mode === "light" ? "Light" : "Dark";
  return (
    <button
      type="button"
      onClick={cycle}
      className="btn-outline"
      title={`Theme: ${label}. Click to cycle Auto → Light → Dark.`}
      aria-label={`Theme: ${label}`}
    >
      {mode === "auto" && (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3v18" />
          <path d="M12 12 H21 A9 9 0 0 0 12 3" fill="currentColor" />
        </svg>
      )}
      {mode === "light" && (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      )}
      {mode === "dark" && (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
