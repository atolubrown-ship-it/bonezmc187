"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";

export default function LanguageTab({ settings, publish }: { settings: any; publish: (d: object) => void }) {
  const [language, setLanguage] = useState(settings.language ?? "en");
  return (
    <div className="space-y-3">
      <label className="block text-sm">Website language
        <select value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full rounded-md border border-line bg-charcoal px-3 py-2 text-base">
          <option value="en">English</option><option value="de">German</option>
        </select>
      </label>
      <button type="button" className="w-full rounded-md bg-paper px-4 py-3 font-semibold text-ink" onClick={() => publish({ language })}>Publish</button>
    </div>
  );
}
