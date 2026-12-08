import type { Express, Request, Response } from "express";
import { statsBaseline } from "./adminStats";
import {
  authorizeAdminStatsRequest,
  type AdminStatsAuth,
} from "./adminStatsAuth";
import {
  loadAdminFunnel,
  requestedStuckHours,
  wantsAllTime,
  type AdminFunnelReport,
} from "./adminFunnel";

type AdminFunnelRouteDeps = {
  authorize?: (authorizationHeader: string | undefined) => AdminStatsAuth;
  loadFunnel?: (
    now: Date,
    options: { since: Date | null; stuckAfterHours: number }
  ) => Promise<AdminFunnelReport>;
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
 * Read-only per-person funnel for the owner assistant.
 * Same bearer token as GET /api/admin/stats.
 */
export function registerAdminFunnelRoutes(
  app: Express,
  deps: AdminFunnelRouteDeps = {}
) {
  const authorize = deps.authorize ?? authorizeAdminStatsRequest;
  const loadFunnel = deps.loadFunnel ?? loadAdminFunnel;
  const now = deps.now ?? (() => new Date());

  app.get("/api/admin/funnel", async (req: Request, res: Response) => {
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
      const when = now();
      sendJson(
        res,
        200,
        await loadFunnel(when, {
          since: wantsAllTime(req.query.all) ? null : statsBaseline(),
          stuckAfterHours: requestedStuckHours(req.query.stuckHours),
        })
      );
    } catch (error) {
      console.error(
        "[Admin funnel] read failed",
        error instanceof Error ? error.name : "unknown"
      );
      sendJson(res, 503, { error: "unavailable" });
    }
  });
}
