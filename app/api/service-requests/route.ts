import { getD1 } from "../../../db";
import { formatReference, validateServiceRequest } from "../../../lib/service-request";

const MAX_BODY_BYTES = 8_000;

function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request) {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) return json({ error: "The request is too long." }, 413);

  let input: unknown;
  try {
    input = JSON.parse(await request.text());
  } catch {
    return json({ error: "Send the request as JSON." }, 400);
  }
  if (!input || typeof input !== "object") return json({ error: "Send the request as JSON." }, 400);

  const result = validateServiceRequest(input as Record<string, string>);
  if (!result.ok) return json({ error: "Check the highlighted fields.", fields: result.errors }, 422);
  if (result.spam) return json({ reference: formatReference(0) }, 201);

  const { name, company, email, phone, location, service, urgency, message } = result.value;
  try {
    const row = await getD1()
      .prepare(
        `INSERT INTO service_requests (name, company, email, phone, location, service, urgency, message)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
      )
      .bind(name, company, email, phone, location, service, urgency, message)
      .first<{ id: number }>();
    return json({ reference: formatReference(row?.id ?? 0) }, 201);
  } catch (error) {
    console.error("service request insert failed", error);
    return json(
      { error: "The request could not be saved. Email or call AJ EME instead." },
      503,
    );
  }
}
