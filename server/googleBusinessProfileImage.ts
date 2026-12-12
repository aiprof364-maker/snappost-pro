import sharp from "sharp";
import { GBP_IMAGE_HEIGHT, GBP_IMAGE_WIDTH } from "@shared/googleBusinessProfile";

/** Letterbox a post photo to the 1200 by 900 JPEG Google recommends for an update. */
export async function googleBusinessProfileImage(input: Buffer) {
  return sharp(input)
    .rotate()
    .resize(GBP_IMAGE_WIDTH, GBP_IMAGE_HEIGHT, {
      fit: "contain",
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    })
    .jpeg({ quality: 85 })
    .toBuffer();
}
