import { sql, type SQLWrapper } from "drizzle-orm";
import { foundingGrantActive } from "@shared/founding";
import type { ReferralFunnelRow } from "@shared/referrals";
import {
  authTokens,
  conversionEvents,
  foundingClaims,
  integrations,
  posts,
  previewDrafts,
  referrals,
  users,
} from "../drizzle/schema";
import { isConfiguredAdminEmail } from "./adminIdentity";
import { getDb } from "./db";
import { hasPublishingReadyFacebookPage } from "./facebook";
import { summarizeFreeToPaidFunnel } from "./funnelStats";
import { PREVIEW_DAY1_KIND, PREVIEW_DAY3_KIND } from "./previewReminderEmail";

/** Window shown on the admin dashboard's Free-preview Funnel. */
export const FREE_PREVIEW_FUNNEL_DAYS = 30;

/** Automated assistant mail. These accounts are not customers. */
export const INTERNAL_ACCOUNT_DOMAIN = "mail.grokbot.com";

/**
 * SnapPost's own addresses. Unset or blank `INTERNAL_EMAIL_DOMAINS` uses this
 * list. A non-blank value replaces it with a comma-separated domain list.
 * `mail.grokbot.com` stays excluded either way.
 */
export const DEFAULT_COMPANY_EMAIL_DOMAINS = [
  "snappostpro.com",
  "snappost.pro",
  "getsnappost.pro",
  "getsnappostpro.com",
  "snappostpro.online",
  "snappostpro.site",
  "snappostpro.team",
  "trysnappost.pro",
] as const;

const TRIAL_REMINDER_KIND = "trial-ending";
const RENEWAL_REMINDER_KIND = "renewal";

export class AdminStatsUnavailableError extends Error {
  constructor() {
    super("Admin stats are unavailable");
    this.name = "AdminStatsUnavailableError";
  }
}

type Timestamp = Date | string;

export type StatsUser = {
  id: number;
  role: string;
  plan: string;
  subscriptionStatus: string | null;
  email: string | null;
  openId: string;
  loginMethod: string | null;
  createdAt: Timestamp;
};

export type StatsPost = {
  userId: number;
  status: string;
  createdAt?: Timestamp;
};

export type StatsIntegration = {
  userId: number;
  status: string;
  pageId: string | null;
  pageAccessToken: string | null;
  createdAt?: Timestamp;
};

export type StatsEvent = {
  userId: number | null;
  eventType: string;
  metadata: string | null;
  createdAt: Timestamp;
};

export type StatsToken = {
  email: string;
  createdAt: Timestamp;
  usedAt: Timestamp | null;
};

export type StatsPreviewDraft = {
  createdAt: Timestamp;
  emailRequestedAt: Timestamp | null;
  claimedAt: Timestamp | null;
  /** Set only after the preview is saved into an account. */
  userId?: number | null;
  requestedEmail?: string | null;
};

export type EmailReminderCountRow = {
  kind: string;
  status: string;
  count: number;
  lastAccepted: Timestamp | null;
  lastAttempt: Timestamp | null;
};

export type EmailReminderDetail = {
  kind: string;
  status: string;
  userId: number | null;
  recipientEmail: string | null;
  acceptedAt: Timestamp | null;
  lastAttemptAt: Timestamp | null;
};

export type EmailReminderStats = {
  trialExpirationWarnings: {
    sent: number;
    failed: number;
    lastRun: string | null;
  };
  renewalReminders: {
    sent: number;
    failed: number;
    lastRun: string | null;
  };
  previewDay1Reminders: {
    sent: number;
    failed: number;
    lastRun: string | null;
  };
  previewDay3Reminders: {
    sent: number;
    failed: number;
    lastRun: string | null;
  };
};

export type FoundingClaimStat = {
  userId: number;
  countsTowardCap: boolean;
  expiresAt: Timestamp;
  claimedAt?: Timestamp;
};

/**
 * Counts restart here so the dashboard shows what happens after this moment.
 * `ADMIN_STATS_SINCE` replaces it. Blank or invalid values keep this default.
 * 8 Dec 2026, 8:16pm New Zealand (NZDT, UTC+13).
 */
export const DEFAULT_STATS_BASELINE = "2026-12-08T20:16:00+13:00";

