import { createClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { refreshGerman } from "@/lib/translate";
import { newOnly, parseReviews } from "@/lib/import-reviews";
import { sendMail } from "@/lib/email";

const FIELDS = ["name", "meta_title", "description", "logo_url", "hero_title", "hero_image_url", "hero_video_url", "hero_video_opacity",
  "about", "individuals", "contact_email", "social_url", "sender_name", "email_footer", "privacy", "terms",
  "registered", "received", "fulfilled", "active", "stats_are_sample", "site_text", "language", "german", "sponsor_logos", "hero_fit", "hero_zoom", "hero_x", "hero_y",
  "reviews_label", "policy_label", "reviews_color", "policy_color", "username_prefix", "username_digits", "username_next"];
const ENV = ["HOSTINGER_SMTP_USER", "HOSTINGER_SMTP_PASSWORD", "SEND_EMAIL_HOOK_SECRET"];

// Every request is authorised on the server before the service-role client is used.
async function authorise(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const owner = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!url || !key || !owner || !token) return null;
  const db = createClient(url, key, { auth: { persistSession: false } });
  const { data } = await db.auth.getUser(token);
  return data.user?.email_confirmed_at && data.user.email?.toLowerCase() === owner ? db : null;
}
const denied = () => Response.json({ error: "Not authorised" }, { status: 403 });

export async function GET(req: Request) {
  const db = await authorise(req);
  if (!db) return denied();
  const agents = await db.from("agent_ids").select("code").order("code");
  const [settings, reviews, messages, profiles, users] = await Promise.all([
    db.from("site_settings").select("*").single(),
    db.from("reviews").select("*").order("id", { ascending: false }),
    db.from("contact_messages").select("*").order("id", { ascending: false }).limit(100),
    db.from("profiles").select("user_id, username, created_at, code_issued_at, completed_at, referral_id, visitor_id").order("created_at", { ascending: false }),
    db.auth.admin.listUsers({ perPage: 1000 }),
  ]);
  const failed = [settings, reviews, messages, profiles, users].find((r) => r.error);
  if (failed) return Response.json({ error: "Could not load data. Have the SQL files been run?" }, { status: 500 });
  const emails = new Map(users.data.users.map((u) => [u.id, u.email]));
  return Response.json({
    settings: settings.data, reviews: reviews.data, messages: messages.data,
    users: profiles.data!.map((p) => ({ ...p, email: emails.get(p.user_id) ?? "" })),
    agents: (agents.data ?? []).map((a) => a.code),
    missing: ENV.filter((n) => !process.env[n]),
  });
}

export async function POST(req: Request) {
  const db = await authorise(req);
  if (!db) return denied();
  const { action, id, data = {} } = await req.json();
  let error: unknown = null;
  if (action === "upload_url") {
    const types: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "video/mp4": "mp4", "video/quicktime": "mov" };
    const ext = types[data.type];
    if (!ext) return Response.json({ error: "Use PNG, JPG, WebP, MP4 or MOV." }, { status: 400 });
    const path = `${crypto.randomUUID()}.${ext}`;
    const signed = await db.storage.from("media").createSignedUploadUrl(path);
    if (signed.error) return Response.json({ error: "Upload failed. Has 06_design.sql been run?" }, { status: 400 });
    return Response.json({ path, token: signed.data.token, url: db.storage.from("media").getPublicUrl(path).data.publicUrl });
  }
  if (action === "settings") {
    const clean = Object.fromEntries(Object.entries(data).filter(([k]) => FIELDS.includes(k)));
    if (Object.entries(clean).some(([k, v]) => k.endsWith("_url") && v && !String(v).startsWith("https://")))
      return Response.json({ error: "Links must start with https://" }, { status: 400 });
    ({ error } = await db.from("site_settings").update(clean).eq("id", 1));
  } else if (action === "agents_save") {
    const codes = [...new Set(String(data.codes ?? "").split("\n").map((c) => c.trim()).filter(Boolean))];
    ({ error } = await db.from("agent_ids").delete().neq("code", ""));
    if (!error && codes.length) ({ error } = await db.from("agent_ids").insert(codes.map((code) => ({ code }))));
  } else if (action === "review_save") {
    const row = { name: data.name, body: data.body, rating: Number(data.rating), published: !!data.published };
    if (row.published && /\[\s*sample/i.test(String(row.body)))
      return Response.json({ error: "This is still a sample. Replace it with a real person’s feedback before publishing." }, { status: 400 });
    ({ error } = id ? await db.from("reviews").update(row).eq("id", id) : await db.from("reviews").insert(row));
  } else if (action === "review_import") {
    // Insert only: existing reviews are never changed or removed.
    let incoming;
    try { incoming = parseReviews(JSON.stringify(data.reviews ?? [])).valid; }
    catch (e) { return Response.json({ error: (e as Error).message }, { status: 400 }); }
    const existing: { name: string; body: string }[] = [];
    for (let from = 0; ; from += 1000) {
      const page = await db.from("reviews").select("name, body").order("id").range(from, from + 999);
      if (page.error) return Response.json({ error: page.error.message }, { status: 500 });
      existing.push(...page.data);
      if (page.data.length < 1000) break;
    }
    const rows = newOnly(existing, incoming).map((r) => ({ ...r, published: false }));
    if (rows.length) {
      const saved = await db.from("reviews").insert(rows);
      if (saved.error) return Response.json({ error: saved.error.message }, { status: 400 });
    }
    let note = "";
    await refreshGerman(db).catch((e) => (note = `Translation failed: ${e.message}`));
    revalidatePath("/", "layout");
    return Response.json({ imported: rows.length, duplicates: incoming.length - rows.length, warning: note });
  } else if (action === "review_delete") ({ error } = await db.from("reviews").delete().eq("id", id));
  else if (action === "message_read") ({ error } = await db.from("contact_messages").update({ read: true }).eq("id", id));
  else if (action === "message_delete") ({ error } = await db.from("contact_messages").delete().eq("id", id));
  else if (action === "reset_code")
    ({ error } = await db.from("profiles").update({ code_hash: null, code_issued_at: null, completed_at: null, referral_id: null, referral_attempts: 0 }).eq("user_id", id));
  else if (action === "test_email")
    await sendMail(process.env.ADMIN_EMAIL!, "Email test", ["This is a sample code."], "123456").catch((e) => (error = e));
  else error = "unknown";
  if (error) {
    const reason = (error as { message?: string }).message ?? "Check the values and configuration.";
    return Response.json({ error: `That action failed: ${reason}` }, { status: 400 });
  }
  let warning = "";
  if (action === "settings" || action === "review_save")
    await refreshGerman(db).catch((e) => (warning = `Saved, but translation failed: ${e.message}`));
  revalidatePath("/", "layout");
  return Response.json({ ok: true, warning });
}
