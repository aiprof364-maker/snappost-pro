import {
  appendCampaignParams,
  hasCampaignParams,
  mergeCampaignParams,
  parseStoredCampaign,
  readCampaignParams,
  serializeCampaignParams,
  type CampaignParams,
} from "@shared/campaignParams";

export const CAMPAIGN_STORAGE_KEY = "snappost-campaign";
export const CAMPAIGN_COOKIE = "snappost_utm";

type CampaignStorage = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
};

type CampaignCookie = {
  get: () => string | null;
  set: (value: string) => void;
};

let memory: CampaignParams = {};

/**
 * Remember utm_source, utm_medium, utm_campaign, utm_content, and utm_term.
 * The URL wins when it carries a campaign. A later page without one keeps it,
 * including through the access-link return on this browser.
 */
export function rememberCampaignParams(
  search: string,
  storage: CampaignStorage,
  cookie?: CampaignCookie
): CampaignParams {
  const incoming = readCampaignParams(search);
  let stored = parseStoredCampaign(storage.getItem(CAMPAIGN_STORAGE_KEY));
  if (!hasCampaignParams(stored)) {
    stored = parseStoredCampaign(cookie?.get());
  }
  const merged = mergeCampaignParams(stored, incoming);
  if (hasCampaignParams(incoming)) {
    const serialized = serializeCampaignParams(merged);
    storage.setItem(CAMPAIGN_STORAGE_KEY, serialized);
    cookie?.set(serialized);
  } else if (hasCampaignParams(merged) && !storage.getItem(CAMPAIGN_STORAGE_KEY)) {
    storage.setItem(CAMPAIGN_STORAGE_KEY, serializeCampaignParams(merged));
  }
  return merged;
}

function browserCookie(): CampaignCookie {
  return {
    get: () => {
      const row = document.cookie
        .split("; ")
        .find(part => part.startsWith(`${CAMPAIGN_COOKIE}=`));
      if (!row) return null;
      return decodeURIComponent(row.slice(CAMPAIGN_COOKIE.length + 1));
    },
    set: value => {
      const secure = window.location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `${CAMPAIGN_COOKIE}=${encodeURIComponent(value)}; Path=/; Max-Age=2592000; SameSite=Lax${secure}`;
    },
  };
}

/** Read the campaign from this URL, then from storage, without throwing. */
export function captureCampaignParams(): CampaignParams {
  if (typeof window === "undefined") return memory;
  try {
    const search = window.location?.search ?? "";
    memory = rememberCampaignParams(
      search,
      window.localStorage,
      browserCookie()
    );
    return memory;
  } catch {
    try {
      const incoming = readCampaignParams(window.location?.search ?? "");
      memory = mergeCampaignParams(memory, incoming);
    } catch {
      // Keep the campaign already held in memory.
    }
    return memory;
  }
}

/** Keep the campaign on a same-site path, such as the access-link return URL. */
export function withCampaignParams(path: string) {
  return appendCampaignParams(path, captureCampaignParams());
}
