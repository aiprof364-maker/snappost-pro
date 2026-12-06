import { eq, sql } from "drizzle-orm";
import {
  FOUNDING_REVIEW_LEAD_DAYS,
  FOUNDING_SPOTS,
  decideFoundingClaim,
  foundingExpiresAt,
  hasPaidStripeEntitlement,
  isFoundingBotEmail,
  spotsLeft,
} from "@shared/founding";
import { foundingClaims, foundingOffer, users } from "../drizzle/schema";
import { getDb } from "./db";
import { ensureReferralSchema } from "./referralSchema";

export async function getFoundingGrant(userId: number) {
  await ensureReferralSchema();
  const db = await getDb();
  if (!db) return null;
  const [grant] = await db
    .select()
    .from(foundingClaims)
    .where(eq(foundingClaims.userId, userId))
    .limit(1);
  return grant ?? null;
}

export async function foundingAvailability() {
  await ensureReferralSchema();
  const db = await getDb();
  if (!db) {
    return { spotsTotal: FOUNDING_SPOTS, spotsClaimed: null, spotsLeft: null };
  }
  const [offer] = await db
    .select()
    .from(foundingOffer)
    .where(eq(foundingOffer.id, 1))
    .limit(1);
  const claimed = offer?.claimed ?? 0;
  return {
    spotsTotal: FOUNDING_SPOTS,
    spotsClaimed: claimed,
    spotsLeft: spotsLeft(claimed),
  };
}

export async function claimFoundingSpot(userId: number, now = new Date()) {
  await ensureReferralSchema();
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");

  const result = await db.transaction(async tx => {
    await tx.execute(sql`SELECT claimed FROM founding_offer WHERE id = 1 FOR UPDATE`);
    const [user] = await tx
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    if (!user) throw new Error("Account not found");
    const [existing] = await tx
      .select()
      .from(foundingClaims)
      .where(eq(foundingClaims.userId, userId))
      .limit(1);
    const [offer] = await tx
      .select()
      .from(foundingOffer)
      .where(eq(foundingOffer.id, 1))
      .limit(1);
    const counted = offer?.claimed ?? 0;
    const decision = decideFoundingClaim({
      existing: Boolean(existing),
      paid: hasPaidStripeEntitlement(user),
      bot: isFoundingBotEmail(user.email),
      countedSpots: counted,
    });
    if (decision.action !== "grant") {
      return {
        status: decision.action,
        spotsLeft: spotsLeft(counted),
        grant: existing ?? null,
      };
    }
    const expiresAt = foundingExpiresAt(now);
    await tx.insert(foundingClaims).values({
      userId,
      email: (user.email ?? "").slice(0, 320),
      countsTowardCap: decision.countsTowardCap,
      spotNumber: decision.spotNumber,
      claimedAt: now,
      expiresAt,
    });
    if (decision.countsTowardCap) {
      await tx
        .update(foundingOffer)
        .set({ claimed: decision.nextCounted })
        .where(eq(foundingOffer.id, 1));
    }
    const [grant] = await tx
      .select()
      .from(foundingClaims)
      .where(eq(foundingClaims.userId, userId))
      .limit(1);
    return {
      status: "claimed" as const,
      spotsLeft: spotsLeft(decision.nextCounted),
      grant: grant ?? null,
    };
  });

  if (result.status === "claimed" && result.grant) {
    const expiresAt =
      result.grant.expiresAt instanceof Date
        ? result.grant.expiresAt
        : new Date(result.grant.expiresAt);
    const askAt = new Date(
      expiresAt.getTime() - FOUNDING_REVIEW_LEAD_DAYS * 24 * 60 * 60 * 1000
    );
    try {
      const { queueAccountEmail } = await import("./accountEmailAutomation");
      await queueAccountEmail({
        userId,
        entityKey: `user:${userId}`,
        campaignKey: "founding-review:v1",
        kind: "founding-review",
        availableAt: askAt,
        metadata: { foundingEndsAt: expiresAt.toISOString() },
      });
    } catch (error) {
      console.error("[Founding] review email could not be queued", error);
    }
  }

  return result;
}

export async function saveFoundingReview(userId: number, note: string) {
  const trimmed = note.trim();
  if (!trimmed) return { saved: false as const };
  await ensureReferralSchema();
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");
  const grant = await getFoundingGrant(userId);
  if (!grant) return { saved: false as const };
  await db
    .update(foundingClaims)
    .set({ reviewNote: trimmed.slice(0, 2000) })
    .where(eq(foundingClaims.userId, userId));
  return { saved: true as const };
}
