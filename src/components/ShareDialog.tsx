import { useEffect, useState } from "react";
import type { AppState } from "../types";
import { buildShareUrl } from "../share";
import { Modal } from "./Modal";

type Props = {
  open: boolean;
  onClose: () => void;
  state: AppState;
};

export function ShareDialog({ open, onClose, state }: Props) {
  const [url, setUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setBusy(true);
    setCopied(false);
    buildShareUrl(state)
      .then((u) => setUrl(u))
      .catch(() => setUrl(""))
      .finally(() => setBusy(false));
  }, [open, state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked — user can copy manually */
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Share read-only link"
      subtitle="Encrypted in your browser. The link contains everything — your data is never sent to a server. Anyone with the link can view; without it, the payload is opaque."
      footer={
        <>
          <button type="button" onClick={onClose} className="btn-ghost text-xs">
            Close
          </button>
          <button
            type="button"
            onClick={copy}
            disabled={!url || busy}
            className="btn-primary"
          >
            {copied ? "Copied!" : "Copy link"}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div>
          <label className="stat-label">Shareable URL</label>
          <textarea
            readOnly
            value={busy ? "Generating…" : url}
            onClick={(e) => e.currentTarget.select()}
            rows={3}
            className="mt-1 w-full font-mono text-[12px] bg-ink-50 dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-md px-3 py-2 text-ink-700 dark:text-ink-200 break-all resize-none focus:outline-none focus:border-ink-700 dark:focus:border-ink-200"
          />
        </div>
        <div className="rounded-md bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 px-4 py-3 text-[12.5px] text-amber-900 dark:text-amber-200 leading-relaxed">
          <p>
            <span className="font-semibold">Heads up.</span> Whoever has
            this link can read everything in your report card. Treat it
            like a private link to a Google Doc — share it with people
            you trust.
          </p>
        </div>
        <div className="text-[12px] text-ink-500 dark:text-ink-400 leading-relaxed">
          <p>
            <span className="font-medium text-ink-700 dark:text-ink-200">
              How it works.
            </span>{" "}
            We encrypt your data with a fresh AES-GCM-256 key, stuff the
            key + IV + ciphertext into the URL fragment (the bit after
            <code className="mx-1">#</code>) and hand you the URL. The
            fragment never leaves the browser. Recipients open the URL,
            their browser decrypts locally, and they get a read-only
            view. Open in a different tab to import into your own.
          </p>
        </div>
      </div>
    </Modal>
  );
}
