/**
 * TemplateClinicLocalV1 — the LOCAL_BUSINESS starter (docs/AGENTS.md §5).
 *
 * Trust-first for clinics and service businesses: sticky nav, reassurance
 * hero, services with clear prices, patient reviews, opening hours, address,
 * trust points, a phone CTA and a footer.
 */

import type { ReactNode } from "react";
import { rec, recList, strList, txt } from "./coerce";
import type { TemplateUiProps } from "./types";

interface ClinicData {
  practice: { name: string; tagline: string; established: string };
  hero: { headline: string; subheadline: string; ctaLabel: string; ctaHref: string };
  services: { title: string; blurb: string; price: string }[];
  testimonials: { quote: string; author: string; context: string }[];
  hours: { day: string; time: string }[];
  address: { line1: string; city: string; state: string; postcode: string; mapUrl: string };
  contact: { phone: string; email: string };
  trust: string[];
  accent: string;
}

const HOUR_KEYS: readonly { key: string; label: string }[] = [
  { key: "monday", label: "Monday" },
  { key: "tuesday", label: "Tuesday" },
  { key: "wednesday", label: "Wednesday" },
  { key: "thursday", label: "Thursday" },
  { key: "friday", label: "Friday" },
  { key: "saturday", label: "Saturday" },
  { key: "sunday", label: "Sunday" },
];

function toData(content: unknown): ClinicData {
  const root = rec(content);
  const practice = rec(root.practice);
  const hero = rec(root.hero);
  const hours = rec(root.hours);
  const address = rec(root.address);
  const contact = rec(root.contact);
  const theme = rec(root.theme);

  return {
    practice: {
      name: txt(practice.name, "Your practice"),
      tagline: txt(practice.tagline),
      established: txt(practice.established),
    },
    hero: {
      headline: txt(hero.headline),
      subheadline: txt(hero.subheadline),
      ctaLabel: txt(hero.ctaLabel, "Book an appointment"),
      ctaHref: txt(hero.ctaHref, "#contact"),
    },
    services: recList(root.services).map((item) => ({
      title: txt(item.title),
      blurb: txt(item.blurb),
      price: txt(item.price),
    })),
    testimonials: recList(root.testimonials).map((item) => ({
      quote: txt(item.quote),
      author: txt(item.author),
      context: txt(item.context),
    })),
    hours: HOUR_KEYS.map((entry) => ({ day: entry.label, time: txt(hours[entry.key], "—") })).filter(
      (entry) => entry.time !== "—",
    ),
    address: {
      line1: txt(address.line1),
      city: txt(address.city),
      state: txt(address.state),
      postcode: txt(address.postcode),
      mapUrl: txt(address.mapEmbedUrl),
    },
    contact: {
      phone: txt(contact.phone),
      email: txt(contact.email),
    },
    trust: strList(root.trust),
    accent: txt(theme.accent, "#0d9488"),
  };
}

