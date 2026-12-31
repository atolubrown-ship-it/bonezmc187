"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useRef, useState } from "react";
import { Draft, parseReviews } from "@/lib/import-reviews";

const btn = "rounded-md border border-line bg-card px-4 py-2 text-sm";

export default function ImportReviews({ api, reload }: { api: (body: object) => Promise<any>; reload: () => Promise<void> }) {
  const input = useRef<HTMLInputElement>(null);
  const [ready, setReady] = useState<{ valid: Draft[]; invalid: string[] } | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function choose(file?: File) {
    if (!file) return;
    setReady(null); setStatus("");
    try {
      if (file.size > 2 * 1024 * 1024) throw new Error("That file is over 2 MB.");
      setReady(parseReviews(await file.text()));
    } catch (e) { setStatus((e as Error).message); }
  }

  async function run() {
    if (!ready) return;
    setBusy(true); setStatus("Importing…");
    const result = await api({ action: "review_import", data: { reviews: ready.valid } });
    if (result) {
      await reload();
      setStatus(`Imported ${result.imported} drafts. Skipped ${result.duplicates} duplicates. ${result.warning ?? ""}`);
      setReady(null);
    } else setStatus("Import failed. See the message at the top.");
    setBusy(false);
  }

  return (
    <div className="space-y-2">
      <input ref={input} type="file" accept=".json,application/json" className="hidden"
        onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ""; }} />
      <button type="button" className={btn} disabled={busy} onClick={() => input.current?.click()}>Import Reviews</button>
      <p role="status" className="text-sm text-muted">{status}</p>
      {ready && (
        <div className="space-y-2 rounded-xl border border-line bg-card p-4">
          <p>{ready.valid.length} reviews ready to import as drafts. {ready.invalid.length} invalid.</p>
          {ready.invalid.slice(0, 5).map((m) => <p key={m} className="text-sm text-muted">{m}</p>)}
          <button type="button" className={btn} disabled={busy || !ready.valid.length} onClick={run}>Confirm import</button>{" "}
          <button type="button" className={btn} disabled={busy} onClick={() => setReady(null)}>Cancel</button>
        </div>
      )}
    </div>
  );
}
