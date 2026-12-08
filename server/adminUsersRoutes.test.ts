import express from "express";
import { readFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { resolve } from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { assembleAdminUsers, type AdminUserSource } from "./adminUsers";
import { registerAdminUsersRoutes } from "./adminUsersRoutes";

const token = "stats-token";
const now = new Date("2026-12-08T07:16:00.000Z");
const users: AdminUserSource[] = [
  {
    id: 2,
    email: "team@trysnappost.pro",
    name: "SnapPost",
    businessName: "SnapPost Pro",
    trade: null,
    plan: "pro",
    role: "user",
    subscriptionStatus: "active",
    openId: "oauth-open-id-secret",
    createdAt: new Date("2026-12-01T00:00:00.000Z"),
    updatedAt: new Date("2026-12-02T00:00:00.000Z"),
    lastSignedIn: new Date("2026-12-01T12:00:00.000Z"),
  },
  {
    id: 1,
    email: "ada@example.com",
    name: "Ada",
    businessName: "Ada Plumbing",
    trade: "Plumber",
    plan: "starter",
    role: "user",
    subscriptionStatus: "trialing",
    openId: "ada-open-id",
    createdAt: new Date("2026-11-01T00:00:00.000Z"),
    updatedAt: new Date("2026-11-02T00:00:00.000Z"),
    lastSignedIn: new Date("2026-11-02T00:00:00.000Z"),
  },
];

let server: Server;
let origin: string;
let loads = 0;
const originalEnv = {
  ADMIN_STATS_TOKEN: process.env.ADMIN_STATS_TOKEN,
  ADMIN_EMAIL: process.env.ADMIN_EMAIL,
  OWNER_EMAIL: process.env.OWNER_EMAIL,
  OWNER_OPEN_ID: process.env.OWNER_OPEN_ID,
  INTERNAL_EMAIL_DOMAINS: process.env.INTERNAL_EMAIL_DOMAINS,
};

beforeAll(async () => {
  const app = express();
  registerAdminUsersRoutes(app, {
    loadUsers: async (when, options) => {
      loads += 1;
      return assembleAdminUsers(
        {
          users: users.map(user => ({
            ...user,
            stripeCustomerId: "cus_secret",
            stripeSubscriptionId: "sub_secret",
            emailVerificationToken: "verify-secret",
            passwordHash: "hash-secret",
          })),
          posts: [
            {
              userId: 1,
              status: "draft",
              createdAt: new Date("2026-11-03T00:00:00.000Z"),
              updatedAt: new Date("2026-11-03T00:00:00.000Z"),
            },
            {
              userId: 1,
              status: "published",
              createdAt: new Date("2026-11-04T00:00:00.000Z"),
              updatedAt: new Date("2026-11-05T00:00:00.000Z"),
            },
            {
              userId: 1,
              status: "failed",
              createdAt: new Date("2026-11-04T01:00:00.000Z"),
              updatedAt: new Date("2026-11-04T02:00:00.000Z"),
            },
            {
              userId: 1,
              status: "published",
              createdAt: new Date("2026-11-06T00:00:00.000Z"),
              updatedAt: new Date("2026-11-06T00:00:00.000Z"),
            },
            {
              userId: 2,
              status: "draft",
              createdAt: new Date("2026-12-02T00:00:00.000Z"),
              updatedAt: new Date("2026-12-02T00:00:00.000Z"),
              pageAccessToken: "EAA-page-token",
            },
          ],
        },
        when,
        options
      );
    },
    now: () => now,
  });
  server = createServer(app);
  await new Promise<void>(resolveListen =>
    server.listen(0, "127.0.0.1", resolveListen)
  );
  origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

beforeEach(() => {
  loads = 0;
  process.env.ADMIN_STATS_TOKEN = token;
  delete process.env.INTERNAL_EMAIL_DOMAINS;
  delete process.env.ADMIN_EMAIL;
  delete process.env.OWNER_EMAIL;
  delete process.env.OWNER_OPEN_ID;
  process.env.ADMIN_EMAIL = "owner@example.net";
});

afterAll(async () => {
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  await new Promise<void>((resolveClose, reject) =>
    server.close(err => (err ? reject(err) : resolveClose()))
  );
});

async function getUsers(authorization?: string, path = "/api/admin/users") {
  return fetch(`${origin}${path}`, {
    headers: authorization ? { authorization } : undefined,
  });
}

describe("GET /api/admin/users", () => {
  it("is registered before the production SPA shell", () => {
    const source = readFileSync(
      resolve(process.cwd(), "server/_core/index.ts"),
      "utf8"
    );
    const registerAt = source.indexOf("registerAdminUsersRoutes(app)");
    const staticAt = source.indexOf("serveStatic(app)");
    expect(registerAt).toBeGreaterThan(-1);
    expect(staticAt).toBeGreaterThan(registerAt);
  });

  it("only reads the account and post columns it returns", () => {
    const source = readFileSync(
      resolve(process.cwd(), "server/adminUsers.ts"),
      "utf8"
    );
    expect(source).not.toMatch(/\.insert\(|\.update\(|\.delete\(|\.execute\(/);
    for (const secret of [
      "stripeCustomerId",
      "stripeSubscriptionId",
      "emailVerificationToken",
      "pageAccessToken",
      "accessToken",
      "passwordHash",
      "tokenHash",
    ]) {
      expect(source).not.toContain(secret);
    }
  });

  it("rejects a missing or wrong bearer token before reading accounts", async () => {
    const missing = await getUsers();
    expect(missing.status).toBe(401);
    expect(missing.headers.get("www-authenticate")).toBe("Bearer");
    expect(missing.headers.get("cache-control")).toBe("no-store");
    expect(await missing.json()).toEqual({ error: "unauthorized" });

    const wrong = await getUsers("Bearer wrong-token");
    expect(wrong.status).toBe(401);
    expect(await wrong.json()).toEqual({ error: "unauthorized" });

    const queryToken = await getUsers(
      undefined,
      `/api/admin/users?access_token=${token}`
    );
    expect(queryToken.status).toBe(401);
    expect(loads).toBe(0);
  });

  it("returns account fields and leaves secrets out", async () => {
    const response = await getUsers(`Bearer ${token}`);
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    const body = await response.json();
    expect(body.generated_at).toBe("2026-12-08T07:16:00.000Z");
    expect(body.accounts).toHaveLength(2);
    expect(body.accounts[0]).toEqual({
      id: 2,
      email: "team@trysnappost.pro",
      name: "SnapPost",
      businessName: "SnapPost Pro",
      trade: null,
      plan: "pro",
      role: "user",
      subscriptionStatus: "active",
      createdAt: "2026-12-01T00:00:00.000Z",
      isReal: false,
      posts: { drafts: 1, published: 0, failed: 0 },
      lastActivityAt: "2026-12-02T00:00:00.000Z",
    });
    expect(body.accounts[1]).toMatchObject({
      id: 1,
      email: "ada@example.com",
      name: "Ada",
      businessName: "Ada Plumbing",
      trade: "Plumber",
      plan: "starter",
      role: "user",
      subscriptionStatus: "trialing",
      createdAt: "2026-11-01T00:00:00.000Z",
      isReal: true,
      posts: { drafts: 1, published: 2, failed: 1 },
      lastActivityAt: "2026-11-06T00:00:00.000Z",
    });

    const serialized = JSON.stringify(body);
    for (const secret of [
      token,
      "oauth-open-id-secret",
      "ada-open-id",
      "cus_secret",
      "sub_secret",
      "verify-secret",
      "hash-secret",
      "EAA-page-token",
    ]) {
      expect(serialized).not.toContain(secret);
    }
    for (const account of body.accounts) {
      expect(Object.keys(account).sort()).toEqual([
        "businessName",
        "createdAt",
        "email",
        "id",
        "isReal",
        "lastActivityAt",
        "name",
        "plan",
        "posts",
        "role",
        "subscriptionStatus",
        "trade",
      ]);
      expect(account).not.toHaveProperty("openId");
      expect(account).not.toHaveProperty("stripeCustomerId");
      expect(account).not.toHaveProperty("passwordHash");
    }
    expect(loads).toBe(1);
  });

  it("returns only real accounts when real=1", async () => {
    const response = await getUsers(
      `Bearer ${token}`,
      "/api/admin/users?real=1"
    );
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(
      body.accounts.map((account: { email: string }) => account.email)
    ).toEqual(["ada@example.com"]);
  });

  it("returns unavailable when the read fails and does not echo the error", async () => {
    const app = express();
    registerAdminUsersRoutes(app, {
      loadUsers: async () => {
        throw new Error("database unavailable");
      },
    });
    const failed = createServer(app);
    await new Promise<void>(resolveListen =>
      failed.listen(0, "127.0.0.1", resolveListen)
    );
    const failedOrigin = `http://127.0.0.1:${(failed.address() as AddressInfo).port}`;
    try {
      const response = await fetch(`${failedOrigin}/api/admin/users`, {
        headers: { authorization: `Bearer ${token}` },
      });
      const body = await response.json();
      expect(response.status).toBe(503);
      expect(body).toEqual({ error: "unavailable" });
      expect(JSON.stringify(body)).not.toContain("database unavailable");
    } finally {
      await new Promise<void>((resolveClose, reject) =>
        failed.close(err => (err ? reject(err) : resolveClose()))
      );
    }
  });
});
