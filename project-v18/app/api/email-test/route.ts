import { sendMail } from "@/lib/email";

// Sends a sample only to your own mailbox: /api/email-test?key=YOUR_EMAIL_TEST_KEY
export async function GET(req: Request) {
  const key = process.env.EMAIL_TEST_KEY;
  if (!key || new URL(req.url).searchParams.get("key") !== key) return new Response("Not found", { status: 404 });
  try {
    await sendMail(process.env.HOSTINGER_SMTP_USER!, "Email test", ["This is a sample code."], "123456");
    return new Response("Sent. Check your Hostinger inbox.");
  } catch (e) {
    return new Response(`Failed: ${e instanceof Error ? e.message : "unknown error"}`, { status: 500 });
  }
}
