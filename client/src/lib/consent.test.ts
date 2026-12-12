import React, { type ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const hooks = vi.hoisted(() => ({
  states: [] as unknown[],
  cursor: 0,
  mounted: false,
  effects: [] as Array<() => void | (() => void)>,
  cleanups: [] as Array<() => void>,
}));
vi.mock("react", async importOriginal => ({
  ...(await importOriginal<typeof import("react")>()),
  useState: (initial: unknown) => {
    const index = hooks.cursor++;
    if (!(index in hooks.states)) {
      hooks.states[index] = typeof initial === "function" ? initial() : initial;
    }
    return [
      hooks.states[index],
      (value: unknown) => {
        hooks.states[index] = value;
      },
    ];
  },
  useEffect: (effect: () => void | (() => void)) => {
    if (!hooks.mounted) hooks.effects.push(effect);
  },
}));
vi.mock("@/components/ui/button", () => ({ Button: "button" }));
vi.mock("wouter", () => ({ Link: "a" }));

const GA_KEY = "snappost-google-analytics-consent";
const META_KEY = "snappost-meta-pixel-consent";

function browser(
  options: {
    blockedLocal?: boolean;
    blockedCookies?: boolean;
    blockedSession?: boolean;
    silentCookies?: boolean;
    readOnlyLocal?: boolean;
    protocol?: string;
  } = {}
) {
  const local = new Map<string, string>();
  const session = new Map<string, string>();
  const cookies = new Map<string, string>();
  const cookieWrites: string[] = [];
  const scripts: Array<{
    src: string;
    dataset: Record<string, string>;
    load?: () => void;
  }> = [];
  const storage = (
    data: Map<string, string>,
    blocked: boolean,
    readOnly = false
  ) => ({
    getItem: vi.fn((key: string) => {
      if (blocked) throw new Error("Blocked storage");
      return data.get(key) ?? null;
    }),
    setItem: vi.fn((key: string, value: string) => {
      if (blocked || readOnly) throw new Error("Blocked storage");
      data.set(key, value);
    }),
    removeItem: vi.fn((key: string) => {
      if (blocked) throw new Error("Blocked storage");
      data.delete(key);
    }),
  });
  const win = Object.assign(new EventTarget(), {
    location: {
      protocol: options.protocol ?? "https:",
      pathname: "/",
      origin: "https://snappostpro.com",
    },
    localStorage: storage(local, !!options.blockedLocal, options.readOnlyLocal),
    sessionStorage: storage(session, !!options.blockedSession),
  });
  const doc = {
    title: "SnapPost Pro",
    get cookie() {
      if (options.blockedCookies) throw new Error("Blocked cookies");
      return [...cookies].map(([key, value]) => `${key}=${value}`).join("; ");
    },
    set cookie(value: string) {
      if (options.blockedCookies) throw new Error("Blocked cookies");
      cookieWrites.push(value);
      if (!options.silentCookies) {
        const [key, choice] = value.split(";")[0].split("=");
        cookies.set(key, choice);
      }
    },
    createElement: vi.fn(() => {
      const script = {
        src: "",
        dataset: {} as Record<string, string>,
        load: undefined as (() => void) | undefined,
        addEventListener: (name: string, callback: () => void) => {
          if (name === "load") script.load = callback;
        },
      };
      return script;
    }),
    head: {
      appendChild: vi.fn(script => {
        scripts.push(script);
      }),
    },
  };
  vi.stubGlobal("window", win);
  vi.stubGlobal("document", doc);
  vi.stubGlobal("React", React);
  return { local, session, cookies, cookieWrites, scripts, win, doc };
}

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("VITE_GA_MEASUREMENT_ID", "G-TEST123");
  hooks.states = [];
  hooks.cursor = 0;
  hooks.mounted = false;
  hooks.effects = [];
  hooks.cleanups = [];
});
afterEach(() => {
  hooks.cleanups.forEach(cleanup => cleanup());
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("consent preference storage", () => {
  it.each(["granted", "denied"] as const)(
    "migrates legacy %s keys and keeps the choice after a reload",
    async choice => {
      const b = browser();
      b.local.set(GA_KEY, choice);
      const storage = await import("./consentStorage");
      expect(storage.readConsentPreference(GA_KEY)).toBe(choice);
      expect(b.cookies.get(GA_KEY)).toBe(choice);
      expect(b.cookieWrites[0]).toContain(
        "Max-Age=31536000; Path=/; SameSite=Lax; Secure"
      );
      vi.resetModules();
      expect(
        (await import("./googleAnalytics")).hasGoogleAnalyticsChoice()
      ).toBe(true);
    }
  );

  it("rejects malformed preferences rather than treating them as saved consent", async () => {
    const b = browser();
    b.local.set(GA_KEY, "true");
    b.cookies.set(META_KEY, "allowed");
    const ga = await import("./googleAnalytics");
    const meta = await import("./metaPixel");
    expect(ga.hasGoogleAnalyticsChoice()).toBe(false);
    expect(ga.hasGoogleAnalyticsConsent()).toBe(false);
    expect(meta.hasMetaPixelChoice()).toBe(false);
    expect(meta.hasMetaPixelConsent()).toBe(false);
    expect(ga.setGoogleAnalyticsConsent("allowed" as never)).toBe(false);
    expect(b.scripts).toHaveLength(0);
  });

  it("persists denial via essential cookies when localStorage is blocked", async () => {
    const b = browser({ blockedLocal: true });
    const ga = await import("./googleAnalytics");
    const meta = await import("./metaPixel");
    expect(ga.setGoogleAnalyticsConsent("denied")).toBe(true);
    expect(meta.setMetaPixelConsent("denied")).toBe(true);
    expect(b.scripts).toHaveLength(1);
    expect(b.scripts[0].src).toContain("googletagmanager.com");
    vi.resetModules();
    const reloaded = await import("./googleAnalytics");
    expect(reloaded.hasGoogleAnalyticsChoice()).toBe(true);
    expect(reloaded.hasGoogleAnalyticsConsent()).toBe(false);
    expect(reloaded.trackGooglePageView()).toBe(true);
    expect((await import("./metaPixel")).hasMetaPixelChoice()).toBe(true);
    expect((await import("./metaPixel")).hasMetaPixelConsent()).toBe(false);
    expect(b.scripts).toHaveLength(1);
  });

  it("uses the latest denial instead of stale read-only localStorage grants", async () => {
    const b = browser({ readOnlyLocal: true });
    b.local.set(META_KEY, "granted");
    const meta = await import("./metaPixel");
    expect(meta.setMetaPixelConsent("denied")).toBe(true);
    vi.resetModules();
    expect((await import("./metaPixel")).hasMetaPixelConsent()).toBe(false);
  });

  it.each([{ blockedCookies: true }, { silentCookies: true }])(
    "uses page memory without claiming persistence when all writes are blocked: %j",
    async cookieMode => {
      browser({ blockedLocal: true, blockedSession: true, ...cookieMode });
      const ga = await import("./googleAnalytics");
      const meta = await import("./metaPixel");
      expect(ga.setGoogleAnalyticsConsent("denied")).toBe(false);
      expect(meta.setMetaPixelConsent("denied")).toBe(false);
      expect(ga.hasGoogleAnalyticsChoice()).toBe(true);
      expect(meta.hasMetaPixelChoice()).toBe(true);
      expect(meta.trackMetaEvent("Lead")).toBe(false);
      vi.resetModules();
      expect((await import("./metaPixel")).hasMetaPixelChoice()).toBe(false);
    }
  );

  it("omits Secure for a local HTTP preference cookie", async () => {
    const b = browser({ protocol: "http:" });
    const storage = await import("./consentStorage");
    storage.writeConsentPreference(GA_KEY, "denied");
    expect(b.cookieWrites[0]).not.toContain("Secure");
  });
});

describe("optional tracking consent gates", () => {
  it.each([undefined, "denied"] as const)(
    "measures every visit with Google Analytics and still withholds Meta (%s)",
    async choice => {
      const b = browser({ blockedSession: true });
      if (choice) {
        b.local.set(GA_KEY, choice);
        b.local.set(META_KEY, choice);
      }
      const ga = await import("./googleAnalytics");
      const meta = await import("./metaPixel");
      expect(ga.initializeGoogleAnalytics()).toBe(true);
      expect(ga.trackGooglePageView()).toBe(true);
      expect(
        ga.trackGoogleAnalyticsEvent("sign_up", { method: "magic_link" })
      ).toBe(true);
      expect(
        ga.trackGoogleAnalyticsEvent("free_preview_created", {
          source: "preview",
        })
      ).toBe(true);
      expect(meta.initializeMetaPixel()).toBe(false);
      expect(meta.trackMetaEvent("Lead")).toBe(false);
      expect(meta.trackMetaCustomEvent("test_event")).toBe(false);
      expect(b.scripts).toHaveLength(1);
      expect(b.scripts[0].src).toContain(
        "googletagmanager.com/gtag/js?id=G-TEST123"
      );
      expect(window.gtag).toEqual(expect.any(Function));
      expect(window.fbq).toBeUndefined();
      const commands = queuedCommands();
      expect(commands).toContainEqual([
        "consent",
        "default",
        { analytics_storage: "granted" },
      ]);
      expect(commands).toContainEqual([
        "config",
        "G-TEST123",
        { send_page_view: false },
      ]);
      expect(commands).toContainEqual([
        "event",
        "page_view",
        expect.objectContaining({
          page_path: "/",
          page_location: "https://snappostpro.com/",
        }),
      ]);
      expect(commands).toContainEqual([
        "event",
        "sign_up",
        { method: "magic_link" },
      ]);
      expect(commands).toContainEqual([
        "event",
        "free_preview_created",
        { source: "preview" },
      ]);
      expect(commands).not.toContainEqual([
        "consent",
        "default",
        { analytics_storage: "denied" },
      ]);
      expect(commands).not.toContainEqual([
        "consent",
        "update",
        { analytics_storage: "denied" },
      ]);
    }
  );

  it("keeps a campaign on later events without putting other query values in the page location", async () => {
    const b = browser();
    b.win.location.search =
      "?utm_source=youtube&utm_medium=video&utm_campaign=comments&token=secret";
    const ga = await import("./googleAnalytics");
    expect(ga.trackGooglePageView()).toBe(true);
    const views = queuedCommands().filter(entry => entry[1] === "page_view");
    expect(views[0]?.[2]).toEqual(
      expect.objectContaining({
        page_location: "https://snappostpro.com/",
        page_path: "/",
        campaign_source: "youtube",
        campaign_medium: "video",
        campaign_name: "comments",
        utm_source: "youtube",
      })
    );
    expect(JSON.stringify(views[0]?.[2])).not.toContain("secret");

    b.win.location.search = "";
    b.win.location.pathname = "/preview";
    expect(ga.trackGooglePageView()).toBe(true);
    expect(ga.trackGoogleAnalyticsEvent("sign_up", { method: "magic_link" })).toBe(
      true
    );
    expect(queuedCommands()).toContainEqual([
      "event",
      "sign_up",
      expect.objectContaining({
        method: "magic_link",
        utm_source: "youtube",
        utm_campaign: "comments",
        campaign_name: "comments",
      }),
    ]);
  });

  it("sends another page view when the SPA path changes and skips a repeat of the same path", async () => {
    const b = browser();
    const ga = await import("./googleAnalytics");
    expect(ga.trackGooglePageView()).toBe(true);
    expect(ga.trackGooglePageView()).toBe(true);
    const samePath = queuedCommands().filter(entry => entry[1] === "page_view");
    expect(samePath).toHaveLength(1);
    b.win.location.pathname = "/pricing";
    expect(ga.trackGooglePageView()).toBe(true);
    const views = queuedCommands().filter(entry => entry[1] === "page_view");
    expect(views).toEqual([
      [
        "event",
        "page_view",
        expect.objectContaining({
          page_path: "/",
          page_location: "https://snappostpro.com/",
        }),
      ],
      [
        "event",
        "page_view",
        expect.objectContaining({
          page_path: "/pricing",
          page_location: "https://snappostpro.com/pricing",
        }),
      ],
    ]);
  });

  it("queues Meta revoke before init, revokes immediately on withdrawal, and guards delayed load", async () => {
    const b = browser();
    const meta = await import("./metaPixel");
    meta.setMetaPixelConsent("granted");
    expect(b.scripts).toHaveLength(1);
    expect(window.fbq?.queue.slice(0, 3)).toEqual([
      ["consent", "revoke"],
      ["init", meta.META_PIXEL_ID],
      ["track", "PageView"],
    ]);
    meta.setMetaPixelConsent("denied");
    expect(window.fbq?.queue.at(-1)).toEqual(["consent", "revoke"]);
    const length = window.fbq!.queue.length;
    b.scripts[0].load?.();
    expect(window.fbq?.queue).toHaveLength(length);
    expect(meta.trackMetaEvent("Lead")).toBe(false);
    expect(window.fbq?.queue).toHaveLength(length);
    meta.setMetaPixelConsent("granted");
    expect(window.fbq?.queue).toContainEqual(["consent", "grant"]);
    expect(b.scripts).toHaveLength(1);
    expect(window.fbq?.queue.filter(call => call[0] === "init")).toHaveLength(
      1
    );
  });

  it("grants Meta on load only while consent remains affirmative", async () => {
    const b = browser();
    const meta = await import("./metaPixel");
    meta.setMetaPixelConsent("granted");
    b.scripts[0].load?.();
    expect(window.fbq?.queue.at(-1)).toEqual(["consent", "grant"]);
  });

  it("does not queue an early Meta grant for pending events while the script is loading", async () => {
    const b = browser();
    const meta = await import("./metaPixel");
    expect(meta.trackMetaEvent("CompleteRegistration")).toBe(false);
    meta.setMetaPixelConsent("granted");
    expect(meta.trackMetaEvent("Lead")).toBe(true);
    expect(window.fbq?.queue).not.toContainEqual(["consent", "grant"]);
    meta.setMetaPixelConsent("denied");
    b.scripts[0].load?.();
    expect(window.fbq?.queue).not.toContainEqual(["consent", "grant"]);
    expect(window.fbq?.queue.at(-1)).toEqual(["consent", "revoke"]);
  });

  it("revokes an already loaded Meta function immediately and resumes on re-grant", async () => {
    browser();
    const calls = vi.fn();
    window.fbq = Object.assign(calls, { queue: [] });
    const meta = await import("./metaPixel");
    meta.setMetaPixelConsent("granted");
    meta.setMetaPixelConsent("denied");
    expect(calls).toHaveBeenLastCalledWith("consent", "revoke");
    const count = calls.mock.calls.length;
    expect(meta.trackMetaEvent("Lead")).toBe(false);
    expect(calls).toHaveBeenCalledTimes(count);
    meta.setMetaPixelConsent("granted");
    expect(calls).toHaveBeenCalledWith("consent", "grant");
    expect(calls.mock.calls.filter(call => call[0] === "init")).toHaveLength(1);
  });

  it("keeps GA independent of Meta and keeps measuring after a denial", async () => {
    const b = browser();
    const ga = await import("./googleAnalytics");
    const meta = await import("./metaPixel");
    expect(ga.trackGooglePageView()).toBe(true);
    expect(b.scripts).toHaveLength(1);
    expect(b.scripts[0].src).toContain("googletagmanager.com");
    expect(meta.hasMetaPixelConsent()).toBe(false);
    expect(window.fbq).toBeUndefined();
    expect(ga.setGoogleAnalyticsConsent("denied")).toBe(true);
    b.win.location.pathname = "/preview";
    expect(ga.trackGooglePageView()).toBe(true);
    expect(
      ga.trackGoogleAnalyticsEvent("sign_up", { method: "magic_link" })
    ).toBe(true);
    expect(b.scripts).toHaveLength(1);
    const commands = queuedCommands();
    expect(commands).not.toContainEqual([
      "consent",
      "update",
      { analytics_storage: "denied" },
    ]);
    expect(commands).toContainEqual([
      "event",
      "page_view",
      expect.objectContaining({ page_path: "/preview" }),
    ]);
    expect(commands).toContainEqual([
      "event",
      "sign_up",
      { method: "magic_link" },
    ]);
  });

  it("notifies the banner after privacy-page setters", async () => {
    const b = browser();
    const updated = vi.fn();
    b.win.addEventListener("snappost-consent-updated", updated);
    (await import("./googleAnalytics")).setGoogleAnalyticsConsent("denied");
    (await import("./metaPixel")).setMetaPixelConsent("denied");
    expect(updated).toHaveBeenCalledTimes(2);
  });
});

type Node = ReactElement<Record<string, any>>;
function nodes(tree: unknown): Node[] {
  if (Array.isArray(tree)) return tree.flatMap(nodes);
  if (!React.isValidElement(tree)) return [];
  const element = tree as Node;
  return [element, ...nodes(element.props.children)];
}
function text(tree: unknown): string {
  if (Array.isArray(tree)) return tree.map(text).join("");
  if (React.isValidElement(tree)) return text((tree as Node).props.children);
  return typeof tree === "string" ? tree : "";
}
async function notice() {
  const CookieConsent = (await import("../components/CookieConsent")).default;
  const render = () => {
    hooks.cursor = 0;
    const tree = CookieConsent();
    const effects = hooks.effects.splice(0);
    hooks.mounted = true;
    effects.forEach(effect => {
      const cleanup = effect();
      if (cleanup) hooks.cleanups.push(cleanup);
    });
    return tree;
  };
  render();
  return render;
}
function queuedCommands() {
  return (window.dataLayer ?? []).flatMap(entry => {
    if (
      entry &&
      typeof entry === "object" &&
      "length" in entry &&
      typeof (entry as { 0?: unknown })[0] === "string"
    ) {
      return [Array.from(entry as ArrayLike<unknown>)];
    }
    return [];
  });
}

function button(tree: unknown, name: string) {
  const found = nodes(tree).find(
    node => node.type === "button" && text(node.props.children) === name
  );
  if (!found) throw new Error(`Button not found: ${name}`);
  return found;
}

describe("compact cookie notice", () => {
  it("offers equally prominent default actions with non-modal accessible labeling", async () => {
    browser();
    const render = await notice();
    const tree = render();
    expect(tree?.type).toBe("aside");
    expect(tree?.props["aria-label"]).toBe("Cookie preferences");
    expect(tree?.props["aria-modal"]).toBeUndefined();
    expect(String(tree?.props.className)).toContain("top-0");
    expect(String(tree?.props.className)).not.toContain("bottom-");
    expect(text(tree)).toContain("--cookie-offset");
    expect(text(tree)).toContain(
      "Google Analytics measures site visits for every visitor. Optional advertising cookies are separate. You can decline those and still use SnapPost Pro."
    );
    expect(button(tree, "Decline advertising").props.variant).toBe(
      button(tree, "Allow advertising").props.variant
    );
    expect(button(tree, "Customize")).toBeDefined();
    expect(nodes(tree).filter(node => node.type === "input")).toHaveLength(0);
  });

  it.each(["Decline advertising", "Allow advertising", "close"])(
    "saves advertising using %s, keeps Analytics measuring, and stays hidden after remount",
    async action => {
      const b = browser();
      const render = await notice();
      const tree = render();
      if (action === "close") {
        nodes(tree)
          .find(
            node =>
              node.props["aria-label"] ===
              "Decline advertising cookies and close"
          )!
          .props.onClick();
      } else {
        button(tree, action).props.onClick();
      }
      expect(render()).toBeNull();
      const choice = action === "Allow advertising" ? "granted" : "denied";
      expect(b.local.get(META_KEY)).toBe(choice);
      expect(b.local.get(GA_KEY)).toBeUndefined();
      const ga = await import("./googleAnalytics");
      b.win.location.pathname = "/features";
      expect(ga.trackGooglePageView()).toBe(true);
      expect(ga.trackGoogleAnalyticsEvent("generate_lead")).toBe(true);
      expect(
        b.scripts.some(script => script.src.includes("googletagmanager.com"))
      ).toBe(true);
      expect(
        b.scripts.some(script => script.src.includes("facebook.net"))
      ).toBe(choice === "granted");
      // Simulate a new mount/navigation; saved choices prevent a fresh prompt.
      hooks.states = [];
      hooks.mounted = false;
      expect((await notice())()).toBeNull();
    }
  );

  it("customizes advertising from off, saves that choice, and syncs reopening and external changes", async () => {
    const b = browser();
    const render = await notice();
    button(render(), "Customize").props.onClick();
    const inputs = nodes(render()).filter(node => node.type === "input");
    expect(inputs.map(input => input.props.checked)).toEqual([false]);
    inputs[0].props.onChange({ target: { checked: true } });
    button(render(), "Save choices").props.onClick();
    expect(render()).toBeNull();
    expect(b.local.get(META_KEY)).toBe("granted");
    expect(b.local.get(GA_KEY)).toBeUndefined();
    b.win.dispatchEvent(new Event("snappost-open-cookie-settings"));
    expect(
      nodes(render())
        .filter(node => node.type === "input")
        .map(input => input.props.checked)
    ).toEqual([true]);
    (await import("./metaPixel")).setMetaPixelConsent("denied");
    expect(render()).toBeNull();
    b.win.dispatchEvent(new Event("snappost-open-cookie-settings"));
    expect(
      nodes(render())
        .filter(node => node.type === "input")
        .map(input => input.props.checked)
    ).toEqual([false]);
    expect(
      (await import("./googleAnalytics")).trackGoogleAnalyticsEvent("sign_up")
    ).toBe(true);
  });

  it("stays dismissed during the current page when all preference storage is blocked", async () => {
    browser({ blockedLocal: true, blockedCookies: true });
    const render = await notice();
    button(render(), "Decline advertising").props.onClick();
    expect(render()).toBeNull();
    hooks.states = [];
    hooks.mounted = false;
    expect((await notice())()).toBeNull();
  });
});
