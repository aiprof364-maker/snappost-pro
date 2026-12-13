import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { usePlanCheckout } from "@/hooks/usePlanCheckout";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { PLANS, type PlanId } from "@shared/const";
import {
  NZD_PLAN_PRICES,
  parseCheckoutCurrency,
  type CheckoutCurrency,
} from "@shared/pricingCurrency";
import { useState } from "react";
import { pricingTrialLine } from "@shared/upgradeOffer";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function PricingCards() {
  const { isAuthenticated } = useAuth();
  const account = trpc.account.overview.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const { startCheckout, isPending, pendingPlan } = usePlanCheckout();
  const visitorPricing = trpc.billing.visitorPricing.useQuery(undefined, {
    staleTime: 60_000,
  });
  const [chosenCurrency, setChosenCurrency] =
    useState<CheckoutCurrency | null>(() =>
      typeof window === "undefined"
        ? null
        : parseCheckoutCurrency(
            window.localStorage.getItem("snappost-currency")
          )
    );
  const currency: CheckoutCurrency =
    chosenCurrency ?? visitorPricing.data?.currency ?? "usd";
  const nzd = currency === "nzd";
  const chooseCurrency = (next: CheckoutCurrency) => {
    setChosenCurrency(next);
    window.localStorage.setItem("snappost-currency", next);
  };
  const portal = trpc.billing.portal.useMutation({
    onSuccess: data => data.url && (window.location.href = data.url),
    onError: err => toast.error(err.message),
  });

  const handleSelect = (plan: PlanId) => {
    if (!isAuthenticated) {
      window.location.href = getLoginUrl("/pricing");
      return;
    }
    const hasActivePaidPlan =
      account.data?.plan !== "free" &&
      ["active", "trialing"].includes(account.data?.subscriptionStatus ?? "");
    if (hasActivePaidPlan) {
      portal.mutate({ origin: window.location.origin });
      return;
    }
    startCheckout(plan, currency);
  };

  const order: PlanId[] = ["starter", "pro"];
  const freeHref = isAuthenticated ? "/dashboard" : "/login?next=/dashboard";

  return (
    <>
      <div className="mx-auto mb-6 flex max-w-5xl items-center justify-end gap-2">
        <span className="text-sm text-muted-foreground">Currency</span>
        {(["nzd", "usd"] as const).map(option => (
          <Button
            key={option}
            type="button"
            size="sm"
            variant={currency === option ? "default" : "outline"}
            aria-pressed={currency === option}
            onClick={() => chooseCurrency(option)}
          >
            {option === "nzd" ? "NZ$" : "US$"}
          </Button>
        ))}
      </div>
      <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
      <div className="relative flex flex-col rounded-2xl border border-border bg-card p-8">
        <h3 className="font-display text-xl font-bold">Free forever</h3>
        <div className="mt-4 flex items-baseline gap-1">
          <span className="font-display text-4xl font-extrabold">
            {nzd ? "NZ$0" : "$0"}
          </span>
          <span className="text-muted-foreground">/mo</span>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">5 posts / month</p>
        <p className="mt-2 text-sm font-medium text-primary">
          No card required.
        </p>
        <ul className="mt-6 flex-1 space-y-3">
          {[
            "5 branded posts every month",
            "SnapPost Pro-written captions",
            "Logo branding overlay",
            "Post history",
            "Small Made with SnapPost mark",
          ].map(feature => (
            <li key={feature} className="flex items-start gap-2 text-sm">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
        <a href={freeHref} className="mt-8">
          <Button className="w-full" variant="outline">
            Start free
          </Button>
        </a>
      </div>
      {order.map(id => {
        const plan = PLANS[id];
        const featured = id === "pro";
        const currentPlan =
          account.data?.plan === id &&
          ["active", "trialing"].includes(
            account.data?.subscriptionStatus ?? ""
          );
        const hasActivePaidPlan =
          account.data?.plan !== "free" &&
          ["active", "trialing"].includes(
            account.data?.subscriptionStatus ?? ""
          );
        const trialLine = pricingTrialLine({
          isAuthenticated,
          accountLoaded: account.isFetched && !account.isLoading,
          trialEligible: account.data?.trialEligible,
        });
        return (
          <div
            key={id}
            className={`relative flex flex-col rounded-2xl border p-8 ${
              featured
                ? "border-primary bg-card shadow-lg shadow-primary/10 ring-1 ring-primary/20"
                : "border-border bg-card"
            }`}
          >
            {featured && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                Most popular
              </span>
            )}
            <h3 className="font-display text-xl font-bold">{plan.name}</h3>
            <div className="mt-4 flex items-baseline gap-1">
              <span className="font-display text-4xl font-extrabold">
                {nzd ? `NZ$${NZD_PLAN_PRICES[id]}` : `$${plan.price}`}
              </span>
              <span className="text-muted-foreground">/mo</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {plan.postsPerMonth}
            </p>
            <p className="mt-2 text-sm font-medium text-primary">
              {trialLine}
            </p>
            <ul className="mt-6 flex-1 space-y-3">
              {plan.features.map(f => (
                <li key={f} className="flex items-start gap-2 text-sm">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <Button
              className="mt-8 w-full"
              variant={featured ? "default" : "outline"}
              onClick={() => handleSelect(id)}
              disabled={isPending || portal.isPending || currentPlan}
            >
              {isPending && pendingPlan === id ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : portal.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : currentPlan ? (
                `Current ${plan.name} plan`
              ) : hasActivePaidPlan ? (
                "Manage plan"
              ) : (
                `Choose ${plan.name}`
              )}
            </Button>
          </div>
        );
      })}
      </div>
    </>
  );
}
