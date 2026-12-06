import { describe, expect, it } from "vitest";
import { PLAN_POST_LIMITS } from "./const";
import {
  addUtcMonths,
  decideFoundingClaim,
  effectiveAccount,
  foundingExpiresAt,
  hasPaidStripeEntitlement,
  isFoundingBotEmail,
  shouldAskFoundingReview,
  spotsLeft,
} from "./founding";
import { showsSnapPostMark } from "./referrals";

describe("founding 100", () => {
  it("ignores the bot mailbox and its plus tags", () => {
    expect(isFoundingBotEmail("d5pjj33g@mail.grokbot.com")).toBe(true);
    expect(isFoundingBotEmail(" D5PJJ33G+preview@mail.grokbot.com ")).toBe(true);
    expect(isFoundingBotEmail("d5pjj33g+a+b@Mail.Grokbot.com")).toBe(true);
    expect(isFoundingBotEmail("someone@mail.grokbot.com")).toBe(false);
    expect(isFoundingBotEmail("d5pjj33g@gmail.com")).toBe(false);
    expect(isFoundingBotEmail(null)).toBe(false);
  });

  it("gives the next counted spot and leaves bots off the cap", () => {
    expect(
      decideFoundingClaim({
        existing: false,
        paid: false,
        bot: false,
        countedSpots: 0,
      })
    ).toEqual({
      action: "grant",
      countsTowardCap: true,
      spotNumber: 1,
      nextCounted: 1,
    });
    expect(
      decideFoundingClaim({
        existing: false,
        paid: false,
        bot: true,
        countedSpots: 4,
      }).action
    ).toBe("grant");
    expect(
      decideFoundingClaim({
        existing: false,
        paid: false,
        bot: true,
        countedSpots: 4,
      })
    ).toMatchObject({ countsTowardCap: false, spotNumber: null, nextCounted: 4 });
    expect(
      decideFoundingClaim({
        existing: false,
        paid: false,
        bot: false,
        countedSpots: 100,
      })
    ).toEqual({ action: "full" });
    expect(
      decideFoundingClaim({
        existing: true,
        paid: false,
        bot: false,
        countedSpots: 3,
      })
    ).toEqual({ action: "already" });
    expect(
      decideFoundingClaim({
        existing: false,
        paid: true,
        bot: false,
        countedSpots: 3,
      })
    ).toEqual({ action: "paid" });
    expect(spotsLeft(7)).toBe(93);
    expect(spotsLeft(100)).toBe(0);
  });

  it("grants Pro for three months, then returns to the stored plan", () => {
    const claimedAt = new Date("2026-01-31T15:00:00.000Z");
    const expiresAt = foundingExpiresAt(claimedAt);
    expect(expiresAt.toISOString()).toBe("2026-04-30T15:00:00.000Z");
    expect(addUtcMonths(new Date("2026-03-31T00:00:00.000Z"), 1).toISOString()).toBe(
      "2026-04-30T00:00:00.000Z"
    );

    const during = effectiveAccount(
      { plan: "free", subscriptionStatus: "none" },
      { expiresAt },
      new Date("2026-03-01T00:00:00.000Z")
    );
    expect(during).toEqual({
      plan: "pro",
      subscriptionStatus: "founding",
      founding: true,
    });
    expect(showsSnapPostMark(during)).toBe(false);
    expect(PLAN_POST_LIMITS[during.plan]).toBe(300);

    const after = effectiveAccount(
      { plan: "free", subscriptionStatus: "none" },
      { expiresAt },
      new Date("2026-05-01T00:00:00.000Z")
    );
    expect(after.plan).toBe("free");
    expect(after.founding).toBe(false);
    expect(showsSnapPostMark(after)).toBe(true);

    const paying = effectiveAccount(
      { plan: "starter", subscriptionStatus: "active" },
      { expiresAt },
      new Date("2026-03-01T00:00:00.000Z")
    );
    expect(paying).toEqual({
      plan: "starter",
      subscriptionStatus: "active",
      founding: false,
    });
    expect(hasPaidStripeEntitlement({ plan: "pro", subscriptionStatus: "past_due" })).toBe(
      true
    );
    expect(hasPaidStripeEntitlement({ plan: "free", subscriptionStatus: "active" })).toBe(
      false
    );
  });

  it("asks for a review only near the end, and never requires one", () => {
    const expiresAt = new Date("2026-06-01T00:00:00.000Z");
    expect(
      shouldAskFoundingReview({ expiresAt, reviewNote: null }, new Date("2026-04-01T00:00:00.000Z"))
    ).toBe(false);
    expect(
      shouldAskFoundingReview({ expiresAt, reviewNote: "" }, new Date("2026-05-20T00:00:00.000Z"))
    ).toBe(true);
    expect(
      shouldAskFoundingReview(
        { expiresAt, reviewNote: "The before and after helped." },
        new Date("2026-05-20T00:00:00.000Z")
      )
    ).toBe(false);
    expect(
      shouldAskFoundingReview({ expiresAt, reviewNote: null }, new Date("2026-06-02T00:00:00.000Z"))
    ).toBe(false);
  });
});
