import { and, desc, eq, gte, isNull, or, sql } from "drizzle-orm";
import { createHash } from "crypto";
import { drizzle } from "drizzle-orm/mysql2";
import { createPool } from "mysql2";
import {
  InsertIntegration,
  InsertPost,
  InsertUser,
  InsertContact,
  InsertNewsletterSubscriber,
  InsertOnboardingChecklist,
  OnboardingChecklist,
  integrations,
  posts,
  users,
  contacts,
  newsletterSubscribers,
  onboardingChecklist,
  trialClaims,
} from "../drizzle/schema";
import {
  determineTrialEligibility,
  subscriptionConsumedIntroductoryTrial,
} from "./trialEligibility";
import {
  createNewsletterSubscription,
  type NewsletterSubscriptionResult,
  unsubscribeNewsletterByEmail,
} from "./newsletterAutomation";
import { isConfiguredAdminEmail } from "./adminIdentity";

let _db: ReturnType<typeof drizzle> | null = null;

/**
 * Helper to calculate onboarding completion percentage.
 * Returns 0-100 based on completed steps.
 */
function calculateCompletionPercentage(checklist: OnboardingChecklist): number {
  const steps = [
    checklist.profileCompleted,
    checklist.facebookConnected,
    checklist.firstPostCreated,
    checklist.firstPostPublished,
  ];
  const completed = steps.filter(Boolean).length;
  return Math.round((completed / steps.length) * 100);
}

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      // Keep pooled connections alive and retire idle ones before the
      // database gateway silently drops them. A dropped idle connection made
      // the next query fail with "Connection lost" or ECONNRESET.
      const pool = createPool({
        uri: process.env.DATABASE_URL,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        enableKeepAlive: true,
        keepAliveInitialDelay: 10_000,
        maxIdle: 4,
        idleTimeout: 60_000,
      });
      _db = drizzle(pool);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.email && isConfiguredAdminEmail(user.email)) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

/** Update subscription / Stripe fields for a user. */
export async function updateUserSubscription(
  userId: number,
  data: Partial<
    Pick<
      InsertUser,
      "plan" | "stripeCustomerId" | "stripeSubscriptionId" | "subscriptionStatus"
    >
  >,
): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set(data).where(eq(users.id, userId));
}

function getTrialEmailHash(email: string) {
  return createHash("sha256").update(email.trim().toLowerCase()).digest("hex");
}

export async function getTrialEligibility(input: {
  userId: number;
  email?: string | null;
  facebookPageId?: string | null;
  /** Kept for callers. A customer id does not consume the introductory trial. */
  stripeCustomerId?: string | null;
  subscriptionStatus?: string | null;
}) {
  const hasStripeBillingHistory = subscriptionConsumedIntroductoryTrial(
    input.subscriptionStatus,
  );
  const db = await getDb();
  if (!db || !input.email) {
    return determineTrialEligibility({
      hasStripeBillingHistory,
      hasEmailClaim: false,
      hasFacebookPageClaim: false,
    });
  }

  const emailHash = getTrialEmailHash(input.email);
  const conditions = [eq(trialClaims.emailHash, emailHash)];
  if (input.facebookPageId) {
    conditions.push(eq(trialClaims.facebookPageId, input.facebookPageId));
  }
  const claims = await db
    .select()
    .from(trialClaims)
    .where(or(...conditions));

  return determineTrialEligibility({
    hasStripeBillingHistory,
    hasEmailClaim: claims.some(claim => claim.emailHash === emailHash),
    hasFacebookPageClaim: Boolean(
      input.facebookPageId &&
        claims.some(claim => claim.facebookPageId === input.facebookPageId),
    ),
  });
}

