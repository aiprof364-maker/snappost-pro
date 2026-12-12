import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const source = [
  readFileSync(new URL("./Home.tsx", import.meta.url), "utf8"),
  readFileSync(new URL("../components/OfferBanner.tsx", import.meta.url), "utf8"),
].join("\n");
const text = source.replace(/\s+/g, " ");

describe("home landing proof copy", () => {
  it("puts real job photos above the fold and explains a strong proof post", () => {
    expect(text).toContain(
      "Customers can spot stock and AI images. Your real job photos win the job."
    );
    expect(source).toContain("What makes a strong proof post");
    expect(source).toContain("Before-and-after shots");
    expect(source).toContain("The owner in frame");
    expect(source).toContain("Name the town, the job type, and the result.");
    expect(source).toContain(
      "Kitchen repaint in Maplewood, finished in three days."
    );
  });

  it("keeps the free-post offer as the call to action", () => {
    expect(source).toContain("Create my free post preview");
    expect(source).toContain("5 free posts a month. No card required.");
    expect(source).toContain("FREE_OFFER_LABEL");
    expect(source).not.toMatch(/3 free/);
    expect(source).toContain("Founding 100");
    expect(source).not.toContain("spots left");
    expect(source).not.toContain("Checking spots");
    expect(source).not.toMatch(/P\.?O\.?\s*Box|postal address/i);
  });
});
