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

  it("leads with the done-for-you premium marketing offers", () => {
    expect(text).toContain("Done-for-you marketing for small businesses");
    expect(text).toContain("We do your marketing for you");
    expect(text).toContain("Posting — Facebook");
    expect(text).toContain("NZ$99/mo (US$59/mo)");
    expect(text).toContain("8 Facebook posts a month, done for you");
    expect(text).toContain("Posting — Facebook + Instagram");
    expect(text).toContain("NZ$149/mo (US$89/mo)");
    expect(text).toContain("12 posts a month across Facebook and Instagram");
    expect(text).toContain("Posting + Video");
    expect(text).toContain("US$249/mo");
    expect(text).toContain("4 Reels + 4 posts a month, done for you");
    expect(text).toContain("Get my first post made free");
  });

  it("renders the free DIY block below the premium offers, as the downsell", () => {
    const homeSource = readFileSync(
      new URL("./Home.tsx", import.meta.url),
      "utf8"
    );
    const premiumIndex = homeSource.indexOf("We do your marketing for you");
    const pricingIndex = homeSource.indexOf('id="pricing"');
    const offerBannerIndex = homeSource.indexOf("<OfferBanner />");
    const freeStartIndex = homeSource.indexOf("Your free start includes");
    expect(premiumIndex).toBeGreaterThan(-1);
    expect(pricingIndex).toBeGreaterThan(premiumIndex);
    expect(offerBannerIndex).toBeGreaterThan(pricingIndex);
    expect(freeStartIndex).toBeGreaterThan(offerBannerIndex);
  });

  it("points to the YouTube channel for weekly marketing tips", () => {
    expect(text).toContain("Weekly marketing tips for small businesses");
    expect(text).toContain("https://www.youtube.com/@snappostpro");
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
