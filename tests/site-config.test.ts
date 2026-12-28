import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site";

describe("site configuration", () => {
  it("launches in German for Germany with +49", () => {
    expect(siteConfig.defaultLocale).toBe("de");
    expect(siteConfig.market).toBe("DE");
    expect(siteConfig.defaultDialCode).toBe("+49");
  });

  it("supports German, English and Dutch", () => {
    expect([...siteConfig.locales]).toEqual(["de", "en", "nl"]);
  });
});
