"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Download, LogOut, Mail, MapPin, Phone, RefreshCw } from "lucide-react";
import { requestStatuses, type RequestStatus } from "@/lib/admin-auth";
import styles from "./admin.module.css";

type ServiceRequest = {
  id: number;
  reference: string;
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
  status: RequestStatus;
  notes: string;
};

type View =
  | { kind: "loading" }
  | { kind: "signed_out"; error?: string }
  | { kind: "not_configured" }
  | { kind: "error"; message: string }
  | { kind: "ready" };

const ALL = "All";

function denverTime(value: string | null) {
  if (!value) return "";
  const date = new Date(`${value.replace(" ", "T")}Z`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-US", { timeZone: "America/Denver", dateStyle: "medium", timeStyle: "short" });
}

function csvCell(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

function downloadCsv(requests: ServiceRequest[]) {
  const header = ["Reference", "Received (Mountain)", "Status", "Urgency", "Service", "Name", "Company", "Email", "Phone", "Building", "Message", "Notes"];
  const rows = requests.map((r) => [r.reference, denverTime(r.created_at), r.status, r.urgency, r.service, r.name, r.company, r.email, r.phone, r.location, r.message, r.notes]);
  const csv = [header, ...rows].map((row) => row.map((cell) => csvCell(String(cell ?? ""))).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([`\ufeff${csv}`], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `eme-service-requests-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function AdminRequests() {
  const [view, setView] = useState<View>({ kind: "loading" });
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [filter, setFilter] = useState<string>(ALL);
  const [signingIn, setSigningIn] = useState(false);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/requests", { cache: "no-store" });
      const body = (await response.json().catch(() => ({}))) as { requests?: ServiceRequest[]; code?: string; error?: string };
      if (response.status === 401) return setView({ kind: "signed_out" });
      if (body.code === "not_configured") return setView({ kind: "not_configured" });
      if (!response.ok || !body.requests) return setView({ kind: "error", message: body.error ?? "Requests could not be loaded." });
      setRequests(body.requests);
      setView({ kind: "ready" });
    } catch {
      setView({ kind: "error", message: "No connection. Check your internet and refresh." });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get("password") ?? "");
    setSigningIn(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const body = (await response.json().catch(() => ({}))) as { error?: string; code?: string };
      if (body.code === "not_configured") return setView({ kind: "not_configured" });
      if (!response.ok) return setView({ kind: "signed_out", error: body.error ?? "Sign-in failed." });
      setView({ kind: "loading" });
      await load();
    } finally {
      setSigningIn(false);
    }
  }

  async function signOut() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => undefined);
    setRequests([]);
    setView({ kind: "signed_out" });
  }

  const counts = useMemo(() => {
    const result: Record<string, number> = { [ALL]: requests.length };
    for (const status of requestStatuses) result[status] = requests.filter((r) => r.status === status).length;
    return result;
  }, [requests]);
  const visible = filter === ALL ? requests : requests.filter((r) => r.status === filter);

  return (
    <div className={styles.page}>
      <header className={styles.bar}>
        <a href="/" className={styles.brand}>
          <img src="/logo-mark.svg" alt="" width="36" height="36" />
          <span>
            <strong><span className={styles.yellow}>EME</span> Mechanical</strong>
            <small>Service requests</small>
          </span>
        </a>
        {view.kind === "ready" ? (
          <div className={styles.barActions}>
            <button type="button" className={styles.ghost} onClick={() => void load()}>
              <RefreshCw aria-hidden="true" /> Refresh
            </button>
            <button type="button" className={styles.ghost} onClick={() => downloadCsv(visible)} disabled={!visible.length}>
              <Download aria-hidden="true" /> CSV
            </button>
            <button type="button" className={styles.ghost} onClick={() => void signOut()}>
              <LogOut aria-hidden="true" /> Sign out
            </button>
          </div>
        ) : null}
      </header>

      <main className={styles.main}>
        {view.kind === "loading" ? <p className={styles.muted}>Loading requests…</p> : null}

        {view.kind === "not_configured" ? (
          <section className={styles.panel}>
            <h1>Set the admin password first</h1>
            <p>
              In Cloudflare, open Workers &amp; Pages, choose <strong>aj-climate-controls</strong>, then
              Settings, Variables and Secrets. Add a <strong>Secret</strong> named{" "}
              <code>ADMIN_PASSWORD</code> with a password of at least 12 characters, and deploy.
            </p>
          </section>
        ) : null}

        {view.kind === "signed_out" ? (
          <section className={styles.panel}>
            <h1>Sign in</h1>
            <p className={styles.muted}>This page is only for EME Mechanical staff.</p>
            <form className={styles.signIn} onSubmit={signIn}>
              <label htmlFor="admin-password">
                Password
                <input id="admin-password" name="password" type="password" autoComplete="current-password" required autoFocus />
              </label>
              {view.error ? <p className={styles.error} role="alert">{view.error}</p> : null}
              <button type="submit" className={styles.primary} disabled={signingIn}>
                {signingIn ? "Signing in…" : "Sign in"}
              </button>
            </form>
          </section>
        ) : null}

        {view.kind === "error" ? (
          <section className={styles.panel}>
            <h1>Something went wrong</h1>
            <p className={styles.error} role="alert">{view.message}</p>
            <button type="button" className={styles.primary} onClick={() => void load()}>Try again</button>
          </section>
        ) : null}

        {view.kind === "ready" ? (
          <>
            <div className={styles.heading}>
              <h1>Service requests</h1>
              <p className={styles.muted}>Newest first. Times are Mountain time.</p>
            </div>
            <div className={styles.filters} role="group" aria-label="Filter by status">
              {[ALL, ...requestStatuses].map((status) => (
                <button key={status} type="button" aria-pressed={filter === status} onClick={() => setFilter(status)}>
                  {status} <span>{counts[status]}</span>
                </button>
              ))}
            </div>
            {visible.length === 0 ? (
              <p className={styles.empty}>
                {requests.length === 0
                  ? "No requests yet. New ones from the website form show up here."
                  : `No requests marked ${filter}.`}
              </p>
            ) : (
              <ul className={styles.list}>
                {visible.map((request) => (
                  <RequestCard
                    key={request.id}
                    request={request}
                    onSaved={(saved) => setRequests((all) => all.map((r) => (r.id === saved.id ? { ...r, ...saved } : r)))}
                  />
                ))}
              </ul>
            )}
          </>
        ) : null}
      </main>
    </div>
  );
}

function RequestCard({
  request,
  onSaved,
}: {
  request: ServiceRequest;
  onSaved: (saved: Pick<ServiceRequest, "id" | "status" | "notes" | "updated_at">) => void;
}) {
  const [status, setStatus] = useState<RequestStatus>(request.status);
  const [notes, setNotes] = useState(request.notes);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const changed = status !== request.status || notes.trim() !== request.notes;
  const urgent = request.urgency.toLowerCase().startsWith("urgent");

  async function save() {
    setState("saving");
    try {
      const response = await fetch("/api/admin/requests", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: request.id, status, notes }),
      });
      const body = (await response.json().catch(() => ({}))) as { request?: Pick<ServiceRequest, "id" | "status" | "notes" | "updated_at"> };
      if (!response.ok || !body.request) return setState("failed");
      onSaved(body.request);
      setNotes(body.request.notes);
      setState("saved");
    } catch {
      setState("failed");
    }
  }

  return (
    <li className={styles.card} data-status={request.status} data-urgent={urgent}>
      <div className={styles.cardHead}>
        <div>
          <strong>{request.reference}</strong>
          <span className={styles.muted}>{denverTime(request.created_at)}</span>
        </div>
        <div className={styles.badges}>
          <span className={styles.badge} data-kind={urgent ? "urgent" : "plain"}>{request.urgency}</span>
          <span className={styles.badge} data-kind="status">{request.status}</span>
        </div>
      </div>

      <div className={styles.cardBody}>
        <div className={styles.who}>
          <h2>{request.name}{request.company ? <small> · {request.company}</small> : null}</h2>
          <p className={styles.service}>{request.service}</p>
          <ul className={styles.contact}>
            <li><a href={`mailto:${request.email}?subject=${encodeURIComponent(`Your service request ${request.reference}`)}`}><Mail aria-hidden="true" />{request.email}</a></li>
            {request.phone ? <li><a href={`tel:${request.phone.replace(/[^\d+]/g, "")}`}><Phone aria-hidden="true" />{request.phone}</a></li> : null}
            <li><a href={`https://maps.google.com/?q=${encodeURIComponent(request.location)}`} target="_blank" rel="noreferrer"><MapPin aria-hidden="true" />{request.location}</a></li>
          </ul>
          <p className={styles.message}>{request.message}</p>
        </div>

        <div className={styles.manage}>
          <label htmlFor={`status-${request.id}`}>
            Status
            <select id={`status-${request.id}`} value={status} onChange={(event) => { setStatus(event.target.value as RequestStatus); setState("idle"); }}>
              {requestStatuses.map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>
          <label htmlFor={`notes-${request.id}`}>
            Notes <small>only staff see these</small>
            <textarea id={`notes-${request.id}`} rows={3} maxLength={2000} value={notes} onChange={(event) => { setNotes(event.target.value); setState("idle"); }} />
          </label>
          <div className={styles.saveRow}>
            <button type="button" className={styles.primary} onClick={() => void save()} disabled={!changed || state === "saving"}>
              {state === "saving" ? "Saving…" : "Save"}
            </button>
            <span role="status" className={styles.muted}>
              {state === "saved" ? "Saved" : state === "failed" ? "Not saved. Try again." : request.updated_at ? `Updated ${denverTime(request.updated_at)}` : ""}
            </span>
          </div>
        </div>
      </div>
    </li>
  );
}
