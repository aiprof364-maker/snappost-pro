import express from "express";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { madeWithMarkUrl } from "@shared/referrals";
import { buildPostExport } from "./postExport";
import { registerPostExportRoutes } from "./postExportRoutes";

const free = { plan: "free", subscriptionStatus: "none" };
const paid = { plan: "pro", subscriptionStatus: "active" };

describe("post export files", () => {
  it("puts the tracked mark link in a free caption and strips hashtags for Google", async () => {
    const manual = await buildPostExport({
      post: {
        id: 4,
        userId: 1,
        caption: "Deck finished.\n\n#LocalBusiness",
        markedImageKey: "marked.jpg",
        brandedImageKey: "clean.jpg",
      },
      account: free,
      format: "manual",
      file: "caption",
      readImage: async () => Buffer.from("img"),
    });
    expect(manual?.body.toString("utf8")).toContain(madeWithMarkUrl());
    expect(manual?.filename).toBe("snappost-caption.txt");

    const gbp = await buildPostExport({
      post: {
        id: 4,
        userId: 1,
        caption: "Deck finished. #LocalBusiness",
        markedImageKey: "marked.jpg",
      },
      account: free,
      format: "gbp",
      file: "caption",
      readImage: async () => Buffer.from("img"),
    });
    const text = gbp?.body.toString("utf8") ?? "";
    expect(text).not.toContain("#LocalBusiness");
    expect(text).toContain("utm_source=made_with_mark");
    expect(text.length).toBeLessThanOrEqual(1501);
  });

  it("sends the marked image for a free account and the clean image when paid", async () => {
    const keys: string[] = [];
    const readImage = async (key: string) => {
      keys.push(key);
      return Buffer.from(key);
    };
    const freeImage = await buildPostExport({
      post: {
        id: 1,
        userId: 1,
        caption: "Job done.",
        markedImageKey: "marked.jpg",
        brandedImageKey: "clean.jpg",
      },
      account: free,
      format: "manual",
      file: "image",
      readImage,
    });
    const paidImage = await buildPostExport({
      post: {
        id: 1,
        userId: 1,
        caption: "Job done.\n\nMade with SnapPost Pro · https://snappostpro.com/",
        markedImageKey: "marked.jpg",
        brandedImageKey: "clean.jpg",
      },
      account: paid,
      format: "gbp",
      file: "image",
      readImage,
      toGbpImage: async image => Buffer.from(`gbp:${image.toString()}`),
    });
    expect(freeImage?.body.toString()).toBe("marked.jpg");
    expect(paidImage?.body.toString()).toBe("gbp:clean.jpg");
    expect(paidImage?.filename).toBe("snappost-google-business.jpg");
    const paidCaption = await buildPostExport({
      post: {
        id: 1,
        userId: 1,
        caption: "Job done.\n\nMade with SnapPost Pro · https://snappostpro.com/",
        brandedImageKey: "clean.jpg",
      },
      account: paid,
      format: "manual",
      file: "caption",
      readImage,
    });
    expect(paidCaption?.body.toString("utf8").trim()).toBe("Job done.");
    expect(keys).toEqual(["marked.jpg", "clean.jpg"]);
  });
});

describe("GET /api/posts/:id/download", () => {
  let server: Server;
  let origin: string;

  beforeAll(async () => {
    const app = express();
    registerPostExportRoutes(app, {
      currentUser: async req =>
        req.headers.cookie === "session=ok"
          ? { id: 7, plan: "free", subscriptionStatus: "none" }
          : null,
      findPost: async id =>
        id === 9
          ? {
              id: 9,
              userId: 7,
              caption: "Paint is dry. #HousePainting",
              markedImageKey: "marked.jpg",
              brandedImageKey: "clean.jpg",
            }
          : null,
      readImage: async key => Buffer.from(key),
      toGbpImage: async image => Buffer.from(`gbp:${image.toString()}`),
    });
    server = createServer(app);
    await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
    origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) =>
      server.close(err => (err ? reject(err) : resolve()))
    );
  });

  it("requires a signed-in owner and returns the Google image and caption", async () => {
    const signedOut = await fetch(
      `${origin}/api/posts/9/download?format=gbp&file=caption`
    );
    expect(signedOut.status).toBe(401);

    const other = await fetch(
      `${origin}/api/posts/3/download?format=manual&file=image`,
      { headers: { cookie: "session=ok" } }
    );
    expect(other.status).toBe(404);

    const image = await fetch(
      `${origin}/api/posts/9/download?format=gbp&file=image`,
      { headers: { cookie: "session=ok" } }
    );
    expect(image.status).toBe(200);
    expect(image.headers.get("content-type")).toContain("image/jpeg");
    expect(image.headers.get("content-disposition")).toContain(
      "snappost-google-business.jpg"
    );
    expect(await image.text()).toBe("gbp:marked.jpg");

    const caption = await fetch(
      `${origin}/api/posts/9/download?format=gbp&file=caption`,
      { headers: { cookie: "session=ok" } }
    );
    const text = await caption.text();
    expect(text).not.toContain("#HousePainting");
    expect(text).toContain("utm_source=made_with_mark");
    expect(text).toContain("utm_medium=referral");
  });
});
