// Shared by the request form and /api/service-requests so both apply the same rules.

export const serviceOptions = [
  "Plumbing",
  "Ductwork",
  "Controls & building automation",
  "Chiller, boiler or rooftop unit",
  "Something else",
] as const;

export const urgencyOptions = [
  "Routine",
  "This week",
  "Urgent: equipment down",
] as const;

export const requestLimits = {
  name: 80,
  company: 120,
  email: 160,
  phone: 40,
  location: 160,
  message: 2000,
};

export type ServiceRequestInput = {
  name: string;
  company: string;
  email: string;
  phone: string;
  location: string;
  service: string;
  urgency: string;
  message: string;
  website?: string;
};

export type ServiceRequest = Omit<ServiceRequestInput, "website">;

export type ValidationResult =
  | { ok: true; value: ServiceRequest; spam: boolean }
  | { ok: false; errors: Partial<Record<keyof ServiceRequest, string>> };

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// The number itself, then an optional office extension: "ext 12", "ext. 12", "x12" or "#12".
// \u2010-\u2015 are the long dashes that come along when a number is pasted.
const phonePattern = /^([\d\s()+.,/\-\u2010-\u2015]+)(?:(?:extension|ext|x|#)[\s.:#]*\d{1,8})?$/i;
const MIN_PHONE_DIGITS = 7;

function isPhoneNumber(value: string): boolean {
  const number = phonePattern.exec(value)?.[1] ?? "";
  return number.replace(/\D/g, "").length >= MIN_PHONE_DIGITS;
}

// Numbers copied from a contacts app can carry invisible text-direction marks.
function withoutDirectionMarks(value: unknown): unknown {
  return typeof value === "string" ? value.replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "") : value;
}

function clean(value: unknown, limit: number): string {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, limit) : "";
}

export function validateServiceRequest(input: Partial<ServiceRequestInput>): ValidationResult {
  const value: ServiceRequest = {
    name: clean(input.name, requestLimits.name),
    company: clean(input.company, requestLimits.company),
    email: clean(input.email, requestLimits.email).toLowerCase(),
    phone: clean(withoutDirectionMarks(input.phone), requestLimits.phone),
    location: clean(input.location, requestLimits.location),
    service: clean(input.service, 80),
    urgency: clean(input.urgency, 40) || urgencyOptions[0],
    message:
      typeof input.message === "string"
        ? input.message.trim().slice(0, requestLimits.message)
        : "",
  };
  const errors: Partial<Record<keyof ServiceRequest, string>> = {};

  if (value.name.length < 2) errors.name = "Enter your name.";
  if (!emailPattern.test(value.email)) errors.email = "Enter an email address we can reply to.";
  if (value.phone && !isPhoneNumber(value.phone)) {
    errors.phone = "Enter a full phone number, like (801) 555-0100 or (801) 555-0100 ext 12.";
  }
  if (value.location.length < 2) errors.location = "Enter the building address or city.";
  if (!(serviceOptions as readonly string[]).includes(value.service)) {
    errors.service = "Choose the service you need.";
  }
  if (!(urgencyOptions as readonly string[]).includes(value.urgency)) {
    errors.urgency = "Choose how soon you need us.";
  }
  if (value.message.length < 10) errors.message = "Describe the equipment and the problem in a sentence or two.";

  if (Object.keys(errors).length) return { ok: false, errors };
  // A filled hidden field means a bot; the API pretends to accept it.
  return { ok: true, value, spam: clean(input.website, 200).length > 0 };
}

export function formatReference(id: number): string {
  return `AJE-${String(id).padStart(4, "0")}`;
}

export function requestEmailBody(request: ServiceRequest, reference?: string): string {
  const details = [
    reference ? `Reference: ${reference}` : "",
    `Name: ${request.name}`,
    request.company ? `Company: ${request.company}` : "",
    `Email: ${request.email}`,
    request.phone ? `Phone: ${request.phone}` : "",
    `Building: ${request.location}`,
    `Service: ${request.service}`,
    `Urgency: ${request.urgency}`,
  ].filter(Boolean);
  return `${details.join("\n")}\n\n${request.message}`;
}
