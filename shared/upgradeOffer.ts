import { PLANS } from "./const";

export const PRICING_TRIAL_ELIGIBLE =
  "Includes one 7-day trial for first-time customers.";
export const PRICING_TRIAL_USED =
  "Your introductory trial has already been used.";

/**
 * The pricing cards must not say the trial is used while the account is still
 * loading. Returning from an abandoned Checkout is signed in before that
 * snapshot arrives, and an unknown answer is not a used trial.
 */
export function pricingTrialLine(input: {
  isAuthenticated: boolean;
  accountLoaded: boolean;
  trialEligible?: boolean | null;
}) {
  const used =
    input.isAuthenticated &&
    input.accountLoaded &&
    input.trialEligible === false;
  return used ? PRICING_TRIAL_USED : PRICING_TRIAL_ELIGIBLE;
}

/** Price and trial line shared by the upgrade panel and the free-posts emails. */
export function upgradeOfferLine(trialEligible: boolean): string {
  const prices = `Starter is ${PLANS.starter.priceLabel} and Pro is ${PLANS.pro.priceLabel}.`;
  return trialEligible
    ? `${prices} Includes one 7-day trial for first-time customers.`
    : prices;
}
