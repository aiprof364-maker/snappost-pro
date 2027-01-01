import { createHmac, randomBytes, timingSafeEqual } from "crypto";

/**
 * Signed OAuth state for the Facebook connect flow.
 *
 * The state value binds the connect attempt to the signed-in user who
 * started it, carries the redirect origin, and expires after 10 minutes.
 * The callback verifies the signature and that the state's user matches
 * the session user before attaching any Facebook account, which stops a
 * third party from tricking a signed-in user into connecting the third
 * party's Facebook account (connect CSRF) or from steering the
 * post-connect redirect to an arbitrary origin.
 */

const STATE_TTL_MS = 10 * 60 * 1000;

function stateSecret() {
  const secret =
    process.env.FACEBOOK_OAUTH_STATE_SECRET ||
    process.env.AUTH_SESSION_SECRET ||
    process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("Facebook OAuth state signing secret is not configured.");
  }

  return secret;
}

function sign(payload: string) {
  return createHmac("sha256", stateSecret()).update(payload).digest("base64url");
}

/** Only the app's own origins may start or finish a Facebook connection. */
export function isAllowedFacebookOAuthOrigin(origin: string): boolean {
  try {
    const url = new URL(origin);
    if (url.hostname === "snappostpro.com" || url.hostname === "www.snappostpro.com") {
      return url.protocol === "https:";
    }
    if (url.hostname === "localhost" || url.hostname === "127.0.0.1") {
      return url.protocol === "http:" || url.protocol === "https:";
    }
    return false;
  } catch {
    return false;
  }
}

export function createFacebookOAuthState(userId: number, origin: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      u: userId,
      o: origin,
      exp: Date.now() + STATE_TTL_MS,
      n: randomBytes(16).toString("base64url"),
    }),
    "utf8",
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifyFacebookOAuthState(
  state: string,
): { userId: number; origin: string } | null {
  const parts = state.split(".");
  if (parts.length !== 2) return null;
  const [payload, signature] = parts;

  const expected = Buffer.from(sign(payload));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    return null;
  }

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (
      typeof data.u !== "number" ||
      typeof data.o !== "string" ||
      typeof data.exp !== "number"
    ) {
      return null;
    }
    if (Date.now() > data.exp) return null;
    if (!isAllowedFacebookOAuthOrigin(data.o)) return null;
    return { userId: data.u, origin: data.o };
  } catch {
    return null;
  }
}
