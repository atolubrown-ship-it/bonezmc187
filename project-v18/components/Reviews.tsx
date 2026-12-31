"use client";
import { useRef } from "react";
import { useTr } from "@/lib/i18n";

type Review = { id: number; name: string; body: string; rating: number };

function Card({ r }: { r: Review }) {
  return (
    <figure className="rounded-xl border border-line bg-card p-5">
      <p aria-label={`${r.rating} / 5`}>{"★".repeat(r.rating)}</p>
      <blockquote className="my-3 text-muted">{r.body}</blockquote>
      <figcaption className="flex items-center gap-2">
        <span aria-hidden className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-charcoal text-muted">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></svg>
        </span>
        {r.name}
      </figcaption>
    </figure>
  );
}

export default function Reviews({ reviews, label, empty }: { reviews: Review[]; label: string; empty: string }) {
  const tr = useTr();
  const dialog = useRef<HTMLDialogElement>(null);
  const rest = reviews.slice(6);
  const lock = (on: boolean) => { document.body.style.overflow = on ? "hidden" : ""; };

  if (!reviews.length) return empty ? <p className="text-muted">{empty}</p> : null;
  return (
    <>
      <div className="grid gap-4 md:grid-cols-3">{reviews.slice(0, 6).map((r) => <Card key={r.id} r={r} />)}</div>
      {rest.length > 0 && (
        <>
          <button type="button" onClick={() => { dialog.current?.showModal(); lock(true); }}
            className="mx-auto mt-8 block rounded-full border border-white/40 px-8 py-3 text-sm font-semibold">
            {label || `${tr("Show all reviews")} (${reviews.length})`}
          </button>
          <dialog ref={dialog} onClose={() => lock(false)}
            className="m-auto max-h-[85svh] w-[min(92vw,40rem)] overflow-y-auto overscroll-contain rounded-2xl border border-line bg-ink p-0 text-paper backdrop:bg-black/70">
            <div className="sticky top-0 flex justify-end border-b border-line bg-ink p-3">
              <button type="button" onClick={() => dialog.current?.close()} className="rounded-full bg-paper px-5 py-2 text-sm font-semibold text-ink">{tr("Cancel")}</button>
            </div>
            <div className="space-y-4 p-4">{rest.map((r) => <Card key={r.id} r={r} />)}</div>
          </dialog>
        </>
      )}
    </>
  );
}
