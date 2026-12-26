import { clearedSessionCookie } from "../../../../lib/admin-auth";
import { json } from "../../../../lib/admin-session";

export async function POST() {
  return json({ ok: true }, 200, { "set-cookie": clearedSessionCookie() });
}
