import sharp from "sharp";
import { describe, expect, it } from "vitest";
import {
  WATERMARK_TEXT,
  compositeSnapPostMark,
  layoutSnapPostMark,
  photoFitsSnapPostMark,
  renderSnapPostMarkOverlay,
  WATERMARK_WIDTH_RATIO,
} from "./snapPostMark";

describe("Made with SnapPost watermark", () => {
  it("uses the free-plan credit line", () => {
    expect(WATERMARK_TEXT).toBe("Made with SnapPost");
  });

  it("draws a small dark pill in the bottom-left and leaves the logo corner clear", async () => {
    const overlay = await renderSnapPostMarkOverlay(800, 600);
    expect(overlay).not.toBeNull();
    const photo = await sharp({
      create: { width: 800, height: 600, channels: 3, background: "#ffffff" },
    })
      .jpeg()
      .toBuffer();
    const marked = await compositeSnapPostMark(photo);
    expect(marked).not.toBeNull();
    const { data, info } = await sharp(marked!)
      .raw()
      .toBuffer({ resolveWithObject: true });
    const pixel = (x: number, y: number) => {
      const offset = (y * info.width + x) * info.channels;
      return [data[offset], data[offset + 1], data[offset + 2]] as const;
    };
    const pill = bounds(data, info, (red, green, blue) => {
      return red < 140 && green < 140 && blue < 170 && blue >= red;
    });
    expect(pill).not.toBeNull();
    expect(pill!.minY).toBeGreaterThan(info.height * 0.75);
    expect(pill!.maxX).toBeLessThan(info.width * 0.7);
    expect(pill!.maxY - pill!.minY).toBeGreaterThan(info.height * 0.05);
    expect(pill!.maxY - pill!.minY).toBeLessThan(info.height * 0.2);
    expect(pill!.minY).toBeGreaterThan(info.height * 0.5);

    const letters = lightLetterStats(
      data,
      info,
      pill!.minX + 16,
      pill!.minY,
      pill!.maxX - 4,
      pill!.maxY + 1
    );
    expect(letters.light).toBeGreaterThan(40);
    expect(letters.inkColumns).toBeGreaterThan(40);
    expect(letters.uniqueColumnHeights).toBeGreaterThan(4);

    const center = pixel(400, 300);
    expect(center[0]).toBeGreaterThan(245);
    const lowerRight = pixel(770, 570);
    expect(lowerRight[0]).toBeGreaterThan(245);
  });

  it("scales the pill with image width, including portrait and landscape", () => {
    const small = layoutSnapPostMark(640, 640);
    const large = layoutSnapPostMark(1280, 1280);
    const landscape = layoutSnapPostMark(1080, 608);
    const portrait = layoutSnapPostMark(1080, 1920);
    const square = layoutSnapPostMark(1080, 1080);
    expect(small).not.toBeNull();
    expect(large).not.toBeNull();
    expect(small!.pillHeight).toBe(Math.round(640 * WATERMARK_WIDTH_RATIO));
    expect(large!.pillHeight).toBe(Math.round(1280 * WATERMARK_WIDTH_RATIO));
    expect(large!.pillHeight / small!.pillHeight).toBeGreaterThan(1.9);
    expect(large!.pillHeight / small!.pillHeight).toBeLessThan(2.1);
    expect(large!.fontSize).toBeGreaterThan(small!.fontSize * 1.8);
    expect(large!.padX).toBeGreaterThan(small!.padX * 1.8);
    expect(large!.logoSize).toBeGreaterThan(small!.logoSize * 1.8);
    expect(large!.left).toBeGreaterThan(small!.left);
    expect(landscape!.pillHeight).toBe(square!.pillHeight);
    expect(portrait!.pillHeight).toBe(square!.pillHeight);
    expect(landscape!.fontSize).toBe(square!.fontSize);
    expect(portrait!.logoSize).toBe(square!.logoSize);
    expect(landscape!.top).toBeGreaterThan(608 * 0.7);
    expect(portrait!.top).toBeGreaterThan(1920 * 0.85);
  });

  it("puts the pill in the opposite bottom corner when asked", () => {
    const right = layoutSnapPostMark(1000, 800, { corner: "bottom-right" });
    const left = layoutSnapPostMark(1000, 800, { corner: "bottom-left" });
    expect(right).not.toBeNull();
    expect(left).not.toBeNull();
    expect(right!.left).toBeGreaterThanOrEqual(left!.left + left!.pillWidth);
    expect(right!.pillHeight).toBe(left!.pillHeight);
  });

  it("keeps the white lettering readable on a dark photo", async () => {
    const photo = await sharp({
      create: { width: 800, height: 600, channels: 3, background: "#111111" },
    })
      .jpeg()
      .toBuffer();
    const marked = await compositeSnapPostMark(photo);
    expect(marked).not.toBeNull();
    const { data, info } = await sharp(marked!)
      .raw()
      .toBuffer({ resolveWithObject: true });
    const letters = lightLetterStats(
      data,
      info,
      10,
      info.height - 70,
      420,
      info.height - 4
    );
    expect(letters.light).toBeGreaterThan(30);
    const centerIndex = (300 * info.width + 400) * info.channels;
    expect(data[centerIndex]).toBeLessThan(40);
  });

  it("skips photos that are too small to hold a readable mark", async () => {
    expect(await renderSnapPostMarkOverlay(40, 20)).toBeNull();
    const tiny = await sharp({
      create: { width: 40, height: 20, channels: 3, background: "#ffffff" },
    })
      .jpeg()
      .toBuffer();
    expect(await compositeSnapPostMark(tiny)).toBeNull();
    expect(await photoFitsSnapPostMark(tiny)).toBe(false);
  });
});

function bounds(
  data: Buffer,
  info: { width: number; height: number; channels: number },
  match: (red: number, green: number, blue: number) => boolean
) {
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = -1;
  let maxY = -1;
  let count = 0;
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const index = (y * info.width + x) * info.channels;
      if (!match(data[index], data[index + 1], data[index + 2])) continue;
      count += 1;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  return count === 0 ? null : { minX, minY, maxX, maxY, count };
}

function lightLetterStats(
  data: Buffer,
  info: { width: number; channels: number },
  x0: number,
  y0: number,
  x1: number,
  y1: number
) {
  const heights: number[] = [];
  let light = 0;
  for (let x = x0; x < x1; x++) {
    let column = 0;
    for (let y = y0; y < y1; y++) {
      const index = (y * info.width + x) * info.channels;
      if (data[index] > 210 && data[index + 1] > 210 && data[index + 2] > 210) {
        column += 1;
      }
    }
    heights.push(column);
    light += column;
  }
  const ink = heights.filter(height => height > 0);
  return {
    light,
    inkColumns: ink.length,
    uniqueColumnHeights: new Set(ink).size,
  };
}
