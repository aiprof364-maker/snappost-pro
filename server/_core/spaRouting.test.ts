import { describe, expect, it } from "vitest";
import {
  KNOWN_CLIENT_PATHS,
  REMOVED_PAGE_PATHS,
  canonicalUrlForSpaPath,
  spaPathDisposition,
  withSpaCanonical,
} from "./spaRouting";

describe("spaPathDisposition", () => {
  it("marks every page removed in PR #57 as gone", () => {
    expect(REMOVED_PAGE_PATHS).toHaveLength(9);
    for (const removedPath of REMOVED_PAGE_PATHS) {
      expect(spaPathDisposition(removedPath), removedPath).toBe("gone");
    }
  });

  it("marks removed pages as gone with a trailing slash or query string", () => {
    expect(spaPathDisposition("/pawtrait/")).toBe("gone");
    expect(spaPathDisposition("/prints?utm_source=facebook")).toBe("gone");
  });

  it("knows every sitemap and app route", () => {
    for (const knownPath of KNOWN_CLIENT_PATHS) {
      expect(spaPathDisposition(knownPath), knownPath).toBe("known");
    }
    // App/auth routes that must keep serving the shell while logged in.
    expect(spaPathDisposition("/dashboard")).toBe("known");
    expect(spaPathDisposition("/login")).toBe("known");
    expect(spaPathDisposition("/admin/leads")).toBe("known");
    expect(spaPathDisposition("/verify-email")).toBe("known");
  });

  it("marks nonsense and unlisted paths as unknown", () => {
    expect(spaPathDisposition("/does-not-exist-xyz123")).toBe("unknown");
    expect(spaPathDisposition("/guides")).toBe("unknown");
    expect(spaPathDisposition("/pawtrait/extra")).toBe("unknown");
  });
});

describe("canonicalUrlForSpaPath", () => {
  it("builds self-referencing canonical URLs", () => {
    expect(canonicalUrlForSpaPath("/")).toBe("https://snappostpro.com/");
    expect(canonicalUrlForSpaPath("/free-post")).toBe(
      "https://snappostpro.com/free-post"
    );
    expect(canonicalUrlForSpaPath("/free-post/")).toBe(
      "https://snappostpro.com/free-post"
    );
  });
});

describe("withSpaCanonical", () => {
  const shell =
    '<!doctype html><html><head><title>SnapPost Pro</title></head><body></body></html>';

  it("inserts a canonical tag before </head> when none exists", () => {
    const html = withSpaCanonical(shell, "/pricing");
    expect(html).toContain(
      '<link rel="canonical" href="https://snappostpro.com/pricing" /></head>'
    );
    expect(html.match(/rel="canonical"/g)).toHaveLength(1);
  });

  it("replaces an existing canonical instead of duplicating it", () => {
    const withOld = shell.replace(
      "</head>",
      '<link rel="canonical" href="https://snappostpro.com/old" /></head>'
    );
    const html = withSpaCanonical(withOld, "/landscapers");
    expect(html).toContain(
      '<link rel="canonical" href="https://snappostpro.com/landscapers" />'
    );
    expect(html.match(/rel="canonical"/g)).toHaveLength(1);
  });

  it("leaves a head-less template untouched", () => {
    const bare = "<!doctype html><title>SnapPost Pro</title>";
    expect(withSpaCanonical(bare, "/")).toBe(bare);
  });
});
