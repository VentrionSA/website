import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * The Staff Portal (/control): sign-in for Ventrion's in-house portal. Server only.
 *
 * Deliberately simple, as asked: one operator, checked on the server, and a signed,
 * http-only session cookie. The browser never sends the passphrase itself, only its
 * SHA-256 digest (over HTTPS), and the passphrase is not stored here in readable form.
 *
 * Defaults: operator "KTK", passphrase "Admin". Change them without touching the code by
 * setting, in Vercel → Settings → Environment Variables:
 *   CONTROL_OPERATOR           the operator ID (letters and digits)
 *   CONTROL_PASSPHRASE_SHA256  the SHA-256 (lowercase hex) of the new passphrase
 *   CONTROL_SECRET             a long random string that signs the session cookie
 * Change all three before anything confidential goes into the portal.
 */

export const CONTROL_COOKIE = "ventrion_control";
export const CONTROL_SESSION_SECONDS = 12 * 60 * 60;

const DEFAULT_OPERATOR = "KTK";
/** SHA-256 of the default passphrase. */
const DEFAULT_PASSPHRASE_SHA256 = "c1c224b03cd9bc7b6a86d77f5dace40191766c485cd55dc48caf9ac873335d6f";
const DEFAULT_SECRET = "ventrion-control-default-signing-key";

export const operatorId = () => (process.env.CONTROL_OPERATOR || DEFAULT_OPERATOR).trim().toUpperCase();
const passphraseDigest = () => (process.env.CONTROL_PASSPHRASE_SHA256 || DEFAULT_PASSPHRASE_SHA256).trim().toLowerCase();
const secret = () => process.env.CONTROL_SECRET || DEFAULT_SECRET;

/** Which of the published defaults are still in use: they are in this public repository, so neither protects anything. */
export function defaultsInUse() {
  return { passphrase: !process.env.CONTROL_PASSPHRASE_SHA256, secret: !process.env.CONTROL_SECRET };
}

function equal(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Operator IDs ignore case and spaces; the passphrase digest must match exactly. */
export function checkCredentials(operator: string, digest: string) {
  const idOk = equal(operator.trim().toUpperCase(), operatorId());
  const keyOk = equal(digest.trim().toLowerCase(), passphraseDigest());
  return idOk && keyOk;
}

function sign(issued: number) {
  return createHmac("sha256", secret()).update(`control:${operatorId()}:${issued}`).digest("base64url");
}

/** "<issued unix seconds>.<HMAC-SHA256 signature>" */
export function createSessionToken(now = Date.now()) {
  const issued = Math.floor(now / 1000);
  return `${issued}.${sign(issued)}`;
}

export function verifySessionToken(token: string | undefined, now = Date.now()) {
  if (!token) return false;
  const [issuedText, signature] = token.split(".");
  const issued = Number(issuedText);
  if (!Number.isInteger(issued) || !signature) return false;
  const age = Math.floor(now / 1000) - issued;
  if (age < -60 || age > CONTROL_SESSION_SECONDS) return false;
  return equal(signature, sign(issued));
}
