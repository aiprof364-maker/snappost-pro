import type { Express, Request, Response } from "express";
import { resolvePostingAccess } from "./accountAccess";
import { getSessionUser } from "./auth";
import { fetchStorageBytes } from "./branding";
import { getPostById } from "./db";
import { googleBusinessProfileImage } from "./googleBusinessProfileImage";
import {
  buildPostExport,
  type PostExportFile,
  type PostExportFormat,
} from "./postExport";

function exportFormat(value: unknown): PostExportFormat | null {
  return value === "manual" || value === "gbp" ? value : null;
}

function exportFile(value: unknown): PostExportFile | null {
  return value === "image" || value === "caption" ? value : null;
}

export function registerPostExportRoutes(
  app: Express,
  deps: {
    currentUser: (req: Request) => Promise<{
      id: number;
      plan?: string | null;
      subscriptionStatus?: string | null;
    } | null>;
    findPost: (id: number) => Promise<{
      id: number;
      userId: number;
      caption: string | null;
      brandedImageKey?: string | null;
      markedImageKey?: string | null;
      originalImageKey?: string | null;
    } | null>;
    readImage: (key: string) => Promise<Buffer>;
    toGbpImage: (image: Buffer) => Promise<Buffer>;
  } = {
    currentUser: async req => {
      const user = await getSessionUser(req);
      if (!user) return null;
      const access = await resolvePostingAccess(user.id);
      return { id: user.id, ...access.account };
    },
    findPost: async id => (await getPostById(id)) ?? null,
    readImage: fetchStorageBytes,
    toGbpImage: googleBusinessProfileImage,
  }
) {
  app.get("/api/posts/:id/download", async (req: Request, res: Response) => {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    const format = exportFormat(req.query.format);
    const file = exportFile(req.query.file);
    const id = Number(req.params.id);
    if (!format || !file || !Number.isSafeInteger(id) || id <= 0) {
      res.status(400).type("text/plain").send("That download is not available.");
      return;
    }
    try {
      const user = await deps.currentUser(req);
      if (!user) {
        res.status(401).type("text/plain").send("Sign in to download this post.");
        return;
      }
      const post = await deps.findPost(id);
      if (!post || post.userId !== user.id) {
        res.status(404).type("text/plain").send("That post was not found.");
        return;
      }
      const exported = await buildPostExport({
        post,
        account: user,
        format,
        file,
        readImage: deps.readImage,
        toGbpImage: deps.toGbpImage,
      });
      if (!exported || exported.body.length === 0) {
        res.status(404).type("text/plain").send("That post has no image yet.");
        return;
      }
      res.status(200);
      res.setHeader("Content-Type", exported.contentType);
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${exported.filename}"`
      );
      res.setHeader("Content-Length", String(exported.body.length));
      res.end(exported.body);
    } catch (error) {
      console.error("[Post export] download failed", error);
      if (!res.headersSent) {
        res
          .status(503)
          .type("text/plain")
          .send("Download is temporarily unavailable.");
      }
    }
  });
}
