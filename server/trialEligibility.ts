export const FIRST_TIME_TRIAL_DAYS = 7;

export type TrialBlocker =
  | "stripe_history"
  | "email_claimed"
  | "facebook_page_claimed";

export type TrialEligibility = {
  eligible: boolean;
  blocker?: TrialBlocker;
};

const TRIAL_CONSUMED_STATUSES = new Set([
  "trialing",
  "active",
  "past_due",
  "unpaid",
  "canceled",
  "paused",
]);

/**
 * A Stripe customer id alone is not a trial. Checkout creates that customer
 * before payment, and a referral credit can create one with no subscription.
 * Eligibility ends only after a subscription has actually started, or after
 * that subscription is past due, unpaid, paused, or canceled.
 */
export function subscriptionConsumedIntroductoryTrial(
  status: string | null | undefined,
) {
  return TRIAL_CONSUMED_STATUSES.has((status ?? "").trim().toLowerCase());
}

/** Persist the one trial only when Stripe reports a live trial or a paid plan. */
export function checkoutStartedTrialOrPaidPlan(
  status: string | null | undefined,
) {
  const normalized = (status ?? "").trim().toLowerCase();
  return normalized === "trialing" || normalized === "active";
}

/**
 * A customer can receive one introductory trial only. A started trial or paid
 * subscription, a prior email claim, or a reused business Page ends eligibility.
 * An abandoned, expired, or incomplete checkout does not.
 */
export function determineTrialEligibility(input: {
  hasStripeBillingHistory: boolean;
  hasEmailClaim: boolean;
  hasFacebookPageClaim: boolean;
}): TrialEligibility {
  if (input.hasStripeBillingHistory) {
    return { eligible: false, blocker: "stripe_history" };
  }
  if (input.hasEmailClaim) {
    return { eligible: false, blocker: "email_claimed" };
  }
  if (input.hasFacebookPageClaim) {
    return { eligible: false, blocker: "facebook_page_claimed" };
  }
  return { eligible: true };
}

export function getCheckoutTrialData(trialEligible: boolean) {
  return trialEligible ? { trial_period_days: FIRST_TIME_TRIAL_DAYS } : {};
}

/**
 * Checkout can start the one introductory trial before a Facebook Page is
 * connected. Publishing still needs a Page, and trial_claims still allow only
 * one trial per email.
 */
export function getTrialCheckoutBlock(_input: {
  trialEligible: boolean;
  facebookPageId?: string | null;
}): "facebook_page_required" | null {
  return null;
}