export function statsBaseline(): Date {
  const configured = process.env.ADMIN_STATS_SINCE?.trim() ?? "";
  const parsed = Date.parse(configured || DEFAULT_STATS_BASELINE);
  if (!Number.isFinite(parsed)) {
    return new Date(Date.parse(DEFAULT_STATS_BASELINE));
  }
  return new Date(parsed);
}

export type OfferStats = {
  freePlanUsers: number;
  freePostsMade: number;
  foundingSpotsClaimed: number;
};

export type AdminStatsReport = {
  generated_at: string;
  realAccounts: {
    count: number;
    latestCreatedAt: string | null;
  };
  subscriberFunnel: ReturnType<typeof buildSubscriberFunnel>;
  freePreviewFunnel: ReturnType<typeof buildFreePreviewFunnel>;
  emailReminders: EmailReminderStats;
  offers: OfferStats;
};

export type EmailWorkerRun = {
  lastRun: string | null;
  status: string | null;
  queued: number;
  accepted: number;
};

/** Since-baseline counts, plus the same counts with no start time. */
export type AdminStats = AdminStatsReport & {
  baseline: string;
  allTime: Omit<AdminStatsReport, "generated_at">;
  emailWorker: EmailWorkerRun;
};

function timestamp(value: Timestamp | null | undefined): number | null {
  if (value == null) return null;
  const time = value instanceof Date ? value.getTime() : Date.parse(value);
  return Number.isFinite(time) ? time : null;
}

const PAID_STATUSES = new Set(["active", "trialing", "past_due"]);

function countsAsPaidPlan(user: {
  plan: string;
  subscriptionStatus: string | null;
}) {
  return (
    (user.plan === "starter" || user.plan === "pro") &&
    PAID_STATUSES.has((user.subscriptionStatus ?? "").toLowerCase())
  );
}

/**
 * Free-forever accounts, the posts those accounts have made, and founding
 * spots that count toward 100. Internal and bot mail is left out. An active
 * founding grant is not a free-plan user. Expired grants are.
 */
export function summarizeOffers(input: {
  now: Date;
  /** Activity before this instant is left out. Null or omitted keeps all time. */
  since?: Date | null;
  users: Array<{
    id: number;
    role: string;
    plan: string;
    subscriptionStatus: string | null;
    email: string | null;
    openId: string;
    createdAt?: Timestamp;
  }>;
  posts: Array<{ userId: number; createdAt?: Timestamp }>;
  foundingClaims?: FoundingClaimStat[];
}): OfferStats {
  const since = input.since instanceof Date ? input.since : null;
  const realUserIds = new Set(
    input.users
      .filter(user => !isInternalOrTestAccount(user))
      .map(user => user.id)
  );
  const activeFounding = new Set(
    (input.foundingClaims ?? [])
      .filter(claim => foundingGrantActive(claim, input.now))
      .filter(claim => realUserIds.has(claim.userId))
      .map(claim => claim.userId)
  );
  const currentFreeIds = new Set<number>();
  const freePlanUserIds = new Set<number>();
  for (const user of input.users) {
    if (!realUserIds.has(user.id)) continue;
    if (countsAsPaidPlan(user)) continue;
    if (activeFounding.has(user.id)) continue;
    if (user.plan !== "free") continue;
    currentFreeIds.add(user.id);
    if (countsInSince(user.createdAt, since)) freePlanUserIds.add(user.id);
  }
  return {
    freePlanUsers: freePlanUserIds.size,
    freePostsMade: input.posts.filter(
      post =>
        currentFreeIds.has(post.userId) && countsInSince(post.createdAt, since)
    ).length,
    foundingSpotsClaimed: (input.foundingClaims ?? []).filter(
      claim =>
        claimCountsTowardCap(claim.countsTowardCap) &&
        realUserIds.has(claim.userId) &&
        (!since || countsInSince(claim.claimedAt, since))
    ).length,
  };
}

function claimCountsTowardCap(value: boolean | number) {
  return value === true || value === 1;
}

function isOnOrAfter(value: Timestamp | null | undefined, sinceMs: number) {
  const time = timestamp(value);
  return time !== null && time >= sinceMs;
}

/** True when `since` is not set, or the timestamp is on or after it. */
function countsInSince(
  value: Timestamp | null | undefined,
  since: Date | null | undefined
) {
  if (!(since instanceof Date)) return true;
  return isOnOrAfter(value, since.getTime());
}

