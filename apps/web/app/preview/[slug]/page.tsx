"use client";

/**
 * Instant preview route (Phase 2C) — loads one site by slug and renders it
 * through the generic `SitePreview` renderer, with the Phase 2D `LeadForm`
 * underneath. Implements all four mandatory UI states (docs/AGENTS.md §6):
 * Loading / Empty (inside the renderer) / Error+Retry / Offline+Retry.
 */

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { SiteDetail } from "@mintlaunch/shared";
import { apiRequest } from "@/lib/api";
import { useOnline } from "@/lib/useOnline";
import { LeadForm } from "@/components/LeadForm";
import { SitePreview } from "@/components/SitePreview";
import { TemplateOrFallback } from "@/components/templates";

type Phase = "loading" | "ready" | "error";

/** Outcome of one site fetch — plain data, no React state. */
type SiteLoad =
  | { kind: "ready"; site: SiteDetail }
  | { kind: "failed"; message: string };

/**
 * Fetch a site. Module-level and React-free so it can run from an effect's
 * `.then` continuation (react-hooks/set-state-in-effect) as well as from the
 * Retry button's click handler.
 */
async function fetchSite(slug: string): Promise<SiteLoad> {
  try {
    const site = await apiRequest<SiteDetail>(`/sites/${encodeURIComponent(slug)}`);
    return { kind: "ready", site };
  } catch (caught) {
    return {
      kind: "failed",
      message: caught instanceof Error ? caught.message : "Something went wrong.",
    };
  }
}

export default function PreviewPage(): ReactNode {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const [phase, setPhase] = useState<Phase>("loading");
  const [site, setSite] = useState<SiteDetail | null>(null);
  const [error, setError] = useState<string>("");
  const online = useOnline();

  const applyLoad = useCallback((load: SiteLoad): void => {
    if (load.kind === "ready") {
      setSite(load.site);
      setPhase("ready");
    } else {
      setError(load.message);
      setPhase("error");
    }
  }, []);

  // Initial load — settle state in the async continuation, never synchronously.
  useEffect(() => {
    let cancelled = false;
    void fetchSite(slug).then((load) => {
      if (!cancelled) {
        applyLoad(load);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [slug, applyLoad]);

  function retry(): void {
    setPhase("loading");
    setError("");
    void fetchSite(slug).then(applyLoad);
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-10">
      <div className="flex items-center justify-between gap-3">
        <Link href="/templates" className="font-mono text-xs text-neutral-500 hover:text-neutral-900">
          ← mintlaunch.app templates
        </Link>
        {site !== null && (
          <span className="rounded-full border border-neutral-300 bg-neutral-100 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-neutral-600">
            {site.status} · {site.slug}
          </span>
        )}
      </div>

      {/* Offline banner with explicit Retry (docs/AGENTS.md §6.4). */}
      {!online && (
        <div
          role="alert"
          className="mt-6 flex items-start justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3"
        >
          <p className="text-sm text-amber-900">
            You appear to be offline — this preview may be out of date.
          </p>
          <button
            type="button"
            onClick={retry}
            className="shrink-0 rounded-md border border-amber-400 px-2.5 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100"
          >
            Retry
          </button>
        </div>
      )}

      {/* 1. Loading — skeleton, never a blank screen (docs/AGENTS.md §6.1). */}
      {phase === "loading" && (
        <div aria-busy="true" aria-label="Loading preview" className="mt-6 animate-pulse space-y-4">
          <div className="h-40 rounded-xl bg-neutral-200" />
          <div className="h-4 w-1/3 rounded bg-neutral-200" />
          <div className="h-28 rounded-xl bg-neutral-200" />
          <div className="h-28 rounded-xl bg-neutral-200" />
        </div>
      )}

      {/* 3. Error — message plus an explicit Retry (docs/AGENTS.md §6.3). */}
      {phase === "error" && (
        <div role="alert" className="mt-6 rounded-xl border border-red-300 bg-red-50 p-6">
          <p className="text-sm font-medium text-red-900">We could not load this preview.</p>
          <p className="mt-1 text-sm text-red-800">{error}</p>
          <button
            type="button"
            onClick={retry}
            className="mt-4 rounded-lg border border-red-400 px-3.5 py-1.5 text-sm font-medium text-red-900 hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      )}

      {/* Ready — the renderer owns the Empty case (docs/AGENTS.md §6.2). */}
      {phase === "ready" && site !== null && (
        <div className="mt-6">
          <header className="mb-4">
            <p className="font-mono text-xs uppercase tracking-widest text-neutral-500">
              {site.template.category} · {site.template.name}
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-neutral-950">
              Live preview
            </h1>
            <p className="mt-1 text-sm text-neutral-600">{site.template.description}</p>
          </header>

          {/* Full template UI when one exists (Phase 3); generic renderer otherwise. */}
          <TemplateOrFallback
            componentKey={site.template.componentKey}
            content={site.content}
            fallback={
              <SitePreview
                content={site.content}
                templateName={site.template.name}
                fieldsSchema={site.template.fieldsSchema}
              />
            }
          />

          <div className="mt-6">
            <LeadForm siteSlug={site.slug} />
          </div>
        </div>
      )}
    </main>
  );
}
