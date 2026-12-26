import { getD1 } from "../../../../db";
import {
  ATTEMPT_WINDOW_MINUTES,
  MAX_FAILED_ATTEMPTS,
  createSessionToken,
  passwordConfigured,
  passwordMatches,
  sessionCookie,
} from "../../../../lib/admin-auth";
import { adminPassword, json } from "../../../../lib/admin-session";

export async function POST(request: Request) {
  const password = adminPassword();
  if (!passwordConfigured(password)) {
    return json({ error: "The admin password is not set up yet.", code: "not_configured" }, 503);
  }

  let attempt = "";
  try {
    const body = (await request.json()) as { password?: unknown };
    attempt = typeof body.password === "string" ? body.password.slice(0, 200) : "";
  } catch {
    return json({ error: "Send the password as JSON." }, 400);
  }

  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  const db = getD1();
  const window = `-${ATTEMPT_WINDOW_MINUTES} minutes`;
  const recent = await db
    .prepare("SELECT COUNT(*) AS count FROM admin_login_attempts WHERE ip = ? AND created_at > datetime('now', ?)")
    .bind(ip, window)
    .first<{ count: number }>();
  if ((recent?.count ?? 0) >= MAX_FAILED_ATTEMPTS) {
    return json({ error: `Too many wrong passwords. Try again in ${ATTEMPT_WINDOW_MINUTES} minutes.` }, 429);
  }

  if (!(await passwordMatches(attempt, password))) {
    await db.batch([
      db.prepare("INSERT INTO admin_login_attempts (ip) VALUES (?)").bind(ip),
      db.prepare("DELETE FROM admin_login_attempts WHERE created_at < datetime('now', '-1 day')"),
    ]);
    await new Promise((resolve) => setTimeout(resolve, 600));
    return json({ error: "That password is not right." }, 401);
  }

  await db.prepare("DELETE FROM admin_login_attempts WHERE ip = ?").bind(ip).run();
  return json({ ok: true }, 200, { "set-cookie": sessionCookie(await createSessionToken(password)) });
}
