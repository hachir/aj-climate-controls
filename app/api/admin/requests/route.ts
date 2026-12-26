import { getD1 } from "../../../../db";
import { formatReference } from "../../../../lib/service-request";
import { parseRequestUpdate } from "../../../../lib/admin-auth";
import { json, requireAdmin } from "../../../../lib/admin-session";

type Row = {
  id: number;
  created_at: string;
  updated_at: string | null;
  name: string;
  company: string;
  email: string;
  phone: string;
  location: string;
  service: string;
  urgency: string;
  message: string;
  status: string;
  notes: string;
};

export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const { results } = await getD1()
    .prepare(
      `SELECT id, created_at, updated_at, name, company, email, phone, location, service, urgency, message, status, notes
       FROM service_requests ORDER BY id DESC LIMIT 500`,
    )
    .all<Row>();
  return json({
    requests: results.map((row) => ({ ...row, reference: formatReference(row.id) })),
  });
}

export async function PATCH(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return json({ error: "Send the update as JSON." }, 400);
  }
  const update = parseRequestUpdate(input);
  if ("error" in update) return json({ error: update.error }, 422);

  const row = await getD1()
    .prepare(
      `UPDATE service_requests SET status = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ? RETURNING id, status, notes, updated_at`,
    )
    .bind(update.status, update.notes, update.id)
    .first<Pick<Row, "id" | "status" | "notes" | "updated_at">>();
  if (!row) return json({ error: "That request no longer exists." }, 404);
  return json({ request: row });
}
