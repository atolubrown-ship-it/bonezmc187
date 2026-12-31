"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { FormEvent, useCallback, useEffect, useState } from "react";
import DesignTab, { DESIGN_KEYS } from "@/components/DesignTab";
import LanguageTab from "@/components/LanguageTab";
import TextTab from "@/components/TextTab";
import { supabase } from "@/lib/supabase";

const box = "w-full rounded-md border border-line bg-charcoal px-3 py-2 text-base";
const btn = "rounded-md border border-line bg-card px-4 py-2 text-sm";
const card = "space-y-2 rounded-xl border border-line bg-card p-4";
const TABS = ["Dashboard", "Settings", "Text", "Language", "Design", "Reviews", "Agents", "Legal", "Messages", "Users", "Email"];
const LONG = ["description", "about", "individuals", "privacy", "terms", "email_footer"];
// "active" stores the goal and "fulfilled" stores ongoing wishes, so no database change is needed.
const STATS = ["active", "registered", "received", "fulfilled"];
const STAT_LABELS: Record<string, string> = { active: "Goal", registered: "Registered members", received: "Wishes received", fulfilled: "Ongoing wishes" };
const NUMBERS = STATS;
const values = (e: FormEvent<HTMLFormElement>) => Object.fromEntries(new FormData(e.currentTarget)) as Record<string, any>;

