/**
 * Add NZD currency_options to the existing USD Stripe Prices.
 * Idempotent: a price that already has the same NZD amount is left alone.
 *
 * Do not run this against live Stripe until the NZD amounts in
 * shared/pricingCurrency.ts are the ones you want to charge.
 *
 *   STRIPE_SECRET_KEY=sk_test_... \
 *   STRIPE_STARTER_PRICE_ID=price_... \
 *   STRIPE_PRO_PRICE_ID=price_... \
 *   node scripts/add-nzd-currency-options.mjs
 *
 * USD unit amounts are not changed. This script only adds or updates the NZD option.
 */
import Stripe from "stripe";

const NZD_UNIT_AMOUNTS = {
  starter: 3500,
  pro: 5400,
};

const prices = [
  ["starter", process.env.STRIPE_STARTER_PRICE_ID, NZD_UNIT_AMOUNTS.starter],
  ["pro", process.env.STRIPE_PRO_PRICE_ID, NZD_UNIT_AMOUNTS.pro],
];

const key = process.env.STRIPE_SECRET_KEY;
if (!key) {
  console.error("Set STRIPE_SECRET_KEY. This script was not run.");
  process.exit(1);
}
if (prices.some(([, id]) => !id)) {
  console.error(
    "Set STRIPE_STARTER_PRICE_ID and STRIPE_PRO_PRICE_ID. This script was not run."
  );
  process.exit(1);
}

const stripe = new Stripe(key);

for (const [plan, priceId, unitAmount] of prices) {
  const price = await stripe.prices.retrieve(priceId, {
    expand: ["currency_options"],
  });
  const current = price.currency_options?.nzd?.unit_amount ?? null;
  if (price.currency !== "usd") {
    throw new Error(
      `${plan} price ${priceId} is ${price.currency}, not usd. Refusing to change it.`
    );
  }
  if (current === unitAmount) {
    console.log(`${plan} ${priceId} already has NZD ${unitAmount}. Skipped.`);
    continue;
  }
  await stripe.prices.update(priceId, {
    currency_options: {
      nzd: { unit_amount: unitAmount },
    },
  });
  console.log(
    `${plan} ${priceId}: NZD unit_amount ${current ?? "none"} -> ${unitAmount}.`
  );
}
