import type { Express, Request, Response } from "express";
import { createContact } from "./db";
import { sendPawtraitRequestNotification } from "./email";
import { storagePut, storageGetSignedUrl } from "./storage";

/**
 * Pawtrait Studio free-preview capture.
 *
 * Replaces the FormSubmit fetch from the static /pawtrait page, which failed
 * silently (no confirmation, no email). This endpoint reuses the proven
 * /free-post infrastructure: Cloudinary storagePut for the photo, the
 * contacts table for persistence, and Resend for the owner email — with the
 * photo attached so the request is actionable from the inbox alone.
 * Every outcome returns JSON; the page shows confirmation only on success.
 */

const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
const MAX_BODY_BYTES = MAX_PHOTO_BYTES + 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

// Simple per-IP rate limit: this is a public unauthenticated endpoint.
const RATE_LIMIT = 6;
const RATE_WINDOW_MS = 60 * 60 * 1000;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter(t => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

function fail(res: Response, status: number, error: string) {
  res.status(status).json({ ok: false, error });
}

function field(form: FormData, name: string, max: number): string {
  const value = form.get(name);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function registerPawtraitRoutes(app: Express) {
  // Registered before the JSON/urlencoded body parsers so the multipart
  // body stays raw (same pattern as the share-target route).
  app.post("/api/pawtrait-request", async (req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    try {
      const ip = req.ip || req.socket.remoteAddress || "unknown";
      if (rateLimited(ip)) {
        fail(
          res,
          429,
          "Too many requests from this connection. Please wait a bit and try again."
        );
        return;
      }
      const contentType = req.header("content-type") ?? "";
      if (!contentType.toLowerCase().includes("multipart/form-data")) {
        fail(res, 400, "Please send the form again with your pet's photo.");
        return;
      }

      const chunks: Buffer[] = [];
      let total = 0;
      for await (const chunk of req) {
        const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        total += buf.length;
        if (total > MAX_BODY_BYTES) {
          fail(res, 413, "That photo is too large. Please try a smaller one.");
          req.destroy();
          return;
        }
        chunks.push(buf);
      }
      const body = Buffer.concat(chunks);

      const webRequest = new Request("http://127.0.0.1/api/pawtrait-request", {
        method: "POST",
        headers: { "content-type": contentType },
        body: new Uint8Array(body),
      });
      const form = await webRequest.formData();

      const petName = field(form, "pet_name", 60) || "Your pet";
      const rawStyle = field(form, "style", 60) || "Royal";
      const customIdea = field(form, "custom_idea", 500);
      // "Your own idea" card: the customer describes the portrait they want.
      // Recorded as style "Custom idea" with the description kept alongside.
      const isCustom = /^(your own idea|custom idea)$/i.test(rawStyle);
      if (isCustom && !customIdea) {
        fail(
          res,
          400,
          "Please describe your idea in the box provided, then tap Send again."
        );
        return;
      }
      const style = isCustom ? "Custom idea" : rawStyle;
      const background = field(form, "background", 60);
      const email = field(form, "email", 320).toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        fail(res, 400, "That email doesn't look complete. Please check it and tap Send again.");
        return;
      }

      const photo = form.get("attachment");
      if (!(photo instanceof File) || photo.size === 0) {
        fail(res, 400, "Please add your pet's photo, then tap Send again.");
        return;
      }
      if (photo.size > MAX_PHOTO_BYTES) {
        fail(res, 413, "That photo is too large. Please try a smaller one.");
        return;
      }
      const photoType = (photo.type || "image/jpeg").toLowerCase();
      if (!ALLOWED_TYPES.has(photoType)) {
        fail(res, 400, "Please send a JPG, PNG or WebP photo of your pet.");
        return;
      }
      const buffer = Buffer.from(await photo.arrayBuffer());
      const ext =
        photoType === "image/png"
          ? "png"
          : photoType === "image/webp"
            ? "webp"
            : photoType.includes("hei")
              ? "heic"
              : "jpg";

      const uploaded = await storagePut(
        `pawtrait-requests/${Date.now()}/original.${ext}`,
        buffer,
        photoType
      );
      const photoUrl = await storageGetSignedUrl(uploaded.key);

      const contactId = await createContact({
        name: `Pawtrait: ${petName}`,
        email,
        message: [
          "Pawtrait Studio free preview request",
          `Pet: ${petName}`,
          `Style: ${style}`,
          customIdea ? `Custom idea: ${customIdea}` : null,
          background ? `Background: ${background}` : null,
          `Customer email: ${email}`,
          `Photo: ${photoUrl}`,
        ]
          .filter(Boolean)
          .join("\n"),
        status: "new",
      });
      if (!contactId) {
        fail(
          res,
          502,
          "We couldn't save your request just now. Please tap Send again in a minute."
        );
        return;
      }

      const ownerEmail =
        process.env.PAWTRAIT_OWNER_EMAIL || "aiprof364@gmail.com";
      await sendPawtraitRequestNotification({
        ownerEmail,
        petName,
        style,
        customIdea: customIdea || undefined,
        background,
        customerEmail: email,
        photoUrl,
        photoBuffer: buffer,
        photoFilename: `${petName.replace(/[^a-zA-Z0-9_-]+/g, "-") || "pet"}.${ext}`,
        contactId,
      });

      res.json({ ok: true, contactId });
    } catch (error) {
      console.error("[Pawtrait] request capture failed", error);
      if (!res.headersSent) {
        fail(
          res,
          502,
          "Sending didn't go through. Please check your connection and tap Send again."
        );
      }
    }
  });
}
