"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  parseTemplateFields,
  type ApiErrorDetail,
  type SiteDetail,
  type SiteSummary,
  type TemplateField,
} from "@mintlaunch/shared";
import { ApiRequestError, apiRequest } from "@/lib/api";
import { clearStoredSession, readStoredSession } from "@/lib/auth-storage";
import { useOnline } from "@/lib/useOnline";

/** Per-view state — all four mandatory UI states live here (§6). */
type EditorState =
  | { kind: "loading" }
  | { kind: "signedOut" }
  | { kind: "forbidden" }
  | { kind: "ready"; site: SiteDetail }
  | { kind: "error"; message: string };

type SaveError = { message: string; details: ApiErrorDetail[] };

const INPUT_CLASS =
  "w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-950 focus:outline-none";
const LABEL_CLASS = "mb-1.5 flex items-baseline justify-between gap-2 text-sm font-medium text-neutral-800";
const HINT_CLASS = "mt-1 text-xs text-neutral-500";

const HOUR_LABELS: readonly { key: string; label: string }[] = [
  { key: "monday", label: "Monday" },
  { key: "tuesday", label: "Tuesday" },
  { key: "wednesday", label: "Wednesday" },
  { key: "thursday", label: "Thursday" },
  { key: "friday", label: "Friday" },
  { key: "saturday", label: "Saturday" },
  { key: "sunday", label: "Sunday" },
];

const SITE_STATUS_BADGE_CLASSES: Record<string, string> = {
  PREVIEW: "border-neutral-300 bg-neutral-100 text-neutral-600",
  LIVE: "border-emerald-300 bg-emerald-50 text-emerald-700",
};

// ---------------------------------------------------------------------------
// Plain helpers — module-level, no React state (safe from any continuation).
// ---------------------------------------------------------------------------

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Structured clone without `any`: JSON round-trip, narrowed on the way out. */
function cloneRecord(value: unknown): Record<string, unknown> {
  if (!isRecord(value)) {
    return {};
  }
  const parsed: unknown = JSON.parse(JSON.stringify(value));
  return isRecord(parsed) ? parsed : {};
}

/** Resolve a dotted path (`hero.name`) inside a nested object. */
function getPathValue(root: unknown, path: string): unknown {
  let current: unknown = root;
  for (const segment of path.split(".")) {
    if (!isRecord(current)) {
      return undefined;
    }
    current = current[segment];
  }
  return current;
}

/** Immutable dotted-path write; intermediate records are created as needed. */
function setPathValue(
  root: Record<string, unknown>,
  path: string,
  value: unknown,
): Record<string, unknown> {
  const [head, ...rest] = path.split(".");
  if (head === undefined) {
    return root;
  }
  if (rest.length === 0) {
    return { ...root, [head]: value };
  }
  const child = isRecord(root[head]) ? root[head] : {};
  return { ...root, [head]: setPathValue(child, rest.join("."), value) };
}

/** Only the edited top-level branches are sent — untouched keys keep
 *  falling back to `Template.defaultData` on the read path. */
function pickSegments(root: Record<string, unknown>, segments: string[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const segment of segments) {
    if (segment in root) {
      out[segment] = root[segment];
    }
  }
  return out;
}

