"use client";

import { useRef, useState } from "react";
import { backupFilename, buildBackup, parseBackup } from "@/lib/backup";
import { exportBooks, restoreBooks } from "@/app/(private)/actions";

export default function BackupSection({ count }: { count: number }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  async function download() {
    const result = await exportBooks();
    if ("error" in result) {
      setMessage({ text: result.error, error: true });
      return;
    }
    const blob = new Blob([JSON.stringify(buildBackup(result.items), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = backupFilename();
    a.click();
    URL.revokeObjectURL(url);
  }

  async function restore(file: File | undefined) {
    if (!file) return;
    let text: string;
    try {
      text = await file.text();
    } catch {
      setMessage({ text: "Couldn't read that file.", error: true });
      return;
    }
    const parsed = parseBackup(text);
    if ("error" in parsed) {
      setMessage({ text: parsed.error, error: true });
      return;
    }
    const result = await restoreBooks(parsed.items);
    if ("error" in result) {
      setMessage({ text: result.error, error: true });
      return;
    }
    const plural = (n: number) => `${n} ${n === 1 ? "book" : "books"}`;
    const parts = [`Restored ${plural(result.added)}`];
    if (result.skipped > 0) parts.push(`${result.skipped} already here`);
    const unreadable = parsed.invalid + result.invalid;
    if (unreadable > 0) parts.push(`${unreadable} unreadable and left out`);
    setMessage({ text: parts.join(", ") + ".", error: false });
  }

  return (
    <section aria-labelledby="backup-heading" className="mt-12">
      <h2 id="backup-heading" className="label-caps">Back up your list</h2>
      <p className="mt-3 max-w-[52ch] text-muted">
        Your books are stored in your account. Keep a copy as a file, or restore one from an earlier backup.
      </p>
      <button
        type="button"
        onClick={download}
        disabled={count === 0}
        className="mt-4 min-h-11 rounded-sm border border-rule bg-white/60 px-5 py-2 text-sm font-medium transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-rule disabled:hover:text-inherit"
      >
        Download backup
      </button>
      <button
        type="button"
        onClick={() => fileInput.current?.click()}
        className="ml-3 mt-4 min-h-11 rounded-sm border border-rule bg-white/60 px-5 py-2 text-sm font-medium transition-colors hover:border-accent hover:text-accent"
      >
        Restore from backup
      </button>
      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        aria-label="Choose a backup file"
        className="hidden"
        onChange={async (e) => {
          const input = e.currentTarget;
          await restore(input.files?.[0]);
          input.value = ""; // allow choosing the same file again
        }}
      />
      <p className={`mt-3 min-h-5 text-sm ${message?.error ? "text-accent" : "text-muted"}`} role="status" aria-live="polite">
        {message?.text}
      </p>
    </section>
  );
}
