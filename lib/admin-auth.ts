// Sign-in for the private service request page (/admin).
//
// The password lives only in the Worker secret ADMIN_PASSWORD (Cloudflare dashboard >
// Workers & Pages > aj-climate-controls > Settings > Variables and Secrets). It is never
// stored in the repository or the database. A signed, expiring cookie keeps the owner
// signed in; changing the password signs every browser out.

export const ADMIN_COOKIE = "eme_admin";
export const SESSION_DAYS = 14;
export const MIN_PASSWORD_LENGTH = 12;
export const MAX_FAILED_ATTEMPTS = 8;
export const ATTEMPT_WINDOW_MINUTES = 15;

export const requestStatuses = ["New", "Contacted", "Scheduled", "Done"] as const;
export type RequestStatus = (typeof requestStatuses)[number];
export const NOTES_LIMIT = 2000;

const encoder = new TextEncoder();

function base64url(bytes: ArrayBuffer): string {
  let binary = "";
  for (const byte of new Uint8Array(bytes)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function sha256(text: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(text)));
}

function sameBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let index = 0; index < a.length; index += 1) difference |= a[index] ^ b[index];
  return difference === 0;
}

/** True when the configured password is usable. */
export function passwordConfigured(password: string | undefined): password is string {
  return typeof password === "string" && password.length >= MIN_PASSWORD_LENGTH;
}

/** Compares in constant time by hashing both sides first. */
export async function passwordMatches(attempt: string, password: string): Promise<boolean> {
  return sameBytes(await sha256(`eme-admin:${attempt}`), await sha256(`eme-admin:${password}`));
}

async function signingKey(password: string) {
  const raw = await sha256(`eme-admin-session:${password}`);
  return crypto.subtle.importKey("raw", raw, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
}

async function sign(value: string, password: string): Promise<string> {
  const key = await signingKey(password);
  return base64url(await crypto.subtle.sign("HMAC", key, encoder.encode(`session:${value}`)));
}

export async function createSessionToken(password: string, now = Date.now()): Promise<string> {
  const expires = String(now + SESSION_DAYS * 24 * 60 * 60 * 1000);
  return `${expires}.${await sign(expires, password)}`;
}

export async function verifySessionToken(token: string | undefined, password: string, now = Date.now()): Promise<boolean> {
  if (!token) return false;
  const [expires, signature, extra] = token.split(".");
  if (!expires || !signature || extra !== undefined || !/^\d+$/.test(expires)) return false;
  if (Number(expires) <= now) return false;
  const expected = await sign(expires, password);
  return sameBytes(encoder.encode(signature), encoder.encode(expected));
}

export function readCookie(header: string | null, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return undefined;
}

export function sessionCookie(token: string): string {
  return `${ADMIN_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_DAYS * 24 * 60 * 60}`;
}

export function clearedSessionCookie(): string {
  return `${ADMIN_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
}

export type RequestUpdate = { id: number; status: RequestStatus; notes: string };

export function parseRequestUpdate(input: unknown): RequestUpdate | { error: string } {
  if (!input || typeof input !== "object") return { error: "Send the update as JSON." };
  const { id, status, notes } = input as Record<string, unknown>;
  if (typeof id !== "number" || !Number.isInteger(id) || id < 1) return { error: "Choose a request to update." };
  if (typeof status !== "string" || !(requestStatuses as readonly string[]).includes(status)) {
    return { error: "Choose a status: New, Contacted, Scheduled or Done." };
  }
  if (notes !== undefined && typeof notes !== "string") return { error: "Notes must be text." };
  return { id, status: status as RequestStatus, notes: (notes ?? "").trim().slice(0, NOTES_LIMIT) };
}