function asText(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function asTags(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((tag): tag is string => typeof tag === "string")
    : [];
}

/**
 * Load the site plus the caller's ownership proof. Module-level and
 * side-effect-free with respect to React — safe from an effect's async
 * continuation (react-hooks/set-state-in-effect) and from event handlers.
 */
async function loadEditor(slug: string): Promise<Exclude<EditorState, { kind: "loading" }>> {
  const stored = readStoredSession();
  if (stored === null) {
    return { kind: "signedOut" };
  }
  try {
    const [site, owned] = await Promise.all([
      apiRequest<SiteDetail>(`/sites/${encodeURIComponent(slug)}`),
      apiRequest<SiteSummary[]>("/sites", { accessToken: stored.accessToken }),
    ]);
    // The read path is public; editing is owner-only, so prove ownership
    // before rendering the form instead of failing on the first save.
    return owned.some((summary) => summary.id === site.id)
      ? { kind: "ready", site }
      : { kind: "forbidden" };
  } catch (caught) {
    if (
      caught instanceof ApiRequestError &&
      (caught.status === 401 || caught.code === "UNAUTHORIZED")
    ) {
      return { kind: "signedOut" };
    }
    if (caught instanceof ApiRequestError && caught.status === 404) {
      return { kind: "error", message: "This site does not exist any more." };
    }
    return {
      kind: "error",
      message: caught instanceof Error ? caught.message : "Something went wrong.",
    };
  }
}

// ---------------------------------------------------------------------------
// Field controls — one per vocabulary entry (shared `TemplateField`).
// ---------------------------------------------------------------------------

function ScalarControl({
  field,
  value,
  onChange,
}: {
  field: TemplateField;
  value: unknown;
  onChange: (next: unknown) => void;
}): ReactNode {
  const type = field.type ?? "text";
  const text = asText(value);
  const maxLength = field.maxLength;

  if (type === "textarea") {
    return (
      <textarea
        className={INPUT_CLASS}
        rows={4}
        value={text}
        maxLength={maxLength}
        placeholder={field.label}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }

  if (type === "select") {
    const options = field.options ?? [];
    return (
      <select
        className={INPUT_CLASS}
        value={text}
        onChange={(event) => onChange(event.target.value)}
      >
        {!field.required && <option value="">— none —</option>}
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    );
  }

  if (type === "color") {
    const picker = /^#[0-9a-fA-F]{6}$/.test(text) ? text : "#000000";
    return (
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={picker}
          aria-label={field.label ?? field.key}
          className="h-10 w-14 shrink-0 cursor-pointer rounded-lg border border-neutral-300 bg-white p-1"
          onChange={(event) => onChange(event.target.value)}
        />
        <input
          className={INPUT_CLASS}
          value={text}
          maxLength={7}
          placeholder="#2563eb"
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
    );
  }

  if (type === "tags") {
    const tags = asTags(value);
    return (
      <>
        <input
          className={INPUT_CLASS}
          value={tags.join(", ")}
          placeholder="comma, separated, tags"
          onChange={(event) => onChange(event.target.value.split(",").map((t) => t.trim()))}
          onBlur={() => {
            const cleaned = tags.filter((tag) => tag.length > 0);
            if (cleaned.length !== tags.length) {
              onChange(cleaned);
            }
          }}
        />
        <p className={HINT_CLASS}>
          {tags.length}
          {typeof field.maxItems === "number" ? ` / ${field.maxItems}` : ""} tags
        </p>
      </>
    );
  }

  if (type === "image") {
    return (
      <>
        <input
          className={INPUT_CLASS}
          value={text}
          maxLength={2048}
          placeholder="https://…/image.png"
          onChange={(event) => onChange(event.target.value)}
        />
        <p className={HINT_CLASS}>Paste an image URL — the media picker ships with Phase 7.</p>
      </>
    );
  }

  const inputType =
    type === "url" ? "url" : type === "email" ? "email" : type === "tel" ? "tel" : "text";
  return (
    <input
      type={inputType}
      className={INPUT_CLASS}
      value={text}
      maxLength={maxLength ?? 2048}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

function ListControl({
  field,
  value,
  onChange,
}: {
  field: TemplateField;
  value: unknown;
  onChange: (next: unknown) => void;
}): ReactNode {
  const items = Array.isArray(value) ? value.filter(isRecord) : [];
  const itemFields = field.itemFields ?? [];
  const maxItems = field.maxItems ?? 50;

  function updateItem(index: number, key: string, next: unknown): void {
    onChange(items.map((item, i) => (i === index ? { ...item, [key]: next } : item)));
  }

  return (
    <div className="space-y-3">
      {items.length === 0 && (
        <p className="rounded-lg border border-dashed border-neutral-300 px-3 py-4 text-center text-xs text-neutral-500">
          No items yet — add the first one below.
        </p>
      )}

      {items.map((item, index) => (
        <div key={index} className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wide text-neutral-400">
              {field.label ?? "Item"} {index + 1}
            </span>
            <button
              type="button"
              onClick={() => onChange(items.filter((_, i) => i !== index))}
              className="rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs font-medium text-neutral-600 hover:bg-neutral-100"
            >
              Remove
            </button>
          </div>
          <div className="space-y-3">
            {itemFields.map((itemField) => (
              <div key={itemField.key}>
                <label className={LABEL_CLASS}>
                  <span>
                    {itemField.label ?? itemField.key}
                    {itemField.required === true && (
                      <span className="text-red-500"> *</span>
                    )}
                  </span>
                </label>
                <ScalarControl
                  field={itemField}
                  value={getPathValue(item, itemField.key)}
                  onChange={(next) => updateItem(index, itemField.key, next)}
                />
              </div>
            ))}
          </div>
        </div>
      ))}

      <button
        type="button"
        disabled={items.length >= maxItems}
        onClick={() => {
          const blank: Record<string, unknown> = {};
          for (const itemField of itemFields) {
            if (itemField.type === "tags") {
              blank[itemField.key] = [];
            }
          }
          onChange([...items, blank]);
        }}
        className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {items.length >= maxItems ? `Maximum ${maxItems} items` : `Add ${field.label ?? "item"}`}
      </button>
    </div>
  );
}

function HoursControl({
  field,
  value,
  onChange,
}: {
  field: TemplateField;
  value: unknown;
  onChange: (next: unknown) => void;
}): ReactNode {
  const record = isRecord(value) ? value : {};
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {HOUR_LABELS.map((day) => (
        <label key={day.key} className="flex items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2">
          <span className="text-xs font-medium text-neutral-600">{day.label}</span>
          <input
            className="w-40 rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-right text-sm text-neutral-900 focus:border-neutral-950 focus:outline-none"
            value={asText(record[day.key])}
            maxLength={60}
            placeholder="09:00 – 19:00"
            onChange={(event) => onChange({ ...record, [day.key]: event.target.value })}
          />
        </label>
      ))}
      <p className={HINT_CLASS}>{field.label ?? "Opening hours"} — use “Closed” for a day off.</p>
    </div>
  );
}

function FieldControl({
  field,
  value,
  onChange,
}: {
  field: TemplateField;
  value: unknown;
  onChange: (next: unknown) => void;
}): ReactNode {
  const type = field.type ?? "text";
  if (type === "list") {
    return <ListControl field={field} value={value} onChange={onChange} />;
  }
  if (type === "hours") {
    return <HoursControl field={field} value={value} onChange={onChange} />;
  }
  return <ScalarControl field={field} value={value} onChange={onChange} />;
}

// ---------------------------------------------------------------------------
// The editor view.
// ---------------------------------------------------------------------------

/**
 * Site editor — owner-only `customData` editing against the template's
 * `fieldsSchema`, with a live preview alongside (Phase 5).
 *
 * Four mandatory UI states (docs/AGENTS.md §6):
 *   1. Loading  — skeleton while site + ownership resolve
 *   2. Empty    — signed out / not the owner, each with a next action
 *   3. Error    — failure message + explicit Retry
 *   4. Offline  — navigator.onLine banner + Retry
 */
export default function EditorPage(): ReactNode {
  const params = useParams();
  const slug = typeof params?.slug === "string" ? params.slug : "";

  const [load, setLoad] = useState<EditorState>({ kind: "loading" });
  const [content, setContent] = useState<Record<string, unknown> | null>(null);
  const [dirty, setDirty] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<SaveError | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [previewBump, setPreviewBump] = useState(0);
  const [publishOpen, setPublishOpen] = useState(false);
  const [publishSlug, setPublishSlug] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [publishNotice, setPublishNotice] = useState<string | null>(null);
  const [publishError, setPublishError] = useState<string | null>(null);
  const online = useOnline();

  /** Fold one load result into state. Only called from async continuations
   *  and event handlers, never synchronously from an effect. */
  const applyResult = useCallback((result: Exclude<EditorState, { kind: "loading" }>): void => {
    if (result.kind === "signedOut") {
      clearStoredSession();
    }
    setLoad(result);
    if (result.kind === "ready") {
      setContent(cloneRecord(result.site.content));
      setDirty([]);
      setSaveError(null);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void loadEditor(slug).then((result) => {
      if (!cancelled) {
        applyResult(result);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [slug, applyResult]);

  function handleRetry(): void {
    setLoad({ kind: "loading" });
    void loadEditor(slug).then(applyResult);
  }

  function handleFieldChange(path: string, next: unknown): void {
    setContent((prev) => (prev === null ? prev : setPathValue(prev, path, next)));
    const segment = path.split(".")[0];
    if (segment !== undefined) {
      setDirty((prev) => (prev.includes(segment) ? prev : [...prev, segment]));
    }
    setSaveError(null);
  }

  /** Persist only the edited branches; success re-seeds form + preview. */
  async function handleSave(): Promise<void> {
    if (load.kind !== "ready" || content === null || dirty.length === 0) {
      return;
    }
    const stored = readStoredSession();
    if (stored === null) {
      clearStoredSession();
      setLoad({ kind: "signedOut" });
      return;
    }

    setSaving(true);
    setSaveError(null);
    try {
      const updated = await apiRequest<SiteDetail>(`/sites/${load.site.id}`, {
        method: "PATCH",
        body: { customData: pickSegments(content, dirty) },
        accessToken: stored.accessToken,
      });
      setLoad({ kind: "ready", site: updated });
      setContent(cloneRecord(updated.content));
      setDirty([]);
      setLastSavedAt(new Date().toLocaleTimeString());
      setPreviewBump((n) => n + 1);
    } catch (caught) {
      if (
        caught instanceof ApiRequestError &&
        (caught.status === 401 || caught.code === "UNAUTHORIZED")
      ) {
        clearStoredSession();
        setLoad({ kind: "signedOut" });
        return;
      }
      if (caught instanceof ApiRequestError && caught.status === 404) {
        setSaveError({
          message: "Only the owner of this site can edit it.",
          details: [],
        });
        return;
      }
      if (caught instanceof ApiRequestError && caught.details.length > 0) {
        setSaveError({ message: caught.message, details: caught.details });
        return;
      }
      setSaveError({
        message: caught instanceof Error ? caught.message : "Could not save your changes.",
        details: [],
      });
    } finally {
      setSaving(false);
    }
  }

  /** PREVIEW -> LIVE, optionally to a chosen public slug (Phase 6). */
  async function handlePublish(): Promise<void> {
    if (load.kind !== "ready") {
      return;
    }
    const stored = readStoredSession();
    if (stored === null) {
      clearStoredSession();
      setLoad({ kind: "signedOut" });
      return;
    }

    const wantedSlug = publishSlug.trim().toLowerCase();
    setPublishing(true);
    setPublishError(null);
    setPublishNotice(null);
    try {
      const updated = await apiRequest<SiteDetail>(
        `/sites/${load.site.id}/publish`,
        {
          method: "POST",
          body: wantedSlug.length > 0 ? { slug: wantedSlug } : {},
          accessToken: stored.accessToken,
        },
      );
      setLoad({ kind: "ready", site: updated });
      setPublishOpen(false);
      setPublishSlug("");
      setPublishNotice(`Published — live at /${updated.slug}`);
      setPreviewBump((n) => n + 1);
    } catch (caught) {
      if (caught instanceof ApiRequestError && (caught.status === 401 || caught.code === "UNAUTHORIZED")) {
        clearStoredSession();
        setLoad({ kind: "signedOut" });
        return;
      }
      if (caught instanceof ApiRequestError && caught.status === 404) {
        setPublishError("Only the owner of this site can publish it.");
        return;
      }
      setPublishError(caught instanceof Error ? caught.message : "Could not publish.");
    } finally {
      setPublishing(false);
    }
  }

  /** LIVE -> PREVIEW — take the site off its public URL. */
  async function handleUnpublish(): Promise<void> {
    if (load.kind !== "ready") {
      return;
    }
    const stored = readStoredSession();
    if (stored === null) {
      clearStoredSession();
      setLoad({ kind: "signedOut" });
      return;
    }

    setPublishing(true);
    setPublishError(null);
    setPublishNotice(null);
    try {
      const updated = await apiRequest<SiteDetail>(`/sites/${load.site.id}/unpublish`, {
        method: "POST",
        body: {},
        accessToken: stored.accessToken,
      });
      setLoad({ kind: "ready", site: updated });
      setPublishNotice("Unpublished — back to preview status. The preview link keeps working.");
      setPreviewBump((n) => n + 1);
    } catch (caught) {
      if (caught instanceof ApiRequestError && (caught.status === 401 || caught.code === "UNAUTHORIZED")) {
        clearStoredSession();
        setLoad({ kind: "signedOut" });
        return;
      }
      setPublishError(caught instanceof Error ? caught.message : "Could not unpublish.");
    } finally {
      setPublishing(false);
    }
  }

  const isOffline = !online;
  const fields = load.kind === "ready" ? parseTemplateFields(load.site.template.fieldsSchema) : [];

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-12">
      {/* Offline banner — always visible while disconnected (§6.4). */}
      {isOffline && (
        <div
          role="alert"
          className="mb-6 flex items-start justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3"
        >
          <p className="text-sm text-amber-900">
            You appear to be offline. Your unsaved edits stay in this tab.
          </p>
          <button
            type="button"
            onClick={() => {
              if (navigator.onLine) {
                handleRetry();
              }
            }}
            className="shrink-0 rounded-md border border-amber-400 px-2.5 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100"
          >
            Retry
          </button>
        </div>
      )}

      <Link href="/dashboard" className="font-mono text-xs text-neutral-500 hover:text-neutral-900">
        ← dashboard
      </Link>

      {/* 1. Loading — skeleton, never a blank screen (§6.1). */}
      {load.kind === "loading" && (
        <div
          aria-busy="true"
          className="mt-8 animate-pulse space-y-4"
          aria-label="Loading the editor"
        >
          <div className="h-8 w-64 rounded bg-neutral-200" />
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="h-96 rounded-xl bg-neutral-200" />
            <div className="h-96 rounded-xl bg-neutral-200" />
          </div>
        </div>
      )}

      {/* 2. Empty — signed out, with the next action (§6.2). */}
      {load.kind === "signedOut" && !isOffline && (
        <div className="mt-8 rounded-xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-neutral-600">
            Sign in with the account that owns this site to edit it.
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

      {/* 2b. Empty — signed in, but not the owner (§6.2). */}
      {load.kind === "forbidden" && !isOffline && (
        <div className="mt-8 rounded-xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-neutral-600">
            This site belongs to a different account, so it cannot be edited here.
          </p>
          <Link
            href="/dashboard"
            className="mt-5 inline-block rounded-lg bg-neutral-950 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
          >
            Open your dashboard
          </Link>
        </div>
      )}

      {/* 3. Error — message plus an explicit Retry (§6.3). */}
      {load.kind === "error" && (
        <div role="alert" className="mt-8 rounded-xl border border-red-300 bg-red-50 p-6">
          <p className="text-sm font-medium text-red-900">We could not open the editor.</p>
          <p className="mt-1 text-sm text-red-800">{load.message}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-4 rounded-lg border border-red-400 px-3.5 py-1.5 text-sm font-medium text-red-900 hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      )}

      {/* Ready — the happy path. */}
      {load.kind === "ready" && content !== null && (
        <>
          <header className="mt-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tight text-neutral-950">
                  {load.site.template.name}
                </h1>
                <span
                  className={`rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide ${
                    SITE_STATUS_BADGE_CLASSES[load.site.status] ??
                    SITE_STATUS_BADGE_CLASSES.PREVIEW
                  }`}
                >
                  {load.site.status}
                </span>
              </div>
              <p className="mt-1 break-all font-mono text-xs text-neutral-500">/{load.site.slug}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-neutral-500" aria-live="polite">
                {lastSavedAt !== null && dirty.length === 0
                  ? `Saved ✓ at ${lastSavedAt}`
                  : dirty.length > 0
                    ? `${dirty.length} section${dirty.length === 1 ? "" : "s"} changed`
                    : "All changes saved"}
              </span>
              <button
                type="button"
                onClick={() => void handleSave()}
                disabled={saving || dirty.length === 0}
                className="rounded-lg bg-neutral-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {saving ? "Saving…" : "Save changes"}
              </button>
              {load.site.status === "PREVIEW" ? (
                <button
                  type="button"
                  onClick={() => {
                    setPublishOpen((open) => !open);
                    setPublishError(null);
                    setPublishNotice(null);
                  }}
                  disabled={publishing}
                  className="rounded-lg border border-neutral-950 px-4 py-2 text-sm font-medium text-neutral-950 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Publish…
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleUnpublish()}
                  disabled={publishing}
                  className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-600 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {publishing ? "Working…" : "Unpublish"}
                </button>
              )}
            </div>
          </header>

          {/* Publish notices + slug chooser (Phase 6). */}
          {publishNotice !== null && (
            <p
              role="status"
              className="mt-4 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
            >
              {publishNotice}
              {load.site.status === "LIVE" && (
                <Link
                  href={`/preview/${load.site.slug}`}
                  target="_blank"
                  className="ml-2 font-medium underline"
                >
                  Open /{load.site.slug}
                </Link>
              )}
            </p>
          )}
          {publishError !== null && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
            >
              {publishError}
            </p>
          )}
          {publishOpen && load.site.status === "PREVIEW" && (
            <div className="mt-4 rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
              <label className={LABEL_CLASS}>
                <span>Public address (optional)</span>
                <span className="font-mono text-[10px] font-normal text-neutral-400">
                  POST /sites/:id/publish
                </span>
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm text-neutral-400">mintlaunch.app/</span>
                <input
                  className={INPUT_CLASS + " max-w-xs"}
                  value={publishSlug}
                  maxLength={64}
                  placeholder={load.site.slug.startsWith("preview-") ? "my-site" : load.site.slug}
                  onChange={(event) => setPublishSlug(event.target.value)}
                />
                <button
                  type="button"
                  onClick={() => void handlePublish()}
                  disabled={publishing}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {publishing ? "Publishing…" : "Go live"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPublishOpen(false);
                    setPublishError(null);
                  }}
                  className="rounded-lg border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-100"
                >
                  Cancel
                </button>
              </div>
              <p className={HINT_CLASS}>
                Leave blank to keep <span className="font-mono">/{load.site.slug}</span>. Letters,
                numbers and hyphens only — 3–64 characters, and no <span className="font-mono">preview-</span> prefix.
              </p>
            </div>
          )}

          {saveError !== null && (
            <div role="alert" className="mt-6 rounded-xl border border-red-300 bg-red-50 p-4">
              <p className="text-sm font-medium text-red-900">{saveError.message}</p>
              {saveError.details.length > 0 && (
                <ul className="mt-2 list-inside list-disc space-y-1">
                  {saveError.details.map((detail, index) => (
                    <li key={index} className="text-sm text-red-800">
                      <span className="font-mono text-xs">{detail.path}</span>
                      {detail.path !== undefined ? ": " : ""}
                      {detail.message}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            {/* ---- form ---- */}
            <section aria-label="Site fields" className="space-y-6">
              {fields.length === 0 && (
                <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-6 text-center">
                  <p className="text-sm text-neutral-600">
                    This template publishes no editable fields yet — nothing to change here.
                  </p>
                </div>
              )}

              {fields.map((field) => (
                <div key={field.key} className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
                  <label className={LABEL_CLASS}>
                    <span>
                      {field.label ?? field.key}
                      {field.required === true && <span className="text-red-500"> *</span>}
                    </span>
                    <span className="font-mono text-[10px] font-normal text-neutral-400">
                      {field.key}
                    </span>
                  </label>
                  <FieldControl
                    field={field}
                    value={getPathValue(content, field.key)}
                    onChange={(next) => handleFieldChange(field.key, next)}
                  />
                </div>
              ))}
            </section>

            {/* ---- live preview ---- */}
            <section aria-label="Live preview" className="lg:sticky lg:top-8 lg:self-start">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-neutral-900">Live preview</h2>
                <Link
                  href={`/preview/${load.site.slug}`}
                  target="_blank"
                  className="text-xs font-medium text-neutral-600 underline hover:text-neutral-950"
                >
                  Open full preview
                </Link>
              </div>
              {/* key = save count: each save remounts the iframe with fresh data */}
              <iframe
                key={previewBump}
                src={`/preview/${load.site.slug}`}
                title="Live preview of your site"
                className="h-[70vh] w-full rounded-xl border border-neutral-200 bg-white shadow-sm"
              />
              <p className={HINT_CLASS}>
                The preview reloads after every save. The lead form works inside it.
              </p>
            </section>
          </div>
        </>
      )}
    </main>
  );
}
