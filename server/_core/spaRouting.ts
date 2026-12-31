import { SITE_ORIGIN, normalizeTradePath } from "@shared/tradeLandingPages";

/**
 * Pages removed in PR #57 (21 Dec 2026). They must answer 410 Gone so Google
 * drops them from the index instead of treating the SPA shell as a soft-404
 * duplicate of the homepage.
 */
export const REMOVED_PAGE_PATHS: readonly string[] = [
  "/pawtrait",
  "/studio",
  "/staging",
  "/storybook",
  "/product-photos",
  "/tattoo",
  "/colouring",
  "/prints",
  "/guides/ai-pet-portrait-from-photo",
];

/**
 * Every route the client router (client/src/App.tsx) can render. The SPA
 * fallback serves the shell only for these paths; anything else is a real
 * 404. Keep this list in step with App.tsx and client/public/sitemap.xml —
 * API, OAuth, share-target and tracking-redirect routes are registered
 * before the fallback and never reach it.
 */
export const KNOWN_CLIENT_PATHS: readonly string[] = [
  "/",
  "/features",
  "/contractors",
  "/landscapers",
  "/hairdressers",
  "/food-trucks",
  "/realtors",
  "/cleaners",
  "/auto-detailers",
  "/pet-groomers",
  "/painters",
  "/salons",
  "/preview",
  "/pricing",
  "/dashboard",
  "/analytics",
  "/admin",
  "/admin/leads",
  "/contact",
  "/changelog",
  "/free-post",
  "/free-caption-generator",
  "/free-google-business-description-generator",
  "/free-google-review-link-generator",
  "/guides/what-to-post-on-facebook-after-every-job",
  "/guides/facebook-post-ideas-for-painters",
  "/guides/snap-post-pro-vs-buffer-canva-hootsuite",
  "/guides/snap-post-pro-vs-posthelp",
  "/guides/snap-post-pro-vs-meta-business-suite",
  "/free-samples",
  "/free-samples/tradie-quote-tracker",
  "/free-samples/airbnb-welcome-book",
  "/free-samples/adhd-planner",
  "/free-samples/chicken-egg-tracker",
  "/free-samples/cleaning-business-kit",
  "/free-samples/google-business-profile-kit",
  "/free-samples/salon-and-beauty-business-kit",
  "/meet-dave-and-paula",
  "/privacy",
  "/terms",
  "/data-deletion",
  "/delete-account",
  "/verify-email",
  "/login",
  "/404",
];

const REMOVED_PAGE_PATH_SET = new Set(REMOVED_PAGE_PATHS);
const KNOWN_CLIENT_PATH_SET = new Set(KNOWN_CLIENT_PATHS);

export type SpaPathDisposition = "gone" | "known" | "unknown";

/** Strip any query string and a single trailing slash (except for "/"). */
export function normalizeSpaPath(pathname: string) {
  return normalizeTradePath(pathname);
}

export function spaPathDisposition(pathname: string): SpaPathDisposition {
  const normalized = normalizeSpaPath(pathname);
  if (REMOVED_PAGE_PATH_SET.has(normalized)) return "gone";
  if (KNOWN_CLIENT_PATH_SET.has(normalized)) return "known";
  return "unknown";
}

/** Self-referencing canonical URL for a client route. */
export function canonicalUrlForSpaPath(pathname: string) {
  return `${SITE_ORIGIN}${normalizeSpaPath(pathname)}`;
}

const CANONICAL_TAG_PATTERN = /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i;

/**
 * Ensure the served shell carries exactly one self-referencing canonical
 * tag for the route. Trade/audience landing pages already inject their own
 * canonical (the same URL); this replaces it with the identical value or
 * inserts one before </head> when the template has none.
 */
export function withSpaCanonical(template: string, pathname: string) {
  const tag = `<link rel="canonical" href="${canonicalUrlForSpaPath(pathname)}" />`;
  if (CANONICAL_TAG_PATTERN.test(template)) {
    return template.replace(CANONICAL_TAG_PATTERN, tag);
  }
  if (template.includes("</head>")) {
    return template.replace("</head>", `${tag}</head>`);
  }
  return template;
}
