"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  LEAD_STATUSES,
  LeadStatus,
  TEMPLATE_CATEGORY_LABELS,
  type LeadInboxItem,
  type SiteSummary,
} from "@mintlaunch/shared";
import { ApiRequestError, apiRequest } from "@/lib/api";
import { clearStoredSession, readStoredSession } from "@/lib/auth-storage";
import { useOnline } from "@/lib/useOnline";

/** Per-section state — each data view ships all four mandatory UI states (§6). */
type SectionState<T> =
  | { kind: "loading" }
  | { kind: "ready"; data: T }
  | { kind: "error"; message: string };

/** What a module-level loader may return; `signedOut` flips the whole page. */
type LoadResult<T> = { kind: "signedOut" } | { kind: "ready"; data: T } | { kind: "error"; message: string };

function toLoadResult(caught: unknown): LoadResult<never> {
  if (
    caught instanceof ApiRequestError &&
    (caught.status === 401 || caught.code === "UNAUTHORIZED")
  ) {
    // Access token expired — this view does not auto-refresh; send the user
    // back through sign-in rather than looping on errors.
    return { kind: "signedOut" };
  }
  return { kind: "error", message: caught instanceof Error ? caught.message : "Something went wrong." };
}

/**
 * Loaders are module-level and side-effect-free with respect to React: they
 * never touch component state, so they are safe to invoke from an effect's
 * asynchronous continuation (react-hooks/set-state-in-effect) and from event
 * handlers alike (same pattern as /account).
 */
async function loadSites(): Promise<LoadResult<SiteSummary[]>> {
  const stored = readStoredSession();
  if (stored === null) {
    return { kind: "signedOut" };
  }
  try {
    const data = await apiRequest<SiteSummary[]>("/sites", { accessToken: stored.accessToken });
    return { kind: "ready", data };
  } catch (caught) {
    return toLoadResult(caught);
  }
}

async function loadLeads(): Promise<LoadResult<LeadInboxItem[]>> {
  const stored = readStoredSession();
  if (stored === null) {
    return { kind: "signedOut" };
  }
  try {
    const data = await apiRequest<LeadInboxItem[]>("/leads", { accessToken: stored.accessToken });
    return { kind: "ready", data };
  } catch (caught) {
    return toLoadResult(caught);
  }
}

/** Narrow a raw <select> value without a blind cast. */
function isLeadStatus(value: string): value is LeadStatus {
  return (LEAD_STATUSES as readonly string[]).includes(value);
}

const STATUS_BADGE_CLASSES: Record<LeadStatus, string> = {
  NEW: "border-amber-300 bg-amber-50 text-amber-800",
  CONTACTED: "border-sky-300 bg-sky-50 text-sky-800",
  DEPLOYED: "border-emerald-300 bg-emerald-50 text-emerald-800",
  CLOSED: "border-neutral-300 bg-neutral-100 text-neutral-600",
};

const SITE_STATUS_BADGE_CLASSES: Record<string, string> = {
  PREVIEW: "border-neutral-300 bg-neutral-100 text-neutral-600",
  LIVE: "border-emerald-300 bg-emerald-50 text-emerald-700",
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString();
}

/**
 * Owner dashboard — the signed-in view over `GET /sites` and `GET /leads`.
 *
 * Four mandatory UI states per data view (docs/AGENTS.md §6):
 *   1. Loading  — skeletons for the page and for each section
 *   2. Empty    — "no sites" / "no leads" copy with a next action
 *   3. Error    — failure message + explicit Retry per section
 *   4. Offline  — navigator.onLine banner + Retry affordances
 */
