import nodemailer from "nodemailer";
import { getSettings } from "@/lib/site";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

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
  const logo = s.logo_url?.startsWith("https://")
    ? `<img src="${esc(s.logo_url)}" alt="${esc(s.name)}" height="40" style="display:block;margin:0 auto 12px">` : "";
  const footer = s.email_footer || "If you didn’t request this email, you can ignore it.";
  const html = `<!doctype html><html><body style="margin:0;background:#000;font-family:Arial,sans-serif;color:#fff">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
<table role="presentation" width="100%" style="max-width:480px;background:#202020;border:1px solid #303030;border-radius:12px"><tr><td style="padding:${Number(s.text.email_padding) || 0}px;text-align:center">
${logo}<h1 style="font-family:Georgia,serif;font-weight:400;margin:0 0 20px">${esc(s.name)}</h1>
${lines.map((l) => `<p style="font-size:16px;line-height:1.5;margin:0 0 ${Number(s.text.email_spacing) || 0}px">${esc(l)}</p>`).join("")}
${code ? `<p style="background:#151515;padding:16px;font-size:${Number(s.text.email_code_size) || 32}px;letter-spacing:6px">${esc(code)}</p>` : ""}
<p style="color:#a0a0a0;font-size:13px">${esc(footer)}</p></td></tr></table></td></tr></table></body></html>`;
  await transport.sendMail({
    from: { name: env.HOSTINGER_FROM_NAME && !s.sender_name ? env.HOSTINGER_FROM_NAME : s.sender_name || s.name,
      address: env.HOSTINGER_FROM_EMAIL || env.HOSTINGER_SMTP_USER! },
    to, subject: `${subject} | ${s.name}`, html,
    text: [s.name, ...lines, code, footer].filter(Boolean).join("\n\n"),
  });
}
