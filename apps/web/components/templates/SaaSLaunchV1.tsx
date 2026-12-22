/**
 * TemplateSaaSLaunchV1 — the SAAS starter (docs/AGENTS.md §5).
 *
 * Conversion-focused dark page: sticky nav, benefit-led hero with a product
 * screenshot (styled mock window when none is set), feature grid, pricing
 * tiers, social proof, FAQ, a repeated signup CTA and a footer.
 */

import type { ReactNode } from "react";
import { rec, recList, strList, txt } from "./coerce";
import type { TemplateUiProps } from "./types";

interface SaasData {
  product: { name: string; tagline: string };
  hero: {
    headline: string;
    subheadline: string;
    ctaLabel: string;
    ctaHref: string;
    screenshot: string;
  };
  features: { title: string; blurb: string; icon: string }[];
  pricing: { plan: string; price: string; period: string; features: string[] }[];
  socialProof: { quote: string; author: string; logos: string[] };
  faq: { question: string; answer: string }[];
  accent: string;
}

/** Icon keys used by the seed -> a compact glyph (no icon library yet). */
const ICON_GLYPHS: Record<string, string> = {
  timeline: "▤",
  megaphone: "📣",
  bell: "🔔",
  document: "📄",
  plug: "🔌",
  shield: "🛡",
};

function toData(content: unknown): SaasData {
  const root = rec(content);
  const product = rec(root.product);
  const hero = rec(root.hero);
  const proof = rec(root.socialProof);
  const theme = rec(root.theme);

  return {
    product: {
      name: txt(product.name, "Your product"),
      tagline: txt(product.tagline),
    },
    hero: {
      headline: txt(hero.headline),
      subheadline: txt(hero.subheadline),
      ctaLabel: txt(hero.ctaLabel, "Start free trial"),
      ctaHref: txt(hero.ctaHref, "#pricing"),
      screenshot: txt(hero.screenshot),
    },
    features: recList(root.features).map((item) => ({
      title: txt(item.title),
      blurb: txt(item.blurb),
      icon: txt(item.icon),
    })),
    pricing: recList(root.pricing).map((item) => ({
      plan: txt(item.plan),
      price: txt(item.price),
      period: txt(item.period),
      features: strList(item.features),
    })),
    socialProof: {
      quote: txt(proof.quote),
      author: txt(proof.author),
      logos: strList(proof.logos),
    },
    faq: recList(root.faq).map((item) => ({
      question: txt(item.question),
      answer: txt(item.answer),
    })),
    accent: txt(theme.accent, "#7c3aed"),
  };
}

