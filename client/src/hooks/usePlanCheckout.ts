import { trackGoogleAnalyticsEvent } from "@/lib/googleAnalytics";
import { capturePromotionCode } from "@/lib/promotionCode";
import { trpc } from "@/lib/trpc";
import { PLANS, type PlanId } from "@shared/const";
import { NZD_PLAN_PRICES, type CheckoutCurrency } from "@shared/pricingCurrency";
import { useEffect } from "react";
import { toast } from "sonner";

export function usePlanCheckout() {
  const checkout = trpc.billing.createCheckout.useMutation({
    onSuccess: data => {
      if (data.url) window.location.href = data.url;
    },
    onError: error => toast.error(error.message),
  });

  useEffect(() => {
    capturePromotionCode();
  }, []);

  const startCheckout = (plan: PlanId, currency: CheckoutCurrency = "usd") => {
    const promotionCode = capturePromotionCode();
    trackGoogleAnalyticsEvent("begin_checkout", {
      plan,
      currency: currency === "nzd" ? "NZD" : "USD",
      value: currency === "nzd" ? NZD_PLAN_PRICES[plan] : PLANS[plan].price,
    });
    checkout.mutate({
      plan,
      currency,
      origin: window.location.origin,
      ...(promotionCode ? { promotionCode } : {}),
    });
  };

  return {
    startCheckout,
    isPending: checkout.isPending,
    pendingPlan: checkout.isPending ? checkout.variables?.plan : undefined,
  };
}
