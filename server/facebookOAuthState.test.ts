import { describe, it, expect, beforeAll } from "vitest";
import {
  createFacebookOAuthState,
  verifyFacebookOAuthState,
  isAllowedFacebookOAuthOrigin,
} from "./facebookOAuthState";

beforeAll(() => {
  process.env.AUTH_SESSION_SECRET = "test-secret-for-oauth-state";
});

describe("facebookOAuthState", () => {
  it("round-trips a state for the user and origin that created it", () => {
    const state = createFacebookOAuthState(42, "https://snappostpro.com");
    expect(verifyFacebookOAuthState(state)).toEqual({
      userId: 42,
      origin: "https://snappostpro.com",
    });
  });

  it("rejects a tampered payload", () => {
    const state = createFacebookOAuthState(42, "https://snappostpro.com");
    const [, signature] = state.split(".");
    const forgedPayload = Buffer.from(
      JSON.stringify({ u: 7, o: "https://snappostpro.com", exp: Date.now() + 60000 }),
      "utf8",
    ).toString("base64url");
    expect(verifyFacebookOAuthState(`${forgedPayload}.${signature}`)).toBeNull();
  });

  it("rejects the old unsigned userId:origin format", () => {
    expect(verifyFacebookOAuthState("42:https://snappostpro.com")).toBeNull();
  });

  it("rejects a state carrying a foreign origin even when signed", () => {
    const state = createFacebookOAuthState(42, "https://evil.example.com");
    expect(verifyFacebookOAuthState(state)).toBeNull();
  });

  it("rejects garbage", () => {
    expect(verifyFacebookOAuthState("")).toBeNull();
    expect(verifyFacebookOAuthState("not-a-state")).toBeNull();
  });

  it("allows only the app's own origins", () => {
    expect(isAllowedFacebookOAuthOrigin("https://snappostpro.com")).toBe(true);
    expect(isAllowedFacebookOAuthOrigin("https://www.snappostpro.com")).toBe(true);
    expect(isAllowedFacebookOAuthOrigin("http://localhost:3000")).toBe(true);
    expect(isAllowedFacebookOAuthOrigin("http://snappostpro.com")).toBe(false);
    expect(isAllowedFacebookOAuthOrigin("https://snappostpro.com.evil.com")).toBe(false);
    expect(isAllowedFacebookOAuthOrigin("https://evil.example.com")).toBe(false);
  });
});