export function TemplateClinicLocalV1({ content }: TemplateUiProps): ReactNode {
  const data = toData(content);
  const cityLine = [data.address.city, data.address.state, data.address.postcode]
    .filter((part) => part.length > 0)
    .join(" · ");

  return (
    <article className="overflow-clip rounded-xl bg-white text-neutral-900 shadow-sm">
      {/* Sticky nav — the sections below are its anchor targets. */}
      <nav className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-neutral-100 bg-white/90 px-6 py-3 backdrop-blur sm:px-10">
        <span className="text-sm font-semibold tracking-tight">{data.practice.name}</span>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-neutral-500">
          <a className="transition hover:text-neutral-950" href="#services">Services</a>
          <a className="transition hover:text-neutral-950" href="#reviews">Reviews</a>
          <a className="transition hover:text-neutral-950" href="#hours">Hours</a>
          <a className="transition hover:text-neutral-950" href="#contact">Visit us</a>
          <a
            href={data.hero.ctaHref}
            className="rounded-lg px-3 py-1.5 text-white transition hover:opacity-90"
            style={{ backgroundColor: data.accent }}
          >
            {data.hero.ctaLabel}
          </a>
        </div>
      </nav>

      {/* Hero — calm and reassuring. */}
      <header
        className="px-6 py-12 sm:px-10 sm:py-14"
        style={{ background: `linear-gradient(180deg, ${data.accent}14, transparent)` }}
      >
        <p className="font-mono text-xs uppercase tracking-widest text-neutral-500">
          {data.practice.name}
          {data.practice.established.length > 0 ? ` · since ${data.practice.established}` : ""}
        </p>
        <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
          {data.hero.headline}
        </h1>
        {data.hero.subheadline.length > 0 && (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base">
            {data.hero.subheadline}
          </p>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href={data.hero.ctaHref}
            className="rounded-lg px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:opacity-90"
            style={{ backgroundColor: data.accent }}
          >
            {data.hero.ctaLabel}
          </a>
          {data.contact.phone.length > 0 && (
            <a
              href={`tel:${data.contact.phone.replace(/\s+/g, "")}`}
              className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-800 transition hover:bg-neutral-50"
            >
              ☎ {data.contact.phone}
            </a>
          )}
        </div>
      </header>

      <div className="space-y-9 px-6 py-9 sm:px-10">
        {/* Trust points */}
        {data.trust.length > 0 && (
          <section className="flex flex-wrap gap-x-6 gap-y-2 border-y border-neutral-100 py-4">
            {data.trust.map((point) => (
              <p key={point} className="text-xs text-neutral-600">
                <span className="font-bold" style={{ color: data.accent }}>
                  ✓
                </span>{" "}
                {point}
              </p>
            ))}
          </section>
        )}

        {/* Services with prices */}
        {data.services.length > 0 && (
          <section id="services">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
              Services
            </h2>
            <ul className="mt-3 divide-y divide-neutral-100">
              {data.services.map((service, index) => (
                <li key={index} className="flex items-baseline justify-between gap-4 py-3">
                  <div>
                    <h3 className="text-sm font-semibold">{service.title}</h3>
                    {service.blurb.length > 0 && (
                      <p className="mt-0.5 text-xs leading-relaxed text-neutral-500">
                        {service.blurb}
                      </p>
                    )}
                  </div>
                  {service.price.length > 0 && (
                    <span
                      className="shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold"
                      style={{ backgroundColor: `${data.accent}1a`, color: data.accent }}
                    >
                      {service.price}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Patient reviews */}
        {data.testimonials.length > 0 && (
          <section id="reviews">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
              Patient reviews
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {data.testimonials.map((item, index) => (
                <figure key={index} className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                  <blockquote className="text-sm leading-relaxed text-neutral-700">
                    “{item.quote}”
                  </blockquote>
                  <figcaption className="mt-2 text-xs text-neutral-500">
                    <span className="font-medium text-neutral-800">{item.author}</span>
                    {item.context.length > 0 ? ` — ${item.context}` : ""}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* Hours + address */}
        <section id="hours" className="grid gap-6 sm:grid-cols-2">
          {data.hours.length > 0 && (
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
                Opening hours
              </h2>
              <table className="mt-3 w-full text-sm">
                <tbody>
                  {data.hours.map((entry) => (
                    <tr key={entry.day} className="border-b border-neutral-50 last:border-0">
                      <th scope="row" className="py-1.5 text-left font-normal text-neutral-500">
                        {entry.day}
                      </th>
                      <td
                        className={`py-1.5 text-right ${
                          entry.time === "Closed" ? "text-neutral-400" : "font-medium"
                        }`}
                      >
                        {entry.time}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {(data.address.line1.length > 0 || cityLine.length > 0) && (
            <div id="contact">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
                Visit us
              </h2>
              <address className="mt-3 text-sm not-italic leading-relaxed text-neutral-600">
                {data.address.line1}
                <br />
                {cityLine}
              </address>
              {data.contact.email.length > 0 && (
                <a
                  href={`mailto:${data.contact.email}`}
                  className="mt-2 inline-block text-sm font-medium underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-900"
                  style={{ color: data.accent }}
                >
                  {data.contact.email}
                </a>
              )}
              {data.address.mapUrl.length > 0 && (
                <p className="mt-3">
                  <a
                    href={data.address.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-medium text-neutral-500 underline underline-offset-4 hover:text-neutral-900"
                  >
                    Open in maps ↗
                  </a>
                </p>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Footer */}
      <footer className="border-t border-neutral-100 px-6 py-6 sm:px-10">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
          <span>
            © {new Date().getFullYear()} {data.practice.name}
          </span>
          <span className="flex flex-wrap items-center gap-3">
            {data.contact.phone.length > 0 && (
              <a
                href={`tel:${data.contact.phone.replace(/\s+/g, "")}`}
                className="hover:text-neutral-900"
              >
                {data.contact.phone}
              </a>
            )}
            {data.address.city.length > 0 && <span>{data.address.city}</span>}
          </span>
        </div>
      </footer>
    </article>
  );
}