export async function recordTrialClaim(input: {
  userId: number;
  email: string;
  facebookPageId?: string | null;
  stripeCustomerId?: string | null;
  stripeSubscriptionId?: string | null;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const now = new Date();
  const facebookPageId = input.facebookPageId?.trim() || null;
  await db
    .insert(trialClaims)
    .values({
      userId: input.userId,
      emailHash: getTrialEmailHash(input.email),
      facebookPageId,
      stripeCustomerId: input.stripeCustomerId ?? null,
      stripeSubscriptionId: input.stripeSubscriptionId ?? null,
      redeemedAt: now,
      updatedAt: now,
    })
    .onDuplicateKeyUpdate({
      set: {
        stripeCustomerId: input.stripeCustomerId ?? null,
        stripeSubscriptionId: input.stripeSubscriptionId ?? null,
        ...(facebookPageId ? { facebookPageId } : {}),
        updatedAt: now,
      },
    });
}

/** Update the user's logo storage key used for branding. */
export async function updateUserLogo(userId: number, logoKey: string): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set({ logoKey }).where(eq(users.id, userId));
}

/** Save the frame used on posts this account generates from now on. */
export async function updateUserBorder(
  userId: number,
  data: { borderStyle: string; borderColor?: string }
): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set(data).where(eq(users.id, userId));
}

/** Save the business name, town, and trade shown on no-logo posts. */
export async function updateUserBrand(
  userId: number,
  data: Partial<
    Pick<
      InsertUser,
      | "businessName"
      | "suburb"
      | "trade"
      | "brandSetupSkipped"
      | "businessPhone"
      | "businessWebsite"
    >
  >
): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set(data).where(eq(users.id, userId));
}

/* ----------------------------- Posts ----------------------------- */

export async function createPost(data: InsertPost) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(posts).values(data).$returningId();
  const id = result[0]?.id;
  return getPostById(id);
}

export async function getPostById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserPosts(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(posts)
    .where(eq(posts.userId, userId))
    .orderBy(desc(posts.createdAt));
}

export async function updatePost(
  id: number,
  data: Partial<InsertPost>,
): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.update(posts).set(data).where(eq(posts.id, id));
}

/* -------------------------- Integrations -------------------------- */

export async function upsertIntegration(data: InsertIntegration) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await getIntegration(data.userId, data.provider ?? "facebook");
  if (existing) {
    await db
      .update(integrations)
      .set({
        accessToken: data.accessToken === undefined ? existing.accessToken : data.accessToken,
        pageAccessToken:
          data.pageAccessToken === undefined
            ? existing.pageAccessToken
            : data.pageAccessToken,
        pageId: data.pageId === undefined ? existing.pageId : data.pageId,
        pageName: data.pageName === undefined ? existing.pageName : data.pageName,
        status: data.status === undefined ? existing.status : data.status,
      })
      .where(eq(integrations.id, existing.id));
    return getIntegration(data.userId, data.provider ?? "facebook");
  }

  await db.insert(integrations).values(data);
  return getIntegration(data.userId, data.provider ?? "facebook");
}

export async function getIntegration(userId: number, provider = "facebook") {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(integrations)
    .where(and(eq(integrations.userId, userId), eq(integrations.provider, provider)))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function deleteIntegration(userId: number, provider = "facebook") {
  const db = await getDb();
  if (!db) return;
  await db
    .delete(integrations)
    .where(and(eq(integrations.userId, userId), eq(integrations.provider, provider)));
}

/** Created times for every post, used to see which referral bonus posts are spent. */
export async function listUserPostCreatedAt(userId: number): Promise<Date[]> {
  const db = await getDb();
  if (!db) return [];
  const rows = await db
    .select({ createdAt: posts.createdAt })
    .from(posts)
    .where(eq(posts.userId, userId));
  return rows.map(row =>
    row.createdAt instanceof Date ? row.createdAt : new Date(row.createdAt)
  );
}

/** Count posts created by a user since the given date (for monthly plan limits). */
export async function countUserPostsSince(
  userId: number,
  since: Date,
): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  const rows = await db
    .select()
    .from(posts)
    .where(and(eq(posts.userId, userId), gte(posts.createdAt, since)));
  return rows.length;
}


/** Create a new contact form submission and return its durable identifier when available. */
export async function createContact(data: InsertContact): Promise<number | null> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create contact: database not available");
    return null;
  }
  try {
    const result = await db.insert(contacts).values(data).$returningId();
    return result[0]?.id ?? null;
  } catch (error) {
    console.error("[Database] Failed to create contact:", error);
    return null;
  }
}

