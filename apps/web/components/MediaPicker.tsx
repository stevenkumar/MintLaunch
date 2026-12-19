"use client";

/**
 * Image field control for the site editor (Phase 7).
 *
 * Replaces the plain URL text box with the full media flow:
 *   - paste any absolute/relative URL by hand (unchanged),
 *   - upload a file straight from the device,
 *   - pick from the caller's stored library, or remove an asset from it.
 *
 * The library implements the four mandatory UI states (docs/AGENTS.md §6):
 * loading skeleton, empty (with the upload action as the next step), error
 * + Retry, and the page-level offline banner while disconnected.
 */

import { useCallback, useState, type ReactNode } from "react";
import type { MediaAsset, TemplateField } from "@mintlaunch/shared";
import { ApiRequestError, apiRequest, apiUpload } from "@/lib/api";
import { readStoredSession } from "@/lib/auth-storage";

const INPUT_CLASS =
  "w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-950 focus:outline-none";
const HINT_CLASS = "mt-1 text-xs text-neutral-500";

/** Mirrors `core/media/storage.ts` — shown to the user before the API says it. */
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ACCEPTED_TYPES = "image/jpeg,image/png,image/webp,image/gif,image/svg+xml,image/avif";

/** Library state — loading / empty / error / ready (the four UI states). */
type LibraryState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "ready"; assets: MediaAsset[] }
  | { kind: "error"; message: string };

function errorMessage(caught: unknown): string {
  if (caught instanceof ApiRequestError) {
    return caught.message;
  }
  return caught instanceof Error ? caught.message : "Something went wrong.";
}

