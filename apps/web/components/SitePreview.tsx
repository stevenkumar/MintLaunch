/**
 * Generic site preview renderer (Phase 2C).
 *
 * Full per-template UIs are out of scope until scheduled (docs/AGENTS.md §1),
 * so the preview renders whatever shape `SiteDetail.content` has: a hero from
 * `content.hero` (if present) plus every other top-level section rendered from
 * its runtime type — arrays of objects become cards, string arrays become
 * chips, flat objects become definition lists, strings become paragraphs.
 *
 * Presentational only: no fetching, no state — the parent view owns the four
 * mandatory UI states (docs/AGENTS.md §6).
 */

import type { ReactNode } from "react";

/** Top-level keys the renderer never shows as a section. */
const SKIPPED_KEYS: ReadonlySet<string> = new Set(["theme", "hero", "social"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Declared field order from `Template.fieldsSchema` — arrays keep their order
 * even after PostgreSQL `jsonb` re-sorts object keys by length, so this is
 * the only reliable source for "what order should sections/items appear in".
 */
function declaredOrder(fieldsSchema: unknown): {
  sections: string[];
  items: Record<string, string[]>;
} {
  const sections: string[] = [];
  const items: Record<string, string[]> = {};

  if (isRecord(fieldsSchema) && Array.isArray(fieldsSchema.fields)) {
    for (const raw of fieldsSchema.fields) {
      if (!isRecord(raw) || typeof raw.key !== "string") {
        continue;
      }
      const top = raw.key.split(".")[0] ?? raw.key;
      if (!sections.includes(top)) {
        sections.push(top);
      }
      if (Array.isArray(raw.itemFields) && !(top in items)) {
        const keys: string[] = [];
        for (const field of raw.itemFields) {
          if (isRecord(field) && typeof field.key === "string" && !keys.includes(field.key)) {
            keys.push(field.key);
          }
        }
        if (keys.length > 0) {
          items[top] = keys;
        }
      }
    }
  }

  return { sections, items };
}

/** Stable sort by a declared key order; undeclared keys keep content order. */
function sortByKeyOrder(
  entries: [string, unknown][],
  order: readonly string[],
): [string, unknown][] {
  const rank = (key: string): number => {
    const index = order.indexOf(key);
    return index === -1 ? order.length : index;
  };
  return [...entries].sort((a, b) => rank(a[0]) - rank(b[0]));
}

function str(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

/** "socialProof" -> "Social proof" — heading copy for a section key. */
function sectionTitle(key: string): string {
  const spaced = key.replace(/([a-z0-9])([A-Z])/g, "$1 $2");
  return spaced.charAt(0).toUpperCase() + spaced.slice(1).toLowerCase();
}

function isRenderable(value: unknown): boolean {
  if (typeof value === "string") {
    return value.trim().length > 0;
  }
  if (Array.isArray(value)) {
    return value.length > 0;
  }
  if (isRecord(value)) {
    return Object.keys(value).length > 0;
  }
  return typeof value === "number" || typeof value === "boolean";
}

function ChipRow({ values }: { values: string[] }): ReactNode {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {values.map((value) => (
        <li
          key={value}
          className="rounded-full border border-current/20 bg-white/60 px-2 py-0.5 text-xs"
        >
          {value}
        </li>
      ))}
    </ul>
  );
}

/** Flat object (contact, address, hours…) as label/value pairs. */
function FieldList({ record }: { record: Record<string, unknown> }): ReactNode {
  const entries = Object.entries(record).filter(([, value]) => isRenderable(value));
  if (entries.length === 0) {
    return null;
  }

  return (
    <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
      {entries.map(([key, value]) => (
        <div key={key}>
          <dt className="text-xs font-medium uppercase tracking-wide opacity-60">
            {sectionTitle(key)}
          </dt>
          <dd className="mt-0.5 text-sm">
            {Array.isArray(value) ? (
              <ChipRow values={value.filter((item): item is string => typeof item === "string")} />
            ) : (
              String(value)
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** One card for an item inside a list section (projects, services, pricing…). */
function ItemCard({
  item,
  order,
}: {
  item: Record<string, unknown>;
  order?: readonly string[];
}): ReactNode | null {
  const all = Object.entries(item).filter(([, value]) => isRenderable(value));
  const entries = order === undefined ? all : sortByKeyOrder(all, order);
  if (entries.length === 0) {
    return null;
  }

  return (
    <div className="rounded-xl border border-current/15 bg-white/70 p-4 shadow-sm">
      {entries.map(([key, value], index) => (
        <div key={key} className={index === 0 ? "" : "mt-2.5"}>
          {index === 0 ? (
            <p className="text-sm font-semibold">{String(value)}</p>
          ) : Array.isArray(value) ? (
            <ChipRow values={value.filter((item): item is string => typeof item === "string")} />
          ) : (
            <>
              <p className="text-xs font-medium uppercase tracking-wide opacity-60">
                {sectionTitle(key)}
              </p>
              <p className="mt-0.5 text-sm opacity-90">{String(value)}</p>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

/** A non-hero top-level section, rendered from its runtime type. */
function Section({
  title,
  value,
  itemOrder,
}: {
  title: string;
  value: unknown;
  itemOrder?: readonly string[];
}): ReactNode | null {
  if (!isRenderable(value)) {
    return null;
  }

  let body: ReactNode = null;
  if (Array.isArray(value)) {
    const records = value.filter(isRecord);
    const strings = value.filter((item): item is string => typeof item === "string");
    if (records.length > 0) {
      body = (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {records.map((item, index) => (
            <ItemCard key={index} item={item} order={itemOrder} />
          ))}
        </div>
      );
    } else if (strings.length > 0) {
      body = <ChipRow values={strings} />;
    }
  } else if (isRecord(value)) {
    body = <FieldList record={value} />;
  } else {
    body = <p className="text-sm leading-relaxed">{String(value)}</p>;
  }

  if (body === null) {
    return null;
  }

  return (
    <section>
      <h2 className="text-lg font-semibold tracking-tight">{sectionTitle(title)}</h2>
      <div className="mt-3">{body}</div>
    </section>
  );
}

export interface SitePreviewProps {
  /** `SiteDetail.content` — template defaultData merged with site overrides. */
  content: unknown;
  /** Displayed in the empty state when the content has nothing to render. */
  templateName: string;
  /** `Template.fieldsSchema` — supplies the declared section/item order. */
  fieldsSchema?: unknown;
}

export function SitePreview({ content, templateName, fieldsSchema }: SitePreviewProps): ReactNode {
  const root: Record<string, unknown> = isRecord(content) ? content : {};
  const theme = isRecord(root.theme) ? root.theme : {};
  const accent = str(theme.accent) ?? "#2563eb";
  const order = declaredOrder(fieldsSchema);

  const hero = isRecord(root.hero) ? root.hero : null;
  const headline =
    hero === null ? null : str(hero.headline) ?? str(hero.name) ?? str(hero.summary);
  const subheadline =
    hero === null
      ? null
      : (str(hero.subheadline) ??
        str(hero.subhead) ??
        // Only fall back to `summary` when it is not already the headline.
        (headline !== null && str(hero.summary) !== headline ? str(hero.summary) : null));
  const ctaLabel = hero === null ? null : str(hero.ctaLabel);

  const sections = sortByKeyOrder(
    Object.entries(root).filter(([key, value]) => !SKIPPED_KEYS.has(key) && isRenderable(value)),
    order.sections,
  );

  // Empty state (docs/AGENTS.md §6.2) — real copy, not a bare dash.
  if (headline === null && sections.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-10 text-center">
        <p className="text-sm text-neutral-600">
          This preview has no content yet. Edit the site in the white-label editor (coming in a
          later phase) and the changes will appear here.
        </p>
        <p className="mt-2 text-xs text-neutral-400">{templateName}</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-900 shadow-sm">
      {headline !== null && (
        <header
          className="px-6 py-10 sm:px-10"
          style={{ background: `linear-gradient(135deg, ${accent}1a, ${accent}38)` }}
        >
          <p className="font-mono text-[11px] uppercase tracking-widest opacity-60">
            {templateName}
          </p>
          <h1 className="mt-2 max-w-3xl text-2xl font-semibold tracking-tight sm:text-3xl">
            {headline}
          </h1>
          {subheadline !== null && (
            <p className="mt-3 max-w-2xl text-sm leading-relaxed opacity-80 sm:text-base">
              {subheadline}
            </p>
          )}
          {ctaLabel !== null && (
            <a
              href={str(hero?.ctaHref) ?? "#lead"}
              className="mt-5 inline-block rounded-lg px-4 py-2 text-sm font-medium text-white shadow-sm"
              style={{ backgroundColor: accent }}
            >
              {ctaLabel}
            </a>
          )}
        </header>
      )}

      <div className="space-y-8 px-6 py-8 sm:px-10">
        {sections.map(([key, value]) => (
          <Section key={key} title={key} value={value} itemOrder={order.items[key]} />
        ))}

        <p className="border-t border-neutral-200 pt-4 text-center font-mono text-[10px] uppercase tracking-widest text-neutral-400">
          Instant preview by mintlaunch.app
        </p>
      </div>
    </div>
  );
}
