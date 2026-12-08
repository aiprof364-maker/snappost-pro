import { posts, users } from "../drizzle/schema";
import { getDb } from "./db";
import { isInternalOrTestAccount } from "./adminStats";

type Timestamp = Date | string;

export class AdminUsersUnavailableError extends Error {
  constructor() {
    super("Admin users are unavailable");
    this.name = "AdminUsersUnavailableError";
  }
}

export type AdminUserSource = {
  id: number;
  email: string | null;
  name: string | null;
  businessName: string | null;
  trade: string | null;
  plan: string;
  role: string;
  subscriptionStatus: string | null;
  openId: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  lastSignedIn: Timestamp;
};

export type AdminUserPost = {
  userId: number;
  status: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export type AdminUserAccount = {
  id: number;
  email: string | null;
  name: string | null;
  businessName: string | null;
  trade: string | null;
  plan: string;
  role: string;
  subscriptionStatus: string | null;
  createdAt: string | null;
  isReal: boolean;
  posts: {
    drafts: number;
    published: number;
    failed: number;
  };
  lastActivityAt: string | null;
};

export type AdminUsersReport = {
  generated_at: string;
  accounts: AdminUserAccount[];
};

function timestampMs(value: Timestamp | null | undefined) {
  if (value == null) return null;
  const time = value instanceof Date ? value.getTime() : Date.parse(value);
  return Number.isFinite(time) ? time : null;
}

function toIso(value: Timestamp | null | undefined) {
  const time = timestampMs(value);
  return time === null ? null : new Date(time).toISOString();
}

function storedText(value: string | null | undefined) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function latestIso(values: Array<Timestamp | null | undefined>) {
  let latest = Number.NEGATIVE_INFINITY;
  for (const value of values) {
    const time = timestampMs(value);
    if (time !== null && time > latest) latest = time;
  }
  return Number.isFinite(latest) ? new Date(latest).toISOString() : null;
}

export function wantsRealAccountsOnly(value: unknown): boolean {
  if (Array.isArray(value))
    return value.some(item => wantsRealAccountsOnly(item));
  return typeof value === "string" && value.trim() === "1";
}

/**
 * Read-only account rows. `openId` is used for the real-account rule and is
 * not copied onto the result. Extra fields on the input are ignored.
 */
export function assembleAdminUsers(
  input: {
    users: AdminUserSource[];
    posts: AdminUserPost[];
  },
  now: Date,
  options?: { realOnly?: boolean }
): AdminUsersReport {
  const postsByUser = new Map<number, AdminUserPost[]>();
  for (const post of input.posts) {
    const list = postsByUser.get(post.userId) ?? [];
    list.push(post);
    postsByUser.set(post.userId, list);
  }

  const accounts = input.users.map(user => {
    const userPosts = postsByUser.get(user.id) ?? [];
    let drafts = 0;
    let published = 0;
    let failed = 0;
    for (const post of userPosts) {
      if (post.status === "draft") drafts += 1;
      else if (post.status === "published") published += 1;
      else if (post.status === "failed") failed += 1;
    }
    return {
      id: user.id,
      email: storedText(user.email),
      name: storedText(user.name),
      businessName: storedText(user.businessName),
      trade: storedText(user.trade),
      plan: user.plan,
      role: user.role,
      subscriptionStatus: storedText(user.subscriptionStatus),
      createdAt: toIso(user.createdAt),
      isReal: !isInternalOrTestAccount(user),
      posts: { drafts, published, failed },
      lastActivityAt: latestIso([
        user.lastSignedIn,
        user.updatedAt,
        ...userPosts.flatMap(post => [post.createdAt, post.updatedAt]),
      ]),
    };
  });

  const visible = options?.realOnly
    ? accounts.filter(account => account.isReal)
    : accounts;
  visible.sort((a, b) => {
    const aTime = a.createdAt
      ? Date.parse(a.createdAt)
      : Number.NEGATIVE_INFINITY;
    const bTime = b.createdAt
      ? Date.parse(b.createdAt)
      : Number.NEGATIVE_INFINITY;
    if (aTime !== bTime) return bTime - aTime;
    return b.id - a.id;
  });

  return {
    generated_at: now.toISOString(),
    accounts: visible,
  };
}

/** Read-only account list for GET /api/admin/users. Does not write. */
export async function loadAdminUsers(
  now = new Date(),
  options?: { realOnly?: boolean }
): Promise<AdminUsersReport> {
  const db = await getDb();
  if (!db) throw new AdminUsersUnavailableError();

  const [userRows, postRows] = await Promise.all([
    db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        businessName: users.businessName,
        trade: users.trade,
        plan: users.plan,
        role: users.role,
        subscriptionStatus: users.subscriptionStatus,
        openId: users.openId,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
        lastSignedIn: users.lastSignedIn,
      })
      .from(users),
    db
      .select({
        userId: posts.userId,
        status: posts.status,
        createdAt: posts.createdAt,
        updatedAt: posts.updatedAt,
      })
      .from(posts),
  ]);

  return assembleAdminUsers({ users: userRows, posts: postRows }, now, options);
}
