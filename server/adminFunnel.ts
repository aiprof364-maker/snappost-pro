import {
  isInternalOrTestAccount,
  isInternalOrTestEmail,
  statsBaseline,
} from "./adminStats";

type Timestamp = Date | string;

export const FUNNEL_STAGES = [
  "preview_created",
  "email_requested",
  "free_access_requested",
  "account_created",
  "draft_created",
  "facebook_connect_clicked",
  "page_connected",
  "post_published",
  "free_posts_exhausted",
  "paywall_shown",
  "checkout_started",
  "trial",
  "paid",
] as const;

export type FunnelStage = (typeof FUNNEL_STAGES)[number];

const FINAL_STAGE: FunnelStage = "paid";

export const DEFAULT_STUCK_HOURS = 24;

export function stuckAfterHours() {
  const parsed = Number(process.env.FUNNEL_STUCK_HOURS);
  if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 24 * 30) {
    return DEFAULT_STUCK_HOURS;
  }
  return parsed;
}

export type FunnelPerson = {
  email: string;
  stage: FunnelStage;
  reachedAt: string;
  stuck: boolean;
  lastError: string | null;
};

export type AdminFunnelReport = {
  generated_at: string;
  baseline: string;
  since: string | null;
  stuckAfterHours: number;
  stages: readonly FunnelStage[];
  people: FunnelPerson[];
};

type FunnelUser = {
  id: number;
  email: string | null;
  role: string;
  openId: string;
  plan: string;
  subscriptionStatus: string | null;
  createdAt: Timestamp;
  updatedAt?: Timestamp;
};

type FunnelPost = {
  userId: number;
  status: string;
  errorMessage?: string | null;
  createdAt: Timestamp;
  updatedAt?: Timestamp;
};

type FunnelEvent = {
  userId: number | null;
  eventType: string;
  metadata: string | null;
  createdAt: Timestamp;
};

type FunnelPreview = {
  userId?: number | null;
  requestedEmail?: string | null;
  createdAt: Timestamp;
  emailRequestedAt?: Timestamp | null;
  claimedAt?: Timestamp | null;
};

type FunnelToken = {
  email: string;
  createdAt: Timestamp;
  usedAt?: Timestamp | null;
};

type FunnelPage = {
  userId: number;
  publishingReady: boolean;
  status?: string | null;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};

function timeOf(value: Timestamp | null | undefined) {
  if (value == null) return null;
  const time = value instanceof Date ? value.getTime() : Date.parse(value);
  return Number.isFinite(time) ? time : null;
}

function normalizeEmail(email: string | null | undefined) {
  const trimmed = email?.trim().toLowerCase() ?? "";
  return trimmed.includes("@") ? trimmed : "";
}

