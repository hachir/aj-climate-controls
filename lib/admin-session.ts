import { env } from "cloudflare:workers";
import { ADMIN_COOKIE, passwordConfigured, readCookie, verifySessionToken } from "./admin-auth";

export function adminPassword(): string | undefined {
  return (env as unknown as { ADMIN_PASSWORD?: string }).ADMIN_PASSWORD;
}

export function json(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return Response.json(body, {
    status,
    headers: { "cache-control": "no-store", "x-robots-tag": "noindex", ...headers },
  });
}

/** Returns null when the request carries a valid session, otherwise the response to send. */
export async function requireAdmin(request: Request): Promise<Response | null> {
  const password = adminPassword();
  if (!passwordConfigured(password)) {
    return json({ error: "The admin password is not set up yet.", code: "not_configured" }, 503);
  }
  const token = readCookie(request.headers.get("cookie"), ADMIN_COOKIE);
  if (!(await verifySessionToken(token, password))) {
    return json({ error: "Sign in to see service requests.", code: "signed_out" }, 401);
  }
  return null;
}
