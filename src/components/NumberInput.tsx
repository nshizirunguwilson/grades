import { useEffect, useState } from "react";

type Props = {
  value: number | null;
  onChange: (v: number | null) => void;
  placeholder?: string;
  className?: string;
  min?: number;
  max?: number;
  step?: number;
  ariaLabel?: string;
};

export function NumberInput({
  value,
  onChange,
  placeholder,
  className,
  min,
  max,
  step,
  ariaLabel,
}: Props) {
  const [text, setText] = useState<string>(value == null ? "" : String(value));

  useEffect(() => {
    setText(value == null ? "" : String(value));
  }, [value]);

  return (
    <input
      type="number"
      inputMode="decimal"
      aria-label={ariaLabel}
      placeholder={placeholder}
      className={className}
      min={min}
      max={max}
      step={step}
      value={text}
      onChange={(e) => {
        const t = e.target.value;
        setText(t);
        if (t === "") {
          onChange(null);
          return;
        }
        const n = Number(t);
        if (Number.isFinite(n)) onChange(n);
      }}
      onBlur={() => {
        if (text === "") return;
        const n = Number(text);
        if (!Number.isFinite(n)) {
          setText(value == null ? "" : String(value));
        }
      }}
    />
  );
}
