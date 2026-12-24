import { describe, expect, it } from "vitest";
import {
  CAPTION_BUSINESS_TYPES,
  CAPTION_TEMPLATES,
  CAPTION_TONES,
  generateCaptions,
  normalizeCaptionDetail,
} from "./captionTemplates";

describe("caption templates", () => {
  it("covers at least 4 business types, 2 tones and 12 templates", () => {
    expect(CAPTION_BUSINESS_TYPES.length).toBeGreaterThanOrEqual(4);
    expect(CAPTION_TONES.length).toBeGreaterThanOrEqual(2);
    expect(CAPTION_TEMPLATES.length).toBeGreaterThanOrEqual(12);
  });

  it("has at least 3 templates for every business type and tone pairing", () => {
    for (const businessType of CAPTION_BUSINESS_TYPES) {
      for (const tone of CAPTION_TONES) {
        const matches = CAPTION_TEMPLATES.filter(
          template =>
            template.businessType === businessType.id &&
            template.tone === tone.id
        );
        expect(
          matches.length,
          `${businessType.id}/${tone.id}`
        ).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("gives every template exactly one detail slot", () => {
    for (const template of CAPTION_TEMPLATES) {
      expect(template.template.split("{detail}")).toHaveLength(2);
    }
  });

  it("follows the house style: no emojis, no em dashes, no 'not just'", () => {
    for (const template of CAPTION_TEMPLATES) {
      expect(template.template).not.toMatch(/\p{Extended_Pictographic}/u);
      expect(template.template).not.toContain("—");
      expect(template.template.toLowerCase()).not.toContain("not just");
    }
  });
});

describe("generateCaptions", () => {
  it("returns 3 filled captions for a pairing", () => {
    const captions = generateCaptions(
      "trades",
      "friendly",
      "new cedar deck in Medina"
    );
    expect(captions).toHaveLength(3);
    for (const caption of captions) {
      expect(caption).toContain("new cedar deck in Medina");
      expect(caption).not.toContain("{detail}");
    }
  });

  it("returns captions for every business type and tone pairing", () => {
    for (const businessType of CAPTION_BUSINESS_TYPES) {
      for (const tone of CAPTION_TONES) {
        const captions = generateCaptions(businessType.id, tone.id, "the job");
        expect(captions.length, `${businessType.id}/${tone.id}`).toBe(3);
      }
    }
  });

  it("returns nothing for a blank detail line", () => {
    expect(generateCaptions("food", "professional", "   ")).toEqual([]);
  });

  it("tidies the detail line before filling the slot", () => {
    expect(normalizeCaptionDetail("  fresh   scones. ")).toBe("fresh scones");
    const captions = generateCaptions("food", "friendly", "fresh scones.");
    expect(captions[0]).not.toContain("scones..");
  });
});
