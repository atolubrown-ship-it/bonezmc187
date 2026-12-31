"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { CONTENT_DE } from "@/lib/german";

const box = "w-full rounded-md border border-line bg-charcoal px-3 py-2 text-base";

export default function LanguageTab({ settings, reviews, publish }: { settings: any; reviews: any[]; publish: (d: object) => void }) {
  const [language, setLanguage] = useState(settings.language ?? "en");
  const [german, setGerman] = useState<any>(settings.german ?? {});
  const field = (label: string, value: string, change: (v: string) => void, hint = "") => (
    <label className="block text-sm">{label}<textarea rows={3} value={value} placeholder={hint} className={box} onChange={(e) => change(e.target.value)} /></label>
  );
  return (
    <div className="space-y-3">
      <label className="block text-sm">Website language
        <select value={language} onChange={(e) => setLanguage(e.target.value)} className={box}><option value="en">English</option><option value="de">German</option></select>
      </label>
      <p className="text-sm text-muted">Your German wording. Leave a box empty to use the built-in text.</p>
      {Object.entries(CONTENT_DE).map(([k, v]) => <div key={k}>{field(`German ${k.replaceAll("_", " ")}`, german[k] ?? "", (x) => setGerman({ ...german, [k]: x }), v)}</div>)}
      {reviews.map((r) => <div key={r.id}>{field(`German review from ${r.name}`, german.reviews?.[r.id] ?? "",
        (x) => setGerman({ ...german, reviews: { ...german.reviews, [r.id]: x } }), r.body)}</div>)}
      <button type="button" className="w-full rounded-md bg-paper px-4 py-3 font-semibold text-ink" onClick={() => publish({ language, german })}>Publish</button>
    </div>
  );
}
