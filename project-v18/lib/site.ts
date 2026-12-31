import { supabase } from "@/lib/supabase";
import { CONTENT_DE, TEXT_DE } from "@/lib/german";
import { TEXT, SiteText } from "@/lib/text";

const defaults = {
  name: "Your Site Name",
  description: "Register, receive your activation code and follow your progress.",
  logo_url: null as string | null, hero_image_url: null as string | null,
  hero_title: "Tell us you’re ready to wish",
  about: "Verify your email, get your username and follow your progress.",
  individuals: "Anyone with an email address can take part.",
  contact_email: null as string | null, social_url: null as string | null,
  sender_name: null as string | null, email_footer: null as string | null,
  meta_title: null as string | null, hero_video_url: null as string | null,
  privacy: null as string | null, terms: null as string | null,
  hero_video_opacity: 75,
  sponsor_logos: [] as string[], hero_fit: "cover", hero_zoom: 100, hero_x: 50, hero_y: 50,
  reviews_label: "Reviews", policy_label: "Policy", reviews_color: "#202020", policy_color: "#303030",
  site_text: {} as Partial<SiteText>,
  language: "en", german: {} as Record<string, any>,
  registered: 0, received: 0, fulfilled: 0, active: 0, stats_are_sample: true,
};

export async function getSettings(): Promise<typeof defaults & { text: SiteText }> {
  const res = await supabase?.from("site_settings").select("*").maybeSingle();
  const merged: typeof defaults = { ...defaults, ...(res?.data ?? {}) };
  if (merged.language !== "de") return { ...merged, text: { ...TEXT, ...merged.site_text } };
  const own = Object.fromEntries(Object.entries(merged.german).filter(([k, v]) => k in CONTENT_DE && v));
  return { ...merged, ...CONTENT_DE, ...own, meta_title: null, text: { ...TEXT, ...merged.site_text, ...TEXT_DE, ...merged.german.text } };
}
