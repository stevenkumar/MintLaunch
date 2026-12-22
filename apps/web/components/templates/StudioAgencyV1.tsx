/**
 * TemplateStudioAgencyV1 — the AGENCY starter (docs/AGENTS.md §5).
 *
 * Dark and bold for creative studios: sticky nav, positioning hero, studio
 * about, stats strip, numbered services, selected work rows, testimonials,
 * an enquiry block and a footer.
 */

import type { ReactNode } from "react";
import { ImagePlaceholder } from "../ImagePlaceholder";
import { rec, recList, txt } from "./coerce";
import type { TemplateUiProps } from "./types";

interface AgencyData {
  studio: { name: string; founded: string; about: string };
  hero: { headline: string; subheadline: string; ctaLabel: string; ctaHref: string };
  services: { title: string; blurb: string }[];
  work: { client: string; title: string; url: string; cover: string }[];
  testimonials: { quote: string; author: string; company: string }[];
  stats: { value: string; label: string }[];
  contact: { email: string; phone: string; city: string };
  accent: string;
}

function toData(content: unknown): AgencyData {
  const root = rec(content);
  const studio = rec(root.studio);
  const hero = rec(root.hero);
  const contact = rec(root.contact);
  const theme = rec(root.theme);

  return {
    studio: {
      name: txt(studio.name, "Your studio"),
      founded: txt(studio.founded),
      about: txt(studio.about),
    },
    hero: {
      headline: txt(hero.headline),
      subheadline: txt(hero.subheadline),
      ctaLabel: txt(hero.ctaLabel, "Start a project"),
      ctaHref: txt(hero.ctaHref, "#enquiry"),
    },
    services: recList(root.services).map((item) => ({
      title: txt(item.title),
      blurb: txt(item.blurb),
    })),
    work: recList(root.work).map((item) => ({
      client: txt(item.client),
      title: txt(item.title),
      url: txt(item.url),
      cover: txt(item.cover),
    })),
    testimonials: recList(root.testimonials).map((item) => ({
      quote: txt(item.quote),
      author: txt(item.author),
      company: txt(item.company),
    })),
    stats: recList(root.stats).map((item) => ({
      value: txt(item.value),
      label: txt(item.label),
    })),
    contact: {
      email: txt(contact.email),
      phone: txt(contact.phone),
      city: txt(contact.city),
    },
    accent: txt(theme.accent, "#f97316"),
  };
}

