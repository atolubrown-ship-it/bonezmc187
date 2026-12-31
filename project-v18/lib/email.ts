import nodemailer from "nodemailer";
import { emailHtml, FOOTER } from "@/lib/email-html";
import { getSettings } from "@/lib/site";

export async function sendMail(to: string, subject: string, lines: string[], code?: string) {
  const env = process.env;
  const s = await getSettings();
  const port = Number(env.HOSTINGER_SMTP_PORT || 465);
  const transport = nodemailer.createTransport({
    host: env.HOSTINGER_SMTP_HOST || "smtp.hostinger.com",
    port, secure: port === 465, requireTLS: port !== 465,
    auth: { user: env.HOSTINGER_SMTP_USER, pass: env.HOSTINGER_SMTP_PASSWORD },
    connectionTimeout: 4000, socketTimeout: 4000,
  });
  const footer = s.email_footer || FOOTER;
  const html = emailHtml(s, lines, code);
  await transport.sendMail({
    from: { name: env.HOSTINGER_FROM_NAME && !s.sender_name ? env.HOSTINGER_FROM_NAME : s.sender_name || s.name,
      address: env.HOSTINGER_FROM_EMAIL || env.HOSTINGER_SMTP_USER! },
    to, subject: `${subject} | ${s.name}`, html,
    text: [s.name, ...lines, code, footer].filter(Boolean).join("\n\n"),
  });
}
