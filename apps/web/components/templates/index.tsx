/**
 * Template UI registry (Phase 3) — maps `Template.componentKey` (the value
 * stored in the database, docs/AGENTS.md §3) to its React renderer.
 *
 * The lookup is a static switch over statically imported components: every
 * JSX reference is created at module scope, so `react-hooks/static-components`
 * stays happy and no component is ever instantiated during render. An
 * unrecognised key falls back to whatever `fallback` the caller provides
 * (the generic `SitePreview` renderer), so a template row can never render
 * a blank page.
 */

import type { ReactNode } from "react";
import { TemplateClinicLocalV1 } from "./ClinicLocalV1";
import { TemplateDevPortfolioV1 } from "./DevPortfolioV1";
import { TemplateSaaSLaunchV1 } from "./SaaSLaunchV1";
import { TemplateStudioAgencyV1 } from "./StudioAgencyV1";

export interface TemplateOrFallbackProps {
  /** `Template.componentKey` from the site's template row. */
  componentKey: string;
  /** `SiteDetail.content` — passed through to the template unchanged. */
  content: unknown;
  /** Rendered when no template UI is registered for `componentKey`. */
  fallback: ReactNode;
}

export function TemplateOrFallback({
  componentKey,
  content,
  fallback,
}: TemplateOrFallbackProps): ReactNode {
  switch (componentKey) {
    case "TemplateDevPortfolioV1":
      return <TemplateDevPortfolioV1 content={content} />;
    case "TemplateStudioAgencyV1":
      return <TemplateStudioAgencyV1 content={content} />;
    case "TemplateClinicLocalV1":
      return <TemplateClinicLocalV1 content={content} />;
    case "TemplateSaaSLaunchV1":
      return <TemplateSaaSLaunchV1 content={content} />;
    default:
      return fallback;
  }
}
