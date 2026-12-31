"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { TEXT, SiteText } from "@/lib/text";
import { TEXT_DE, CONTENT_DE } from "@/lib/german";
import { emailHtml } from "@/lib/email-html";

const box = "w-full rounded-md border border-line bg-charcoal px-3 py-2 text-base";
const btn = "rounded-md border border-line bg-card px-4 py-2 text-sm";

export default function TextTab({ settings, publish, busy }: { settings: any; publish: (t: SiteText) => void; busy: boolean }) {
  const [draft, setDraft] = useState<SiteText>(settings.language === "de" ? { ...TEXT, ...settings.site_text, ...TEXT_DE, ...settings.german?.text } : { ...TEXT, ...settings.site_text });
  const [returning, setReturning] = useState(false);
  const html = emailHtml({ ...settings, email_footer: settings.language === "de" ? settings.german?.email_footer || CONTENT_DE.email_footer : settings.email_footer, text: draft },
    [returning ? draft.email_signin_line : draft.email_verify_line, draft.email_expiry_line], "12345678");

  return (
    <div className="space-y-3">
      <div className="sticky top-0 z-10 space-y-2 bg-ink py-2">
        <div className="flex gap-2">
          {[["New visitor", false], ["Returning visitor", true]].map(([label, value]) => (
            <button key={String(label)} type="button" aria-pressed={returning === value} onClick={() => setReturning(value as boolean)}
              className={`${btn} ${returning === value ? "!bg-paper !text-ink" : ""}`}>{label}</button>
          ))}
        </div>
        <p className="text-sm text-muted">Subject: {returning ? draft.email_signin_subject : draft.email_verify_subject} | {settings.name}</p>
        <iframe title="Email preview" sandbox="" srcDoc={html} className="h-72 w-full rounded-xl border border-line" />
      </div>
      {(Object.keys(TEXT) as (keyof SiteText)[])
        .sort((a, b) => Number(b.startsWith("email_")) - Number(a.startsWith("email_")))
        .map((k) => (
          <label key={k} className="block text-sm capitalize">{k.replaceAll("_", " ")}
            <input value={draft[k]} className={box} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} />
          </label>
        ))}
      <button type="button" disabled={busy} onClick={() => publish(draft)} className="w-full rounded-md bg-paper px-4 py-3 font-semibold text-ink">Publish</button>
    </div>
  );
}