function latestIso(values: Array<Timestamp | null | undefined>): string | null {
  let latest = Number.NEGATIVE_INFINITY;
  for (const value of values) {
    const time = timestamp(value);
    if (time !== null && time > latest) latest = time;
  }
  return Number.isFinite(latest) ? new Date(latest).toISOString() : null;
}

function emailDomain(email: string) {
  const at = email.lastIndexOf("@");
  if (at < 1 || at === email.length - 1) return "";
  return email.slice(at + 1);
}

function normalizeDomain(value: string) {
  return value.trim().toLowerCase().replace(/^@/, "").replace(/\.+$/, "");
}

/**
 * Company domains left out of the real-customer count.
 * Read on each call. Blank or unset uses {@link DEFAULT_COMPANY_EMAIL_DOMAINS}.
 */
export function companyEmailDomains(): string[] {
  const configured = process.env.INTERNAL_EMAIL_DOMAINS;
  if (configured === undefined || configured.trim() === "") {
    return [...DEFAULT_COMPANY_EMAIL_DOMAINS];
  }
  const domains = new Set<string>();
  for (const part of configured.split(/[,;\s]+/)) {
    const domain = normalizeDomain(part);
    if (domain) domains.add(domain);
  }
  return Array.from(domains);
}

function isListedEmailDomain(domain: string, listed: readonly string[]) {
  return listed.some(item => domain === item || domain.endsWith(`.${item}`));
}

function configuredOwnerEmail() {
  return process.env.OWNER_EMAIL?.trim().toLowerCase() ?? "";
}

function configuredOwnerOpenId() {
  return process.env.OWNER_OPEN_ID?.trim() ?? "";
}

/**
 * Accounts left out of the real-customer count.
 * Uses the existing admin role, configured admin address, and owner open id,
 * plus the owner address when it differs from the admin address, plus
 * automated mail at mail.grokbot.com, plus SnapPost's own domains.
 */
export function isInternalOrTestAccount(user: {
  role: string;
  email: string | null;
  openId: string;
}) {
  if (user.role === "admin") return true;
  const ownerOpenId = configuredOwnerOpenId();
  if (ownerOpenId && user.openId === ownerOpenId) return true;
  const email = user.email?.trim().toLowerCase() ?? "";
  if (!email) return false;
  if (isConfiguredAdminEmail(email)) return true;
  const ownerEmail = configuredOwnerEmail();
  if (ownerEmail && email === ownerEmail) return true;
  const domain = emailDomain(email);
  if (domain === INTERNAL_ACCOUNT_DOMAIN) return true;
  return isListedEmailDomain(domain, companyEmailDomains());
}

/** Email-only half of the real-account rule. Used for previews and access links. */
export function isInternalOrTestEmail(email: string | null | undefined) {
  return isInternalOrTestAccount({
    role: "user",
    email: email ?? null,
    openId: "",
  });
}

export function summarizeRealAccounts(
  accounts: Array<{
    role: string;
    email: string | null;
    openId: string;
    createdAt: Timestamp;
  }>,
  since?: Date | null
) {
  let count = 0;
  let latest = Number.NEGATIVE_INFINITY;
  for (const account of accounts) {
    if (isInternalOrTestAccount(account)) continue;
    if (!countsInSince(account.createdAt, since)) continue;
    count += 1;
    const created = timestamp(account.createdAt);
    if (created !== null && created > latest) latest = created;
  }
  return {
    count,
    latestCreatedAt:
      count > 0 && Number.isFinite(latest)
        ? new Date(latest).toISOString()
        : null,
  };
}

type FunnelAccount = {
  id: number;
  role: string;
  plan: string;
  subscriptionStatus: string | null;
  email: string | null;
  openId: string;
  createdAt?: Timestamp;
};

/**
 * Subscriber funnel for real accounts only.
 * Account totals use account createdAt. Activity totals use the post, event,
 * integration, or referral time. `since` null or omitted means all time.
 */
