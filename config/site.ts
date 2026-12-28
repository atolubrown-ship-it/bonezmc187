export const siteConfig = {
  name: "BonusMC187Fans.de",
  locales: ["de", "en", "nl"],
  defaultLocale: "de",
  market: "DE",
  defaultDialCode: "+49",
} as const;

export type Locale = (typeof siteConfig.locales)[number];

/** Homepage anchors used by smooth-scroll navigation. */
export const sectionIds = {
  home: "home",
  registration: "registration",
  progress: "progress",
} as const;
