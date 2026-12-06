import { describe, expect, it } from "vitest";
import { PLANS, PLAN_POST_LIMITS } from "@shared/const";

describe("pricing plans", () => {
  it("Starter is $19/mo", () => {
    expect(PLANS.starter.price).toBe(19);
    expect(PLANS.starter.priceLabel).toBe("$19/mo");
  });

  it("Pro is $29/mo", () => {
    expect(PLANS.pro.price).toBe(29);
    expect(PLANS.pro.priceLabel).toBe("$29/mo");
  });

  it("post limits: free=5 per month, starter=30, pro=300", () => {
    expect(PLAN_POST_LIMITS.free).toBe(5);
    expect(PLAN_POST_LIMITS.starter).toBe(30);
    expect(PLAN_POST_LIMITS.pro).toBe(300);
  });

  it("lists only currently implemented Pro features", () => {
    expect(PLANS.pro.features).toEqual([
      "300 branded posts per month",
      "SnapPost Pro-written captions",
      "Logo branding overlay",
      "1 connected Facebook Page",
      "Post history",
      "No SnapPost watermark",
    ]);
  });
});