export function buildSubscriberFunnel(input: {
  since?: Date | null;
  users: FunnelAccount[];
  posts: Array<{ userId: number; createdAt?: Timestamp }>;
  integrations: StatsIntegration[];
  events: Array<{
    userId: number | null;
    eventType: string;
    metadata: string | null;
    createdAt?: Timestamp;
  }>;
  referrals?: Array<ReferralFunnelRow & { createdAt?: Timestamp | null }>;
}) {
  const since = input.since instanceof Date ? input.since : null;
  const realUsers = input.users.filter(user => !isInternalOrTestAccount(user));
  const realIds = new Set(realUsers.map(user => user.id));
  const accountsInWindow = realUsers.filter(user =>
    countsInSince(user.createdAt, since)
  );
  const activityEvents = input.events.filter(
    event =>
      event.userId !== null &&
      realIds.has(event.userId) &&
      countsInSince(event.createdAt, since)
  );
  const upgradeFunnel = summarizeFreeToPaidFunnel(
    realUsers.map(user => ({
      id: user.id,
      role: user.role,
      plan: user.plan,
      subscriptionStatus: user.subscriptionStatus,
    })),
    activityEvents.map(event => ({
      userId: event.userId,
      eventType: event.eventType,
      metadata: event.metadata,
    })),
    (input.referrals ?? []).filter(
      referral =>
        realIds.has(referral.referrerUserId) &&
        realIds.has(referral.referredUserId) &&
        countsInSince(referral.createdAt, since)
    )
  );
  return {
    since: since ? since.toISOString() : null,
    accounts: accountsInWindow.length,
    freeAccounts: accountsInWindow.filter(user => user.plan === "free").length,
    activatedAccounts: new Set(
      input.posts
        .filter(
          post =>
            realIds.has(post.userId) && countsInSince(post.createdAt, since)
        )
        .map(post => post.userId)
    ).size,
    facebookConnectionClicked: new Set(
      activityEvents
        .filter(event => event.eventType === "facebook_connection_clicked")
        .map(event => event.userId)
    ).size,
    connectedPages: new Set(
      input.integrations
        .filter(integration => hasPublishingReadyFacebookPage(integration))
        .filter(
          integration =>
            realIds.has(integration.userId) &&
            countsInSince(integration.createdAt, since)
        )
        .map(integration => integration.userId)
    ).size,
    checkoutStarted: new Set(
      activityEvents
        .filter(event => event.eventType === "checkout_started")
        .map(event => event.userId)
    ).size,
    subscriptionTrials: accountsInWindow.filter(
      user => user.plan !== "free" && user.subscriptionStatus === "trialing"
    ).length,
    paidSubscribers: accountsInWindow.filter(
      user => user.plan !== "free" && user.subscriptionStatus === "active"
    ).length,
    ...upgradeFunnel,
  };
}

type PreviewFunnelUser = {
  id: number;
  role: string;
  email: string | null;
  openId: string;
  plan: string;
  loginMethod: string | null;
  createdAt: Timestamp;
};

function previewWindow(input: {
  now: Date;
  since?: Date | null;
  periodDays?: number;
}) {
  if (input.since instanceof Date) {
    return {
      sinceMs: input.since.getTime(),
      periodDays: null as number | null,
      since: input.since.toISOString(),
    };
  }
  if (input.since === null) {
    return { sinceMs: null, periodDays: null as number | null, since: null };
  }
  const periodDays = input.periodDays ?? FREE_PREVIEW_FUNNEL_DAYS;
  const sinceMs = input.now.getTime() - periodDays * 24 * 60 * 60 * 1000;
  return {
    sinceMs,
    periodDays,
    since: new Date(sinceMs).toISOString(),
  };
}

function inPreviewWindow(
  value: Timestamp | null | undefined,
  sinceMs: number | null
) {
  const time = timestamp(value);
  if (time === null) return false;
  if (sinceMs === null) return true;
  return time >= sinceMs;
}

/**
 * A preview belongs to an internal account when the saved user is internal
 * or the address that asked for the email is on an internal domain.
 * Anonymous previews, with no user and no internal address, stay.
 */
function previewLinkedToInternal(
  draft: StatsPreviewDraft,
  usersById: Map<number, PreviewFunnelUser>
) {
  if (draft.userId != null) {
    const owner = usersById.get(draft.userId);
    if (!owner || isInternalOrTestAccount(owner)) return true;
  }
  if (draft.requestedEmail && isInternalOrTestEmail(draft.requestedEmail)) {
    return true;
  }
  return false;
}

/**
 * Free-preview funnel for real visitors only.
 * A preview is claimed only when it was saved onto an account (`userId`).
 * A timestamp alone does not count: MySQL can stamp `claimedAt` on insert.
 * Omit `since` for the legacy rolling 30-day window. `null` is all time.
 */
