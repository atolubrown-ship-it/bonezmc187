import { createHmac, timingSafeEqual } from "node:crypto";
import { getSettings } from "@/lib/site";
import { sendMail } from "@/lib/email";

// Supabase "Send Email" hook. Supabase creates and checks the OTP; this route only delivers it.
function verified(body: string, h: Headers) {
  const secret = process.env.SEND_EMAIL_HOOK_SECRET?.split("whsec_")[1];
  const id = h.get("webhook-id"), ts = h.get("webhook-timestamp");
  if (!secret || !id || !ts || Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  const good = Buffer.from("v1," + createHmac("sha256", Buffer.from(secret, "base64"))
    .update(`${id}.${ts}.${body}`).digest("base64"));
  return (h.get("webhook-signature") ?? "").split(" ").some((s) => {
    const given = Buffer.from(s);
    return given.length === good.length && timingSafeEqual(given, good);
  });
}

export async function POST(req: Request) {
  const body = await req.text();
  if (!verified(body, req.headers)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { user, email_data } = JSON.parse(body);
  const returning = email_data.email_action_type === "magiclink";
  try {
    const { text } = await getSettings();
    await sendMail(user.email, returning ? text.email_signin_subject : text.email_verify_subject,
      [returning ? text.email_signin_line : text.email_verify_line, text.email_expiry_line], email_data.token);
    return Response.json({});
  } catch {
    console.error("Auth email failed to send");
    return Response.json({ error: { http_code: 500, message: "Email failed" } }, { status: 500 });
  }
}
