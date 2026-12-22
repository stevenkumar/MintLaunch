/**
 * ImagePlaceholder + ImageSlotMark — highlighted image-slot markers
 * (Phase 9.1, docs/AGENTS.md §5).
 *
 * Every section that is meant to hold a real image (hero art, featured
 * project visual, product screenshot, work cover, catalogue thumbnail)
 * renders one of these instead of silent CSS filler, so it is obvious at a
 * glance where a photo / render / screenshot goes. When the underlying
 * content field gains an image, swap the placeholder for an <img> — the
 * surrounding layout does not change.
 */

type ImagePlaceholderProps = {
  /** Primary label, e.g. "Project image goes here". */
  label?: string;
  /** Optional second line — dimensions or where to set it. */
  hint?: string;
  /** Hex accent for the dashed frame + text (usually the template accent). */
  accent?: string;
  /** True when the slot sits on a dark surface. */
  dark?: boolean;
  /** Smaller padding/icon for tight slots (covers, thumbnails). */
  compact?: boolean;
  className?: string;
};

function ImageGlyph({ className }: { className: string }): React.ReactElement {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="4.5" width="18" height="15" rx="2.5" />
      <circle cx="8.5" cy="10" r="1.6" />
      <path d="M4 17.5l4.8-4.8 3.2 3.2 3.6-3.6 4.4 4.4" />
    </svg>
  );
}

/** Dashed frame + icon + label: fills an image-shaped block. */
export function ImagePlaceholder({
  label = "Image goes here",
  hint,
  accent = "#f59e0b",
  dark = false,
  compact = false,
  className = "",
}: ImagePlaceholderProps): React.ReactElement {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed text-center ${
        compact ? "px-3 py-2.5" : "px-5 py-7"
      } ${className}`}
      style={{
        borderColor: `${accent}${dark ? "99" : "73"}`,
        backgroundColor: `${accent}${dark ? "1a" : "14"}`,
        color: accent,
      }}
    >
      <ImageGlyph className={compact ? "h-5 w-5" : "h-7 w-7"} />
      <span className="font-mono text-[11px] font-semibold uppercase tracking-widest">
        {label}
      </span>
      {hint !== undefined && hint.length > 0 && (
        <span className="max-w-[26ch] text-[10px] leading-snug opacity-80">{hint}</span>
      )}
    </div>
  );
}

/**
 * Overlay mark for a panel that already has decorative art: a dashed
 * inset frame plus a corner chip, both pointer-transparent. Wrap the
 * panel in `relative`.
 */
export function ImageSlotMark({
  label = "Image goes here",
  accent = "#f59e0b",
  dark = false,
}: {
  label?: string;
  accent?: string;
  dark?: boolean;
}): React.ReactElement {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] border-2 border-dashed"
        style={{ borderColor: `${accent}${dark ? "8c" : "66"}` }}
      />
      <span
        className="pointer-events-none absolute right-3 top-3 z-10 flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest shadow-sm backdrop-blur-sm"
        style={{
          borderColor: `${accent}66`,
          backgroundColor: dark ? "#00000080" : "#ffffffcc",
          color: accent,
        }}
      >
        <ImageGlyph className="h-3.5 w-3.5" />
        {label}
      </span>
    </>
  );
}
