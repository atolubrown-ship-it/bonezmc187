import { createClient } from "@supabase/supabase-js";
import { getSettings } from "@/lib/site";
import { sendMail } from "@/lib/email";

export async function POST(req: Request) {
  const auth = req.headers.get("authorization") ?? "";
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: who } = await db.auth.getUser(auth.replace("Bearer ", ""));
  if (!who.user?.email) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { referral = "" } = await req.json().catch(() => ({}));
  const { data: result, error } = await db.rpc("complete_registration", { ref: String(referral).slice(0, 60) });
  if (error) return Response.json({ error: "Not saved" }, { status: 500 });
  if (result === "invalid") return Response.json({ error: "Invalid agent referral ID." }, { status: 400 });
  if (result === "locked") return Response.json({ error: "Too many attempts. Please contact us." }, { status: 429 });
  if (result === "ok") {
    // The activation code is deliberately never emailed.
    const de = (await getSettings()).language === "de";
    await sendMail(who.user.email, de ? "Registrierung abgeschlossen" : "Registration complete",
      de ? ["Deine Registrierung ist abgeschlossen und dein Aktivierungscode wurde erstellt.", "Du kannst deinen Stand jederzeit auf der Website ansehen."]
        : ["Your registration is complete and your activation code has been issued.", "Return to the website any time to see your progress."]).catch(() => console.error("Confirmation email failed"));
  }
  return Response.json({ ok: true });
}
