import type { Express, Request, Response } from "express";
import {
  authorizeAdminStatsRequest,
  type AdminStatsAuth,
} from "./adminStatsAuth";
import {
  loadAdminUsers,
  wantsRealAccountsOnly,
  type AdminUsersReport,
} from "./adminUsers";

type AdminUsersRouteDeps = {
  authorize?: (authorizationHeader: string | undefined) => AdminStatsAuth;
  loadUsers?: (
    now: Date,
    options: { realOnly: boolean }
  ) => Promise<AdminUsersReport>;
  now?: () => Date;
};

function authorizationHeader(req: Request) {
  const header = req.headers.authorization;
  return typeof header === "string" ? header : undefined;
}

function sendJson(res: Response, status: number, body: unknown) {
  res.setHeader("Cache-Control", "no-store");
  res.status(status).json(body);
}

/**
 * Read-only account list for the owner assistant.
 * Same bearer token and failure behavior as GET /api/admin/stats.
 * Disabled with 404 when ADMIN_STATS_TOKEN is unset.
 */
export function registerAdminUsersRoutes(
  app: Express,
  deps: AdminUsersRouteDeps = {}
) {
  const authorize = deps.authorize ?? authorizeAdminStatsRequest;
  const loadUsers = deps.loadUsers ?? loadAdminUsers;
  const now = deps.now ?? (() => new Date());

  app.get("/api/admin/users", async (req: Request, res: Response) => {
    const decision = authorize(authorizationHeader(req));
    if (decision.status === "disabled") {
      sendJson(res, 404, { error: "not_found" });
      return;
    }
    if (decision.status !== "ok") {
      res.setHeader("WWW-Authenticate", "Bearer");
      sendJson(res, 401, { error: "unauthorized" });
      return;
    }

    try {
      sendJson(
        res,
        200,
        await loadUsers(now(), {
          realOnly: wantsRealAccountsOnly(req.query.real),
        })
      );
    } catch (error) {
      console.error(
        "[Admin users] read failed",
        error instanceof Error ? error.name : "unknown"
      );
      sendJson(res, 503, { error: "unavailable" });
    }
  });
}
