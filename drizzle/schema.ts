import {
  boolean,
  datetime,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";
import { sql } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  /** Subscription plan: free (default), starter ($19/mo), pro ($29/mo). */
  plan: mysqlEnum("plan", ["free", "starter", "pro"]).default("free").notNull(),
  /** Stripe customer identifier, set after first checkout. */
  stripeCustomerId: varchar("stripeCustomerId", { length: 128 }),
  /** Stripe subscription identifier. */
  stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 128 }),
  /** Subscription status mirrored from Stripe: active, trialing, past_due, canceled, none. */
  subscriptionStatus: varchar("subscriptionStatus", { length: 32 }).default(
    "none"
  ),
  /** Logo image storage key used to brand uploaded photos. */
  logoKey: varchar("logoKey", { length: 256 }),
  /** Business name drawn on posts when the account has no logo. */
  businessName: varchar("businessName", { length: 80 }),
  /** Town or city, for example "Austin, TX". */
  suburb: varchar("suburb", { length: 60 }),
  /** Optional US phone shown on the name bar, stored as (512) 555-0142. */
  businessPhone: varchar("businessPhone", { length: 32 }),
  /** Optional website shown on the name bar, without a scheme. */
  businessWebsite: varchar("businessWebsite", { length: 160 }),
  /** Known trade label used for the no-logo badge call to action. */
  trade: varchar("trade", { length: 60 }),
  /** Set when the owner skips the first-login brand step. */
  brandSetupSkipped: boolean("brandSetupSkipped").default(false).notNull(),
  /**
   * Frame for new posts: none, solid, line, brand, or bar.
   * Existing accounts stay on none.
   */
  borderStyle: varchar("borderStyle", { length: 16 }).default("none").notNull(),
  /** Hex color for the brand-color frame and the name bar. Null uses the default. */
  borderColor: varchar("borderColor", { length: 7 }),
  /** Email verification status: pending, verified. */
  emailVerified: boolean("emailVerified").default(false).notNull(),
  /** Email verification token (hashed). */
  emailVerificationToken: varchar("emailVerificationToken", { length: 256 }),
  /** Email verification token expiry. */
  emailVerificationTokenExpiry: timestamp("emailVerificationTokenExpiry"),
  /** Public code for this account's referral link. Null until first requested. */
  referralCode: varchar("referralCode", { length: 16 }),
  /**
   * Extra free posts earned from referrals. They raise the free monthly
   * allowance until they are used. Paid plans ignore them.
   */
  bonusFreePosts: int("bonusFreePosts").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
}, table => ({
  referralCodeUnique: uniqueIndex("users_referral_code_uq").on(table.referralCode),
}));

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Passwordless email access links. A link stays valid until expiresAt and can
 * be opened again during that window. usedAt records the first successful open.
 */
