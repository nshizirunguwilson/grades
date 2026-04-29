import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Single-state-with-history hook. Coalesces consecutive updates within
 * COALESCE_MS so rapid typing produces one history entry, not one per
 * keystroke. Cap at MAX_DEPTH past entries to bound memory.
 */

const COALESCE_MS = 600;
const MAX_DEPTH = 50;

type History<T> = { past: T[]; present: T; future: T[] };

export type UseHistoryState<T> = {
  state: T;
  setState: (updater: T | ((prev: T) => T)) => void;
  /** Replace state without recording a history entry (useful for hydration). */
  resetHistory: (next: T) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
};

export function useHistoryState<T>(
  initial: T | (() => T),
): UseHistoryState<T> {
  const [history, setHistory] = useState<History<T>>(() => ({
    past: [],
    present: typeof initial === "function" ? (initial as () => T)() : initial,
    future: [],
  }));
  const lastCommit = useRef(0);

  const setState = useCallback(
    (updater: T | ((prev: T) => T)) => {
      setHistory((h) => {
        const next =
          typeof updater === "function"
            ? (updater as (p: T) => T)(h.present)
            : updater;
        const now = Date.now();
        const coalesce =
          now - lastCommit.current < COALESCE_MS && h.past.length > 0;
        lastCommit.current = now;
        if (coalesce) {
          return { ...h, present: next, future: [] };
        }
        return {
          past: [...h.past, h.present].slice(-MAX_DEPTH),
          present: next,
          future: [],
        };
      });
    },
    [],
  );

  const resetHistory = useCallback((next: T) => {
    lastCommit.current = 0;
    setHistory({ past: [], present: next, future: [] });
  }, []);

  const undo = useCallback(() => {
    setHistory((h) => {
      if (h.past.length === 0) return h;
      const newPresent = h.past[h.past.length - 1];
      return {
        past: h.past.slice(0, -1),
        present: newPresent,
        future: [h.present, ...h.future].slice(0, MAX_DEPTH),
      };
    });
    lastCommit.current = 0;
  }, []);

  const redo = useCallback(() => {
    setHistory((h) => {
      if (h.future.length === 0) return h;
      const [newPresent, ...rest] = h.future;
      return {
        past: [...h.past, h.present].slice(-MAX_DEPTH),
        present: newPresent,
        future: rest,
      };
    });
    lastCommit.current = 0;
  }, []);

  // Keyboard shortcuts: Cmd/Ctrl+Z, Cmd/Ctrl+Shift+Z, Ctrl+Y.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey;
      if (!meta) return;
      const target = e.target as HTMLElement | null;
      // Don't hijack undo inside input/textarea — let the browser handle
      // text-level undo first. We still apply state-level undo if the
      // input doesn't consume it (e.g. the user just blurred).
      const isText =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;
      if (isText) return;
      const k = e.key.toLowerCase();
      if (k === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((k === "z" && e.shiftKey) || k === "y") {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  return {
    state: history.present,
    setState,
    resetHistory,
    undo,
    redo,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
  };
}
