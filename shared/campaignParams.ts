export const CAMPAIGN_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
] as const;

export type CampaignKey = (typeof CAMPAIGN_KEYS)[number];
export type CampaignParams = Partial<Record<CampaignKey, string>>;

const MAX_VALUE_LENGTH = 80;
const SAFE_VALUE = /^[A-Za-z0-9._~+\- ]+$/;

export function sanitizeCampaignValue(value: string | null | undefined) {
  if (!value) return null;
  const trimmed = value.trim().replace(/[\u0000-\u001f\u007f]/g, "");
  if (!trimmed || trimmed.length > MAX_VALUE_LENGTH) return null;
  if (!SAFE_VALUE.test(trimmed)) return null;
  return trimmed;
}

export function readCampaignParams(search: string): CampaignParams {
  const raw = search.startsWith("?") ? search.slice(1) : search;
  const params = new URLSearchParams(raw);
  const result: CampaignParams = {};
  for (const key of CAMPAIGN_KEYS) {
    const value = sanitizeCampaignValue(params.get(key));
    if (value) result[key] = value;
  }
  return result;
}

export function hasCampaignParams(params: CampaignParams) {
  return CAMPAIGN_KEYS.some(key => Boolean(params[key]));
}

/**
 * A fresh campaign link replaces the saved one.
 * A later visit with no campaign keeps the link that brought the person in.
 */
export function mergeCampaignParams(
  stored: CampaignParams,
  incoming: CampaignParams
): CampaignParams {
  if (hasCampaignParams(incoming)) return { ...incoming };
  return { ...stored };
}

export function serializeCampaignParams(params: CampaignParams) {
  const search = new URLSearchParams();
  for (const key of CAMPAIGN_KEYS) {
    const value = params[key];
    if (value) search.set(key, value);
  }
  return search.toString();
}

export function parseStoredCampaign(value: string | null | undefined) {
  if (!value) return {};
  return readCampaignParams(value);
}

/** Add saved campaign params to a same-site path. Leaves other query values alone. */
export function appendCampaignParams(path: string, params: CampaignParams) {
  if (!hasCampaignParams(params)) return path;
  if (!path.startsWith("/") || path.startsWith("//")) return path;

  const hashIndex = path.indexOf("#");
  const hash = hashIndex >= 0 ? path.slice(hashIndex) : "";
  const withoutHash = hashIndex >= 0 ? path.slice(0, hashIndex) : path;
  const queryIndex = withoutHash.indexOf("?");
  const pathname = queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash;
  const search = new URLSearchParams(
    queryIndex >= 0 ? withoutHash.slice(queryIndex + 1) : ""
  );
  for (const key of CAMPAIGN_KEYS) {
    const value = params[key];
    if (value) search.set(key, value);
  }
  const query = search.toString();
  return `${pathname}${query ? `?${query}` : ""}${hash}`;
}

/** GA4 campaign fields plus the original utm names, for the signup event itself. */
export function campaignEventParameters(params: CampaignParams) {
  const fields: Record<string, string> = {};
  if (params.utm_source) {
    fields.campaign_source = params.utm_source;
    fields.utm_source = params.utm_source;
  }
  if (params.utm_medium) {
    fields.campaign_medium = params.utm_medium;
    fields.utm_medium = params.utm_medium;
  }
  if (params.utm_campaign) {
    fields.campaign_name = params.utm_campaign;
    fields.utm_campaign = params.utm_campaign;
  }
  if (params.utm_content) {
    fields.campaign_content = params.utm_content;
    fields.utm_content = params.utm_content;
  }
  if (params.utm_term) {
    fields.campaign_term = params.utm_term;
    fields.utm_term = params.utm_term;
  }
  return fields;
}

/** Fields the Google tag uses for session campaign attribution. */
export function campaignTagFields(params: CampaignParams) {
  const fields: Record<string, string> = {};
  if (params.utm_source) fields.campaign_source = params.utm_source;
  if (params.utm_medium) fields.campaign_medium = params.utm_medium;
  if (params.utm_campaign) fields.campaign_name = params.utm_campaign;
  if (params.utm_content) fields.campaign_content = params.utm_content;
  if (params.utm_term) fields.campaign_term = params.utm_term;
  return fields;
}