export function buildFreePreviewFunnel(input: {
  now: Date;
  since?: Date | null;
  periodDays?: number;
  tokens: StatsToken[];
  users: PreviewFunnelUser[];
  posts: StatsPost[];
  integrations: StatsIntegration[];
  events: StatsEvent[];
  previewDrafts: StatsPreviewDraft[];
}) {
  const window = previewWindow(input);
  const usersById = new Map(input.users.map(user => [user.id, user]));
  const visibleDrafts = input.previewDrafts.filter(
    draft => !previewLinkedToInternal(draft, usersById)
  );
  const countableToken = (email: string) => !isInternalOrTestEmail(email);
  const freeAccessRequests = input.tokens.filter(
    token =>
      inPreviewWindow(token.createdAt, window.sinceMs) &&
      countableToken(token.email)
  );
  const freeAccessOpened = input.tokens.filter(
    token =>
      token.usedAt !== null &&
      inPreviewWindow(token.usedAt, window.sinceMs) &&
      countableToken(token.email)
  );
  const newFreeUsers = input.users.filter(
    user =>
      inPreviewWindow(user.createdAt, window.sinceMs) &&
      !isInternalOrTestAccount(user) &&
      user.plan === "free" &&
      user.loginMethod === "email_magic_link"
  );
  const newUserIds = new Set(newFreeUsers.map(user => user.id));
  const landingAccounts = { contractors: 0, hairdressers: 0 };

  for (const event of input.events) {
    if (
      event.eventType !== "free_account_created" ||
      event.userId === null ||
      !newUserIds.has(event.userId) ||
      !inPreviewWindow(event.createdAt, window.sinceMs)
    ) {
      continue;
    }
    try {
      const metadata = event.metadata ? JSON.parse(event.metadata) : null;
      if (metadata?.landing === "contractors") landingAccounts.contractors += 1;
      if (metadata?.landing === "hairdressers")
        landingAccounts.hairdressers += 1;
    } catch {
      // Old or malformed metadata does not affect aggregate funnel counts.
    }
  }

  const postCountsForNewUser = (post: StatsPost) => {
    if (!newUserIds.has(post.userId)) return false;
    if (post.createdAt == null) return true;
    return inPreviewWindow(post.createdAt, window.sinceMs);
  };

  return {
    since: window.since,
    periodDays: window.periodDays,
    previewsCreated: visibleDrafts.filter(draft =>
      inPreviewWindow(draft.createdAt, window.sinceMs)
    ).length,
    // The preview-result email capture. One row per draft, stamped when that
    // visitor submits the email on the finished preview.
    previewsEmailRequested: visibleDrafts.filter(
      draft =>
        draft.emailRequestedAt !== null &&
        !isInternalOrTestEmail(draft.requestedEmail) &&
        inPreviewWindow(draft.emailRequestedAt, window.sinceMs)
    ).length,
    // Saved into a real account. claimedAt without userId is not a claim.
    previewsClaimed: visibleDrafts.filter(
      draft =>
        draft.userId != null &&
        draft.claimedAt !== null &&
        inPreviewWindow(draft.claimedAt, window.sinceMs)
    ).length,
    freeAccessRequested: freeAccessRequests.length,
    freeAccessOpened: freeAccessOpened.length,
    freeAccountsCreated: newFreeUsers.length,
    facebookConnectionClicked: new Set(
      input.events
        .filter(
          event =>
            event.eventType === "facebook_connection_clicked" &&
            inPreviewWindow(event.createdAt, window.sinceMs) &&
            event.userId !== null &&
            newUserIds.has(event.userId)
        )
        .map(event => event.userId)
    ).size,
    connectedPages: new Set(
      input.integrations
        .filter(
          integration =>
            newUserIds.has(integration.userId) &&
            hasPublishingReadyFacebookPage(integration) &&
            (integration.createdAt == null ||
              inPreviewWindow(integration.createdAt, window.sinceMs))
        )
        .map(integration => integration.userId)
    ).size,
    draftsCreated: new Set(
      input.posts.filter(postCountsForNewUser).map(post => post.userId)
    ).size,
    postsPublished: new Set(
      input.posts
        .filter(
          post => postCountsForNewUser(post) && post.status === "published"
        )
        .map(post => post.userId)
    ).size,
    landingAccounts,
  };
}

