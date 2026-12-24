import { describe, expect, it } from "vitest";
import {
  REVIEW_ASK_TEMPLATE,
  REVIEW_LINK_BASE,
  buildReviewAskMessage,
  buildReviewLink,
  normalizePlaceId,
  validatePlaceId,
} from "./reviewLink";

// A real-shaped Place ID: one unbroken URL-safe string.
const PLACE_ID = "ChIJN1t_tDeuEmsRUsoyG83frY4";
const REVIEW_LINK = `${REVIEW_LINK_BASE}${PLACE_ID}`;

describe("validatePlaceId", () => {
  it("accepts a normal Place ID", () => {
    expect(validatePlaceId(PLACE_ID)).toBeNull();
  });

  it("accepts IDs with dashes and underscores", () => {
    expect(validatePlaceId("ChIJ-example_id-123")).toBeNull();
  });

  it("ignores whitespace pasted around the ID", () => {
    expect(validatePlaceId(`  ${PLACE_ID}  `)).toBeNull();
    expect(normalizePlaceId(`  ${PLACE_ID}\n`)).toBe(PLACE_ID);
  });

  it("rejects an empty value with a plain message", () => {
    expect(validatePlaceId("")).toMatch(/Paste your Place ID/);
    expect(validatePlaceId("   ")).toMatch(/Paste your Place ID/);
  });

  it("rejects a value with spaces inside it", () => {
    expect(validatePlaceId("ChIJN1t tDeuEmsR")).toMatch(/spaces/);
  });

  it("rejects characters that never appear in a Place ID", () => {
    expect(validatePlaceId("ChIJN1t?tDeu")).toMatch(/does not look like/);
    expect(validatePlaceId("https://example.com/review")).toMatch(
      /does not look like/
    );
  });
});

describe("buildReviewLink", () => {
  it("builds the standard Google review link", () => {
    expect(buildReviewLink(PLACE_ID)).toBe(
      "https://search.google.com/local/writereview?placeid=ChIJN1t_tDeuEmsRUsoyG83frY4"
    );
  });

  it("trims a pasted ID before building", () => {
    expect(buildReviewLink(` ${PLACE_ID} `)).toBe(REVIEW_LINK);
  });

  it("returns nothing for an invalid ID", () => {
    expect(buildReviewLink("")).toBe("");
    expect(buildReviewLink("two words")).toBe("");
    expect(buildReviewLink("bad?id")).toBe("");
  });
});

describe("buildReviewAskMessage", () => {
  it("is the pack's text script with the link inserted", () => {
    const message = buildReviewAskMessage(PLACE_ID);
    expect(message).toBe(
      REVIEW_ASK_TEMPLATE.replace("{name}", "[name]").replace(
        "{link}",
        REVIEW_LINK
      )
    );
    expect(message).toContain("thanks for having us today");
    expect(message).toContain("a Google review helps us a lot");
    expect(message).toContain(REVIEW_LINK);
  });

  it("fills the name slot when a customer name is given", () => {
    const message = buildReviewAskMessage(PLACE_ID, "Sarah");
    expect(message.startsWith("Hi Sarah,")).toBe(true);
    expect(message).not.toContain("[name]");
  });

  it("tidies a messy customer name", () => {
    const message = buildReviewAskMessage(PLACE_ID, "  Sarah   Jones ");
    expect(message.startsWith("Hi Sarah Jones,")).toBe(true);
  });

  it("returns nothing for an invalid ID", () => {
    expect(buildReviewAskMessage("", "Sarah")).toBe("");
    expect(buildReviewAskMessage("two words")).toBe("");
  });

  it("follows the house style: no emojis, no em dashes, no 'not just'", () => {
    const message = buildReviewAskMessage(PLACE_ID, "Sarah");
    expect(message).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(message).not.toContain("—");
    expect(message.toLowerCase()).not.toContain("not just");
  });
});
