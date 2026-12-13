import type { PlanId } from "./const";

/**
 * Mid-market USD to NZD rate on 12 Dec 2026 (about 1.8542).
 * Starter 19 USD is 35.23 NZD, rounded to 35.00.
 * Pro 29 USD is 53.77 NZD, rounded to 54.00.
 * USD plan amounts stay 19 and 29.
 */
export const NZD_PER_USD_RATE = 1.8542;

export const NZD_PLAN_PRICES: Record<PlanId, number> = {
  starter: 35,
  pro: 54,
};

export type CheckoutCurrency = "usd" | "nzd";

export function nzdUnitAmount(plan: PlanId) {
  return NZD_PLAN_PRICES[plan] * 100;
}

export function nzdPriceLabel(plan: PlanId) {
  return `NZ$${NZD_PLAN_PRICES[plan]}/mo`;
}

/** NZ visitors pay NZD. Everyone else, including an unknown country, pays USD. */
export function checkoutCurrencyForCountry(
  country: string | null | undefined
): CheckoutCurrency {
  return country?.trim().toUpperCase() === "NZ" ? "nzd" : "usd";
}

/** Cloudflare sends CF-IPCountry. XX and T1 mean the country is unknown. */
export function countryCodeFromHeaders(
  headers: Record<string, string | string[] | undefined>
) {
  const raw = headers["cf-ipcountry"];
  const value = (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? "";
  if (!/^[A-Za-z]{2}$/.test(value)) return null;
  const code = value.toUpperCase();
  if (code === "XX" || code === "T1") return null;
  return code;
}

/** Done-for-you agency tiers. Instagram publishing is added when Meta approves it. */
export const AGENCY_PRICES = {
  facebook: { nzd: 99, usd: 59, postsPerMonth: 8 },
  facebookInstagram: { nzd: 149, usd: 89, postsPerMonth: 12 },
} as const;

export type AgencyTier = keyof typeof AGENCY_PRICES;

export function agencyPriceLabel(tier: AgencyTier, currency: CheckoutCurrency) {
  const price = AGENCY_PRICES[tier][currency];
  return currency === "nzd" ? `NZ$${price}/mo` : `US$${price}/mo`;
}

/** A visitor's saved currency choice wins over the geo default. */
export function parseCheckoutCurrency(
  value: string | null | undefined
): CheckoutCurrency | null {
  return value === "nzd" || value === "usd" ? value : null;
}
