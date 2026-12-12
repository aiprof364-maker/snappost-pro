import { campaignEventParameters, campaignTagFields } from "@shared/campaignParams";
import { captureCampaignParams } from "./campaignParams";
import {
  GOOGLE_CONSENT_KEY,
  isConsentChoice,
  notifyConsentUpdated,
  readConsentPreference,
  writeConsentPreference,
  type ConsentChoice,
} from "./consentStorage";

const MEASUREMENT_ID = (import.meta.env.VITE_GA_MEASUREMENT_ID ?? "").trim();

type GoogleAnalyticsEventParameters = Record<string, string | number | boolean>;
type GtagFunction = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: GtagFunction;
  }
}

let initialized = false;
let lastTrackedPagePath: string | null = null;

function canUseBrowserStorage() {
  return typeof window !== "undefined" && typeof document !== "undefined";
}

function hasMeasurementId() {
  return /^G-[A-Z0-9]+$/i.test(MEASUREMENT_ID);
}

function gtag(...args: unknown[]) {
  window.gtag?.(...args);
}

function installGoogleTag() {
  if (!canUseBrowserStorage() || window.gtag) return;

  window.dataLayer = window.dataLayer ?? [];
  // gtag.js only executes commands queued as an Arguments object. Pushing a
  // plain array makes the script load and then drop every page view and event.
  window.gtag = function gtag() {
    window.dataLayer?.push(arguments);
  };

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(MEASUREMENT_ID)}`;
  script.dataset.googleAnalyticsMeasurementId = MEASUREMENT_ID;
  document.head.appendChild(script);
}

function currentPagePath() {
  return window.location.pathname || "/";
}

/**
 * Events worth starring as key events in GA4 Admin.
 * The Google tag cannot mark a custom event as a key event. `purchase` is a
 * key event by default, and `begin_checkout` is marked when the property is
 * linked to Google Ads. The other names are the funnel events to star.
 */
export const GOOGLE_KEY_EVENT_NAMES = [
  "sign_up_start",
  "sign_up",
  "free_preview_created",
  "begin_checkout",
  "subscribe",
  "purchase",
] as const;

function campaignParameters() {
  const params = captureCampaignParams();
  const tagFields = campaignTagFields(params);
  if (Object.keys(tagFields).length > 0) gtag("set", tagFields);
  return campaignEventParameters(params);
}

/**
 * Whether a stored Analytics preference is an explicit allow.
 * Visits are measured without this choice.
 */
export function hasGoogleAnalyticsConsent() {
  return (
    canUseBrowserStorage() &&
    readConsentPreference(GOOGLE_CONSENT_KEY) === "granted"
  );
}

/** Whether the visitor has saved an Analytics preference. */
export function hasGoogleAnalyticsChoice() {
  return (
    canUseBrowserStorage() && readConsentPreference(GOOGLE_CONSENT_KEY) !== null
  );
}

/**
 * Persist a legacy Analytics preference. Measurement does not wait for it,
 * and a denial does not stop page views or events.
 */
export function setGoogleAnalyticsConsent(choice: ConsentChoice) {
  if (!canUseBrowserStorage() || !isConsentChoice(choice)) return false;

  const persisted = writeConsentPreference(GOOGLE_CONSENT_KEY, choice);
  initializeGoogleAnalytics();
  notifyConsentUpdated();
  return persisted;
}

/**
 * Load Google Analytics on first use for every visitor.
 * The US site does not require an opt-in, so the tag is not held behind
 * consent mode. A stored denial is ignored and does not block hits.
 */
export function initializeGoogleAnalytics() {
  if (!canUseBrowserStorage() || !hasMeasurementId()) return false;
  if (initialized) return true;

  installGoogleTag();
  // Grant measurement before config so hits are not held for a banner choice.
  gtag("consent", "default", { analytics_storage: "granted" });
  gtag("js", new Date());
  gtag("config", MEASUREMENT_ID, { send_page_view: false });
  initialized = true;
  trackGooglePageView();
  return true;
}

/** Track a SPA page view without exposing URL query values such as preview tokens. */
export function trackGooglePageView() {
  if (!initializeGoogleAnalytics()) return false;

  const pagePath = currentPagePath();
  if (pagePath === lastTrackedPagePath) return true;

  lastTrackedPagePath = pagePath;
  const campaign = campaignParameters();
  gtag("event", "page_view", {
    page_location: `${window.location.origin}${pagePath}`,
    page_path: pagePath,
    page_title: document.title,
    ...campaign,
  });
  return true;
}

/** Track non-identifying product and marketing funnel events for every visitor. */
export function trackGoogleAnalyticsEvent(
  eventName: string,
  parameters?: GoogleAnalyticsEventParameters
) {
  if (!initializeGoogleAnalytics()) return false;
  const campaign = campaignParameters();
  const payload = { ...campaign, ...parameters };
  gtag(
    "event",
    eventName,
    Object.keys(payload).length > 0 ? payload : parameters
  );
  return true;
}