export function TemplateStudioAgencyV1({ content }: TemplateUiProps): ReactNode {
  const data = toData(content);

  return (
    <article className="overflow-clip rounded-xl bg-neutral-950 text-neutral-100 shadow-sm">
      {/* Sticky nav — the sections below are its anchor targets. */}
      <nav className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-neutral-800 bg-neutral-950/90 px-6 py-3 backdrop-blur sm:px-10">
        <span className="text-sm font-semibold text-neutral-50">{data.studio.name}</span>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-neutral-400">
          <a className="transition hover:text-neutral-100" href="#about">Studio</a>
          <a className="transition hover:text-neutral-100" href="#services">Services</a>
          <a className="transition hover:text-neutral-100" href="#work">Work</a>
          <a className="transition hover:text-neutral-100" href="#testimonials">Testimonials</a>
          <a
            href="#enquiry"
            className="rounded-lg px-3 py-1.5 text-white transition hover:opacity-90"
            style={{ backgroundColor: data.accent }}
          >
            {data.hero.ctaLabel}
          </a>
        </div>
      </nav>

      {/* Hero — positioning first. */}
      <header
        className="px-6 py-12 sm:px-10 sm:py-16"
        style={{
          background: `linear-gradient(160deg, ${data.accent}26 0%, transparent 55%)`,
        }}
      >
        <p className="font-mono text-xs uppercase tracking-widest text-neutral-400">
          {data.studio.name}
          {data.studio.founded.length > 0 ? ` · est. ${data.studio.founded}` : ""}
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
          className="mt-6 inline-block rounded-lg px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:opacity-90"
          style={{ backgroundColor: data.accent }}
        >
          {data.hero.ctaLabel}
        </a>
      </header>

      <div className="space-y-10 px-6 py-10 sm:px-10">
        {/* Studio about */}
        {data.studio.about.length > 0 && (
          <section id="about">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
              The studio
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-neutral-300">
              {data.studio.about}
            </p>
          </section>
        )}

        {/* Stats strip */}
        {data.stats.length > 0 && (
          <section className="grid grid-cols-2 gap-4 border-y border-neutral-800 py-6 sm:grid-cols-4">
            {data.stats.map((stat, index) => (
              <div key={index}>
                <p className="text-2xl font-semibold" style={{ color: data.accent }}>
                  {stat.value}
                </p>
                <p className="mt-0.5 text-xs text-neutral-400">{stat.label}</p>
              </div>
            ))}
          </section>
        )}

        {/* Services — numbered rows */}
        {data.services.length > 0 && (
          <section id="services">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
              Services
            </h2>
            <ul className="mt-4 divide-y divide-neutral-800">
              {data.services.map((service, index) => (
                <li key={index} className="flex gap-4 py-4">
                  <span className="font-mono text-xs text-neutral-500">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-neutral-50">{service.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                      {service.blurb}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Selected work */}
        {data.work.length > 0 && (
          <section id="work">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
              Selected work
            </h2>
            <ul className="mt-4 space-y-3">
              {data.work.map((item, index) => {
                const inner = (
                  <>
                    {/* Cover — the stored image when set, gradient otherwise. */}
                    {item.cover.length > 0 ? (
                      // eslint-disable-next-line @next/next/no-img-element -- template content is user-supplied media
                      <img
                        src={item.cover}
                        alt=""
                        loading="lazy"
                        className="block h-24 w-full rounded-lg object-cover"
                      />
                    ) : (
                      <ImagePlaceholder
                        label="Cover image goes here"
                        hint="work[].cover"
                        accent={data.accent}
                        compact
                        className="h-24 w-full"
                      />
                    )}
                    <span className="mt-3 block font-mono text-[10px] uppercase tracking-widest text-neutral-500">
                      {item.client}
                    </span>
                    <span className="mt-1 block text-sm font-medium text-neutral-100">
                      {item.title}
                    </span>
                  </>
                );

                return (
                  <li key={index}>
                    {item.url.length > 0 ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="block rounded-xl border border-neutral-800 p-4 transition hover:border-neutral-600"
                      >
                        {inner}
                      </a>
                    ) : (
                      <div className="rounded-xl border border-neutral-800 p-4">{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* Testimonials */}
        {data.testimonials.length > 0 && (
          <section id="testimonials" className="grid gap-4 sm:grid-cols-2">
            {data.testimonials.map((item, index) => (
              <figure key={index} className="rounded-xl border border-neutral-800 p-5">
                <blockquote className="text-sm leading-relaxed text-neutral-200">
                  “{item.quote}”
                </blockquote>
                <figcaption className="mt-3 text-xs text-neutral-500">
                  <span className="font-medium text-neutral-300">{item.author}</span>
                  {item.company.length > 0 ? ` — ${item.company}` : ""}
                </figcaption>
              </figure>
            ))}
          </section>
        )}

        {/* Enquiry block */}
        <section id="enquiry" className="rounded-xl border border-neutral-800 p-6">
          <h2 className="text-lg font-semibold text-neutral-50">Start a project</h2>
          <p className="mt-1 text-sm text-neutral-400">
            Tell us what you are building — we reply within two working days.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {data.contact.email.length > 0 && (
              <a
                href={`mailto:${data.contact.email}`}
                className="rounded-lg px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
                style={{ backgroundColor: data.accent }}
              >
                {data.contact.email}
              </a>
            )}
            {data.contact.phone.length > 0 && (
              <a
                href={`tel:${data.contact.phone.replace(/\s+/g, "")}`}
                className="rounded-lg border border-neutral-700 px-4 py-2 text-sm font-medium text-neutral-200 transition hover:border-neutral-500"
              >
                {data.contact.phone}
              </a>
            )}
            {data.contact.city.length > 0 && (
              <span className="text-xs text-neutral-500">{data.contact.city}</span>
            )}
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="border-t border-neutral-800 px-6 py-6 sm:px-10">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
          <span>
            © {new Date().getFullYear()} {data.studio.name}
          </span>
          <span className="flex flex-wrap items-center gap-3">
            {data.contact.email.length > 0 && (
              <a href={`mailto:${data.contact.email}`} className="hover:text-neutral-300">
                {data.contact.email}
              </a>
            )}
            {data.contact.city.length > 0 && <span>{data.contact.city}</span>}
          </span>
        </div>
      </footer>
    </article>
  );
}
