/**
 * Logic for the free Google review link generator at
 * /free-google-review-link-generator. The tool runs entirely in the
 * browser: the visitor pastes their Google Place ID and gets back their
 * review link in Google's standard format, plus one ready-to-send ask
 * message with the link in it. No API key, no server calls.
 *
 * The ask message is the "By text" script from the Google Review Request
 * Pack (the paid product), word for word, with the pack's [your review
 * link] slot filled by the generated link and its [name] slot filled by
 * the optional customer name. When no name is given the pack's [name]
 * placeholder stays in the message, exactly as the pack prints it, so the
 * sender swaps in the customer's name before sending.
 *
 * Place ID validation is deliberately loose: a Place ID is one unbroken
 * URL-safe string, so the checks only reject the mistakes people actually
 * make, an empty box, pasted spaces, and characters that can never appear
 * in a Place ID. Anything that passes is treated as the visitor's ID.
 *
 * House style: no emojis, no em dashes, no "not just X" constructions.
 */

export const REVIEW_LINK_BASE =
  "https://search.google.com/local/writereview?placeid=";

/** The pack's "By text" ask script, with {name} and {link} slots. */
export const REVIEW_ASK_TEMPLATE =
  "Hi {name}, thanks for having us today. If you were happy with the work, a Google review helps us a lot. Here is the link, it takes about a minute: {link}";

/** Tidy a pasted Place ID: surrounding whitespace never belongs to it. */
export function normalizePlaceId(value: string): string {
  return value.trim();
}

/**
 * Loose Place ID check. Returns a plain-language problem when the value
 * cannot be a Place ID, or null when it passes: non-empty once trimmed,
 * no spaces anywhere in it, and only the URL-safe characters a Place ID
 * is made of (letters, numbers, dashes and underscores).
 */
export function validatePlaceId(value: string): string | null {
  const placeId = normalizePlaceId(value);
  if (!placeId) {
    return "Paste your Place ID in the box first. The steps below the tool show where to find it.";
  }
  if (/\s/.test(placeId)) {
    return "That has spaces in it. A Place ID is one unbroken string, so check the copy picked up the whole ID and nothing else.";
  }
  if (!/^[A-Za-z0-9_-]+$/.test(placeId)) {
    return "That does not look like a Place ID. A Place ID is one unbroken string of letters, numbers, dashes and underscores.";
  }
  return null;
}

/**
 * Build the review link for a Place ID in Google's standard format.
 * Returns an empty string when the ID fails validation, so the page can
 * show the validation message instead of a broken link.
 */
export function buildReviewLink(placeId: string): string {
  const id = normalizePlaceId(placeId);
  if (validatePlaceId(id)) return "";
  return `${REVIEW_LINK_BASE}${encodeURIComponent(id)}`;
}

/**
 * Build the pack's text-message ask with the review link inserted. The
 * optional customer name fills the pack's [name] slot; without one the
 * placeholder stays, ready for the sender to swap before sending.
 * Returns an empty string when the Place ID fails validation.
 */
export function buildReviewAskMessage(
  placeId: string,
  customerName?: string
): string {
  const link = buildReviewLink(placeId);
  if (!link) return "";
  const name =
    (customerName ?? "").trim().replace(/\s+/g, " ") || "[name]";
  return REVIEW_ASK_TEMPLATE.replace("{name}", name).replace(
    "{link}",
    link
  );
}
