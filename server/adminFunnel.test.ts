import express from "express";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { assembleAdminFunnel } from "./adminFunnel";
import { registerAdminFunnelRoutes } from "./adminFunnelRoutes";

const now = new Date("2026-12-09T07:16:00.000Z");
const baseline = new Date("2026-12-08T07:16:00.000Z");
const recent = new Date("2026-12-08T12:00:00.000Z");
const old = new Date("2026-12-01T00:00:00.000Z");

describe("admin funnel people", () => {
  beforeEach(() => {
    delete process.env.INTERNAL_EMAIL_DOMAINS;
    delete process.env.OWNER_OPEN_ID;
    process.env.ADMIN_EMAIL = "owner@example.net";
  });

  it("keeps the furthest real stage and flags someone stuck before paid", () => {
    const report = assembleAdminFunnel(
      {
        users: [
          user(1, "ada@example.com", "ada", recent, "free", "none"),
          user(2, "team@trysnappost.pro", "team", recent, "free", "none"),
        ],
        posts: [
          {
            userId: 1,
            status: "failed",
            errorMessage: "Publish failed bearer secret-token",
            createdAt: recent,
            updatedAt: recent,
          },
        ],
        events: [
          {
            userId: 1,
            eventType: "facebook_connection_failed",
            metadata: JSON.stringify({ step: "list_pages" }),
            createdAt: recent,
          },
          {
            userId: 2,
            eventType: "checkout_started",
            metadata: null,
            createdAt: recent,
          },
        ],
        previews: [
          {
            requestedEmail: "visitor@example.com",
            createdAt: recent,
            emailRequestedAt: recent,
            userId: null,
          },
          {
            requestedEmail: null,
            createdAt: recent,
            userId: null,
          },
        ],
        tokens: [
          { email: "visitor@example.com", createdAt: recent },
          { email: "team@trysnappost.pro", createdAt: recent },
        ],
        pages: [],
      },
      now,
      { since: baseline, stuckAfterHours: 24 }
    );

    expect(report.people.map(person => person.email)).toEqual([
      "ada@example.com",
      "visitor@example.com",
    ]);
    const ada = report.people[0];
    expect(ada.stage).toBe("draft_created");
    expect(ada.stuck).toBe(false);
    expect(ada.lastError).toBe("Facebook connection failed at list_pages");
    const visitor = report.people[1];
    expect(visitor.stage).toBe("free_access_requested");
    expect(visitor.stuck).toBe(false);
    expect(JSON.stringify(report)).not.toContain("secret-token");
    expect(JSON.stringify(report)).not.toContain("team@trysnappost.pro");
  });

  it("marks checkout that never finishes as stuck once the threshold passes", () => {
    const report = assembleAdminFunnel(
      {
        users: [user(1, "ada@example.com", "ada", old, "free", "none")],
        posts: [],
        events: [
          {
            userId: 1,
            eventType: "checkout_started",
            metadata: null,
            createdAt: old,
          },
        ],
        previews: [],
        tokens: [],
        pages: [],
      },
      now,
      { since: null, stuckAfterHours: 24 }
    );
    expect(report.since).toBeNull();
    expect(report.people).toEqual([
      {
        email: "ada@example.com",
        stage: "checkout_started",
        reachedAt: "2026-12-01T00:00:00.000Z",
        stuck: true,
        lastError: "Checkout started and not finished",
      },
    ]);
  });

  it("leaves a paid account off the stuck list", () => {
    const report = assembleAdminFunnel(
      {
        users: [user(1, "ada@example.com", "ada", recent, "pro", "active", recent)],
        posts: [],
        events: [],
        previews: [],
        tokens: [],
        pages: [],
      },
      now,
      { since: baseline, stuckAfterHours: 24 }
    );
    expect(report.people[0]).toMatchObject({
      stage: "paid",
      stuck: false,
      lastError: null,
    });
  });

  it("hides people whose furthest step is before the baseline", () => {
    const report = assembleAdminFunnel(
      {
        users: [user(1, "old@example.com", "old", old, "free", "none")],
        posts: [],
        events: [],
        previews: [],
        tokens: [],
        pages: [],
      },
      now,
      { since: baseline, stuckAfterHours: 24 }
    );
    expect(report.people).toEqual([]);
  });
});

describe("GET /api/admin/funnel", () => {
  const token = "stats-token";
  let origin = "";
  let close: () => Promise<void> = async () => {};
  const original = process.env.ADMIN_STATS_TOKEN;

  beforeAll(async () => {
    process.env.ADMIN_STATS_TOKEN = token;
    const app = express();
    registerAdminFunnelRoutes(app, {
      loadFunnel: async () => ({
        generated_at: now.toISOString(),
        baseline: baseline.toISOString(),
        since: baseline.toISOString(),
        stuckAfterHours: 24,
        stages: ["paid"],
        people: [],
      }),
      now: () => now,
    });
    const server = createServer(app);
    await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
    origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    close = () =>
      new Promise((resolve, reject) =>
        server.close(err => (err ? reject(err) : resolve()))
      );
  });

  afterAll(async () => {
    if (original === undefined) delete process.env.ADMIN_STATS_TOKEN;
    else process.env.ADMIN_STATS_TOKEN = original;
    await close();
  });

  it("rejects a missing or wrong token and accepts the real one", async () => {
    const missing = await fetch(`${origin}/api/admin/funnel`);
    expect(missing.status).toBe(401);
    expect(await missing.json()).toEqual({ error: "unauthorized" });

    const wrong = await fetch(`${origin}/api/admin/funnel`, {
      headers: { authorization: "Bearer wrong-token" },
    });
    expect(wrong.status).toBe(401);

    const ok = await fetch(`${origin}/api/admin/funnel?all=1`, {
      headers: { authorization: `Bearer ${token}` },
    });
    expect(ok.status).toBe(200);
    const body = await ok.json();
    expect(body.people).toEqual([]);
    expect(body.stuckAfterHours).toBe(24);
    expect(JSON.stringify(body)).not.toContain(token);
  });
});

function user(
  id: number,
  email: string,
  openId: string,
  createdAt: Date,
  plan: string,
  subscriptionStatus: string,
  updatedAt = createdAt
) {
  return {
    id,
    email,
    role: "user",
    openId,
    plan,
    subscriptionStatus,
    createdAt,
    updatedAt,
  };
}