export function TemplateSaaSLaunchV1({ content }: TemplateUiProps): ReactNode {
  const data = toData(content);
  const isExternal = /^https?:\/\//i.test(data.hero.ctaHref);

  return (
    <article className="overflow-clip rounded-xl bg-neutral-950 text-neutral-100 shadow-sm">
      {/* Sticky nav — the sections below are its anchor targets. */}
      <nav className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-neutral-800 bg-neutral-950/90 px-6 py-3 backdrop-blur sm:px-10">
        <span className="text-sm font-semibold text-neutral-50">{data.product.name}</span>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-neutral-400">
          <a className="transition hover:text-neutral-100" href="#features">Features</a>
          <a className="transition hover:text-neutral-100" href="#pricing">Pricing</a>
          <a className="transition hover:text-neutral-100" href="#faq">FAQ</a>
          <a
            href={data.hero.ctaHref}
            {...(isExternal ? { target: "_blank", rel: "noreferrer" } : {})}
            className="rounded-lg px-3 py-1.5 text-white transition hover:opacity-90"
            style={{ backgroundColor: data.accent }}
          >
            {data.hero.ctaLabel}
          </a>
        </div>
      </nav>

      {/* Hero + mock product window */}
      <header
        className="px-6 pt-12 pb-10 sm:px-10"
        style={{ background: `linear-gradient(180deg, ${data.accent}2e, transparent 70%)` }}
      >
        <p className="font-mono text-xs uppercase tracking-widest text-neutral-400">
          {data.product.name}
          {data.product.tagline.length > 0 ? ` — ${data.product.tagline}` : ""}
        </p>
        <h1 className="mt-3 max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
          {data.hero.headline}
        </h1>
        {data.hero.subheadline.length > 0 && (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-neutral-300 sm:text-base">
            {data.hero.subheadline}
          </p>
        )}
        <a
          href={data.hero.ctaHref}
          {...(isExternal ? { target: "_blank", rel: "noreferrer" } : {})}
          className="mt-6 inline-block rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:opacity-90"
          style={{ backgroundColor: data.accent }}
        >
          {data.hero.ctaLabel} →
        </a>

        {/* Screenshot slot — the stored image when set, mock window otherwise. */}
        <div
          className="mt-8 overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900 shadow-2xl"
        >
          <div className="flex items-center gap-1.5 border-b border-neutral-800 px-4 py-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-700" />
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-700" />
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-700" />
            <span className="ml-3 h-4 flex-1 rounded bg-neutral-800" />
          </div>
          {data.hero.screenshot.length > 0 ? (
            // eslint-disable-next-line @next/next/no-img-element -- template content is user-supplied media
            <img
              src={data.hero.screenshot}
              alt={`${data.product.name} product screenshot`}
              loading="lazy"
              className="block max-h-[28rem] w-full object-cover object-top"
            />
          ) : (
            <div className="space-y-2 p-4">
              <div className="h-3 w-1/3 rounded bg-neutral-800" />
              <div className="h-2.5 w-2/3 rounded bg-neutral-800" />
              <div
                className="h-24 rounded-lg"
                style={{ background: `linear-gradient(120deg, ${data.accent}40, transparent)` }}
              />
              <div className="grid grid-cols-3 gap-2">
                <div className="h-10 rounded bg-neutral-800" />
                <div className="h-10 rounded bg-neutral-800" />
                <div className="h-10 rounded bg-neutral-800" />
              </div>
            </div>
          )}
        </div>
      </header>

      <div className="space-y-10 px-6 py-10 sm:px-10">
        {/* Features */}
        {data.features.length > 0 && (
          <section id="features">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
              Why teams switch
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {data.features.map((feature, index) => (
                <div key={index} className="rounded-xl border border-neutral-800 p-4">
                  <span
                    className="grid h-8 w-8 place-items-center rounded-lg text-sm"
                    style={{ backgroundColor: `${data.accent}33` }}
                    aria-hidden="true"
                  >
                    {ICON_GLYPHS[feature.icon] ?? "◆"}
                  </span>
                  <h3 className="mt-3 text-sm font-semibold text-neutral-50">{feature.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-400">{feature.blurb}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Social proof */}
        {(data.socialProof.quote.length > 0 || data.socialProof.logos.length > 0) && (
          <section className="border-y border-neutral-800 py-6">
            {data.socialProof.quote.length > 0 && (
              <blockquote className="max-w-3xl text-lg font-medium leading-relaxed text-neutral-100">
                “{data.socialProof.quote}”
              </blockquote>
            )}
            {data.socialProof.author.length > 0 && (
              <p className="mt-2 text-xs text-neutral-500">{data.socialProof.author}</p>
            )}
            {data.socialProof.logos.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                {data.socialProof.logos.map((logo) => (
                  <li key={logo} className="font-mono text-[11px] uppercase tracking-widest text-neutral-500">
                    {logo}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* Pricing */}
        {data.pricing.length > 0 && (
          <section id="pricing">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
              Pricing
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {data.pricing.map((tier, index) => {
                const highlighted = index === 1;
                return (
                  <div
                    key={index}
                    className={`rounded-xl border p-5 ${
                      highlighted ? "border-transparent shadow-lg" : "border-neutral-800"
                    }`}
                    style={
                      highlighted
                        ? {
                            backgroundColor: `${data.accent}1f`,
                            boxShadow: `0 8px 30px ${data.accent}33`,
                          }
                        : undefined
                    }
                  >
                    <h3 className="text-sm font-semibold text-neutral-100">{tier.plan}</h3>
                    <p className="mt-2">
                      <span className="text-3xl font-semibold text-neutral-50">{tier.price}</span>
                      {tier.period.length > 0 && (
                        <span className="ml-1 text-xs text-neutral-400">{tier.period}</span>
                      )}
                    </p>
                    {tier.features.length > 0 && (
                      <ul className="mt-4 space-y-1.5">
                        {tier.features.map((feature) => (
                          <li key={feature} className="text-xs text-neutral-300">
                            <span style={{ color: data.accent }}>✓</span> {feature}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* FAQ */}
        {data.faq.length > 0 && (
          <section id="faq">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
              FAQ
            </h2>
            <div className="mt-3 divide-y divide-neutral-800">
              {data.faq.map((item, index) => (
                <details key={index} className="group py-3">
                  <summary className="cursor-pointer list-none text-sm font-medium text-neutral-100">
                    {item.question}
                    <span className="float-right text-neutral-500 transition group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-2 pr-6 text-xs leading-relaxed text-neutral-400">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* Repeated CTA */}
        <section className="rounded-xl p-6 text-center" style={{ backgroundColor: `${data.accent}1f` }}>
          <p className="text-lg font-semibold text-neutral-50">Ready when you are.</p>
          <a
            href={data.hero.ctaHref}
            {...(isExternal ? { target: "_blank", rel: "noreferrer" } : {})}
            className="mt-4 inline-block rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:opacity-90"
            style={{ backgroundColor: data.accent }}
          >
            {data.hero.ctaLabel}
          </a>
        </section>
      </div>

      {/* Footer */}
      <footer className="border-t border-neutral-800 px-6 py-6 sm:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-500">
          <span>
            © {new Date().getFullYear()} {data.product.name}
          </span>
          <span className="flex flex-wrap items-center gap-4">
            <a className="transition hover:text-neutral-300" href="#features">Features</a>
            <a className="transition hover:text-neutral-300" href="#pricing">Pricing</a>
            <a className="transition hover:text-neutral-300" href="#faq">FAQ</a>
            {data.product.tagline.length > 0 && (
              <span className="text-neutral-600">{data.product.tagline}</span>
            )}
          </span>
        </div>
      </footer>
    </article>
  );
}
