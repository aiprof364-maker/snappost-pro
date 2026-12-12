import { describe, expect, it } from "vitest";
import { PLANS } from "./const";
import {
  NZD_PER_USD_RATE,
  NZD_PLAN_PRICES,
  checkoutCurrencyForCountry,
  countryCodeFromHeaders,
  nzdPriceLabel,
  nzdUnitAmount,
} from "./pricingCurrency";

describe("NZD pricing", () => {
  it("rounds today's USD prices to whole NZ dollars and leaves the USD amounts alone", () => {
    expect(PLANS.starter.price).toBe(19);
    expect(PLANS.pro.price).toBe(29);
    expect(Math.round(19 * NZD_PER_USD_RATE)).toBe(NZD_PLAN_PRICES.starter);
    expect(Math.round(29 * NZD_PER_USD_RATE)).toBe(NZD_PLAN_PRICES.pro);
    expect(nzdUnitAmount("starter")).toBe(3500);
    expect(nzdUnitAmount("pro")).toBe(5400);
    expect(nzdPriceLabel("starter")).toBe("NZ$35/mo");
    expect(nzdPriceLabel("pro")).toBe("NZ$54/mo");
  });

  it("charges NZD only when the country is New Zealand", () => {
    expect(checkoutCurrencyForCountry("NZ")).toBe("nzd");
    expect(checkoutCurrencyForCountry("nz")).toBe("nzd");
    expect(checkoutCurrencyForCountry("US")).toBe("usd");
    expect(checkoutCurrencyForCountry("AU")).toBe("usd");
    expect(checkoutCurrencyForCountry(null)).toBe("usd");
    expect(countryCodeFromHeaders({ "cf-ipcountry": "NZ" })).toBe("NZ");
    expect(countryCodeFromHeaders({ "cf-ipcountry": "xx" })).toBeNull();
    expect(countryCodeFromHeaders({})).toBeNull();
  });
});
