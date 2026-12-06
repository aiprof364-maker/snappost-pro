// Cloudinary-based storage for SnapPost Pro
// Replaces Manus storage with Cloudinary for full Railway independence.
// SNAPPOST_LOCAL_STORAGE=1 stores files on disk outside production so a
// local check can render posts without Cloudinary credentials.

import { existsSync, mkdirSync, unlinkSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";

const LOCAL_ROOT = path.join(os.tmpdir(), "snappost-local-media");
let localOrigin = "";

export function useLocalMediaStorage() {
  return (
    process.env.SNAPPOST_LOCAL_STORAGE === "1" &&
    process.env.NODE_ENV !== "production"
  );
}

export function localMediaRoot() {
  return LOCAL_ROOT;
}

export function setLocalMediaOrigin(origin: string) {
  localOrigin = origin.replace(/\/$/, "");
}

function localPublicUrl(key: string) {
  const origin = localOrigin || `http://127.0.0.1:${process.env.PORT || "3000"}`;
  return `${origin}/local-media/${key.split("/").map(encodeURIComponent).join("/")}`;
}

function localFile(key: string) {
  const safe = key.replace(/[^a-zA-Z0-9._/-]/g, "_").replace(/^\/+/, "");
  return path.join(LOCAL_ROOT, safe);
}

function localPut(
  relKey: string,
  data: Buffer | Uint8Array | string
): { key: string; url: string } {
  const suffix = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
  const key = `${relKey.replace(/^\/+/, "").replace(/[^a-zA-Z0-9._/-]/g, "_")}_${suffix}`;
  const file = localFile(key);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, typeof data === "string" ? Buffer.from(data) : Buffer.from(data));
  return { key, url: localPublicUrl(key) };
}

function ensureCloudinaryConfig() {
  if (!cloudinary.config().cloud_name) {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      throw new Error(
        "Cloudinary config missing: set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET"
      );
    }

    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });
  }
}

function normalizeKey(relKey: string): string {
  return relKey.replace(/^\/+/, "").replace(/\.[^.]+$/, ""); // Remove leading slashes and extension for Cloudinary public_id
}

function appendHashSuffix(relKey: string): string {
  const hash = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
  return `${relKey}_${hash}`;
}

export async function storagePut(
  relKey: string,
  data: Buffer | Uint8Array | string,
  contentType = "application/octet-stream"
): Promise<{ key: string; url: string }> {
  if (useLocalMediaStorage()) return localPut(relKey, data);
  ensureCloudinaryConfig();

  const publicId = appendHashSuffix(normalizeKey(relKey));

  // Convert data to base64 data URI for Cloudinary upload
  const buffer =
    typeof data === "string" ? Buffer.from(data) : Buffer.from(data);
  const base64 = buffer.toString("base64");
  const mimeType = contentType || "image/jpeg";
  const dataUri = `data:${mimeType};base64,${base64}`;

  const result = await cloudinary.uploader.upload(dataUri, {
    public_id: publicId,
    folder: "snappost-pro",
    resource_type: "image",
    overwrite: true,
  });

  return { key: result.public_id, url: result.secure_url };
}

export async function storageGet(
  relKey: string
): Promise<{ key: string; url: string }> {
  if (useLocalMediaStorage()) return { key: relKey, url: localPublicUrl(relKey) };
  ensureCloudinaryConfig();
  const key = normalizeKey(relKey);
  const url = cloudinary.url(key, { secure: true });
  return { key, url };
}

export async function storageGetSignedUrl(relKey: string): Promise<string> {
  if (useLocalMediaStorage()) {
    if (!existsSync(localFile(relKey))) {
      throw new Error("Local media file is missing");
    }
    return localPublicUrl(relKey);
  }
  ensureCloudinaryConfig();
  // Cloudinary URLs are already publicly accessible, no signing needed
  const url = cloudinary.url(relKey, { secure: true, resource_type: "image" });
  return url;
}

/** Best-effort cleanup for short-lived, unclaimed public-preview assets. */
export async function storageDelete(key: string): Promise<void> {
  if (useLocalMediaStorage()) {
    const file = localFile(key);
    if (existsSync(file)) unlinkSync(file);
    return;
  }
  ensureCloudinaryConfig();
  await cloudinary.uploader.destroy(key, { resource_type: "image" });
}