export default function DashboardPage(): ReactNode {
  const [auth, setAuth] = useState<"checking" | "signedOut" | "in">("checking");
  const [sitesLoad, setSitesLoad] = useState<SectionState<SiteSummary[]>>({ kind: "loading" });
  const [leadsLoad, setLeadsLoad] = useState<SectionState<LeadInboxItem[]>>({ kind: "loading" });
  const [siteFilter, setSiteFilter] = useState<string>("all");
  const [pendingLeadId, setPendingLeadId] = useState<string | null>(null);
  const [leadActionError, setLeadActionError] = useState<string>("");
  const online = useOnline();

  /** Fold one load result into state. Only called from async continuations
   *  and event handlers, never synchronously from an effect. */
  const applySites = useCallback((result: LoadResult<SiteSummary[]>): void => {
    if (result.kind === "signedOut") {
      clearStoredSession();
      setAuth("signedOut");
      return;
    }
    setAuth("in");
    setSitesLoad(result.kind === "ready" ? { kind: "ready", data: result.data } : result);
  }, []);

  const applyLeads = useCallback((result: LoadResult<LeadInboxItem[]>): void => {
    if (result.kind === "signedOut") {
      clearStoredSession();
      setAuth("signedOut");
      return;
    }
    setAuth("in");
    setLeadsLoad(result.kind === "ready" ? { kind: "ready", data: result.data } : result);
  }, []);

  // Initial load: kick both requests off, settle state in the .then continuations.
  useEffect(() => {
    let cancelled = false;
    void loadSites().then((result) => {
      if (!cancelled) {
        applySites(result);
      }
    });
    void loadLeads().then((result) => {
      if (!cancelled) {
        applyLeads(result);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [applySites, applyLeads]);

  function handleRetrySites(): void {
    setSitesLoad({ kind: "loading" });
    void loadSites().then(applySites);
  }

  function handleRetryLeads(): void {
    setLeadsLoad({ kind: "loading" });
    void loadLeads().then(applyLeads);
  }

  /** Move a lead through the pipeline; failures surface inline, not silently. */
  async function handleStatusChange(leadId: string, next: LeadStatus): Promise<void> {
    const stored = readStoredSession();
    if (stored === null) {
      clearStoredSession();
      setAuth("signedOut");
      return;
    }

    setPendingLeadId(leadId);
    setLeadActionError("");
    try {
      const updated = await apiRequest<LeadInboxItem>(`/leads/${leadId}`, {
        method: "PATCH",
        body: { status: next },
        accessToken: stored.accessToken,
      });
      setLeadsLoad((prev) =>
        prev.kind === "ready"
          ? { kind: "ready", data: prev.data.map((lead) => (lead.id === updated.id ? updated : lead)) }
          : prev,
      );
    } catch (caught) {
      if (
        caught instanceof ApiRequestError &&
        (caught.status === 401 || caught.code === "UNAUTHORIZED")
      ) {
        clearStoredSession();
        setAuth("signedOut");
        return;
      }
      setLeadActionError(caught instanceof Error ? caught.message : "Could not update that lead.");
    } finally {
      setPendingLeadId(null);
    }
  }

  const isOffline = !online;
  const leads = leadsLoad.kind === "ready" ? leadsLoad.data : [];
  const visibleLeads =
    siteFilter === "all" ? leads : leads.filter((lead) => lead.siteId === siteFilter);

  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-16">
      <Link href="/" className="font-mono text-xs text-neutral-500 hover:text-neutral-900">
        ← mintlaunch.app
      </Link>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-950">Dashboard</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Your sites and the leads they have captured.
          </p>
        </div>
        <Link
          href="/templates"
          className="rounded-lg bg-neutral-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800"
        >
          New site
        </Link>
      </div>

      {/* Offline banner — always visible while disconnected (§6.4). */}
      {isOffline && (
        <div
          role="alert"
          className="mt-6 flex items-start justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3"
        >
          <p className="text-sm text-amber-900">
            You appear to be offline. Some details may be out of date.
          </p>
          <button
            type="button"
            onClick={() => {
              if (navigator.onLine) {
                handleRetrySites();
                handleRetryLeads();
              }
            }}
            className="shrink-0 rounded-md border border-amber-400 px-2.5 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100"
          >
            Retry
          </button>
        </div>
      )}

      {/* 1. Loading — page skeleton while the session is resolved (§6.1). */}
      {auth === "checking" && (
        <div
          aria-busy="true"
          className="mt-8 animate-pulse space-y-4"
          aria-label="Loading your dashboard"
        >
          <div className="h-28 rounded-xl bg-neutral-200" />
          <div className="h-28 rounded-xl bg-neutral-200" />
          <div className="h-4 w-1/2 rounded bg-neutral-200" />
        </div>
      )}

      {/* 2. Empty — not signed in, with the next action (§6.2). */}
      {auth === "signedOut" && !isOffline && (
        <div className="mt-8 rounded-xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-neutral-600">
            Sign in to see your sites and leads in one place.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              href="/login"
              className="rounded-lg bg-neutral-950 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-100"
            >
              Create account
            </Link>
          </div>
        </div>
      )}

      {auth === "in" && (
        <div className="mt-8 space-y-10">
          {/* ---- Your sites ---- */}
          <section aria-labelledby="sites-heading">
            <div className="mb-4 flex items-center justify-between">
              <h2 id="sites-heading" className="text-lg font-semibold text-neutral-900">
                Your sites
              </h2>
            </div>

            {sitesLoad.kind === "loading" && (
              <div aria-busy="true" className="animate-pulse space-y-3" aria-label="Loading your sites">
                <div className="h-24 rounded-xl bg-neutral-200" />
                <div className="h-24 rounded-xl bg-neutral-200" />
              </div>
            )}

            {sitesLoad.kind === "error" && (
              <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-6">
                <p className="text-sm font-medium text-red-900">We could not load your sites.</p>
                <p className="mt-1 text-sm text-red-800">{sitesLoad.message}</p>
                <button
                  type="button"
                  onClick={handleRetrySites}
                  className="mt-4 rounded-lg border border-red-400 px-3.5 py-1.5 text-sm font-medium text-red-900 hover:bg-red-100"
                >
                  Retry
                </button>
              </div>
            )}

            {sitesLoad.kind === "ready" && sitesLoad.data.length === 0 && (
              <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-8 text-center">
                <p className="text-sm text-neutral-600">
                  You have not created any sites yet. Pick a template and your preview is instant.
                </p>
                <Link
                  href="/templates"
                  className="mt-5 inline-block rounded-lg bg-neutral-950 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
                >
                  Browse templates
                </Link>
              </div>
            )}

            {sitesLoad.kind === "ready" && sitesLoad.data.length > 0 && (
              <ul className="grid gap-4 sm:grid-cols-2">
                {sitesLoad.data.map((site) => (
                  <li
                    key={site.id}
                    className="flex flex-col rounded-xl border border-neutral-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span
                          className={`inline-block rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide ${
                            SITE_STATUS_BADGE_CLASSES[site.status] ?? SITE_STATUS_BADGE_CLASSES.PREVIEW
                          }`}
                        >
                          {site.status}
                        </span>
                        <h3 className="mt-2 text-sm font-semibold text-neutral-900">
                          {site.template.name}
                        </h3>
                        <p className="mt-0.5 break-all font-mono text-xs text-neutral-500">
                          /{site.slug}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-600">
                        {site.leadCount} {site.leadCount === 1 ? "lead" : "leads"}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-3 text-xs text-neutral-500">
                      <span>{TEMPLATE_CATEGORY_LABELS[site.template.category]}</span>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/editor/${site.slug}`}
                          className="rounded-md bg-neutral-950 px-2.5 py-1 font-medium text-white transition hover:bg-neutral-800"
                        >
                          Edit
                        </Link>
                        <Link
                          href={`/preview/${site.slug}`}
                          className="rounded-md border border-neutral-300 px-2.5 py-1 font-medium text-neutral-700 transition hover:bg-neutral-100"
                        >
                          Preview
                        </Link>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* ---- Leads inbox ---- */}
          <section aria-labelledby="leads-heading">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 id="leads-heading" className="text-lg font-semibold text-neutral-900">
                Leads
              </h2>
              {leadsLoad.kind === "ready" && leads.length > 0 && (
                <label className="flex items-center gap-2 text-xs text-neutral-500">
                  Filter
                  <select
                    value={siteFilter}
                    onChange={(event) => setSiteFilter(event.target.value)}
                    className="rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-xs text-neutral-800"
                  >
                    <option value="all">All sites</option>
                    {sitesLoad.kind === "ready" &&
                      sitesLoad.data.map((site) => (
                        <option key={site.id} value={site.id}>
                          {site.template.name} ({site.leadCount})
                        </option>
                      ))}
                  </select>
                </label>
              )}
            </div>

            {leadActionError !== "" && (
              <div role="alert" className="mb-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3">
                <p className="text-sm text-red-800">{leadActionError}</p>
              </div>
            )}

            {leadsLoad.kind === "loading" && (
              <div aria-busy="true" className="animate-pulse space-y-3" aria-label="Loading your leads">
                <div className="h-20 rounded-xl bg-neutral-200" />
                <div className="h-20 rounded-xl bg-neutral-200" />
              </div>
            )}

            {leadsLoad.kind === "error" && (
              <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-6">
                <p className="text-sm font-medium text-red-900">We could not load your leads.</p>
                <p className="mt-1 text-sm text-red-800">{leadsLoad.message}</p>
                <button
                  type="button"
                  onClick={handleRetryLeads}
                  className="mt-4 rounded-lg border border-red-400 px-3.5 py-1.5 text-sm font-medium text-red-900 hover:bg-red-100"
                >
                  Retry
                </button>
              </div>
            )}

            {leadsLoad.kind === "ready" && leads.length === 0 && (
              <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-8 text-center">
                <p className="text-sm text-neutral-600">
                  No leads yet. Share a preview link — every submission lands here.
                </p>
              </div>
            )}

            {leadsLoad.kind === "ready" && leads.length > 0 && visibleLeads.length === 0 && (
              <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-8 text-center">
                <p className="text-sm text-neutral-600">
                  No leads from this site yet. Pick &ldquo;All sites&rdquo; to see everything.
                </p>
              </div>
            )}

            {visibleLeads.length > 0 && (
              <ul className="space-y-3">
                {visibleLeads.map((lead) => (
                  <li
                    key={lead.id}
                    className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-neutral-900">{lead.name}</span>
                          <span
                            className={`rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide ${
                              STATUS_BADGE_CLASSES[lead.status]
                            }`}
                          >
                            {lead.status}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-neutral-600">
                          <a href={`mailto:${lead.email}`} className="hover:text-neutral-900">
                            {lead.email}
                          </a>
                          {lead.phone !== null && <span className="text-neutral-400"> · {lead.phone}</span>}
                        </p>
                      </div>
                      <label className="flex items-center gap-1.5 text-xs text-neutral-500">
                        Status
                        <select
                          value={lead.status}
                          disabled={pendingLeadId === lead.id}
                          onChange={(event) => {
                            const next = event.target.value;
                            if (isLeadStatus(next) && next !== lead.status) {
                              void handleStatusChange(lead.id, next);
                            }
                          }}
                          className="rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-xs text-neutral-800 disabled:opacity-60"
                        >
                          {LEAD_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    {lead.message !== null && lead.message !== "" && (
                      <p className="mt-3 border-t border-neutral-100 pt-3 text-sm text-neutral-700">
                        {lead.message}
                      </p>
                    )}

                    <p className="mt-3 font-mono text-[11px] text-neutral-400">
                      {lead.templateName} · /{lead.siteSlug} · {formatDate(lead.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