/** Get all contacts, optionally filtered by status. */
export async function getContacts(status?: string) {
  const db = await getDb();
  if (!db) return [];
  
  if (status) {
    return await db.select().from(contacts).where(eq(contacts.status, status as any));
  }
  return await db.select().from(contacts).orderBy(desc(contacts.createdAt));
}

/** Update contact status. */
export async function updateContactStatus(id: number, status: string): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.update(contacts).set({ status: status as any }).where(eq(contacts.id, id));
}

/**
 * Persist a new newsletter subscriber and return whether it was genuinely new.
 * Unlike the legacy helper this never hides a database failure behind success.
 */
export async function createNewsletterSubscriber(email: string): Promise<NewsletterSubscriptionResult> {
  return createNewsletterSubscription(email);
}

/** Get all newsletter subscribers. */
export async function getNewsletterSubscribers() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(newsletterSubscribers).orderBy(desc(newsletterSubscribers.createdAt));
}

/** Unsubscribe an email from newsletter. */
export async function unsubscribeNewsletter(email: string): Promise<void> {
  await unsubscribeNewsletterByEmail(email);
}

/* ----------------------- Email Verification ----------------------- */

import crypto from "crypto";

/**
 * Generate a random email verification token and hash it for storage.
 * Returns both the plain token (for email) and the hash (for database).
 */
export function generateEmailVerificationToken(): { token: string; hash: string } {
  const token = crypto.randomBytes(32).toString("hex");
  const hash = crypto.createHash("sha256").update(token).digest("hex");
  return { token, hash };
}

/**
 * Create or update email verification token for a user.
 * Token expires in 24 hours.
 */
export async function setEmailVerificationToken(
  userId: number,
  tokenHash: string,
): Promise<void> {
  const db = await getDb();
  if (!db) return;

  const expiryTime = new Date();
  expiryTime.setHours(expiryTime.getHours() + 24);

  await db
    .update(users)
    .set({
      emailVerificationToken: tokenHash,
      emailVerificationTokenExpiry: expiryTime,
    })
    .where(eq(users.id, userId));
}

/**
 * Verify an email using the provided token.
 * Returns the user if verification succeeds, null otherwise.
 */
export async function verifyEmailToken(tokenHash: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(users)
    .where(
      and(
        eq(users.emailVerificationToken, tokenHash),
        gte(users.emailVerificationTokenExpiry, new Date()),
      ),
    )
    .limit(1);

  if (result.length === 0) return null;

  const user = result[0];

  // Mark email as verified and clear token
  await db
    .update(users)
    .set({
      emailVerified: true,
      emailVerificationToken: null,
      emailVerificationTokenExpiry: null,
    })
    .where(eq(users.id, user.id));

  return user;
}

/**
 * Check if a user's email is verified.
 */
export async function isEmailVerified(userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  const result = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  return result.length > 0 ? result[0].emailVerified : false;
}

/**
 * Get or create onboarding checklist for a user.
 */
export async function getOrCreateOnboardingChecklist(
  userId: number
): Promise<OnboardingChecklist | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    // Try to find existing checklist
    const existing = await db
      .select()
      .from(onboardingChecklist)
      .where(eq(onboardingChecklist.userId, userId))
      .limit(1);

    if (existing.length > 0) {
      return existing[0];
    }

    // Create new checklist for this user
    await db.insert(onboardingChecklist).values({
      userId,
      profileCompleted: false,
      facebookConnected: false,
      firstPostCreated: false,
      firstPostPublished: false,
      completionPercentage: 0,
    });

    const created = await db
      .select()
      .from(onboardingChecklist)
      .where(eq(onboardingChecklist.userId, userId))
      .limit(1);

    return created[0] || null;
  } catch (error) {
    console.error("[Database] Error getting/creating onboarding checklist:", error);
    return null;
  }
}

/**
 * Update onboarding checklist step and recalculate completion percentage.
 */
