import type { Express, Request, Response } from "express";
import { createContact } from "./db";
import { sendStudioRequestNotification } from "./email";
import { storagePut, storageGetSignedUrl } from "./storage";

/**
 * AIprof Studio free-preview capture for the /studio niche funnels
 * (/staging, /storybook, /product-photos, /tattoo, /colouring, /prints).
 *
 * Generalises the proven /api/pawtrait-request pattern: Cloudinary
 * storagePut for the photo, the contacts table for persistence, and Resend
 * for the owner email with the photo attached. Every outcome returns JSON;
 * the funnel pages show confirmation only on { ok: true }.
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

interface NicheConfig {
  label: string;
  photoRequired: boolean;
  photoHint: string;
  unlockNote: string;
}

const NICHES: Record<string, NicheConfig> = {
  staging: {
    label: "Room Redesign & Virtual Staging",
    photoRequired: true,
    photoHint: "your room photo",
    unlockNote:
      "Stage the preview, then reply within 24 hours with the US$29/room full-set unlock link.",
  },
  storybook: {
    label: "Personalised Kids Storybook",
    photoRequired: true,
    photoHint: "the child's photo",
    unlockNote:
      "Make the cover + first pages preview, then reply within 24 hours with the US$29 digital / US$49 printed links.",
  },
  "product-photos": {
    label: "AI Product Photos",
    photoRequired: true,
    photoHint: "your product photo",
    unlockNote:
      "Make the studio preview, then reply within 24 hours with the US$29 10-image pack link.",
  },
  tattoo: {
    label: "Tattoo Design Preview",
    photoRequired: false,
    photoHint: "the body-area photo",
    unlockNote:
      "Draw the design preview on skin (watermarked), then reply within 24 hours with the US$19 clean stencil link.",
  },
  colouring: {
    label: "Photo Colouring Book",
    photoRequired: true,
    photoHint: "your photo",
    unlockNote:
      "Make the sample colouring page, then reply within 24 hours with the US$19 20-page bundle link.",
  },
  prints: {
    label: "Photo Prints & Gifts",
    photoRequired: true,
    photoHint: "your phone photo",
    unlockNote:
      "Make the free digital proof (crop/size mockup for the chosen product; style field = product, notes = size/details), then reply within 24 hours with the matching prints payment link. Printing and shipping by our print partner after payment; confirm timing in the proof email.",
  },
};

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

export function registerStudioRoutes(app: Express) {
  // Registered before the JSON/urlencoded body parsers so the multipart
  // body stays raw (same pattern as the pawtrait route).
  app.post("/api/studio-request", async (req: Request, res: Response) => {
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
        fail(res, 400, "Please send the form again.");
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

      const webRequest = new Request("http://127.0.0.1/api/studio-request", {
        method: "POST",
        headers: { "content-type": contentType },
        body: new Uint8Array(body),
      });
      const form = await webRequest.formData();

      const niche = field(form, "niche", 40).toLowerCase();
      const config = NICHES[niche];
      if (!config) {
        fail(res, 400, "That preview type isn't available. Please reload the page and try again.");
        return;
      }

      const label = field(form, "label", 80) || "Preview request";
      const style = field(form, "style", 60);
      const notes = field(form, "notes", 1200);
      const email = field(form, "email", 320).toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        fail(res, 400, "That email doesn't look complete. Please check it and tap Send again.");
        return;
      }

      const photo = form.get("attachment");
      const hasPhoto = photo instanceof File && photo.size > 0;
      if (config.photoRequired && !hasPhoto) {
        fail(res, 400, `Please add ${config.photoHint}, then tap Send again.`);
        return;
      }

      let buffer: Buffer | null = null;
      let photoUrl = "";
      let photoFilename = "";
      if (hasPhoto) {
        const file = photo as File;
        if (file.size > MAX_PHOTO_BYTES) {
          fail(res, 413, "That photo is too large. Please try a smaller one.");
          return;
        }
        const photoType = (file.type || "image/jpeg").toLowerCase();
        if (!ALLOWED_TYPES.has(photoType)) {
          fail(res, 400, "Please send a JPG, PNG or WebP photo.");
          return;
        }
        buffer = Buffer.from(await file.arrayBuffer());
        const ext =
          photoType === "image/png"
            ? "png"
            : photoType === "image/webp"
              ? "webp"
              : photoType.includes("hei")
                ? "heic"
                : "jpg";
        const uploaded = await storagePut(
          `studio-requests/${niche}/${Date.now()}/original.${ext}`,
          buffer,
          photoType
        );
        photoUrl = await storageGetSignedUrl(uploaded.key);
        photoFilename = `${label.replace(/[^a-zA-Z0-9_-]+/g, "-") || "photo"}.${ext}`;
      }

      const contactId = await createContact({
        name: `Studio/${niche}: ${label}`,
        email,
        message: [
          `AIprof Studio free preview request — ${config.label}`,
          `Label: ${label}`,
          style ? `Style/theme: ${style}` : null,
          notes ? `Notes/idea: ${notes}` : null,
          `Customer email: ${email}`,
          photoUrl ? `Photo: ${photoUrl}` : "Photo: none supplied",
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

      const ownerEmail = process.env.STUDIO_OWNER_EMAIL || "aiprof364@gmail.com";
      await sendStudioRequestNotification({
        ownerEmail,
        nicheLabel: config.label,
        label,
        style,
        notes,
        customerEmail: email,
        photoUrl,
        photoBuffer: buffer,
        photoFilename,
        contactId,
        unlockNote: config.unlockNote,
      });

      res.json({ ok: true, contactId });
    } catch (error) {
      console.error("[Studio] request capture failed", error);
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
