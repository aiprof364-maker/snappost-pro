import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { GBP_IMAGE_HEIGHT, GBP_IMAGE_WIDTH } from "@shared/googleBusinessProfile";
import { googleBusinessProfileImage } from "./googleBusinessProfileImage";

describe("google business profile image", () => {
  it("fits a square photo into a 1200 by 900 JPEG without cropping it away", async () => {
    const source = await sharp({
      create: {
        width: 800,
        height: 800,
        channels: 3,
        background: { r: 20, g: 80, b: 160 },
      },
    })
      .jpeg()
      .toBuffer();
    const file = await googleBusinessProfileImage(source);
    const meta = await sharp(file).metadata();
    expect(meta.format).toBe("jpeg");
    expect(meta.width).toBe(GBP_IMAGE_WIDTH);
    expect(meta.height).toBe(GBP_IMAGE_HEIGHT);
    expect(file.length).toBeGreaterThan(10_000);
    expect(file.length).toBeLessThan(5 * 1024 * 1024);
  });
});
