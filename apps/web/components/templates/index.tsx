/**
 * Template UI registry (Phase 3, extended in Phase 9) — maps
 * `Template.componentKey` (the value stored in the database, docs/AGENTS.md
 * §3) to its React renderer. Ten registered renderers: the four Phase 3
 * starters plus the six Phase 9 PORTFOLIO variants.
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
import { TemplateConversionPortfolioV1 } from "./ConversionPortfolioV1";
import { TemplateCreativePortfolioV1 } from "./CreativePortfolioV1";
import { TemplateDevPortfolioV1 } from "./DevPortfolioV1";
import { TemplateEditorialPortfolioV1 } from "./EditorialPortfolioV1";
import { TemplateMinimalPortfolioV1 } from "./MinimalPortfolioV1";
import { TemplatePopPortfolioV1 } from "./PopPortfolioV1";
import { TemplateSaaSLaunchV1 } from "./SaaSLaunchV1";
import { TemplateStudioAgencyV1 } from "./StudioAgencyV1";
import { TemplateSwissPortfolioV1 } from "./SwissPortfolioV1";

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
    // Phase 9 — six PORTFOLIO variants (docs/AGENTS.md §5).
    case "TemplateEditorialPortfolioV1":
      return <TemplateEditorialPortfolioV1 content={content} />;
    case "TemplateMinimalPortfolioV1":
      return <TemplateMinimalPortfolioV1 content={content} />;
    case "TemplatePopPortfolioV1":
      return <TemplatePopPortfolioV1 content={content} />;
    case "TemplateSwissPortfolioV1":
      return <TemplateSwissPortfolioV1 content={content} />;
    case "TemplateConversionPortfolioV1":
      return <TemplateConversionPortfolioV1 content={content} />;
    case "TemplateCreativePortfolioV1":
      return <TemplateCreativePortfolioV1 content={content} />;
    default:
      return fallback;
  }
}
