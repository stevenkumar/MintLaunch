import { TEMPLATE_CATEGORIES, TEMPLATE_CATEGORY_LABELS } from "@mintlaunch/shared";
import Link from "next/link";
import type { ReactNode } from "react";

const WORKSPACE_CHECKS: readonly { label: string; detail: string }[] = [
  { label: "Monorepo scaffold", detail: "npm workspaces — apps/* + packages/*" },
  { label: "AI guardrails", detail: "docs/AGENTS.md plus root pointers" },
  { label: "PostgreSQL 16", detail: "docker-compose.yml on port 5432" },
  { label: "Prisma schema and seed", detail: "four idempotent V1 templates" },
  { label: "Shared contracts", detail: "packages/shared — types, enums, envelope" },
  { label: "Health endpoint", detail: "GET /api/v1/health" },
  { label: "Web shell", detail: "Next.js App Router and Tailwind CSS" },
  { label: "Auth (Phase 2A)", detail: "register · login · refresh · logout · me" },
  { label: "Templates (Phase 2B)", detail: "GET /api/v1/templates + catalogue page" },
  { label: "Sites & previews (Phase 2C)", detail: "POST/GET /api/v1/sites + /preview route" },
  { label: "Lead capture (Phase 2D)", detail: "POST /api/v1/leads + enquiry form" },
  { label: "Template UIs (Phase 3)", detail: "four full renderers keyed by componentKey" },
  { label: "Dashboard & leads inbox (Phase 4)", detail: "GET /sites · GET/PATCH /leads + /dashboard" },
  { label: "Site editor (Phase 5)", detail: "PATCH /sites/:id + fieldsSchema form + live preview" },
  { label: "Publish flow (Phase 6)", detail: "POST /sites/:id/publish · unpublish + slug claiming" },
  { label: "Media upload (Phase 7)", detail: "POST/GET/DELETE /api/v1/media + editor media picker" },
  { label: "Template completeness (Phase 8)", detail: "sticky nav + footer + skills, experience, about, reviews" },
  { label: "Template catalogue ×10 (Phase 9)", detail: "six new portfolio styles: editorial, minimal, pop, swiss, conversion, creative" },
  { label: "Reference-grade visuals (Phase 9.1)", detail: "Google display fonts, clay SVG hero scenes, highlighted image slots" },
];

const PENDING: readonly string[] = [
  "Notifications",
];

const HEALTH_COMMAND = "curl.exe -s http://localhost:4000/api/v1/health";

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }): ReactNode {
  return (
    <div className="mb-5">
      <p className="font-mono text-xs uppercase tracking-widest text-neutral-500">{eyebrow}</p>
      <h2 className="mt-1 text-xl font-semibold tracking-tight text-neutral-900">{title}</h2>
    </div>
  );
}

export default function HomePage(): ReactNode {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-16 sm:py-24">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="grid h-9 w-9 place-items-center rounded-lg bg-neutral-950 text-sm font-bold text-white"
          >
            M
          </span>
          <span className="font-mono text-sm text-neutral-500">mintlaunch.app</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/templates"
            className="text-sm font-medium text-neutral-600 transition hover:text-neutral-950"
          >
            Templates
          </Link>
          <Link
            href="/dashboard"
            className="text-sm font-medium text-neutral-600 transition hover:text-neutral-950"
          >
            Dashboard
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-800 transition hover:bg-neutral-100"
          >
            Sign in
          </Link>
          <span className="rounded-full border border-neutral-300 px-3 py-1 font-mono text-xs text-neutral-600">
            Phase 9.1
          </span>
        </div>
      </header>

      <section className="mt-16 max-w-2xl">
        <h1 className="text-5xl font-semibold tracking-tight text-neutral-950 sm:text-6xl">
          MintLaunch
        </h1>
        <p className="mt-4 text-lg text-neutral-600">
          Global white-label website templates with instant previews.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-neutral-500">
          Phases 1–9 complete and gated: scaffold, auth, the template catalogue with ten full
          template designs, instant previews, lead capture, the owner dashboard with its leads
          inbox, the schema-driven site editor with live preview, the publish flow that takes a
          site from preview to a claimed public URL, media upload with the editor&apos;s image
          picker, complete per-vertical template anatomy, and six new portfolio styles — all
          wired through the shared API envelope.
        </p>
      </section>

      <section className="mt-16">
        <SectionHeading eyebrow="docs/AGENTS.md §5" title="Locked V1 verticals" />
        <ul className="flex flex-wrap gap-3">
          {TEMPLATE_CATEGORIES.map((category) => (
            <li
              key={category}
              className="flex items-baseline gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 shadow-sm"
            >
              <span className="font-mono text-[11px] uppercase tracking-wide text-neutral-400">
                {category}
              </span>
              <span className="text-sm font-medium text-neutral-800">
                {TEMPLATE_CATEGORY_LABELS[category]}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-neutral-500">
          These four are locked. Adding a fifth requires an explicit decision.
        </p>
      </section>

      <section className="mt-16 grid gap-10 md:grid-cols-2">
        <div>
          <SectionHeading eyebrow="Scaffold" title="Workspace status" />
          <ul className="space-y-3">
            {WORKSPACE_CHECKS.map((item) => (
              <li key={item.label} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-emerald-500 text-[10px] font-bold text-white"
                >
                  ✓
                </span>
                <span>
                  <span className="block text-sm font-medium text-neutral-800">{item.label}</span>
                  <span className="block font-mono text-xs text-neutral-500">{item.detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <SectionHeading eyebrow="Out of scope" title="Still not built" />
          <ul className="space-y-3">
            {PENDING.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border border-neutral-300 text-[10px] text-neutral-400"
                >
                  ·
                </span>
                <span className="text-sm text-neutral-600">{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
            <p className="font-mono text-[11px] uppercase tracking-wide text-neutral-400">
              Verify the API
            </p>
            <code className="mt-2 block break-all font-mono text-xs text-neutral-800">
              {HEALTH_COMMAND}
            </code>
            <p className="mt-2 text-xs text-neutral-500">
              Use curl.exe on Windows PowerShell — plain curl is an alias there.
            </p>
          </div>
        </div>
      </section>

      <footer className="mt-20 border-t border-neutral-200 pt-6 text-xs text-neutral-500">
        MintLaunch · core loop live · rules live in docs/AGENTS.md
      </footer>
    </main>
  );
}
