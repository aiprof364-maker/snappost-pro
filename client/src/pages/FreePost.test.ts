import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const source = readFileSync(new URL("./FreePost.tsx", import.meta.url), "utf8");
const text = source.replace(/\s+/g, " ");

describe("free sample Reel landing", () => {
  it("matches the YouTube CTA with a labelled example and clear pricing", () => {
    expect(text).toContain("Get a free sample Reel from your job photo");
    expect(text).toContain("Example — made from a sample job photo");
    expect(text).toContain("Posting+Video founding pilot is US$249/mo");
    expect(text).toContain("Posting-only is NZ$99/mo (US$59)");
    expect(text).toContain("How did you hear about us? (optional)");
    expect(source).toContain("campaign: captureCampaignParams()");
  });
});
