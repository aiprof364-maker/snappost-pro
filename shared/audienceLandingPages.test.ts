import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  AUDIENCE_LANDING_PAGES,
  audienceLandingByPath,
} from "./audienceLandingPages";
import { FREE_OFFER_LABEL, PLAN_POST_LIMITS, PLANS } from "./const";
import {
  applyTradeLandingMetadata,
  tradeCanonicalUrl,
  tradeFaqJsonLd,
  tradeLandingByPath,
} from "./tradeLandingPages";

const indexHtml = readFileSync(
  new URL("../client/index.html", import.meta.url),
  "utf8"
);
const sitemap = readFileSync(
  new URL("../client/public/sitemap.xml", import.meta.url),
  "utf8"
);
const appSource = readFileSync(
  new URL("../client/src/App.tsx", import.meta.url),
  "utf8"
);

const BANNED =
  /testimonial|5-star|five-star|trusted by|customers love|raving|as seen in|guaranteed results|join thousands|\d+(?:\.\d+)?%|not just|—|–/i;

describe("audience landing pages", () => {
  it("adds painters and salons without replacing the existing trade pages", () => {
    expect(AUDIENCE_LANDING_PAGES.map(page => page.path)).toEqual([
      "/painters",
      "/salons",
    ]);
    expect(tradeLandingByPath("/salons")).toBeUndefined();
    expect(tradeLandingByPath("/hairdressers")?.path).toBe("/hairdressers");
    expect(audienceLandingByPath("/painters/")?.id).toBe("painters");
    expect(audienceLandingByPath("/salons?utm_source=youtube")?.id).toBe(
      "salons"
    );
  });

  it("states the real free offer in US English, with three steps and example posts", () => {
    expect(FREE_OFFER_LABEL).toBe(`${PLAN_POST_LIMITS.free} free posts a month`);

    for (const page of AUDIENCE_LANDING_PAGES) {
      expect(page.title.endsWith("| SnapPost Pro")).toBe(true);
      expect(page.title.length).toBeLessThanOrEqual(70);
      expect(page.description.length).toBeGreaterThanOrEqual(120);
      expect(page.description.length).toBeLessThanOrEqual(170);
      expect(page.description).toContain(FREE_OFFER_LABEL);
      expect(page.description).toMatch(/no card/i);
      expect(page.steps).toHaveLength(3);
      expect(page.examples).toHaveLength(3);
      expect(page.closingBody).toContain(FREE_OFFER_LABEL);

      const pricing = page.faqs.find(faq =>
        faq.question.toLowerCase().includes("how many free")
      );
      expect(pricing?.answer).toContain(String(PLAN_POST_LIMITS.free));
      expect(pricing?.answer).toContain("calendar month");
      expect(pricing?.answer).toContain(PLANS.starter.priceLabel);
      expect(pricing?.answer).toContain(PLANS.pro.priceLabel);
      expect(pricing?.answer).toMatch(/no card/i);

      const visible = [
        page.title,
        page.description,
        page.h1,
        page.intro,
        page.exampleIntro,
        page.closingBody,
        page.proofCaption,
        ...page.steps.flatMap(step => [step.title, step.description]),
        ...page.examples.flatMap(example => [
          example.title,
          example.caption,
          example.photo,
        ]),
        ...page.faqs.flatMap(faq => [faq.question, faq.answer]),
      ].join("\n");
      expect(visible, page.path).not.toMatch(BANNED);
      expect(visible).not.toMatch(/3 free/);
    }
  });

  it("puts titles, descriptions, canonicals, and FAQ schema in the document", () => {
    for (const page of AUDIENCE_LANDING_PAGES) {
      const html = applyTradeLandingMetadata(indexHtml, page.path);
      const canonical = tradeCanonicalUrl(page.path);
      expect(html).toContain(`<title>${page.title}</title>`);
      expect(html).toContain(
        `<meta name="description" content="${page.description}" />`
      );
      expect(html).toContain(`<link rel="canonical" href="${canonical}" />`);
      expect(html).not.toContain("data-trade-videos");
      const json = html.match(
        /<script type="application\/ld\+json" data-trade-faq="true">([\s\S]*?)<\/script>/
      )?.[1];
      expect(JSON.parse(json ?? "{}")).toEqual(tradeFaqJsonLd(page.faqs));
    }
  });

  it("lists both URLs in the sitemap and the app routes", () => {
    for (const page of AUDIENCE_LANDING_PAGES) {
      expect(sitemap).toContain(`https://snappostpro.com${page.path}`);
      expect(appSource).toContain(`path={"${page.path}"}`);
    }
  });
});
