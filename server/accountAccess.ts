import { PLAN_POST_LIMITS } from "@shared/const";
import {
  effectiveAccount,
  foundingGrantActive,
  hasPaidStripeEntitlement,
  shouldAskFoundingReview,
} from "@shared/founding";
import {
  bonusPostsUsedBeforeMonth,
  postCreationLimit,
  showsSnapPostMark,
  startOfUtcMonth,
} from "@shared/referrals";
import { countUserPostsSince, getUserById, listUserPostCreatedAt } from "./db";
import { getFoundingGrant } from "./founding";
import { reconcileUserSubscription } from "./stripe";

function iso(value: Date | string) {
  const date = value instanceof Date ? value : new Date(value);
  return date.toISOString();
}

/**
 * Plan, monthly allowance, and watermark for one account.
 * Stripe remains the authority for a real subscription. A founding grant
 * only applies when that subscription is not active.
 */
export async function resolvePostingAccess(userId: number, now = new Date()) {
  const stored = await reconcileUserSubscription(await getUserById(userId));
  const grant = stored ? await getFoundingGrant(stored.id) : null;
  const effective = effectiveAccount(
    {
      plan: stored?.plan,
      subscriptionStatus: stored?.subscriptionStatus,
    },
    grant,
    now
  );
  const plan = effective.plan;
  const bonusUsed =
    plan === "free" && stored
      ? bonusPostsUsedBeforeMonth(
          await listUserPostCreatedAt(stored.id),
          now,
          PLAN_POST_LIMITS.free ?? 5
        )
      : 0;
  const limit = postCreationLimit(plan, stored?.bonusFreePosts, bonusUsed);
  const since = startOfUtcMonth(now);
  const used =
    stored && limit !== null ? await countUserPostsSince(stored.id, since) : 0;
  const account = {
    plan: effective.plan,
    subscriptionStatus: effective.subscriptionStatus,
  };
  const paid = hasPaidStripeEntitlement(stored ?? {});
  const activeGrant = Boolean(grant && foundingGrantActive(grant, now));
  return {
    user: stored,
    grant,
    effective,
    plan,
    limit,
    used,
    since,
    showMark: showsSnapPostMark(account),
    account,
    founding:
      effective.founding && grant
        ? {
            active: true as const,
            expiresAt: iso(grant.expiresAt),
            askForReview: shouldAskFoundingReview(grant, now),
          }
        : grant && !activeGrant && !paid
          ? {
              active: false as const,
              expiresAt: iso(grant.expiresAt),
              askForReview: false,
            }
          : null,
  };
}
