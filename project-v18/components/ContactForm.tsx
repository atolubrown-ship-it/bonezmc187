"use client";
import { useTr } from "@/lib/i18n";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

const field = "w-full rounded-md border border-line bg-charcoal px-4 py-3 text-base";

export default function ContactForm() {
  const tr = useTr();
  const [note, setNote] = useState("");
  return (
    <form className="max-w-md space-y-3" onSubmit={async (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      if (!supabase) return setNote("The contact form isn’t connected yet.");
      const { website, ...message } = Object.fromEntries(new FormData(form));
      if (website) return;
      const { error } = await supabase.from("contact_messages").insert(message);
      setNote(error ? "Your message wasn’t sent. Try again." : "Message sent.");
      if (!error) form.reset();
    }}>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <input name="name" aria-label={tr("Name")} placeholder={tr("Name")} required maxLength={100} className={field} />
      <input name="email" type="email" aria-label={tr("Email")} placeholder={tr("Email")} required maxLength={254} className={field} />
      <textarea name="message" aria-label={tr("Message")} placeholder={tr("Message")} required maxLength={2000} rows={4} className={field} />
      <button className="rounded-md bg-paper px-5 py-3 font-semibold text-ink">{tr("Send message")}</button>
      <p role="status" className="text-sm text-muted">{tr(note)}</p>
    </form>
  );
}