export default function Admin() {
  const [data, setData] = useState<any>(null);
  const [tab, setTab] = useState(TABS[0]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");

  const api = useCallback(async (body?: object) => {
    const session = (await supabase?.auth.getSession())?.data.session;
    if (!session) return null;
    const res = await fetch("/api/admin", { method: body ? "POST" : "GET", cache: "no-store",
      headers: { Authorization: `Bearer ${session.access_token}` }, body: body && JSON.stringify(body) });
    const json = await res.json().catch(() => ({ error: "Server error" }));
    if (!res.ok) { setNote(json.error); return null; }
    return json;
  }, []);
  const load = useCallback(async () => setData(await api()), [api]);
  useEffect(() => { load(); }, [load]);

  async function act(body: object, done = "Saved.") {
    setBusy(true); setNote("");
    const result = await api(body);
    if (result) { await load(); setNote(result.warning || done); }
    setBusy(false);
  }

  async function importReviews(e: FormEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setBusy(true); setNote("");
    try {
      const rows = JSON.parse(await file.text());
      if (!Array.isArray(rows)) throw new Error("The import file must contain a JSON array.");
      const result = await api({ action: "reviews_import", data: { reviews: rows } });
      if (result) { await load(); setNote(result.message || `Imported ${rows.length} unpublished review drafts.`); }
    } catch (err: any) {
      setNote(err?.message || "Could not read the review file.");
    } finally {
      setBusy(false);
      input.value = "";
    }
  }

  async function signIn(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!supabase) return setNote("Supabase isn’t configured.");
    const v = values(e);
    setBusy(true); setNote("");
    const { error } = await supabase.auth.signInWithPassword({ email: v.email.trim(), password: v.password });
    if (error) setNote(error.message); else await load();
    setBusy(false);
  }

  if (!data) return (
    <main className="mx-auto max-w-sm space-y-4 px-6 py-20">
      <h1 className="font-display text-4xl">Admin sign in</h1>
      <form onSubmit={signIn} className="space-y-3">
        <input name="email" type="email" autoComplete="username" aria-label="Email" placeholder="Admin email" required className={box} />
        <input name="password" type="password" autoComplete="current-password" aria-label="Password" placeholder="Password" required className={box} />
        <button className={btn} disabled={busy}>Sign in</button>
      </form>
      <p role="status">{note}</p>
      <button className={btn} onClick={async () => { await supabase?.auth.signOut(); setNote(""); }}>Sign out / start again</button>
    </main>
  );

  const s = data.settings;
  const done = data.users.filter((u: any) => u.completed_at).length;
  const reviewForm = (r: any) => (
    <form key={r.id ?? `new-${data.reviews.length}`} className={card}
      onSubmit={(e) => { e.preventDefault(); act({ action: "review_save", id: r.id, data: values(e) }); }}>
      <input name="name" aria-label="Reviewer" placeholder="Username, e.g. BonusMC11" defaultValue={r.name} required className={box} />
      <textarea name="body" aria-label="Review" placeholder="Review text" defaultValue={r.body} required className={box} />
      <input name="rating" aria-label="Rating" type="number" min={1} max={5} defaultValue={r.rating ?? 5} className={box} />
      <label className="flex gap-2"><input name="published" type="checkbox" defaultChecked={r.published} />Published</label>
      <button className={btn} disabled={busy}>{r.id ? "Save review" : "Add review"}</button>
      {r.id && <button type="button" className={btn} onClick={() => confirm("Delete this review?") && act({ action: "review_delete", id: r.id }, "Deleted.")}>Delete</button>}
    </form>
  );

  return (
    <main className="mx-auto max-w-3xl space-y-4 px-4 py-6">
      <div className="flex justify-between"><h1 className="font-display text-3xl">Admin</h1>
        <button className={btn} onClick={async () => { await supabase!.auth.signOut(); setData(null); }}>Sign out</button></div>
      <nav className="flex gap-2 overflow-x-auto">{TABS.map((t) => (
        <button key={t} className={`${btn} ${t === tab ? "!bg-paper !text-ink" : ""}`} onClick={() => { setTab(t); setNote(""); }}>{t}</button>))}</nav>
      <p role="status" className="text-sm text-muted">{busy ? "Working…" : note}</p>

      {tab === "Dashboard" && <>
        <div className="grid grid-cols-2 gap-3">{[["Real registrations", data.users.length], ["Completed", done],
          ["Unread messages", data.messages.filter((m: any) => !m.read).length], ["Published reviews", data.reviews.filter((r: any) => r.published).length],
          ...STATS.map((k) => [`Homepage: ${STAT_LABELS[k]}`, s[k]])].map(([l, v]) => (
          <div key={l} className={card}><p className="text-3xl">{v}</p><p className="text-sm text-muted">{l}</p></div>))}</div>
        <h2>Recent registrations</h2>
        {data.users.slice(0, 5).map((u: any) => <p key={u.user_id} className="text-sm text-muted">{u.username}, {new Date(u.created_at).toLocaleString()}</p>)}
      </>}

      {tab === "Settings" && <form className="space-y-3" onSubmit={(e) => {
        e.preventDefault();
        const v = values(e);
        for (const k of Object.keys(v)) v[k] = NUMBERS.includes(k) ? Number(v[k]) : v[k] || (k.endsWith("_url") || k === "meta_title" ? null : "");
        v.stats_are_sample = !!v.stats_are_sample;
        act({ action: "settings", data: v });
      }}>
        {STATS.map((k) => (
          <label key={k} className="block text-sm">{STAT_LABELS[k]}
            <input name={k} type="number" min={0} defaultValue={s[k] ?? 0} className={box} /></label>))}
        {Object.keys(s).filter((k) => !["id", "stats_are_sample", "individuals", "privacy", "terms", "hero_image_url", "site_text", "username_next", "language", "german", ...STATS, ...DESIGN_KEYS].includes(k)).map((k) => (
          <label key={k} className="block text-sm capitalize">{k.replaceAll("_", " ")}
            {LONG.includes(k) ? <textarea name={k} rows={4} defaultValue={s[k] ?? ""} className={box} />
              : <input name={k} type={NUMBERS.includes(k) ? "number" : "text"} min={0} defaultValue={s[k] ?? ""} className={box} />}
          </label>))}
        <label className="flex gap-2"><input name="stats_are_sample" type="checkbox" defaultChecked={s.stats_are_sample} />Hide statistics (tick while the figures aren’t real)</label>
        <button className={btn} disabled={busy}>Save settings</button>
      </form>}

      {tab === "Design" && <DesignTab settings={s} api={api} publish={(d) => act({ action: "settings", data: d }, "Published.")} />}

      {tab === "Text" && <TextTab settings={s} busy={busy} publish={(site_text) => act({ action: "settings", data: s.language === "de" ? { german: { ...s.german, text: site_text } } : { site_text } }, "Published.")} />}

      {tab === "Language" && <LanguageTab settings={s} publish={(d) => act({ action: "settings", data: d }, "Published.")} />}

      {tab === "Reviews" && <>
        <section className={card}>
          <h2 className="font-semibold">Import review drafts</h2>
          <p className="text-sm text-muted">Choose a JSON file to add review drafts without replacing existing reviews. Imported entries stay unpublished until you verify and edit them.</p>
          <label className={`${btn} inline-flex w-fit cursor-pointer items-center justify-center ${busy ? "pointer-events-none opacity-50" : ""}`}>
            {busy ? "Importing…" : "Choose JSON file"}
            <input
              type="file"
              accept=".json,application/json"
              onChange={importReviews}
              disabled={busy}
              className="sr-only"
              aria-label="Choose JSON file to import review drafts"
            />
          </label>
          <p className="text-xs text-muted">Select the review-drafts-import.json file. Existing reviews will be kept.</p>
        </section>
        {reviewForm({})}{data.reviews.map(reviewForm)}
      </>}

      {tab === "Agents" && <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); act({ action: "agents_save", data: values(e) }); }}>
        <label className="block text-sm">Agent referral IDs, one per line
          <textarea name="codes" rows={8} defaultValue={data.agents.join("\n")} className={box} /></label>
        <button className={btn} disabled={busy}>Save IDs</button>
      </form>}

      {tab === "Legal" && <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); act({ action: "settings", data: values(e) }, "Published."); }}>
        <label className="block text-sm">Privacy policy<textarea name="privacy" rows={12} defaultValue={s.privacy ?? ""} className={box} /></label>
        <label className="block text-sm">Terms and conditions<textarea name="terms" rows={12} defaultValue={s.terms ?? ""} className={box} /></label>
        <button className={btn} disabled={busy}>Publish</button>
      </form>}

      {tab === "Messages" && (data.messages.length ? data.messages.map((m: any) => (
        <details key={m.id} className={card}>
          <summary>{m.read ? "" : "(New) "}{m.name}, {m.email}</summary>
          <p className="whitespace-pre-wrap">{m.message}</p>
          {!m.read && <button className={btn} onClick={() => act({ action: "message_read", id: m.id })}>Mark as read</button>}
          <button className={btn} onClick={() => confirm("Delete this message?") && act({ action: "message_delete", id: m.id }, "Deleted.")}>Delete</button>
        </details>)) : <p>No messages yet.</p>)}

      {tab === "Users" && <>
        <input aria-label="Search" placeholder="Search email or username" className={box} value={query} onChange={(e) => setQuery(e.target.value)} />
        {data.users.filter((u: any) => `${u.email} ${u.username}`.toLowerCase().includes(query.toLowerCase())).map((u: any) => (
          <div key={u.user_id} className={card}>
            <p>{u.username}</p><p className="break-all text-sm text-muted">{u.email}</p>
            <p className="text-sm">{u.completed_at ? "Completed" : u.code_issued_at ? "Code issued" : "Username generated"}, joined {new Date(u.created_at).toLocaleDateString()}{u.referral_id ? `, agent ${u.referral_id}` : ""}</p>
            {u.visitor_id && <p className="break-all text-xs text-muted">Cookie ID: {u.visitor_id}</p>}
            {u.code_issued_at && <button className={btn} onClick={() => confirm("The old code will stop working. Continue?") && act({ action: "reset_code", id: u.user_id }, "Code reset.")}>Reset activation code</button>}
          </div>))}
      </>}

      {tab === "Email" && <div className={card}>
        <p>{data.missing.length ? `Missing: ${data.missing.join(", ")}` : "Email variables are set."}</p>
        <button className={btn} disabled={busy} onClick={() => act({ action: "test_email" }, "Test sent to the admin email.")}>Send test email</button>
      </div>}
    </main>
  );
}
