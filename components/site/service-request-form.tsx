"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CheckCircle2, Mail, Phone } from "lucide-react";
import { company } from "@/lib/site-content";
import { SUPPORT_EMAIL } from "@/lib/support";
import {
  requestEmailBody,
  requestLimits,
  serviceOptions,
  urgencyOptions,
  validateServiceRequest,
  type ServiceRequest,
} from "@/lib/service-request";
import styles from "./site.module.css";

type Errors = Partial<Record<keyof ServiceRequest, string>>;
type State =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent"; reference: string; request: ServiceRequest }
  | { kind: "failed"; message: string };

function mailto(request: ServiceRequest, reference?: string) {
  const subject = `Service request${reference ? ` ${reference}` : ""}: ${request.service}`;
  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(requestEmailBody(request, reference))}`;
}

export function ServiceRequestForm() {
  const [state, setState] = useState<State>({ kind: "idle" });
  const [errors, setErrors] = useState<Errors>({});
  const [messageLength, setMessageLength] = useState(0);
  const confirmation = useRef<HTMLDivElement>(null);
  const nameField = useRef<HTMLInputElement>(null);
  const requestInFlight = useRef(false);
  // Set when "Send another request" is pressed: that button disappears with the
  // confirmation, so focus moves to the new form's first field instead of the page.
  const focusNewForm = useRef(false);

  useEffect(() => {
    if (state.kind === "sent") confirmation.current?.focus();
    if (state.kind === "idle" && focusNewForm.current) {
      focusNewForm.current = false;
      // Centered so the sticky header doesn't cover the field.
      nameField.current?.focus({ preventScroll: true });
      nameField.current?.scrollIntoView({ block: "center" });
    }
  }, [state.kind]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (requestInFlight.current) return;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const checked = validateServiceRequest(data);
    if (!checked.ok) {
      setErrors(checked.errors);
      const first = Object.keys(checked.errors)[0];
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    requestInFlight.current = true;
    setState({ kind: "sending" });
    try {
      const response = await fetch("/api/service-requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = (await response.json().catch(() => ({}))) as { reference?: string; error?: string; fields?: Errors };
      if (!response.ok || !body.reference) {
        if (body.fields) {
          setErrors(body.fields);
          const firstInvalidField = Array.from(form.elements).find((element) =>
            element instanceof HTMLElement &&
            Boolean(body.fields?.[element.getAttribute("name") as keyof ServiceRequest]));
          (firstInvalidField as HTMLElement | undefined)?.focus();
        }
        setState({ kind: "failed", message: body.error ?? "The request could not be sent." });
        return;
      }
      form.reset();
      setMessageLength(0);
      setState({ kind: "sent", reference: body.reference, request: checked.value });
    } catch {
      setState({ kind: "failed", message: "No connection. Check your internet and send the request again." });
    } finally {
      requestInFlight.current = false;
    }
  }

  if (state.kind === "sent") {
    return (
      <div ref={confirmation} className={styles.formDone} tabIndex={-1} aria-labelledby="request-success-title">
        <CheckCircle2 aria-hidden="true" />
        <h3 id="request-success-title">Request sent</h3>
        <p>
          Your reference is <strong>{state.reference}</strong>. EME Mechanical will reply by email at{" "}
          {state.request.email}.
        </p>
        <p>For urgent work, also call {company.phone} or email a copy of this request.</p>
        <div className={styles.formDoneActions}>
          <a className={styles.buttonGhost} href={company.phoneHref}>
            <Phone aria-hidden="true" /> Call {company.phone}
          </a>
          <a className={styles.buttonPrimary} href={mailto(state.request, state.reference)}>
            <Mail aria-hidden="true" /> Email a copy
          </a>
          <button
            type="button"
            className={styles.buttonGhost}
            onClick={() => {
              focusNewForm.current = true;
              setState({ kind: "idle" });
            }}
          >
            Send another request
          </button>
        </div>
      </div>
    );
  }

  const field = (name: keyof ServiceRequest) => ({
    name,
    id: `request-${name}`,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `request-${name}-error` : undefined,
  });
  const error = (name: keyof ServiceRequest) =>
    errors[name] ? <span className={styles.fieldError} id={`request-${name}-error`}>{errors[name]}</span> : null;

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <div className={styles.formRow}>
        <label htmlFor="request-name">
          <span>Name</span>
          <input {...field("name")} ref={nameField} autoComplete="name" maxLength={requestLimits.name} required />
          {error("name")}
        </label>
        <label htmlFor="request-company">
          <span>Company <small>optional</small></span>
          <input {...field("company")} autoComplete="organization" maxLength={requestLimits.company} />
        </label>
      </div>
      <div className={styles.formRow}>
        <label htmlFor="request-email">
          <span>Email</span>
          <input {...field("email")} type="email" autoComplete="email" maxLength={requestLimits.email} required />
          {error("email")}
        </label>
        <label htmlFor="request-phone">
          <span>Phone <small>optional</small></span>
          <input {...field("phone")} type="tel" autoComplete="tel" maxLength={requestLimits.phone} />
          {error("phone")}
        </label>
      </div>
      <label htmlFor="request-location">
        <span>Building address or city</span>
        <input {...field("location")} autoComplete="street-address" maxLength={requestLimits.location} required />
        {error("location")}
      </label>
      <div className={styles.formRow}>
        <label htmlFor="request-service">
          <span>Service needed</span>
          <select {...field("service")} defaultValue="" required>
            <option value="" disabled>Choose a service</option>
            {serviceOptions.map((option) => <option key={option}>{option}</option>)}
          </select>
          {error("service")}
        </label>
        <label htmlFor="request-urgency">
          <span>How soon</span>
          <select {...field("urgency")} defaultValue={urgencyOptions[0]}>
            {urgencyOptions.map((option) => <option key={option}>{option}</option>)}
          </select>
          {error("urgency")}
        </label>
      </div>
      <label htmlFor="request-message">
        <span>What's going on?</span>
        <textarea
          {...field("message")}
          aria-describedby={errors.message ? "request-message-error request-message-count" : "request-message-count"}
          onChange={(event) => setMessageLength(event.target.value.length)}
          rows={5}
          maxLength={requestLimits.message}
          placeholder="Equipment, what it's doing, and anything you've already tried."
          required
        />
        {error("message")}
        <small id="request-message-count">{messageLength} / {requestLimits.message} characters</small>
      </label>
      <label className={styles.trap} aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      {state.kind === "failed" ? (
        <p className={styles.formAlert} role="alert">
          {state.message} You can also email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        </p>
      ) : null}
      <button type="submit" className={styles.buttonPrimary} disabled={state.kind === "sending"}>
        {state.kind === "sending" ? "Sending request…" : "Send request"}
      </button>
      <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {state.kind === "sending" ? "Sending your service request. Please wait." : ""}
      </span>
    </form>
  );
}