export const authTokens = mysqlTable("auth_tokens", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull(),
  tokenHash: varchar("tokenHash", { length: 128 }).notNull().unique(),
  expiresAt: timestamp("expiresAt").notNull(),
  usedAt: timestamp("usedAt"),
  /** Referral code captured when the access link was requested. */
  referralCode: varchar("referralCode", { length: 16 }),
  /** True when this sign-in should claim a Founding 100 spot. */
  claimFounding: boolean("claimFounding").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AuthToken = typeof authTokens.$inferSelect;

/**
 * A durable ledger of first-time trial claims. Email is stored as a SHA-256
 * hash so a trial can be claimed once per email. A Facebook Page is optional
 * at checkout and, when present, is an additional anti-abuse signal.
 */
export const trialClaims = mysqlTable("trial_claims", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  emailHash: varchar("emailHash", { length: 64 }).notNull().unique(),
  facebookPageId: varchar("facebookPageId", { length: 128 }).unique(),
  stripeCustomerId: varchar("stripeCustomerId", { length: 128 }).unique(),
  stripeSubscriptionId: varchar("stripeSubscriptionId", {
    length: 128,
  }).unique(),
  redeemedAt: timestamp("redeemedAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TrialClaim = typeof trialClaims.$inferSelect;
export type InsertTrialClaim = typeof trialClaims.$inferInsert;

/**
 * One row per referred account. Signup bonus posts are granted immediately.
 * The paid credit stays pending until that account pays, then moves to
 * qualified (waiting on the referrer's Stripe customer) or applied.
 */
export const referrals = mysqlTable(
  "referrals",
  {
    id: int("id").autoincrement().primaryKey(),
    referrerUserId: int("referrerUserId").notNull(),
    referredUserId: int("referredUserId").notNull(),
    code: varchar("code", { length: 16 }).notNull(),
    signupBonusPosts: int("signupBonusPosts").default(0).notNull(),
    paidCreditCents: int("paidCreditCents").default(0).notNull(),
    paidCreditStatus: mysqlEnum("paidCreditStatus", [
      "pending",
      "qualified",
      "applied",
      "skipped",
    ])
      .default("pending")
      .notNull(),
    stripeBalanceTransactionId: varchar("stripeBalanceTransactionId", {
      length: 128,
    }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    referrerIndex: index("referrals_referrer_idx").on(table.referrerUserId),
    referredUnique: uniqueIndex("referrals_referred_uq").on(table.referredUserId),
  })
);

export type Referral = typeof referrals.$inferSelect;
export type InsertReferral = typeof referrals.$inferInsert;

/**
 * One row. `claimed` is the number of Founding 100 spots that count.
 * Bot test accounts are stored on founding_claims and do not increment this.
 */
export const foundingOffer = mysqlTable("founding_offer", {
  id: int("id").primaryKey(),
  claimed: int("claimed").default(0).notNull(),
});

export type FoundingOffer = typeof foundingOffer.$inferSelect;

/**
 * Complimentary Pro for three months, with no Stripe subscription.
 * spotNumber is null when the claim does not count toward the 100.
 */
export const foundingClaims = mysqlTable(
  "founding_claims",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    email: varchar("email", { length: 320 }).notNull(),
    countsTowardCap: boolean("countsTowardCap").default(true).notNull(),
    spotNumber: int("spotNumber"),
    claimedAt: timestamp("claimedAt").defaultNow().notNull(),
    expiresAt: timestamp("expiresAt").notNull(),
    reviewNote: text("reviewNote"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    userUnique: uniqueIndex("founding_claims_user_uq").on(table.userId),
    spotUnique: uniqueIndex("founding_claims_spot_uq").on(table.spotNumber),
  })
);

export type FoundingClaim = typeof foundingClaims.$inferSelect;
export type InsertFoundingClaim = typeof foundingClaims.$inferInsert;

/**
 * Social integrations (Facebook pages). Stores OAuth tokens and the selected page.
 * Tokens are sensitive — never expose them to the client.
 */
export const integrations = mysqlTable("integrations", {
  id: int("id").autoincrement().primaryKey(),
  /** FK to users.id (owner of this integration). */
  userId: int("userId").notNull(),
  /** Provider name, e.g. "facebook". */
  provider: varchar("provider", { length: 32 }).notNull(),
  /** Long-lived user access token returned by the provider. */
  accessToken: text("accessToken"),
  /** Page-scoped access token used to publish to the page. */
  pageAccessToken: text("pageAccessToken"),
  /** Selected Facebook page id. */
  pageId: varchar("pageId", { length: 128 }),
  /** Selected Facebook page name (for display). */
  pageName: varchar("pageName", { length: 256 }),
  /** Connection status: connected, pending, disconnected. */
  status: varchar("status", { length: 32 }).default("connected").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Integration = typeof integrations.$inferSelect;
export type InsertIntegration = typeof integrations.$inferInsert;

/**
 * Posts created in the app: an uploaded + branded photo with an AI caption,
 * optionally published to a connected Facebook page.
 */
export const posts = mysqlTable("posts", {
  id: int("id").autoincrement().primaryKey(),
  /** FK to users.id (author). */
  userId: int("userId").notNull(),
  /** Storage key for the original uploaded image. */
  originalImageKey: varchar("originalImageKey", { length: 256 }),
  /** Storage URL for the original uploaded image. */
  originalImageUrl: varchar("originalImageUrl", { length: 512 }),
  /** Storage key for the branded image (with logo overlay). */
  brandedImageKey: varchar("brandedImageKey", { length: 256 }),
  /** Storage URL for the branded image. */
  brandedImageUrl: varchar("brandedImageUrl", { length: 512 }),
  /** AI-generated caption text. */
  caption: text("caption"),
  /** Lifecycle status: draft, published, failed. */
  status: mysqlEnum("status", ["draft", "published", "failed"])
    .default("draft")
    .notNull(),
  /** Facebook post id returned after publishing. */
  facebookPostId: varchar("facebookPostId", { length: 128 }),
  /** Error message if publishing failed. */
  errorMessage: text("errorMessage"),
  /**
   * Free-plan copy of the branded image with the SnapPost mark.
   * Paid and trial publishing always use brandedImageKey instead.
   */
  markedImageKey: varchar("markedImageKey", { length: 256 }),
  markedImageUrl: varchar("markedImageUrl", { length: 512 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Post = typeof posts.$inferSelect;
export type InsertPost = typeof posts.$inferInsert;

/**
 * A short-lived, anonymous photo-to-post preview created before a visitor
 * supplies an email address. The raw token stays only in the browser/email
 * link; this table stores a SHA-256 hash. When the visitor opens their secure
 * email link, the assets become the first saved draft in their account.
 */
export const previewDrafts = mysqlTable(
  "preview_drafts",
  {
    id: int("id").autoincrement().primaryKey(),
    tokenHash: varchar("tokenHash", { length: 64 }).notNull(),
    landing: varchar("landing", { length: 32 }),
    originalImageKey: varchar("originalImageKey", { length: 256 }).notNull(),
    originalImageUrl: varchar("originalImageUrl", { length: 512 }).notNull(),
    logoImageKey: varchar("logoImageKey", { length: 256 }),
    brandedImageKey: varchar("brandedImageKey", { length: 256 }).notNull(),
    brandedImageUrl: varchar("brandedImageUrl", { length: 512 }).notNull(),
    /** Clean branded image without the SnapPost mark, used if a paid account claims it. */
    cleanImageKey: varchar("cleanImageKey", { length: 256 }),
    cleanImageUrl: varchar("cleanImageUrl", { length: 512 }),
    caption: text("caption").notNull(),
    /** Visitor-supplied name shown on a no-logo preview. Never invented. */
    businessName: varchar("businessName", { length: 80 }),
    /** Visitor-supplied suburb shown on a no-logo preview. Never invented. */
    suburb: varchar("suburb", { length: 60 }),
    emailRequestedAt: timestamp("emailRequestedAt"),
    /** Address that asked to save this preview. Used only for follow-up mail. */
    requestedEmail: varchar("requestedEmail", { length: 320 }),
    /**
     * Second access hash for a reminder link. The original tokenHash stays
     * valid so the first email still opens the same preview.
     */
    reminderTokenHash: varchar("reminderTokenHash", { length: 64 }),
    userId: int("userId"),
    postId: int("postId"),
    claimedAt: timestamp("claimedAt"),
    expiresAt: timestamp("expiresAt").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => ({
    tokenHashUnique: uniqueIndex("preview_drafts_token_hash_uq").on(
      table.tokenHash
    ),
    expiryIndex: index("preview_drafts_expiry_idx").on(table.expiresAt),
    requestedEmailIndex: index("preview_drafts_requested_email_idx").on(
      table.requestedEmail,
      table.emailRequestedAt
    ),
    reminderTokenUnique: uniqueIndex("preview_drafts_reminder_token_uq").on(
      table.reminderTokenHash
    ),
  })
);

export type PreviewDraft = typeof previewDrafts.$inferSelect;
export type InsertPreviewDraft = typeof previewDrafts.$inferInsert;

/**
 * UTC-day counter for anonymous photo-to-post previews.
 * One row per day keeps the caption-model spend under a hard cap.
 */
export const previewDailyUsage = mysqlTable("preview_daily_usage", {
  day: varchar("day", { length: 10 }).primaryKey(),
  count: int("count").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PreviewDailyUsage = typeof previewDailyUsage.$inferSelect;
export type InsertPreviewDailyUsage = typeof previewDailyUsage.$inferInsert;

/**
 * Onboarding checklist tracking for new contractors.
 * Tracks completion of key setup steps to improve retention.
 */
export const onboardingChecklist = mysqlTable("onboarding_checklist", {
  id: int("id").autoincrement().primaryKey(),
  /** FK to users.id (contractor). */
  userId: int("userId").notNull().unique(),
  /** Profile setup: uploaded logo or filled in business name. */
  profileCompleted: boolean("profileCompleted").default(false).notNull(),
  profileCompletedAt: timestamp("profileCompletedAt"),
  /** Facebook completion: a selected Page with its page-scoped publish token. */
  facebookConnected: boolean("facebookConnected").default(false).notNull(),
  facebookConnectedAt: timestamp("facebookConnectedAt"),
  /** First post: at least one photo uploaded and branded. */
  firstPostCreated: boolean("firstPostCreated").default(false).notNull(),
  firstPostCreatedAt: timestamp("firstPostCreatedAt"),
  /** First post published to Facebook. */
  firstPostPublished: boolean("firstPostPublished").default(false).notNull(),
  firstPostPublishedAt: timestamp("firstPostPublishedAt"),
  /** Overall completion percentage (0-100). */
  completionPercentage: int("completionPercentage").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type OnboardingChecklist = typeof onboardingChecklist.$inferSelect;
export type InsertOnboardingChecklist = typeof onboardingChecklist.$inferInsert;

/**
 * Conversion funnel tracking for analytics.
 * Tracks key events: signup, first post, first publish, upgrade.
 */
export const conversionEvents = mysqlTable("conversion_events", {
  id: int("id").autoincrement().primaryKey(),
  /** Null for anonymous tool events such as tool_used and tool_signup_click. */
  userId: int("userId"),
  eventType: varchar("eventType", { length: 64 }).notNull(),
  metadata: text("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ConversionEvent = typeof conversionEvents.$inferSelect;
export type InsertConversionEvent = typeof conversionEvents.$inferInsert;

/**
 * Contact form submissions.
 * Stores all inquiries from the contact form for lead tracking.
 */
export const contacts = mysqlTable("contacts", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  message: text("message").notNull(),
  status: mysqlEnum("status", ["new", "replied", "archived"])
    .default("new")
    .notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Contact = typeof contacts.$inferSelect;
export type InsertContact = typeof contacts.$inferInsert;

/**
 * Newsletter subscribers.
 * Stores email addresses of users who signed up for the newsletter.
 */
export const newsletterSubscribers = mysqlTable("newsletterSubscribers", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  status: mysqlEnum("status", ["active", "unsubscribed"])
    .default("active")
    .notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type NewsletterSubscriber = typeof newsletterSubscribers.$inferSelect;
export type InsertNewsletterSubscriber =
  typeof newsletterSubscribers.$inferInsert;

/**
 * Additive state for newsletter subscribers. `welcomeEligible` distinguishes
 * subscriptions created after automation was introduced from the pre-existing
 * list, so legacy subscribers never receive a retroactive welcome message.
 */
export const newsletterSubscriberState = mysqlTable(
  "newsletter_subscriber_state",
  {
    subscriberId: int("subscriberId").primaryKey(),
    /** Opaque 32-byte-or-longer token used only to construct unsubscribe URLs. */
    unsubscribeToken: varchar("unsubscribeToken", { length: 128 }).notNull(),
    /** Durable activation time used for the 72-hour follow-up calculation. */
    activationAnchor: datetime("activationAnchor").notNull(),
    welcomeEligible: boolean("welcomeEligible").default(false).notNull(),
    createdAt: datetime("createdAt")
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: datetime("updatedAt")
      .default(sql`CURRENT_TIMESTAMP`)
      .$onUpdate(() => new Date())
      .notNull(),
  },
  table => ({
    unsubscribeTokenUnique: uniqueIndex("newsletter_state_token_uq").on(
      table.unsubscribeToken
    ),
    activationAnchorIndex: index("newsletter_state_anchor_idx").on(
      table.activationAnchor
    ),
  })
);

export type NewsletterSubscriberState =
  typeof newsletterSubscriberState.$inferSelect;

/**
 * Durable, idempotent newsletter outbox. The unique subscriber/campaign key
 * lets workers safely resume after process failures without re-queuing a send.
 */
export const newsletterDeliveryLedger = mysqlTable(
  "newsletter_delivery_ledger",
  {
    id: int("id").autoincrement().primaryKey(),
    subscriberId: int("subscriberId").notNull(),
    campaignKey: varchar("campaignKey", { length: 191 }).notNull(),
    kind: varchar("kind", { length: 16 }).notNull(),
    issueIndex: int("issueIndex"),
    status: varchar("status", { length: 16 }).default("pending").notNull(),
    attempts: int("attempts").default(0).notNull(),
    /** Never reset: bounds retries to Resend's 24-hour idempotency window. */
    firstAttemptAt: datetime("firstAttemptAt"),
    lastAttemptAt: datetime("lastAttemptAt"),
    nextAttemptAt: datetime("nextAttemptAt"),
    sentAt: datetime("sentAt"),
    providerMessageId: varchar("providerMessageId", { length: 191 }),
    lastErrorClass: varchar("lastErrorClass", { length: 32 }),
    /** Set once after an ambiguous provider outcome; clear only on accepted id. */
    ambiguousSince: datetime("ambiguousSince"),
    uncertainAt: datetime("uncertainAt"),
    alertedAt: datetime("alertedAt"),
    createdAt: datetime("createdAt")
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: datetime("updatedAt")
      .default(sql`CURRENT_TIMESTAMP`)
      .$onUpdate(() => new Date())
      .notNull(),
  },
  table => ({
    subscriberCampaignUnique: uniqueIndex(
      "newsletter_delivery_sub_campaign_uq"
    ).on(table.subscriberId, table.campaignKey),
    dispatchIndex: index("newsletter_delivery_dispatch_idx").on(
      table.status,
      table.nextAttemptAt
    ),
  })
);

export type NewsletterDeliveryLedger =
  typeof newsletterDeliveryLedger.$inferSelect;

/**
 * Durable outbox for account, billing, onboarding, and owner-alert emails.
 * A unique entity/campaign pair makes a provider retry or Stripe replay safe.
 */
export const accountEmailDelivery = mysqlTable(
  "account_email_delivery",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId"),
    recipientEmail: varchar("recipientEmail", { length: 320 }),
    entityKey: varchar("entityKey", { length: 191 }).notNull(),
    campaignKey: varchar("campaignKey", { length: 191 }).notNull(),
    kind: varchar("kind", { length: 32 }).notNull(),
    status: varchar("status", { length: 16 }).default("pending").notNull(),
    attempts: int("attempts").default(0).notNull(),
    availableAt: datetime("availableAt").notNull(),
    nextAttemptAt: datetime("nextAttemptAt"),
    firstAttemptAt: datetime("firstAttemptAt"),
    lastAttemptAt: datetime("lastAttemptAt"),
    acceptedAt: datetime("acceptedAt"),
    providerMessageId: varchar("providerMessageId", { length: 191 }),
    lastErrorClass: varchar("lastErrorClass", { length: 32 }),
    metadata: text("metadata"),
    createdAt: datetime("createdAt")
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: datetime("updatedAt")
      .default(sql`CURRENT_TIMESTAMP`)
      .$onUpdate(() => new Date())
      .notNull(),
  },
  table => ({
    entityCampaignUnique: uniqueIndex("account_email_entity_campaign_uq").on(
      table.entityKey,
      table.campaignKey
    ),
    dispatchIndex: index("account_email_dispatch_idx").on(
      table.status,
      table.nextAttemptAt
    ),
    userIndex: index("account_email_user_idx").on(table.userId),
  })
);

export const accountEmailRollout = mysqlTable("account_email_rollout", {
  rolloutKey: varchar("rolloutKey", { length: 64 }).primaryKey(),
  startedAt: datetime("startedAt").notNull(),
});

export type AccountEmailDelivery = typeof accountEmailDelivery.$inferSelect;