export function emptyEmailReminderStats(): EmailReminderStats {
  return {
    trialExpirationWarnings: { sent: 0, failed: 0, lastRun: null },
    renewalReminders: { sent: 0, failed: 0, lastRun: null },
    previewDay1Reminders: { sent: 0, failed: 0, lastRun: null },
    previewDay3Reminders: { sent: 0, failed: 0, lastRun: null },
  };
}

function reminderBucket(rows: EmailReminderCountRow[], kind: string) {
  const matching = rows.filter(row => row.kind === kind);
  const sent = matching
    .filter(row => row.status === "accepted")
    .reduce((sum, row) => sum + row.count, 0);
  const failed = matching
    .filter(row => row.status === "failed" || row.status === "uncertain")
    .reduce((sum, row) => sum + row.count, 0);
  return {
    sent,
    failed,
    lastRun: latestIso(
      matching.flatMap(row => [row.lastAccepted, row.lastAttempt])
    ),
  };
}

/** Trial, renewal, and free-preview reminder counts from the account email outbox. */
export function summarizeEmailReminderRows(
  rows: EmailReminderCountRow[]
): EmailReminderStats {
  return {
    trialExpirationWarnings: reminderBucket(rows, TRIAL_REMINDER_KIND),
    renewalReminders: reminderBucket(rows, RENEWAL_REMINDER_KIND),
    previewDay1Reminders: reminderBucket(rows, PREVIEW_DAY1_KIND),
    previewDay3Reminders: reminderBucket(rows, PREVIEW_DAY3_KIND),
  };
}

function reminderDetailCounts(row: EmailReminderDetail, since: Date | null) {
  if (row.status === "accepted") {
    return countsInSince(row.acceptedAt, since);
  }
  if (row.status === "failed" || row.status === "uncertain") {
    return countsInSince(row.lastAttemptAt, since);
  }
  return false;
}

/** One outbox row per reminder. Internal recipients are left out. */
export function summarizeEmailReminderDetails(
  rows: EmailReminderDetail[],
  options?: {
    since?: Date | null;
    users?: Array<{
      id: number;
      role: string;
      email: string | null;
      openId: string;
    }>;
  }
): EmailReminderStats {
  const since = options?.since instanceof Date ? options.since : null;
  const usersById = new Map(
    (options?.users ?? []).map(user => [user.id, user])
  );
  const grouped = new Map<string, EmailReminderCountRow>();
  for (const row of rows) {
    if (row.recipientEmail && isInternalOrTestEmail(row.recipientEmail))
      continue;
    if (row.userId != null) {
      const user = usersById.get(row.userId);
      if (user && isInternalOrTestAccount(user)) continue;
    }
    if (!reminderDetailCounts(row, since)) continue;
    const key = `${row.kind}\0${row.status}`;
    const current = grouped.get(key) ?? {
      kind: row.kind,
      status: row.status,
      count: 0,
      lastAccepted: null,
      lastAttempt: null,
    };
    current.count += 1;
    const accepted = timestamp(row.acceptedAt);
    const attempt = timestamp(row.lastAttemptAt);
    if (
      accepted !== null &&
      (timestamp(current.lastAccepted) ?? Number.NEGATIVE_INFINITY) < accepted
    ) {
      current.lastAccepted = row.acceptedAt;
    }
    if (
      attempt !== null &&
      (timestamp(current.lastAttempt) ?? Number.NEGATIVE_INFINITY) < attempt
    ) {
      current.lastAttempt = row.lastAttemptAt;
    }
    grouped.set(key, current);
  }
  return summarizeEmailReminderRows(Array.from(grouped.values()));
}

export function readExecuteRows(
  result: unknown
): Array<Record<string, unknown>> {
  if (!Array.isArray(result) || result.length === 0) return [];
  const first: unknown = result[0];
  if (Array.isArray(first)) {
    return first.filter(
      (row): row is Record<string, unknown> =>
        row !== null && typeof row === "object"
    );
  }
  if (
    first !== null &&
    typeof first === "object" &&
    !("affectedRows" in first)
  ) {
    return result.filter(
      (row): row is Record<string, unknown> =>
        row !== null && typeof row === "object"
    );
  }
  return [];
}

