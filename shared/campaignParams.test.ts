import { describe, expect, it } from "vitest";
import {
  appendCampaignParams,
  campaignEventParameters,
  mergeCampaignParams,
  readCampaignParams,
  serializeCampaignParams,
} from "./campaignParams";

describe("campaign params", () => {
  it("reads the campaign fields and drops tokens, markup, and oversized values", () => {
    const params = readCampaignParams(
      "?utm_source=youtube&utm_medium=video&utm_campaign=comments&utm_content=reply&token=secret&utm_term=<script>"
    );
    expect(params).toEqual({
      utm_source: "youtube",
      utm_medium: "video",
      utm_campaign: "comments",
      utm_content: "reply",
    });
    expect(serializeCampaignParams(params)).toBe(
      "utm_source=youtube&utm_medium=video&utm_campaign=comments&utm_content=reply"
    );
  });

  it("keeps the campaign that arrived and ignores a later visit with none", () => {
    const saved = readCampaignParams("?utm_source=facebook&utm_campaign=comments");
    expect(mergeCampaignParams(saved, {})).toEqual(saved);
    expect(
      mergeCampaignParams(saved, readCampaignParams("?utm_source=instagram"))
    ).toEqual({ utm_source: "instagram" });
  });

  it("adds the campaign to a same-site return path without dropping the preview token", () => {
    const params = readCampaignParams(
      "?utm_source=YouTube&utm_medium=social&utm_campaign=comments"
    );
    expect(
      appendCampaignParams("/preview?token=abc123&landing=painters", params)
    ).toBe(
      "/preview?token=abc123&landing=painters&utm_source=YouTube&utm_medium=social&utm_campaign=comments"
    );
    expect(appendCampaignParams("https://evil.example/next", params)).toBe(
      "https://evil.example/next"
    );
    expect(appendCampaignParams("//evil.example/next", params)).toBe(
      "//evil.example/next"
    );
  });

  it("maps the saved campaign onto the signup event", () => {
    expect(
      campaignEventParameters({
        utm_source: "instagram",
        utm_medium: "social",
        utm_campaign: "comments",
      })
    ).toEqual({
      campaign_source: "instagram",
      utm_source: "instagram",
      campaign_medium: "social",
      utm_medium: "social",
      campaign_name: "comments",
      utm_campaign: "comments",
    });
  });
});
