import { describe, expect, it } from "vitest";
import { freeSampleAttributionLines } from "./freeSampleLead";

describe("free sample attribution", () => {
  it("records how-heard and sanitized UTMs", () => {
    expect(
      freeSampleAttributionLines({
        heardAbout: " YouTube ",
        campaign: {
          utm_source: "youtube",
          utm_medium: "organic",
          utm_campaign: "sample-reel",
          utm_content: "painters-pinned",
          utm_term: "<script>",
        },
      })
    ).toEqual([
      "How did you hear about us? YouTube",
      "utm_source: youtube",
      "utm_medium: organic",
      "utm_campaign: sample-reel",
      "utm_content: painters-pinned",
    ]);
  });

  it("omits empty attribution", () => {
    expect(freeSampleAttributionLines({ heardAbout: " " })).toEqual([]);
  });
});
