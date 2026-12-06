import type { PlanId } from "./const";

/** Complimentary Pro spots. Bot test mail must not take one. */
export const FOUNDING_SPOTS = 100;
export const FOUNDING_MONTHS = 3;
export const FOUNDING_PLAN: PlanId = "pro";
/** Ask for a review in this window before the complimentary months end. */
export const FOUNDING_REVIEW_LEAD_DAYS = 14;

const FOUNDING_BOT_LOCAL = "d5pjj33g";
const FOUNDING_BOT_DOMAIN = "mail.grokbot.com";
const PAID_STATUSES = new Set(["active", "trialing", "past_due"]);

export type FoundingDecision =
  | { action: "already" }
  | { action: "paid" }
  | { action: "full" }
  | {
      action: "grant";
      countsTowardCap: boolean;
      spotNumber: number | null;
      nextCounted: number;
    };

/**
 * The bot mailbox used for automated checks, including plus tags such as
 * d5pjj33g+preview@mail.grokbot.com. Other addresses still count.
 */
export function isFoundingBotEmail(email: string | null | undefined) {
  const trimmed = email?.trim().toLowerCase() ?? "";
  const at = trimmed.lastIndexOf("@");
  if (at <= 0 || at === trimmed.length - 1) return false;
  const local = trimmed.slice(0, at).split("+")[0] ?? "";
  const domain = trimmed.slice(at + 1);
  return local === FOUNDING_BOT_LOCAL && domain === FOUNDING_BOT_DOMAIN;
}

export function addUtcMonths(date: Date, months: number) {
  const year = date.getUTCFullYear();
  const monthIndex = date.getUTCMonth() + months;
  const day = date.getUTCDate();
  const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  return new Date(
    Date.UTC(
      year,
      monthIndex,
      Math.min(day, lastDay),
      date.getUTCHours(),
      date.getUTCMinutes(),
      date.getUTCSeconds(),
      date.getUTCMilliseconds()
    )
  );
}

export function foundingExpiresAt(claimedAt: Date) {
  return addUtcMonths(claimedAt, FOUNDING_MONTHS);
}

export function spotsLeft(claimed: number, total = FOUNDING_SPOTS) {
  const used = Number.isFinite(claimed) ? Math.max(0, Math.floor(claimed)) : 0;
  return Math.max(0, total - used);
}

export function hasPaidStripeEntitlement(account: {
  plan?: string | null;
  subscriptionStatus?: string | null;
}) {
  const plan = account.plan ?? "free";
  if (plan !== "starter" && plan !== "pro") return false;
  return PAID_STATUSES.has((account.subscriptionStatus ?? "").toLowerCase());
}

export function decideFoundingClaim(input: {
  existing: boolean;
  paid: boolean;
  bot: boolean;
  countedSpots: number;
  spots?: number;
}): FoundingDecision {
  const spots = input.spots ?? FOUNDING_SPOTS;
  const counted = Math.max(0, Math.floor(input.countedSpots));
  if (input.existing) return { action: "already" };
  if (input.paid) return { action: "paid" };
  if (input.bot) {
    return {
      action: "grant",
      countsTowardCap: false,
      spotNumber: null,
      nextCounted: counted,
    };
  }
  if (counted >= spots) return { action: "full" };
  return {
    action: "grant",
    countsTowardCap: true,
    spotNumber: counted + 1,
    nextCounted: counted + 1,
  };
}

export function foundingInstant(value: Date | string | null | undefined) {
  if (value == null) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function foundingGrantActive(
  grant: { expiresAt: Date | string | null | undefined } | null | undefined,
  now: Date
) {
  const expiresAt = foundingInstant(grant?.expiresAt);
  return Boolean(expiresAt && expiresAt.getTime() > now.getTime());
}

export function shouldAskFoundingReview(
  grant: {
    expiresAt: Date | string | null | undefined;
    reviewNote?: string | null;
  },
  now: Date
) {
  if (grant.reviewNote?.trim()) return false;
  if (!foundingGrantActive(grant, now)) return false;
  const expiresAt = foundingInstant(grant.expiresAt);
  if (!expiresAt) return false;
  const askAt =
    expiresAt.getTime() - FOUNDING_REVIEW_LEAD_DAYS * 24 * 60 * 60 * 1000;
  return now.getTime() >= askAt;
}

/**
 * A live Stripe plan wins over a founding grant, so an existing subscriber is
 * unchanged. An active grant gives Pro with no Stripe subscription. After it
 * ends, the stored plan applies again, which is free unless they subscribed.
 */
export function effectiveAccount(
  account: { plan?: string | null; subscriptionStatus?: string | null },
  grant: { expiresAt: Date | string | null | undefined } | null | undefined,
  now: Date
): {
  plan: "free" | PlanId;
  subscriptionStatus: string;
  founding: boolean;
} {
  if (hasPaidStripeEntitlement(account)) {
    return {
      plan: account.plan === "pro" ? "pro" : "starter",
      subscriptionStatus: (account.subscriptionStatus ?? "active").toLowerCase(),
      founding: false,
    };
  }
  if (foundingGrantActive(grant, now)) {
    return {
      plan: FOUNDING_PLAN,
      subscriptionStatus: "founding",
      founding: true,
    };
  }
  const stored = account.plan === "starter" || account.plan === "pro"
    ? account.plan
    : "free";
  return {
    plan: stored,
    subscriptionStatus: (account.subscriptionStatus ?? "none").toLowerCase() || "none",
    founding: false,
  };
}
