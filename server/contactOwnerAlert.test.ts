import { describe, expect, it } from "vitest";
import { shouldCancelInternalDelivery } from "./accountEmailAutomation";

describe("internal-account email suppression", () => {
  it("never cancels owner alerts, which are internal by design", () => {
    expect(shouldCancelInternalDelivery("contact-owner-alert", true)).toBe(false);
  });

  it("still cancels other mail to internal accounts", () => {
    expect(shouldCancelInternalDelivery("onboarding-1", true)).toBe(true);
  });

  it("leaves mail to real customers alone", () => {
    expect(shouldCancelInternalDelivery("onboarding-1", false)).toBe(false);
    expect(shouldCancelInternalDelivery("contact-owner-alert", false)).toBe(false);
  });
});
