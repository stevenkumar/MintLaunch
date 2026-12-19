/**
 * Shared props for every full template UI (Phase 3).
 *
 * Each component receives the raw `SiteDetail.content` (template defaultData
 * deep-merged with per-site overrides) and coerces it into its own typed
 * shape internally — the registry stays uniform, the data stays honest.
 */

export interface TemplateUiProps {
  /** `SiteDetail.content` — untrusted JSON, narrowed per template. */
  content: unknown;
}
