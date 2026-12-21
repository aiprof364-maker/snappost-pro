import type { Express, Response } from "express";
import fs from "fs";
import { type Server } from "http";
import { nanoid } from "nanoid";
import path from "path";
import { createServer as createViteServer } from "vite";
import viteConfig from "../../vite.config";
import { audienceLandingByPath } from "@shared/audienceLandingPages";
import {
  applyTradeLandingMetadata,
  tradeLandingByPath,
} from "@shared/tradeLandingPages";
import { applyHtmlDocumentCacheHeaders, cachedStatic } from "./staticCache";
import {
  spaPathDisposition,
  withSpaCanonical,
  type SpaPathDisposition,
} from "./spaRouting";

/**
 * Removed pages answer 410 and unknown paths a real 404 instead of the SPA
 * shell, so crawlers stop treating them as soft-404 duplicates of the
 * homepage. Returns true when a terminal response was sent.
 */
function sendSpaPathStatus(
  res: Response,
  disposition: SpaPathDisposition
) {
  if (disposition === "known") return false;
  const status = disposition === "gone" ? 410 : 404;
  const body =
    disposition === "gone"
      ? "410 Gone — this page has been removed."
      : "404 Not Found";
  res
    .status(status)
    .set({ "Content-Type": "text/plain; charset=utf-8" })
    .end(body);
  return true;
}

const PREVIEW_PAGE_TITLE =
  "Create a Branded Facebook Post From Your Photo | SnapPost Pro";
const PREVIEW_PAGE_DESCRIPTION =
  "Upload a completed-job, product, salon or result photo. Add your logo if you have one, then review a branded Facebook post and SnapPost Pro-written caption free.";

export function withPreviewMetadata(template: string) {
  return template
    .replace(/<title>[^<]*<\/title>/, `<title>${PREVIEW_PAGE_TITLE}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${PREVIEW_PAGE_DESCRIPTION}" />`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      '<meta property="og:url" content="https://snappostpro.com/preview" />'
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${PREVIEW_PAGE_TITLE}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${PREVIEW_PAGE_DESCRIPTION}" />`
    );
}

export async function setupVite(app: Express, server: Server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true as const,
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    server: serverOptions,
    appType: "custom",
  });

  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;

    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "../..",
        "client",
        "index.html"
      );

      const pathname = new URL(url, "http://localhost").pathname;
      if (sendSpaPathStatus(res, spaPathDisposition(pathname))) {
        return;
      }

      // always reload the index.html file from disk incase it changes
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      if (pathname === "/preview") {
        template = withPreviewMetadata(template);
      } else {
        template = applyTradeLandingMetadata(template, pathname);
      }
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res
        .status(200)
        .set({ "Content-Type": "text/html" })
        .end(withSpaCanonical(page, pathname));
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}

function staticDistPath() {
  return process.env.NODE_ENV === "development"
    ? path.resolve(import.meta.dirname, "../..", "dist", "public")
    : path.resolve(import.meta.dirname, "public");
}

export function serveStatic(app: Express, distPath = staticDistPath()) {
  if (!fs.existsSync(distPath)) {
    console.error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }

  // Registered before the static middleware: express.static would serve
  // index.html for "/" itself, bypassing the canonical injection below.
  app.get("/", async (_req, res, next) => {
    try {
      const template = await fs.promises.readFile(
        path.resolve(distPath, "index.html"),
        "utf-8"
      );
      res.status(200).set({ "Content-Type": "text/html" });
      applyHtmlDocumentCacheHeaders(res);
      res.end(withSpaCanonical(template, "/"));
    } catch (error) {
      next(error);
    }
  });

  app.use(cachedStatic(distPath));

  app.get("/preview", async (_req, res, next) => {
    try {
      const template = await fs.promises.readFile(
        path.resolve(distPath, "index.html"),
        "utf-8"
      );
      res.status(200).set({ "Content-Type": "text/html" });
      applyHtmlDocumentCacheHeaders(res);
      res.end(withSpaCanonical(withPreviewMetadata(template), "/preview"));
    } catch (error) {
      next(error);
    }
  });

  // Removed pages answer 410 and unknown paths a real 404; known client
  // routes fall through to index.html with that route's metadata and a
  // self-referencing canonical tag.
  app.use("*", (req, res, next) => {
    const pathname = new URL(req.originalUrl, "http://localhost").pathname;
    if (sendSpaPathStatus(res, spaPathDisposition(pathname))) {
      return;
    }
    if (!tradeLandingByPath(pathname) && !audienceLandingByPath(pathname)) {
      fs.promises
        .readFile(path.resolve(distPath, "index.html"), "utf-8")
        .then(template => {
          res.status(200).set({ "Content-Type": "text/html" });
          applyHtmlDocumentCacheHeaders(res);
          res.end(withSpaCanonical(template, pathname));
        })
        .catch(next);
      return;
    }

    fs.promises
      .readFile(path.resolve(distPath, "index.html"), "utf-8")
      .then(template => {
        res.status(200).set({ "Content-Type": "text/html" });
        applyHtmlDocumentCacheHeaders(res);
        res.end(
          withSpaCanonical(
            applyTradeLandingMetadata(template, pathname),
            pathname
          )
        );
      })
      .catch(next);
  });
}
