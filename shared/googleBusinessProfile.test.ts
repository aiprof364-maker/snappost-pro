import { describe, expect, it } from "vitest";
import { madeWithMarkUrl } from "./referrals";
import {
  GBP_UPDATE_TEXT_LIMIT,
  googleBusinessProfileText,
} from "./googleBusinessProfile";

describe("google business profile text", () => {
  it("drops hashtags and keeps the tracked mark link", () => {
    const text = googleBusinessProfileText(
      `Fresh color on the exterior.\n\n#HousePainting #LocalPainter\n\nMade with SnapPost Pro · ${madeWithMarkUrl()}`
    );
    expect(text).not.toMatch(/#/);
    expect(text).toContain("Fresh color on the exterior.");
    expect(text).toContain("utm_source=made_with_mark");
    expect(text).toContain("utm_medium=referral");
  });

  it("stays within the update length limit", () => {
    const text = googleBusinessProfileText(`${"word ".repeat(2000)}#Tag`);
    expect(text.length).toBeLessThanOrEqual(GBP_UPDATE_TEXT_LIMIT);
    expect(text).not.toMatch(/#/);
    expect(text.endsWith(" ")).toBe(false);
  });
});
