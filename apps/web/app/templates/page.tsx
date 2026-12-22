"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  TEMPLATE_CATEGORIES,
  TEMPLATE_CATEGORY_LABELS,
  type SiteDetail,
  type TemplateCategory,
  type TemplateListResult,
} from "@mintlaunch/shared";
import { apiRequest } from "@/lib/api";
import { useOnline } from "@/lib/useOnline";
import { ImagePlaceholder } from "@/components/ImagePlaceholder";

type Phase = "loading" | "ready" | "error";

/** Outcome of one catalogue fetch — plain data, no React state. */
type TemplatesLoad =
  | { kind: "ready"; result: TemplateListResult }
  | { kind: "failed"; message: string };

/**
 * Fetch the catalogue. Module-level and React-free so it can run from an
 * effect's `.then` continuation (react-hooks/set-state-in-effect) as well as
 * from event handlers.
 */
async function fetchTemplates(category: TemplateCategory | null): Promise<TemplatesLoad> {
  const params = new URLSearchParams({ limit: "24" });
  if (category !== null) {
    params.set("category", category);
  }

  try {
    const result = await apiRequest<TemplateListResult>(`/templates?${params.toString()}`);
    return { kind: "ready", result };
  } catch (caught) {
    return {
      kind: "failed",
      message: caught instanceof Error ? caught.message : "Something went wrong.",
    };
  }
}

/** Category placeholder colours — thumbnails arrive with the template UIs. */
const CATEGORY_SURFACE: Record<TemplateCategory, string> = {
  PORTFOLIO: "from-emerald-50 to-teal-100",
  AGENCY: "from-violet-50 to-purple-100",
  LOCAL_BUSINESS: "from-amber-50 to-orange-100",
  SAAS: "from-sky-50 to-indigo-100",
};

/**
 * Public template catalogue — a data-driven view implementing all four
 * mandatory UI states (docs/AGENTS.md §6):
 *   1. Loading  — skeleton card grid
 *   2. Empty    — per-filter empty state with a "clear filters" action
 *   3. Error    — failure message + explicit Retry
 *   4. Offline  — navigator store + Retry button
 */
