"use client";
import { useTr } from "@/lib/i18n";
import { useState } from "react";

export default function About({ text, limit }: { text: string; limit: number }) {
  const tr = useTr();
  const [open, setOpen] = useState(false);
  const words = text.trim().split(/(\s+)/); // keeps spaces and line breaks
  const long = words.length > limit * 2 - 1;
  return (
    <p className="max-w-xl whitespace-pre-line text-muted">
      {open || !long ? text : `${words.slice(0, limit * 2 - 1).join("")}…`}
      {long && (
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="ml-2 text-paper underline underline-offset-4">
          {tr(open ? "Show less" : "Read more")}
        </button>
      )}
    </p>
  );
}