export function MediaPicker({
  field,
  value,
  onChange,
}: {
  field: TemplateField;
  value: unknown;
  onChange: (next: unknown) => void;
}): ReactNode {
  const currentUrl = typeof value === "string" ? value : "";
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [library, setLibrary] = useState<LibraryState>({ kind: "idle" });
  const [uploading, setUploading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadLibrary = useCallback(async (): Promise<void> => {
    const stored = readStoredSession();
    if (stored === null) {
      setLibrary({ kind: "error", message: "Your session expired — sign in again to see uploads." });
      return;
    }
    setLibrary({ kind: "loading" });
    try {
      const assets = await apiRequest<MediaAsset[]>("/media", { accessToken: stored.accessToken });
      setLibrary({ kind: "ready", assets });
    } catch (caught) {
      setLibrary({ kind: "error", message: errorMessage(caught) });
    }
  }, []);

  /** Toggling is an event handler, so the first fetch may start here (§6). */
  function handleToggleLibrary(): void {
    setLibraryOpen((open) => !open);
    if (!libraryOpen && library.kind === "idle") {
      void loadLibrary();
    }
  }

  async function handleUpload(file: File): Promise<void> {
    setActionError(null);
    if (file.size > MAX_UPLOAD_BYTES) {
      setActionError("Images must be 5 MB or smaller.");
      return;
    }
    const stored = readStoredSession();
    if (stored === null) {
      setActionError("Your session expired — sign in again to upload.");
      return;
    }

    setUploading(true);
    try {
      const asset = await apiUpload<MediaAsset>("/media", file, stored.accessToken);
      onChange(asset.url); // the field takes the fresh URL immediately
      setLibrary((prev) =>
        prev.kind === "ready" ? { kind: "ready", assets: [asset, ...prev.assets] } : prev,
      );
      setLibraryOpen(true);
      if (library.kind !== "ready") {
        void loadLibrary();
      }
    } catch (caught) {
      setActionError(errorMessage(caught));
    } finally {
      setUploading(false);
    }
  }

  async function handleRemove(asset: MediaAsset): Promise<void> {
    const stored = readStoredSession();
    if (stored === null) {
      setActionError("Your session expired — sign in again to manage uploads.");
      return;
    }
    setActionError(null);
    try {
      await apiRequest<{ id: string }>(`/media/${asset.id}`, {
        method: "DELETE",
        accessToken: stored.accessToken,
      });
      setLibrary((prev) =>
        prev.kind === "ready"
          ? { kind: "ready", assets: prev.assets.filter((a) => a.id !== asset.id) }
          : prev,
      );
      // The deleted file may still be referenced — clear it so the form
      // never saves a URL that now 404s.
      if (currentUrl === asset.url) {
        onChange("");
      }
    } catch (caught) {
      setActionError(errorMessage(caught));
    }
  }

  return (
    <div className="space-y-2">
      <input
        className={INPUT_CLASS}
        value={currentUrl}
        maxLength={2048}
        placeholder="https://…/image.png — or upload below"
        onChange={(event) => onChange(event.target.value)}
      />

      {currentUrl.length > 0 && (
        // eslint-disable-next-line @next/next/no-img-element -- remote/absolute
        <img
          src={currentUrl}
          alt="Current selection"
          className="h-28 rounded-lg border border-neutral-200 bg-neutral-50 object-cover"
        />
      )}

      <div className="flex flex-wrap items-center gap-2">
        <label className="cursor-pointer rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100">
          {uploading ? "Uploading…" : "Upload image"}
          <input
            type="file"
            accept={ACCEPTED_TYPES}
            className="sr-only"
            disabled={uploading}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = ""; // allow re-selecting the same file
              if (file !== undefined) {
                void handleUpload(file);
              }
            }}
          />
        </label>
        <button
          type="button"
          onClick={handleToggleLibrary}
          className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100"
        >
          {libraryOpen ? "Hide library" : "Choose from library"}
        </button>
      </div>

      {actionError !== null && (
        <p role="alert" className="text-xs font-medium text-red-600">
          {actionError}
        </p>
      )}

      {libraryOpen && (
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3">
          {/* Loading — skeleton, never a blank box (§6.1). */}
          {library.kind === "loading" && (
            <div aria-busy="true" className="grid grid-cols-4 gap-2" aria-label="Loading uploads">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-16 animate-pulse rounded-lg bg-neutral-200" />
              ))}
            </div>
          )}

          {/* Empty — next action is the upload button above (§6.2). */}
          {library.kind === "ready" && library.assets.length === 0 && (
            <p className="py-3 text-center text-xs text-neutral-500">
              No uploads yet — use “Upload image” to add your first one.
            </p>
          )}

          {/* Error — message + explicit Retry (§6.3). */}
          {library.kind === "error" && (
            <div className="py-2 text-center">
              <p className="text-xs text-red-700">{library.message}</p>
              <button
                type="button"
                onClick={() => void loadLibrary()}
                className="mt-2 rounded-md border border-red-300 bg-white px-2.5 py-1 text-xs font-medium text-red-800 hover:bg-red-50"
              >
                Retry
              </button>
            </div>
          )}

          {/* Ready — thumbnails; clicking one writes its URL into the field. */}
          {library.kind === "ready" && library.assets.length > 0 && (
            <div className="grid grid-cols-4 gap-2">
              {library.assets.map((asset) => (
                <div key={asset.id} className="group relative">
                  <button
                    type="button"
                    onClick={() => onChange(asset.url)}
                    title="Use this image"
                    className="block w-full overflow-hidden rounded-lg border border-neutral-200 bg-white transition hover:border-neutral-950"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- remote/absolute */}
                    <img
                      src={asset.url}
                      alt=""
                      loading="lazy"
                      className="h-16 w-full object-cover"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleRemove(asset)}
                    aria-label="Remove this upload"
                    className="absolute right-1 top-1 hidden rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-medium text-red-700 shadow group-hover:block"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <p className={HINT_CLASS}>
        {field.label ?? "Image"} — JPG, PNG, WebP, GIF, SVG or AVIF, up to 5 MB.
      </p>
    </div>
  );
}