export default function TemplatesPage(): ReactNode {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("loading");
  const [result, setResult] = useState<TemplateListResult | null>(null);
  const [error, setError] = useState<string>("");
  const [category, setCategory] = useState<TemplateCategory | null>(null);
  const [creatingSlug, setCreatingSlug] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState<string>("");
  const online = useOnline();

  const applyResult = useCallback((load: TemplatesLoad): void => {
    if (load.kind === "ready") {
      setResult(load.result);
      setPhase("ready");
    } else {
      setError(load.message);
      setPhase("error");
    }
  }, []);

  // Initial load — settle state in the async continuation, never synchronously.
  useEffect(() => {
    let cancelled = false;
    void fetchTemplates(null).then((load) => {
      if (!cancelled) {
        applyResult(load);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [applyResult]);

  /** Load a category (null = all) — used by chips and the Retry buttons. */
  function loadCategory(next: TemplateCategory | null): void {
    setCategory(next);
    setPhase("loading");
    setError("");
    void fetchTemplates(next).then(applyResult);
  }

  /**
   * Instantiate a preview site from a template (Phase 2C) and navigate to it.
   * Failure stays local to the catalogue view — no navigation, explicit copy.
   */
  async function openPreview(templateSlug: string): Promise<void> {
    if (creatingSlug !== null) {
      return;
    }
    setCreatingSlug(templateSlug);
    setPreviewError("");
    try {
      const site = await apiRequest<SiteDetail>("/sites", {
        method: "POST",
        body: { templateSlug },
      });
      router.push(`/preview/${site.slug}`);
    } catch (caught) {
      setPreviewError(caught instanceof Error ? caught.message : "Something went wrong.");
      setCreatingSlug(null);
    }
  }

  const isOffline = !online;
  const isEmpty = phase === "ready" && (result?.items.length ?? 0) === 0;

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-16">
      <Link href="/" className="font-mono text-xs text-neutral-500 hover:text-neutral-900">
        ← mintlaunch.app
      </Link>

      <header className="mt-8">
        <p className="font-mono text-xs uppercase tracking-widest text-neutral-500">
          docs/AGENTS.md §5 — locked verticals
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-neutral-950">
          Template catalogue
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-neutral-600">
          Four white-label starters, one per locked vertical. Pick a category to filter.
        </p>
      </header>

      {/* Offline banner — visible whenever disconnected (§6.4). */}
      {isOffline && (
        <div
          role="alert"
          className="mt-6 flex items-start justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3"
        >
          <p className="text-sm text-amber-900">
            You appear to be offline. The catalogue may be out of date.
          </p>
          <button
            type="button"
            onClick={() => {
              if (navigator.onLine) {
                loadCategory(category);
              }
            }}
            className="shrink-0 rounded-md border border-amber-400 px-2.5 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100"
          >
            Retry
          </button>
        </div>
      )}

      {/* Preview instantiation failure — banner with Retry via the buttons below. */}
      {previewError.length > 0 && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          Could not start a preview: {previewError}
        </div>
      )}

      {/* Category filter chips. */}
      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        <button
          type="button"
          onClick={() => loadCategory(null)}
          aria-pressed={category === null}
          className={
            category === null
              ? "rounded-full bg-neutral-950 px-3.5 py-1.5 text-xs font-medium text-white"
              : "rounded-full border border-neutral-300 px-3.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
          }
        >
          All
        </button>
        {TEMPLATE_CATEGORIES.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => loadCategory(value)}
            aria-pressed={category === value}
            className={
              category === value
                ? "rounded-full bg-neutral-950 px-3.5 py-1.5 text-xs font-medium text-white"
                : "rounded-full border border-neutral-300 px-3.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
            }
          >
            {TEMPLATE_CATEGORY_LABELS[value]}
          </button>
        ))}
      </div>

      {/* 1. Loading — skeleton grid, never a blank screen (§6.1). */}
      {phase === "loading" && (
        <div
          aria-busy="true"
          aria-label="Loading templates"
          className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="animate-pulse rounded-xl border border-neutral-200 bg-white p-4">
              <div className="h-32 rounded-lg bg-neutral-200" />
              <div className="mt-4 h-4 w-2/3 rounded bg-neutral-200" />
              <div className="mt-2 h-3 w-full rounded bg-neutral-200" />
              <div className="mt-1.5 h-3 w-4/5 rounded bg-neutral-200" />
            </div>
          ))}
        </div>
      )}

      {/* 2. Empty — real copy plus a next action (§6.2). */}
      {isEmpty && !isOffline && (
        <div className="mt-8 rounded-xl border border-neutral-200 bg-white p-10 text-center shadow-sm">
          <p className="text-sm text-neutral-600">
            {category === null
              ? "No templates are published yet. The catalogue fills up as verticals ship."
              : `No published templates in “${TEMPLATE_CATEGORY_LABELS[category]}” yet.`}
          </p>
          {category !== null && (
            <button
              type="button"
              onClick={() => loadCategory(null)}
              className="mt-5 rounded-lg bg-neutral-950 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
            >
              Show all templates
            </button>
          )}
        </div>
      )}

      {/* 3. Error — message plus an explicit Retry (§6.3). */}
      {phase === "error" && (
        <div role="alert" className="mt-8 rounded-xl border border-red-300 bg-red-50 p-6">
          <p className="text-sm font-medium text-red-900">We could not load the catalogue.</p>
          <p className="mt-1 text-sm text-red-800">{error}</p>
          <button
            type="button"
            onClick={() => loadCategory(category)}
            className="mt-4 rounded-lg border border-red-400 px-3.5 py-1.5 text-sm font-medium text-red-900 hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      )}

      {/* Ready — the happy path. */}
      {phase === "ready" && result !== null && result.items.length > 0 && (
        <>
          <p className="mt-6 font-mono text-xs text-neutral-500">
            {result.items.length} of {result.total} template{result.total === 1 ? "" : "s"}
            {result.hasMore ? ` · more available` : ""}
          </p>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {result.items.map((template) => (
              <article
                key={template.id}
                className="flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm transition hover:shadow-md"
              >
                {/* Thumbnail slot — highlighted so it is obvious where the
                    template preview image goes (Phase 9.1). */}
                <div
                  className={`flex h-32 items-center justify-center bg-gradient-to-br ${CATEGORY_SURFACE[template.category]} p-3`}
                >
                  <ImagePlaceholder
                    label="Thumbnail goes here"
                    hint={TEMPLATE_CATEGORY_LABELS[template.category]}
                    accent="#6b6b76"
                    compact
                    className="h-full w-full"
                  />
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="text-sm font-semibold text-neutral-900">{template.name}</h2>
                    <span className="shrink-0 font-mono text-[10px] uppercase tracking-wide text-neutral-400">
                      {template.category}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-neutral-600">
                    {template.description}
                  </p>

                  <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-3">
                    <p className="text-xs text-neutral-700">
                      <span className="font-medium">${template.basePriceUsd}</span>
                      <span className="text-neutral-400"> · </span>
                      <span className="font-medium">₹{template.basePriceInr}</span>
                    </p>
                    <span className="break-all font-mono text-[10px] text-neutral-400">
                      {template.slug}
                    </span>
                  </div>

                  {/* Phase 2C — instantiate a preview site and open it. */}
                  <button
                    type="button"
                    onClick={() => void openPreview(template.slug)}
                    disabled={creatingSlug !== null}
                    className="mt-3 w-full rounded-lg bg-neutral-950 px-3 py-2 text-xs font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {creatingSlug === template.slug ? "Starting preview…" : "Live preview"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
