import { PLANS } from "@shared/const";

export type VerifiedSubscriptionCheckout = {
  plan: "starter" | "pro";
  subscriptionStatus: "trialing" | "active";
  conversion: "trial_started" | "subscription_started";
};

/**
 * Map an already Stripe-verified checkout to non-identifying browser analytics.
 * A trial is not reported as a paid purchase before its first charge succeeds.
 */
export function getSubscriptionTrackingEvents(
  checkout: VerifiedSubscriptionCheckout,
) {
  const isTrial = checkout.conversion === "trial_started";
  return {
    metaEvent: isTrial ? ("StartTrial" as const) : ("Subscribe" as const),
    googleEvent: isTrial ? "start_trial" : "subscribe",
    /**
     * GA4 marks purchase as a key event from the tag. A trial is not a purchase.
     * subscribe remains the subscription-started event for the paid checkout.
     */
    purchaseEvent: isTrial ? null : ("purchase" as const),
    parameters: {
      plan: checkout.plan,
      subscription_status: checkout.subscriptionStatus,
      ...(isTrial
        ? {}
        : { currency: "USD" as const, value: PLANS[checkout.plan].price }),
    },
  };
}
