/**
 * Google Business Profile update (local post) limits.
 * The summary field accepts 1,500 characters.
 * A 1200 by 900 JPEG is the size Google recommends for an update photo,
 * and it is inside the JPG files Google accepts (at least 400 by 300, under 5 MB).
 */
export const GBP_UPDATE_TEXT_LIMIT = 1500;
export const GBP_IMAGE_WIDTH = 1200;
export const GBP_IMAGE_HEIGHT = 900;

/** Caption for a Google Business Profile update: no hashtags, within the text limit. */
export function googleBusinessProfileText(caption: string) {
  const withoutHashtags = caption
    .replace(/(^|\s)#[A-Za-z0-9_]+/g, "$1")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  if (withoutHashtags.length <= GBP_UPDATE_TEXT_LIMIT) return withoutHashtags;
  const sliced = withoutHashtags.slice(0, GBP_UPDATE_TEXT_LIMIT);
  const lastSpace = sliced.lastIndexOf(" ");
  const cut =
    lastSpace > GBP_UPDATE_TEXT_LIMIT - 80 ? sliced.slice(0, lastSpace) : sliced;
  return cut.trimEnd();
}
