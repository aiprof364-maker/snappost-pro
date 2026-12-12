import { describe, expect, it } from "vitest";
import {
  CAMPAIGN_STORAGE_KEY,
  rememberCampaignParams,
} from "./campaignParams";

function memoryStorage(initial = "") {
  let value = initial;
  return {
    getItem: (key: string) => (key === CAMPAIGN_STORAGE_KEY ? value || null : null),
    setItem: (key: string, next: string) => {
      if (key === CAMPAIGN_STORAGE_KEY) value = next;
    },
    read: () => value,
  };
}

describe("rememberCampaignParams", () => {
  it("stores a campaign from the URL and reuses it after the param is gone", () => {
    const storage = memoryStorage();
    let cookie = "";
    const jar = {
      get: () => cookie,
      set: (value: string) => {
        cookie = value;
      },
    };
    expect(
      rememberCampaignParams(
        "?utm_source=youtube&utm_medium=video&utm_campaign=comments&preview=secret",
        storage,
        jar
      )
    ).toEqual({
      utm_source: "youtube",
      utm_medium: "video",
      utm_campaign: "comments",
    });
    expect(rememberCampaignParams("", storage, jar)).toEqual({
      utm_source: "youtube",
      utm_medium: "video",
      utm_campaign: "comments",
    });
    expect(cookie).toContain("utm_source=youtube");
    expect(cookie).not.toContain("secret");
  });

  it("replaces the saved campaign when a new one arrives", () => {
    const storage = memoryStorage(
      "utm_source=facebook&utm_medium=social&utm_campaign=old"
    );
    expect(
      rememberCampaignParams("?utm_source=instagram&utm_campaign=comments", storage)
    ).toEqual({
      utm_source: "instagram",
      utm_campaign: "comments",
    });
  });
});
