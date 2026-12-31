"use client";
import { useTr } from "@/lib/i18n";

import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { z } from "zod";
import type { SiteText } from "@/lib/text";
import { supabase } from "@/lib/supabase";

type Profile = { username: string; created_at: string; code_issued_at: string | null; completed_at: string | null };
type Step = "loading" | "email" | "otp" | "code" | "progress" | "error";

const EMAIL_KEY = "wish-email";
const remember = (v: string | null) => {
  try { v ? localStorage.setItem(EMAIL_KEY, v) : localStorage.removeItem(EMAIL_KEY); } catch {}
};
const field = "w-full rounded-md border border-line bg-charcoal px-4 py-3 text-base text-paper";
const primary = "w-full rounded-md bg-paper px-4 py-3 font-semibold text-ink disabled:opacity-50";
const quiet = "text-sm text-muted underline underline-offset-4 disabled:no-underline";

export default function MakeAWish({ text }: { text: SiteText }) {
  const tr = useTr();
  const [step, setStep] = useState<Step>("loading");
  const [email, setEmail] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [code, setCode] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  const loading = useRef(false);
  const emailForm = useForm<{ email: string }>();
  const [referral, setReferral] = useState("");
  const typed = emailForm.watch("email") ?? "";
  const validEmail = z.email().safeParse(typed.trim()).success;
  const otpForm = useForm<{ token: string }>();

  // Works out where this visitor stopped and shows that step.
  const resume = useCallback(async () => {
    if (!supabase || loading.current) return;
    loading.current = true;
    try {
      const { data: auth } = await supabase.auth.getSession();
      if (!auth.session) {
        let saved = "";
        try { saved = localStorage.getItem(EMAIL_KEY) ?? ""; } catch {}
        emailForm.reset({ email: saved });
        setStep("email");
        return;
      }
      setEmail(auth.session.user.email ?? "");
      const read = async () => {
        const { data, error } = await supabase!.from("profiles")
          .select("username, created_at, code_issued_at, completed_at").maybeSingle<Profile>();
        if (error) throw error;
        return data;
      };
      let row = await read();
      if (!row) {
        const { error } = await supabase.rpc("create_username");
        if (error) throw error;
        row = await read();
      }
      if (!row) throw new Error("Missing profile");
      if (!row.code_issued_at) {
        const { data, error } = await supabase.rpc("issue_activation_code");
        if (error) throw error;
        setCode(data);
        row = await read();
      }
      // Links this browser’s cookie ID to the verified account.
      const { data: live } = await supabase.auth.getSession();
      fetch("/api/watch?v=link", { cache: "no-store", headers: { Authorization: `Bearer ${live.session?.access_token}` } }).catch(() => {});
      setProfile(row);
      setStep(row?.completed_at ? "progress" : "code");
    } catch (e) {
      const x = e as { code?: string; message?: string };
      setMessage(`Details: ${x.code ?? ""} ${x.message ?? "unknown error"}`);
      setStep("error");
    } finally {
      loading.current = false;
    }
  }, [emailForm]);

  useEffect(() => { resume(); }, [resume]);
  useEffect(() => {
    if (!wait) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function run(task: () => Promise<{ error: unknown }>, fail: string, done: () => void) {
    setBusy(true);
    setMessage("");
    const { error } = await task();
    setBusy(false);
    if (error) setMessage(fail);
    else done();
  }

  const send = (to: string) =>
    run(() => supabase!.auth.signInWithOtp({ email: to }),
      "We couldn’t send the code. Wait a minute and try again.",
      () => { setEmail(to); remember(to); setWait(60); otpForm.reset(); setStep("otp"); });

  const verify = ({ token }: { token: string }) =>
    run(() => supabase!.auth.verifyOtp({ email, token: token.trim(), type: "email" }),
      "That code is wrong or has expired. Check it or request a new one.", resume);

  async function signOut() {
    await supabase!.auth.signOut();
    remember(null);
    setProfile(null); setCode(null); setEmail(""); setMessage("");
    emailForm.reset({ email: "" });
    setStep("email");
  }

  if (!supabase) return <p className="text-muted">{tr("Registration isn’t connected yet.")}</p>;

  return (
    <motion.div key={step === "otp" ? "email" : step} initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: Number(text.form_padding) || 0 }}
      className="max-w-md space-y-4 rounded-xl border border-line bg-card">
      {step === "loading" && <p className="text-muted">{tr("Checking your progress…")}</p>}

      {(step === "email" || step === "otp") && (
        <form noValidate className="flex flex-col" style={{ gap: Number(text.form_spacing) || 0 }} onSubmit={otpForm.handleSubmit(verify)}>
          <label className="block space-y-2">
            <span className="text-lg font-semibold">{text.form_title}</span>
            <input type="email" autoComplete="email" placeholder={text.form_email} className={`${field} rounded-xl`}
              {...emailForm.register("email", { onChange: () => { setStep("email"); setMessage(""); } })} />
          </label>
          <div className="grid grid-cols-[max-content_minmax(0,1fr)] gap-2">
            <button type="button" disabled={!validEmail || busy || wait > 0} onClick={() => send(typed.trim())}
              className="whitespace-nowrap rounded-xl bg-paper px-3 py-3 text-sm font-semibold text-ink disabled:bg-line disabled:text-muted">
              {wait > 0 ? `${tr("Resend in")} ${wait}s` : step === "otp" ? text.form_resend : text.form_request}
            </button>
            <input inputMode="numeric" autoComplete="one-time-code" aria-label={text.form_code} placeholder={text.form_code}
              disabled={step !== "otp"} className={`${field} min-w-0 rounded-xl !px-3 disabled:opacity-50`} {...otpForm.register("token")} />
          </div>
          {step === "otp" && <p className="text-sm text-muted">{tr("Code sent to")} {email}. {text.form_expiry}</p>}
          <button className={`${primary} rounded-xl`} disabled={step !== "otp" || busy}>{text.form_verify}</button>
        </form>
      )}

      {step === "code" && profile && (
        <>
          <p className="text-muted">{tr("Email verified. Your username is")}</p>
          <p className="font-display text-3xl">{profile.username}</p>
          <button className={quiet} onClick={() => navigator.clipboard.writeText(profile.username).then(() => setMessage("Username copied."), () => setMessage("Press and hold the username to copy it."))}>{tr("Copy username")}</button>
          {code ? (
            <>
              <p className="break-all rounded-md border border-line bg-charcoal p-4 text-center text-2xl tracking-widest">{code}</p>
              <p className="text-sm text-muted">{tr("Save this activation code now. It is shown only once.")}</p>
              <button className={quiet} onClick={() =>
                navigator.clipboard.writeText(code).then(() => setMessage("Code copied."), () => setMessage("Press and hold the code to copy it."))}>
                {tr("Copy activation code")}
              </button>
            </>
          ) : (
            <button className={quiet} disabled={busy} onClick={async () => {
              setBusy(true);
              const { data, error } = await supabase!.rpc("issue_activation_code", { replace_existing: true });
              setBusy(false);
              if (error) setMessage("We couldn’t create a new code. Try again.");
              else { setMessage(""); setCode(data); }
            }}>{tr("Get a new activation code (the old one stops working)")}</button>
          )}
          <form className="space-y-3 pt-2" onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true); setMessage("");
            const { data } = await supabase!.auth.getSession();
            const res = await fetch("/api/complete", { method: "POST",
              headers: { Authorization: `Bearer ${data.session?.access_token}` }, body: JSON.stringify({ referral }) });
            setBusy(false);
            if (res.ok) resume();
            else setMessage((await res.json().catch(() => ({}))).error ?? "We couldn’t save that. Try again.");
          }}>
            <label className="block space-y-2">
              <span className="font-semibold">{text.form_agent}</span>
              <input required value={referral} onChange={(e) => setReferral(e.target.value)} className={`${field} rounded-xl`} />
            </label>
            <button className={`${primary} rounded-xl`} disabled={busy}>{text.form_continue}</button>
          </form>
        </>
      )}

      {step === "progress" && profile && (
        <>
          <p className="font-display text-3xl">{profile.username}</p>
          <p className="break-all text-muted">{email}</p>
          <dl className="space-y-2 text-sm">
            <div><dt className="text-muted">{tr("Registered")}</dt><dd>{new Date(profile.created_at).toLocaleDateString(document.documentElement.lang)}</dd></div>
            <div><dt className="text-muted">{tr("Account status")}</dt><dd>{tr("Registration complete")}</dd></div>
            <div><dt className="text-muted">{tr("Latest notification")}</dt><dd>{tr("No notifications yet.")}</dd></div>
          </dl>
          <button className={quiet} onClick={signOut}>{tr("Sign out on this device")}</button>
        </>
      )}

      {step === "error" && (
        <>
          <p>{tr("We couldn’t load your progress.")}</p>
          <button className={primary} onClick={() => { setStep("loading"); resume(); }}>{tr("Try again")}</button>
          <button className={quiet} onClick={signOut}>{tr("Sign out")}</button>
        </>
      )}

      <p role="status" className="text-sm text-muted">{tr(message)}</p>
    </motion.div>
  );
}