function normalizeEmailReminderDetail(
  row: Record<string, unknown>
): EmailReminderDetail {
  const acceptedAt = row.acceptedAt;
  const lastAttemptAt = row.lastAttemptAt;
  const userId = row.userId;
  return {
    kind: typeof row.kind === "string" ? row.kind : "",
    status: typeof row.status === "string" ? row.status : "",
    userId:
      typeof userId === "number" || typeof userId === "bigint"
        ? Number(userId)
        : null,
    recipientEmail:
      typeof row.recipientEmail === "string" ? row.recipientEmail : null,
    acceptedAt:
      acceptedAt instanceof Date || typeof acceptedAt === "string"
        ? acceptedAt
        : null,
    lastAttemptAt:
      lastAttemptAt instanceof Date || typeof lastAttemptAt === "string"
        ? lastAttemptAt
        : null,
  };
}

export function isMissingRelation(error: unknown) {
  const codes: Array<string | number | undefined> = [];
  const messages: string[] = [];
  let current: unknown = error;
  for (let depth = 0; depth < 5 && current; depth += 1) {
    if (current instanceof Error) messages.push(current.message);
    if (typeof current !== "object") break;
    const record = current as {
      code?: string | number;
      errno?: number;
      message?: string;
      cause?: unknown;
    };
    codes.push(record.code, record.errno);
    if (typeof record.message === "string") messages.push(record.message);
    current = record.cause;
  }
  return (
    codes.includes(1146) ||
    codes.includes("ER_NO_SUCH_TABLE") ||
    messages.some(message => /doesn't exist|does not exist/i.test(message))
  );
}

export function emptyEmailWorkerRun(): EmailWorkerRun {
  return { lastRun: null, status: null, queued: 0, accepted: 0 };
}

/** When the account-email worker last finished a pass, even if it sent nothing. */
export async function loadEmailWorkerRun(db: {
  execute: (query: SQLWrapper) => Promise<unknown>;
}): Promise<EmailWorkerRun> {
  try {
    const result = await db.execute(sql`
      SELECT lastRunAt, status, queued, accepted
      FROM account_email_worker_run
      WHERE id = 1
    `);
    const row = readExecuteRows(result)[0];
    if (!row) return emptyEmailWorkerRun();
    const lastRunAt = row.lastRunAt;
    return {
      lastRun:
        lastRunAt instanceof Date || typeof lastRunAt === "string"
          ? new Date(lastRunAt).toISOString()
          : null,
      status: typeof row.status === "string" ? row.status : null,
      queued: Number(row.queued ?? 0) || 0,
      accepted: Number(row.accepted ?? 0) || 0,
    };
  } catch (error) {
    if (isMissingRelation(error)) return emptyEmailWorkerRun();
    throw error;
  }
}

export async function loadEmailReminderDetails(db: {
  execute: (query: SQLWrapper) => Promise<unknown>;
}): Promise<EmailReminderDetail[]> {
  const result = await db.execute(sql`
    SELECT kind, status, userId, recipientEmail, acceptedAt, lastAttemptAt
    FROM account_email_delivery
    WHERE kind IN ('trial-ending', 'renewal', 'preview-day-1', 'preview-day-3')
  `);
  return readExecuteRows(result).map(normalizeEmailReminderDetail);
}

export async function loadEmailReminderStats(
  db: {
    execute: (query: SQLWrapper) => Promise<unknown>;
  },
  options?: {
    since?: Date | null;
    users?: Array<{
      id: number;
      role: string;
      email: string | null;
      openId: string;
    }>;
  }
): Promise<EmailReminderStats> {
  try {
    const details = await loadEmailReminderDetails(db);
    return summarizeEmailReminderDetails(details, options);
  } catch (error) {
    if (isMissingRelation(error)) return emptyEmailReminderStats();
    throw error;
  }
}

export function assembleAdminStats(
  input: {
    users: StatsUser[];
    posts: StatsPost[];
    integrations: StatsIntegration[];
    events: StatsEvent[];
    referrals: Array<ReferralFunnelRow & { createdAt?: Timestamp | null }>;
    tokens: StatsToken[];
    previewDrafts: StatsPreviewDraft[];
    emailReminders: EmailReminderStats;
    foundingClaims?: FoundingClaimStat[];
  },
  now: Date,
  options?: { since?: Date | null }
): AdminStatsReport {
  const since = options && "since" in options ? options.since : undefined;
  return {
    generated_at: now.toISOString(),
    realAccounts: summarizeRealAccounts(input.users, since),
    subscriberFunnel: buildSubscriberFunnel({ ...input, since }),
    freePreviewFunnel: buildFreePreviewFunnel({ ...input, now, since }),
    emailReminders: input.emailReminders,
    offers: summarizeOffers({
      now,
      since,
      users: input.users,
      posts: input.posts,
      foundingClaims: input.foundingClaims,
    }),
  };
}

/** Read-only aggregate used by GET /api/admin/stats. Does not write. */
export async function loadAdminStats(now = new Date()): Promise<AdminStats> {
  const db = await getDb();
  if (!db) throw new AdminStatsUnavailableError();

  const [
    userRows,
    postRows,
    integrationRows,
    eventRows,
    referralRows,
    tokenRows,
    previewRows,
    emailReminders,
    foundingClaims,
    emailWorker,
  ] = await Promise.all([
    db
      .select({
        id: users.id,
        role: users.role,
        plan: users.plan,
        subscriptionStatus: users.subscriptionStatus,
        email: users.email,
        openId: users.openId,
        loginMethod: users.loginMethod,
        createdAt: users.createdAt,
      })
      .from(users),
    db
      .select({
        userId: posts.userId,
        status: posts.status,
        createdAt: posts.createdAt,
      })
      .from(posts),
    db
      .select({
        userId: integrations.userId,
        status: integrations.status,
        pageId: integrations.pageId,
        pageAccessToken: integrations.pageAccessToken,
        createdAt: integrations.createdAt,
      })
      .from(integrations),
    db
      .select({
        userId: conversionEvents.userId,
        eventType: conversionEvents.eventType,
        metadata: conversionEvents.metadata,
        createdAt: conversionEvents.createdAt,
      })
      .from(conversionEvents),
    db
      .select({
        referrerUserId: referrals.referrerUserId,
        referredUserId: referrals.referredUserId,
        signupBonusPosts: referrals.signupBonusPosts,
        paidCreditStatus: referrals.paidCreditStatus,
        paidCreditCents: referrals.paidCreditCents,
        createdAt: referrals.createdAt,
      })
      .from(referrals),
    db
      .select({
        email: authTokens.email,
        createdAt: authTokens.createdAt,
        usedAt: authTokens.usedAt,
      })
      .from(authTokens),
    db
      .select({
        createdAt: previewDrafts.createdAt,
        emailRequestedAt: previewDrafts.emailRequestedAt,
        claimedAt: previewDrafts.claimedAt,
        userId: previewDrafts.userId,
        requestedEmail: previewDrafts.requestedEmail,
      })
      .from(previewDrafts),
    loadEmailReminderDetails(db).catch(error => {
      if (isMissingRelation(error)) return [];
      throw error;
    }),
    loadFoundingClaims(db),
    loadEmailWorkerRun(db),
  ]);

  const baseline = statsBaseline();
  const remindersFor = (since: Date | null) =>
    summarizeEmailReminderDetails(emailReminders, {
      since,
      users: userRows,
    });
  const shared = {
    users: userRows,
    posts: postRows,
    integrations: integrationRows,
    events: eventRows,
    referrals: referralRows,
    tokens: tokenRows,
    previewDrafts: previewRows,
    foundingClaims,
  };
  const current = assembleAdminStats(
    { ...shared, emailReminders: remindersFor(baseline) },
    now,
    { since: baseline }
  );
  const allTime = assembleAdminStats(
    { ...shared, emailReminders: remindersFor(null) },
    now,
    { since: null }
  );
  return {
    ...current,
    baseline: baseline.toISOString(),
    allTime: {
      realAccounts: allTime.realAccounts,
      subscriberFunnel: allTime.subscriberFunnel,
      freePreviewFunnel: allTime.freePreviewFunnel,
      emailReminders: allTime.emailReminders,
      offers: allTime.offers,
    },
    emailWorker,
  };
}

async function loadFoundingClaims(
  db: NonNullable<Awaited<ReturnType<typeof getDb>>>
): Promise<FoundingClaimStat[]> {
  try {
    const rows = await db
      .select({
        userId: foundingClaims.userId,
        countsTowardCap: foundingClaims.countsTowardCap,
        expiresAt: foundingClaims.expiresAt,
        claimedAt: foundingClaims.claimedAt,
      })
      .from(foundingClaims);
    return rows.map(row => ({
      userId: row.userId,
      countsTowardCap: claimCountsTowardCap(row.countsTowardCap),
      expiresAt: row.expiresAt,
      claimedAt: row.claimedAt,
    }));
  } catch (error) {
    if (isMissingRelation(error)) return [];
    throw error;
  }
}
