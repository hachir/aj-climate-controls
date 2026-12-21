import { requestEmailBody, type ServiceRequest } from "./service-request";
import { SUPPORT_EMAIL } from "./support";

// New service requests are emailed to EME Mechanical through Resend (https://resend.com).
// Worker settings, set in the Cloudflare dashboard:
//   RESEND_API_KEY  secret, required. Without it requests are still saved, just not emailed.
//   NOTIFY_EMAIL    optional, who receives the email. Defaults to the support address.
//   EMAIL_FROM      optional, the sender. Must be on a domain verified in Resend.
//                   Defaults to Resend's test sender, which can only email the
//                   address the Resend account was created with.
export const DEFAULT_FROM = "EME Mechanical Website <onboarding@resend.dev>";
const RESEND_URL = "https://api.resend.com/emails";
const TIMEOUT_MS = 8_000;

export type NotificationSettings = {
  RESEND_API_KEY?: string;
  NOTIFY_EMAIL?: string;
  EMAIL_FROM?: string;
};

export type NotificationResult = { sent: true } | { sent: false; reason: string };

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function oneLine(value: string) {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export function buildNotification(request: ServiceRequest, reference: string, settings: NotificationSettings = {}) {
  const rows: [string, string][] = [
    ["Reference", reference],
    ["Name", request.name],
    ["Company", request.company],
    ["Email", request.email],
    ["Phone", request.phone],
    ["Building", request.location],
    ["Service", request.service],
    ["Urgency", request.urgency],
  ];
  const table = rows
    .filter(([, value]) => value)
    .map(
      ([label, value]) =>
        `<tr><th align="left" style="padding:4px 16px 4px 0;color:#555">${label}</th><td style="padding:4px 0">${escapeHtml(value)}</td></tr>`,
    )
    .join("");

  return {
    from: settings.EMAIL_FROM?.trim() || DEFAULT_FROM,
    to: [settings.NOTIFY_EMAIL?.trim() || SUPPORT_EMAIL],
    reply_to: request.email,
    subject: oneLine(`New service request ${reference}: ${request.service} (${request.urgency}) - ${request.name}`),
    text: `New service request from the website.\n\n${requestEmailBody(request, reference)}\n\nReply to this email to answer the customer.`,
    html:
      `<p>New service request from the website.</p>` +
      `<table style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">${table}</table>` +
      `<p style="font-family:Arial,sans-serif;font-size:14px;white-space:pre-wrap;border-left:3px solid #f5c400;padding-left:12px">${escapeHtml(request.message)}</p>` +
      `<p style="font-family:Arial,sans-serif;font-size:13px;color:#555">Reply to this email to answer the customer.</p>`,
  };
}

export async function sendNotification(
  request: ServiceRequest,
  reference: string,
  settings: NotificationSettings,
  fetchImpl: typeof fetch = fetch,
): Promise<NotificationResult> {
  const key = settings.RESEND_API_KEY?.trim();
  if (!key) return { sent: false, reason: "RESEND_API_KEY is not set" };

  try {
    const response = await fetchImpl(RESEND_URL, {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify(buildNotification(request, reference, settings)),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.ok) return { sent: true };
    const detail = (await response.text().catch(() => "")).slice(0, 300);
    return { sent: false, reason: `Resend answered ${response.status}: ${detail}` };
  } catch (error) {
    return { sent: false, reason: error instanceof Error ? error.message : String(error) };
  }
}
