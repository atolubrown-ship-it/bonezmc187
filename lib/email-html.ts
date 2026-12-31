import type { SiteText } from "@/lib/text";

type Brand = { name: string; logo_url: string | null; email_footer: string | null; text: SiteText };

export const FOOTER = "If you didn’t request this email, you can ignore it.";
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const px = (v: string, fallback: number) => Number(v) || fallback;

// Used by the real email and by the admin preview, so they always match.
export function emailHtml(s: Brand, lines: string[], code?: string) {
  const logo = s.logo_url?.startsWith("https://")
    ? `<img src="${esc(s.logo_url)}" alt="${esc(s.name)}" height="40" style="display:block;margin:0 auto 12px">` : "";
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;background:#000;font-family:Arial,sans-serif;color:#fff">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
<table role="presentation" width="100%" style="max-width:480px;background:#202020;border:1px solid #303030;border-radius:12px"><tr><td style="padding:${px(s.text.email_padding, 0)}px;text-align:center">
${logo}<h1 style="font-family:Georgia,serif;font-weight:400;margin:0 0 20px">${esc(s.name)}</h1>
${lines.map((l) => `<p style="font-size:16px;line-height:1.5;margin:0 0 ${px(s.text.email_spacing, 0)}px">${esc(l)}</p>`).join("")}
${code ? `<p style="background:#151515;padding:16px;font-size:${px(s.text.email_code_size, 32)}px;letter-spacing:6px">${esc(code)}</p>` : ""}
<p style="color:#a0a0a0;font-size:13px">${esc(s.email_footer || FOOTER)}</p></td></tr></table></td></tr></table></body></html>`;
}