function safeError(value: string | null | undefined) {
  if (!value) return null;
  const cleaned = value
    .replace(/bearer\s+\S+/gi, "bearer [redacted]")
    .replace(/\bEAA[A-Za-z0-9]+\b/g, "[redacted]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180);
  return cleaned || null;
}

function earlier(current: number | null, next: number | null) {
  if (next === null) return current;
  if (current === null || next < current) return next;
  return current;
}

type PersonBuild = {
  email: string;
  stages: Partial<Record<FunnelStage, number>>;
  lastError: string | null;
  lastErrorAt: number;
};

function personFor(people: Map<string, PersonBuild>, email: string) {
  const existing = people.get(email);
  if (existing) return existing;
  const created: PersonBuild = {
    email,
    stages: {},
    lastError: null,
    lastErrorAt: Number.NEGATIVE_INFINITY,
  };
  people.set(email, created);
  return created;
}

function mark(
  person: PersonBuild,
  stage: FunnelStage,
  value: Timestamp | null | undefined
) {
  const time = timeOf(value);
  if (time === null) return;
  person.stages[stage] = earlier(person.stages[stage] ?? null, time) ?? time;
}

function noteError(person: PersonBuild, at: Timestamp | null | undefined, message: string | null) {
  const time = timeOf(at) ?? 0;
  const safe = safeError(message);
  if (!safe || time < person.lastErrorAt) return;
  person.lastError = safe;
  person.lastErrorAt = time;
}

/**
 * One row per real person. Internal and company addresses are left out.
 * `since` null keeps all time. A person is included when their furthest
 * stage is on or after `since`.
 */
export function assembleAdminFunnel(
  input: {
    users: FunnelUser[];
    posts: FunnelPost[];
    events: FunnelEvent[];
    previews: FunnelPreview[];
    tokens: FunnelToken[];
    pages: FunnelPage[];
  },
  now: Date,
  options?: { since?: Date | null; stuckAfterHours?: number }
): AdminFunnelReport {
  const since = options?.since instanceof Date ? options.since : null;
  const stuckMs =
    (options?.stuckAfterHours && options.stuckAfterHours > 0
      ? options.stuckAfterHours
      : DEFAULT_STUCK_HOURS) *
    60 *
    60 *
    1000;
  const usersById = new Map(input.users.map(user => [user.id, user]));
  const emailByUser = new Map<number, string>();
  for (const user of input.users) {
    if (isInternalOrTestAccount(user)) continue;
    const email = normalizeEmail(user.email);
    if (!email) continue;
    if (isInternalOrTestEmail(email)) continue;
    emailByUser.set(user.id, email);
  }

  const people = new Map<string, PersonBuild>();

  for (const [userId, email] of Array.from(emailByUser)) {
    const user = usersById.get(userId);
    if (!user) continue;
    const person = personFor(people, email);
    mark(person, "account_created", user.createdAt);
    if (user.subscriptionStatus === "trialing" && user.plan !== "free") {
      mark(person, "trial", user.updatedAt ?? user.createdAt);
    }
    if (user.subscriptionStatus === "active" && user.plan !== "free") {
      mark(person, "paid", user.updatedAt ?? user.createdAt);
    }
  }

  for (const preview of input.previews) {
    const ownerEmail = preview.userId
      ? emailByUser.get(preview.userId)
      : undefined;
    const requested = normalizeEmail(preview.requestedEmail);
    const email = ownerEmail || (isInternalOrTestEmail(requested) ? "" : requested);
    if (!email || isInternalOrTestEmail(email)) continue;
    const person = personFor(people, email);
    mark(person, "preview_created", preview.createdAt);
    mark(person, "email_requested", preview.emailRequestedAt);
  }

  for (const token of input.tokens) {
    const email = normalizeEmail(token.email);
    if (!email || isInternalOrTestEmail(email)) continue;
    mark(personFor(people, email), "free_access_requested", token.createdAt);
  }

  for (const post of input.posts) {
    const email = emailByUser.get(post.userId);
    if (!email) continue;
    const person = personFor(people, email);
    mark(person, "draft_created", post.createdAt);
    if (post.status === "published") {
      mark(person, "post_published", post.updatedAt ?? post.createdAt);
    }
    if (post.status === "failed") {
      noteError(person, post.updatedAt ?? post.createdAt, post.errorMessage ?? "Publish failed");
    }
  }

  for (const page of input.pages) {
    const email = emailByUser.get(page.userId);
    if (!email || !page.publishingReady) continue;
    mark(
      personFor(people, email),
      "page_connected",
      page.createdAt ?? page.updatedAt
    );
  }

  for (const event of input.events) {
    if (event.userId === null) continue;
    const email = emailByUser.get(event.userId);
    if (!email) continue;
    const person = personFor(people, email);
    const stage = stageForEvent(event.eventType);
    if (stage) mark(person, stage, event.createdAt);
    if (event.eventType === "upgrade_starter" || event.eventType === "upgrade_pro") {
      const user = usersById.get(event.userId);
      if (user?.subscriptionStatus === "trialing") mark(person, "trial", event.createdAt);
      if (user?.subscriptionStatus === "active") mark(person, "paid", event.createdAt);
    }
    if (
      event.eventType === "facebook_connection_failed" ||
      event.eventType === "post_publish_failed"
    ) {
      noteError(person, event.createdAt, errorFromMetadata(event));
    }
  }

  const peopleOut: FunnelPerson[] = [];
  for (const person of Array.from(people.values())) {
    let furthest: FunnelStage | null = null;
    let reached = Number.NEGATIVE_INFINITY;
    for (const stage of FUNNEL_STAGES) {
      const at = person.stages[stage];
      if (at === undefined) continue;
      furthest = stage;
      reached = at;
    }
    if (!furthest || !Number.isFinite(reached)) continue;
    if (since && reached < since.getTime()) continue;
    const abandoned =
      furthest === "checkout_started" ? "Checkout started and not finished" : null;
    peopleOut.push({
      email: person.email,
      stage: furthest,
      reachedAt: new Date(reached).toISOString(),
      stuck:
        furthest !== FINAL_STAGE && now.getTime() - reached >= stuckMs,
      lastError: person.lastError ?? abandoned,
    });
  }

  peopleOut.sort((a, b) => Date.parse(a.reachedAt) - Date.parse(b.reachedAt));

  return {
    generated_at: now.toISOString(),
    baseline: (since ?? statsBaseline()).toISOString(),
    since: since ? since.toISOString() : null,
    stuckAfterHours:
      options?.stuckAfterHours && options.stuckAfterHours > 0
        ? options.stuckAfterHours
        : DEFAULT_STUCK_HOURS,
    stages: FUNNEL_STAGES,
    people: peopleOut,
  };
}

function stageForEvent(eventType: string): FunnelStage | null {
  switch (eventType) {
    case "facebook_connection_clicked":
      return "facebook_connect_clicked";
    case "facebook_page_connected":
      return "page_connected";
    case "free_posts_exhausted":
      return "free_posts_exhausted";
    case "paywall_shown":
      return "paywall_shown";
    case "checkout_started":
      return "checkout_started";
    case "post_published":
      return "post_published";
    case "post_draft_created":
    case "preview_draft_claimed":
      return "draft_created";
    default:
      return null;
  }
}

function errorFromMetadata(event: FunnelEvent) {
  if (event.eventType === "facebook_connection_failed") {
    try {
      const metadata = event.metadata ? JSON.parse(event.metadata) : null;
      const step = typeof metadata?.step === "string" ? metadata.step : "facebook";
      return `Facebook connection failed at ${step}`;
    } catch {
      return "Facebook connection failed";
    }
  }
  return "Publish failed";
}

export function wantsAllTime(value: unknown): boolean {
  if (Array.isArray(value)) return value.some(item => wantsAllTime(item));
  return typeof value === "string" && value.trim() === "1";
}

export class AdminFunnelUnavailableError extends Error {
  constructor() {
    super("Admin funnel is unavailable");
    this.name = "AdminFunnelUnavailableError";
  }
}

/** Read-only per-person funnel. Does not write. */
export async function loadAdminFunnel(
  now = new Date(),
  options?: { since?: Date | null; stuckAfterHours?: number }
): Promise<AdminFunnelReport> {
  const { getDb } = await import("./db");
  const { hasPublishingReadyFacebookPage } = await import("./facebook");
  const {
    authTokens,
    conversionEvents,
    integrations,
    posts,
    previewDrafts,
    users,
  } = await import("../drizzle/schema");
  const db = await getDb();
  if (!db) throw new AdminFunnelUnavailableError();

  const [userRows, postRows, eventRows, previewRows, tokenRows, pageRows] =
    await Promise.all([
      db
        .select({
          id: users.id,
          email: users.email,
          role: users.role,
          openId: users.openId,
          plan: users.plan,
          subscriptionStatus: users.subscriptionStatus,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        })
        .from(users),
      db
        .select({
          userId: posts.userId,
          status: posts.status,
          errorMessage: posts.errorMessage,
          createdAt: posts.createdAt,
          updatedAt: posts.updatedAt,
        })
        .from(posts),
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
          userId: previewDrafts.userId,
          requestedEmail: previewDrafts.requestedEmail,
          createdAt: previewDrafts.createdAt,
          emailRequestedAt: previewDrafts.emailRequestedAt,
          claimedAt: previewDrafts.claimedAt,
        })
        .from(previewDrafts),
      db
        .select({
          email: authTokens.email,
          createdAt: authTokens.createdAt,
          usedAt: authTokens.usedAt,
        })
        .from(authTokens),
      db
        .select({
          userId: integrations.userId,
          status: integrations.status,
          pageId: integrations.pageId,
          pageAccessToken: integrations.pageAccessToken,
          createdAt: integrations.createdAt,
          updatedAt: integrations.updatedAt,
        })
        .from(integrations),
    ]);

  return assembleAdminFunnel(
    {
      users: userRows,
      posts: postRows,
      events: eventRows,
      previews: previewRows,
      tokens: tokenRows,
      pages: pageRows.map(page => ({
        userId: page.userId,
        publishingReady: hasPublishingReadyFacebookPage(page),
        status: page.status,
        createdAt: page.createdAt,
        updatedAt: page.updatedAt,
      })),
    },
    now,
    options
  );
}

export function requestedStuckHours(value: unknown) {
  const raw = Array.isArray(value) ? value[0] : value;
  if (typeof raw !== "string" || raw.trim() === "") return stuckAfterHours();
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 24 * 30) {
    return stuckAfterHours();
  }
  return parsed;
}
