// Load .env.local FIRST, before any other imports (workaround for Manus platform limitation)
import fs from "fs";
import path from "path";

const envLocalPath = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envLocalPath)) {
  const envContent = fs.readFileSync(envLocalPath, "utf-8");
  envContent.split("\n").forEach(line => {
    const trimmedLine = line.trim();
    if (!trimmedLine || trimmedLine.startsWith("#")) return;
    const [key, ...valueParts] = trimmedLine.split("=");
    if (key && valueParts.length > 0) {
      const value = valueParts.join("=").trim();
      if (!process.env[key.trim()]) {
        process.env[key.trim()] = value;
      }
    }
  });
}

// Now load dotenv (it won't override already-set env vars)
import "dotenv/config";

// Log environment variables for debugging
console.log("[Server] Environment variables at startup:");
console.log(
  "  STRIPE_SECRET_KEY:",
  process.env.STRIPE_SECRET_KEY ? "SET" : "NOT SET"
);
console.log(
  "  STRIPE_STARTER_PRICE_ID:",
  process.env.STRIPE_STARTER_PRICE_ID ? "SET" : "NOT SET"
);
console.log(
  "  STRIPE_PRO_PRICE_ID:",
  process.env.STRIPE_PRO_PRICE_ID ? "SET" : "NOT SET"
);
console.log(
  "  STRIPE_WEBHOOK_SECRET:",
  process.env.STRIPE_WEBHOOK_SECRET ? "SET" : "NOT SET"
);

import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerAuthRoutes } from "../authRoutes";
import { registerPostExportRoutes } from "../postExportRoutes";
import { registerPreviewDownloadRoute } from "../previewDownloadRoute";
import { registerIntegrationRoutes } from "../integrationRoutes";
import { registerAdminStatsRoutes } from "../adminStatsRoutes";
import { registerAdminUsersRoutes } from "../adminUsersRoutes";
import { registerAdminFunnelRoutes } from "../adminFunnelRoutes";
import { registerNewsletterRoutes } from "../newsletterRoutes";
import { registerPreviewReminderRoutes } from "../previewReminderRoutes";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { COOKIE_NAME } from "@shared/const";
import { startAccountEmailAutomationAfterListen } from "../accountEmailAutomation";
import { startNewsletterAutomationAfterListen } from "../newsletterAutomation";
import { startPreviewDraftCleanupAfterListen } from "../previewDrafts";
import { ensureReferralSchema } from "../referralSchema";
import {
  localMediaRoot,
  setLocalMediaOrigin,
  useLocalMediaStorage,
} from "../storage";
import { registerShareTargetRoutes } from "../shareTargetRoutes";
import { registerPawtraitRoutes } from "../pawtraitRoutes";
import { registerStudioRoutes } from "../studioRoutes";
import { registerTrackingRedirects } from "../trackingRedirects";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Before the body parsers so a multipart share keeps its raw body.
  registerShareTargetRoutes(app);
  registerPawtraitRoutes(app);
  registerStudioRoutes(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  registerAuthRoutes(app);
  registerPreviewDownloadRoute(app);
  registerPostExportRoutes(app);
  // Facebook OAuth callback + Stripe webhook (raw body handled inside)
  registerIntegrationRoutes(app);
  registerNewsletterRoutes(app);
  registerPreviewReminderRoutes(app);
  registerAdminStatsRoutes(app);
  registerAdminUsersRoutes(app);
  registerAdminFunnelRoutes(app);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );

  // Short caption links must 301 before Vite or the production SPA shell.
  registerTrackingRedirects(app);
  if (useLocalMediaStorage()) {
    app.use("/local-media", express.static(localMediaRoot()));
  }

  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`[Server] Port ${preferredPort} unavailable, using ${port}`);
  }

  server.listen(port, () => {
    if (useLocalMediaStorage()) {
      setLocalMediaOrigin(`http://127.0.0.1:${port}`);
    }
    console.log(`Server running on http://localhost:${port}/`);
    // All autonomous email work is owned by this Railway process. Both workers
    // use durable outboxes and MySQL advisory locks, not Manus scheduling.
    void startAccountEmailAutomationAfterListen().catch(() => {
      console.error("[Account email] automation startup failed");
    });
    // Newsletter setup/catch-up is deliberately asynchronous and cannot block
    // serving traffic if schema, database, or provider configuration is bad.
    void startNewsletterAutomationAfterListen().catch(() => {
      console.error("[Newsletter] automation startup failed");
    });
    startPreviewDraftCleanupAfterListen();
    void ensureReferralSchema().catch(error => {
      console.error("[Referral] schema ensure failed", error);
    });
  });
}

startServer().catch(err => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