export async function updateOnboardingStep(
  userId: number,
  step: "profileCompleted" | "facebookConnected" | "firstPostCreated" | "firstPostPublished",
  completed: boolean
): Promise<OnboardingChecklist | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const checklist = await getOrCreateOnboardingChecklist(userId);
    if (!checklist) return null;

    const updates: Record<string, unknown> = {
      [step]: completed,
    };

    // Set timestamp when step is completed
    if (completed) {
      const timestampField = `${step}At` as const;
      updates[timestampField] = new Date();
    } else {
      const timestampField = `${step}At` as const;
      updates[timestampField] = null;
    }

    // Recalculate completion percentage
    const updatedChecklist = {
      ...checklist,
      ...updates,
    } as OnboardingChecklist;

    const completionPercentage = calculateCompletionPercentage(updatedChecklist);
    updates.completionPercentage = completionPercentage;

    await db
      .update(onboardingChecklist)
      .set(updates)
      .where(eq(onboardingChecklist.userId, userId));

    const result = await db
      .select()
      .from(onboardingChecklist)
      .where(eq(onboardingChecklist.userId, userId))
      .limit(1);

    return result[0] || null;
  } catch (error) {
    console.error("[Database] Error updating onboarding step:", error);
    return null;
  }
}


/**
 * Get all users with incomplete onboarding (completion < 100%).
 * Used by scheduled reminder emails.
 */
export async function getIncompleteOnboardingUsers(): Promise<
  Array<{
    userId: number;
    email: string | null;
    name: string | null;
    completionPercentage: number;
  }>
> {
  const db = await getDb();
  if (!db) return [];

  try {
    const results = await db
      .select({
        userId: users.id,
        email: users.email,
        name: users.name,
        completionPercentage: onboardingChecklist.completionPercentage,
      })
      .from(onboardingChecklist)
      .innerJoin(users, eq(onboardingChecklist.userId, users.id))
      .where(sql`${onboardingChecklist.completionPercentage} < 100`);

    return results;
  } catch (error) {
    console.error("[Database] Error fetching incomplete onboarding users:", error);
    return [];
  }
}

/**
 * Get users who started onboarding but haven't progressed in X hours.
 * Used to identify stalled users for reminder emails.
 */
export async function getStalledOnboardingUsers(hoursAgo: number): Promise<
  Array<{
    userId: number;
    email: string | null;
    name: string | null;
    completionPercentage: number;
    lastUpdated: Date | null;
  }>
> {
  const db = await getDb();
  if (!db) return [];

  try {
    const cutoffTime = new Date(Date.now() - hoursAgo * 60 * 60 * 1000);

    const results = await db
      .select({
        userId: users.id,
        email: users.email,
        name: users.name,
        completionPercentage: onboardingChecklist.completionPercentage,
        lastUpdated: onboardingChecklist.updatedAt,
      })
      .from(onboardingChecklist)
      .innerJoin(users, eq(onboardingChecklist.userId, users.id))
      .where(
        sql`${onboardingChecklist.completionPercentage} < 100 AND ${onboardingChecklist.updatedAt} < ${cutoffTime}`
      );

    return results;
  } catch (error) {
    console.error("[Database] Error fetching stalled onboarding users:", error);
    return [];
  }
}


let anonymousConversionSchema: Promise<void> | null = null;

/** Allow tool_used and tool_signup_click before a visitor has an account. */
async function ensureAnonymousConversionEvents() {
  if (anonymousConversionSchema) return anonymousConversionSchema;
  anonymousConversionSchema = (async () => {
    const db = await getDb();
    if (!db) return;
    await db.execute(
      sql.raw("ALTER TABLE conversion_events MODIFY COLUMN userId INT NULL")
    );
  })().catch(error => {
    anonymousConversionSchema = null;
    throw error;
  });
  return anonymousConversionSchema;
}

/**
 * Log a conversion event for funnel tracking.
 * Pass null for anonymous events such as tool_used and tool_signup_click.
 */
export async function logConversionEvent(
  userId: number | null,
  eventType: string,
  metadata?: Record<string, any>
): Promise<void> {
  const db = await getDb();
  if (!db) return;

  try {
    if (userId === null) await ensureAnonymousConversionEvents();
    const { conversionEvents } = await import("../drizzle/schema");
    await db.insert(conversionEvents).values({
      userId,
      eventType,
      metadata: metadata ? JSON.stringify(metadata) : null,
    });
  } catch (error) {
    console.error("[Database] Error logging conversion event:", error);
  }
}

/**
 * Record one anonymous funnel event per dedupe key.
 * The key is a hash, never a raw preview token, email, or IP address.
 */
export async function logAnonymousConversionOnce(
  eventType: string,
  dedupeKey: string,
  metadata?: Record<string, any>
): Promise<void> {
  const db = await getDb();
  if (!db) return;
  const safeKey = dedupeKey.replace(/[^a-f0-9]/gi, "").slice(0, 64);
  if (!safeKey) return;

  try {
    await ensureAnonymousConversionEvents();
    const { conversionEvents } = await import("../drizzle/schema");
    const marker = `"dedupeKey":"${safeKey}"`;
    const existing = await db
      .select({ id: conversionEvents.id })
      .from(conversionEvents)
      .where(
        and(
          isNull(conversionEvents.userId),
          eq(conversionEvents.eventType, eventType),
          sql`${conversionEvents.metadata} LIKE ${`%${marker}%`}`
        )
      )
      .limit(1);
    if (existing.length > 0) return;
    await logConversionEvent(null, eventType, { ...metadata, dedupeKey: safeKey });
  } catch (error) {
    console.error("[Database] Error logging anonymous conversion event:", error);
  }
}

/** Record a funnel event once per user. Later repeats of the same event are ignored. */
export async function logConversionEventOnce(
  userId: number,
  eventType: string,
  metadata?: Record<string, any>,
): Promise<void> {
  const db = await getDb();
  if (!db) return;

  try {
    const { conversionEvents } = await import("../drizzle/schema");
    const existing = await db
      .select({ id: conversionEvents.id })
      .from(conversionEvents)
      .where(and(eq(conversionEvents.userId, userId), eq(conversionEvents.eventType, eventType)))
      .limit(1);
    if (existing.length > 0) return;
    await db.insert(conversionEvents).values({
      userId,
      eventType,
      metadata: metadata ? JSON.stringify(metadata) : null,
    });
  } catch (error) {
    console.error("[Database] Error logging conversion event:", error);
  }
}

/**
 * Get conversion funnel stats for a user.
 */
export async function getUserConversionStats(userId: number): Promise<{
  signupDate: Date | null;
  firstPostDate: Date | null;
  firstPublishDate: Date | null;
  firstUpgradeDate: Date | null;
  upgradePlan: string | null;
  totalPostsPublished: number;
}> {
  const db = await getDb();
  if (!db) {
    return {
      signupDate: null,
      firstPostDate: null,
      firstPublishDate: null,
      firstUpgradeDate: null,
      upgradePlan: null,
      totalPostsPublished: 0,
    };
  }

  try {
    const { conversionEvents, posts, users } = await import("../drizzle/schema");
    const { eq } = await import("drizzle-orm");

    // Get user signup date
    const userRow = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    // Get first post and publish dates
    const firstPost = await db
      .select()
      .from(posts)
      .where(eq(posts.userId, userId))
      .orderBy(posts.createdAt)
      .limit(1);

    const firstPublished = await db
      .select()
      .from(posts)
      .where(eq(posts.userId, userId))
      .limit(1);

    // Get upgrade events
    const upgradeEvents = await db
      .select()
      .from(conversionEvents)
      .where(eq(conversionEvents.userId, userId));

    const firstUpgrade = upgradeEvents.find(e => e.eventType.startsWith("upgrade_"));
    const totalPublished = await db
      .select()
      .from(posts)
      .where(eq(posts.userId, userId));

    return {
      signupDate: userRow[0]?.createdAt ?? null,
      firstPostDate: firstPost[0]?.createdAt ?? null,
      firstPublishDate: firstPublished[0]?.createdAt ?? null,
      firstUpgradeDate: firstUpgrade?.createdAt ?? null,
      upgradePlan: firstUpgrade?.metadata
        ? JSON.parse(firstUpgrade.metadata).plan
        : null,
      totalPostsPublished: totalPublished.length,
    };
  } catch (error) {
    console.error("[Database] Error getting conversion stats:", error);
    return {
      signupDate: null,
      firstPostDate: null,
      firstPublishDate: null,
      firstUpgradeDate: null,
      upgradePlan: null,
      totalPostsPublished: 0,
    };
  }
}
