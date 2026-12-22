/**
 * TemplateMinimalPortfolioV1 — PORTFOLIO variant (Phase 9, docs/AGENTS.md §5).
 *
 * Soft and light: white page, blush accents, serif gradient headline.
 * Sections: sticky nav, hero with an illustrated panel, about, featured case
 * study, experience, services, testimonials, skill pills and a minimal footer.
 */

import type { ReactNode } from "react";
import { SOCIAL_LABELS, projectTone, toVariantData } from "./portfolioVariant";
import type { TemplateUiProps } from "./types";

export function TemplateMinimalPortfolioV1({ content }: TemplateUiProps): ReactNode {
  const data = toVariantData(content, { defaultTone: "white" });
  const hasFeatured = data.featured.title.length > 0;

  return (
    <article className="overflow-clip rounded-xl bg-white text-neutral-900 shadow-sm">
      {/* Sticky nav */}
      <nav className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-rose-100 bg-white/90 px-6 py-3 backdrop-blur sm:px-10">
        <span className="font-serif text-base font-bold tracking-tight text-rose-950">
          {data.hero.name}
        </span>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-neutral-500">
          <a className="transition hover:text-rose-600" href="#about">About</a>
          <a className="transition hover:text-rose-600" href="#featured">Work</a>
          <a className="transition hover:text-rose-600" href="#services">Services</a>
          <a className="transition hover:text-rose-600" href="#contact">Contact</a>
          <a
            href="#contact"
            className="rounded-full bg-neutral-900 px-3 py-1.5 text-white transition hover:opacity-90"
          >
            {data.hero.ctaLabel}
          </a>
        </div>
      </nav>

      {/* Hero */}
      <header className="grid gap-8 px-6 py-12 sm:px-10 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-rose-400">
            {data.hero.role}
          </p>
          <h1 className="mt-3 bg-gradient-to-r from-rose-500 via-pink-400 to-violet-500 bg-clip-text font-serif text-4xl font-bold leading-tight tracking-tight text-transparent sm:text-5xl">
            Hey, I&apos;m {data.hero.name}
          </h1>
          {data.hero.headline.length > 0 && (
            <p className="mt-3 max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg">
              {data.hero.headline}
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={data.hero.ctaHref}
              className="rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
            >
              {data.hero.ctaLabel}
            </a>
            {data.about.bio.length > 0 && (
              <a
                href="#about"
                className="rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-medium text-neutral-700 transition hover:border-neutral-900"
              >
                About me
              </a>
            )}
          </div>
        </div>

        {/* Illustrated panel (CSS scene — swap for an asset later) */}
        <div className="relative min-h-56 overflow-hidden rounded-3xl bg-gradient-to-br from-rose-100 via-pink-50 to-violet-100 sm:min-h-72">
          <div className="absolute left-6 top-8 h-24 w-24 rounded-full bg-rose-300/70" />
          <div className="absolute right-8 top-6 h-14 w-14 rounded-2xl bg-white shadow-sm" />
          <div className="absolute bottom-6 left-1/3 h-28 w-36 rounded-xl border border-white bg-white/80 p-3 shadow-sm">
            <div className="h-2.5 w-3/4 rounded bg-rose-300" />
            <div className="mt-2 h-2 w-full rounded bg-neutral-200" />
            <div className="mt-1.5 h-2 w-5/6 rounded bg-neutral-200" />
            <div className="mt-3 h-6 w-16 rounded-full bg-rose-400" />
          </div>
          <div className="absolute bottom-10 right-8 grid grid-cols-2 gap-2">
            <span className="h-8 w-8 rounded-lg bg-violet-300" />
            <span className="h-8 w-8 rounded-lg bg-pink-300" />
            <span className="h-8 w-8 rounded-lg bg-rose-200" />
            <span className="h-8 w-8 rounded-lg bg-white shadow-sm" />
          </div>
        </div>
      </header>

      <div className="space-y-10 px-6 pb-10 sm:px-10">
        {/* About */}
        {data.about.bio.length > 0 && (
          <section id="about" className="mx-auto max-w-3xl text-center">
            <h2 className="font-serif text-2xl font-bold tracking-tight text-rose-950">About me</h2>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600">{data.about.bio}</p>
            {data.about.location.length > 0 && (
              <p className="mt-2 text-xs font-medium uppercase tracking-wide text-neutral-400">
                {data.about.location}
              </p>
            )}
          </section>
        )}

        {/* Featured case study */}
        {hasFeatured && (
          <section id="featured" className="overflow-hidden rounded-3xl border border-rose-100 bg-rose-50/60">
            <div className="grid lg:grid-cols-2">
              <div className="p-6 sm:p-8">
                <p className="font-mono text-[11px] uppercase tracking-widest text-rose-400">
                  Featured case study
                </p>
                <h3 className="mt-2 font-serif text-2xl font-bold tracking-tight">
                  {data.featured.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                  {data.featured.description}
                </p>
                {data.featured.tags.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {data.featured.tags.map((tag) => (
                      <li key={tag} className="rounded-full bg-white px-2.5 py-0.5 text-[11px] text-neutral-600">
                        {tag}
                      </li>
                    ))}
                  </ul>
                )}
                {data.featured.url.length > 0 && (
                  <a
                    href={data.featured.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-block rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white transition hover:opacity-90"
                  >
                    View case study ↗
                  </a>
                )}
              </div>
              <div className="relative min-h-44 bg-gradient-to-br from-pink-100 to-violet-100 p-6">
                <div className="rounded-xl border border-white bg-white p-3 shadow-sm">
                  <div className="flex gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-rose-300" />
                    <span className="h-2 w-2 rounded-full bg-neutral-200" />
                    <span className="h-2 w-2 rounded-full bg-neutral-200" />
                  </div>
                  <div className="mt-3 h-2.5 w-2/3 rounded bg-rose-300" />
                  <div className="mt-2 h-2 w-full rounded bg-neutral-100" />
                  <div className="mt-1.5 h-2 w-4/5 rounded bg-neutral-100" />
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <span className="h-10 rounded-lg bg-pink-100" />
                    <span className="h-10 rounded-lg bg-violet-100" />
                    <span className="h-10 rounded-lg bg-rose-100" />
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Experience */}
        {data.experience.length > 0 && (
          <section id="experience">
            <h2 className="font-serif text-2xl font-bold tracking-tight text-rose-950">
              Experience
            </h2>
            <ul className="mt-4 divide-y divide-rose-100">
              {data.experience.map((entry, index) => (
                <li key={index} className="flex gap-4 py-4">
                  <span
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-xl font-serif text-sm font-bold text-white"
                    style={{ backgroundColor: index % 2 === 0 ? data.accent : "#db2777" }}
                  >
                    {entry.company.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-3">
                      <h3 className="text-sm font-semibold">{entry.role}</h3>
                      <span className="font-mono text-[11px] text-neutral-400">{entry.period}</span>
                    </div>
                    <p className="text-xs font-medium text-rose-500">{entry.company}</p>
                    {entry.blurb.length > 0 && (
                      <p className="mt-1 max-w-2xl text-xs leading-relaxed text-neutral-600">
                        {entry.blurb}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Services */}
        {data.services.length > 0 && (
          <section id="services">
            <h2 className="font-serif text-2xl font-bold tracking-tight text-rose-950">
              Services I offer
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {data.services.map((service, index) => (
                <div key={index} className="rounded-3xl border border-rose-100 bg-white p-5 shadow-sm">
                  <span
                    className="grid h-10 w-10 place-items-center rounded-2xl text-sm font-bold text-white"
                    style={{ backgroundColor: index % 2 === 0 ? data.accent : "#db2777" }}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-3 text-sm font-semibold">{service.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">{service.blurb}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Testimonials */}
        {data.testimonials.length > 0 && (
          <section id="testimonials">
            <h2 className="font-serif text-2xl font-bold tracking-tight text-rose-950">
              Kind words
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {data.testimonials.map((item, index) => (
                <figure key={index} className="rounded-3xl bg-rose-50 p-5">
                  <blockquote className="text-sm leading-relaxed text-neutral-700">
                    <span className="mr-1 font-serif text-xl font-bold text-rose-300">“</span>
                    {item.quote}
                  </blockquote>
                  <figcaption className="mt-3 text-xs text-neutral-500">
                    <span className="font-semibold text-neutral-800">{item.author}</span>
                    {item.role.length > 0 ? ` — ${item.role}` : ""}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {data.projects.length > 0 && (
          <section id="projects">
            <h2 className="font-serif text-2xl font-bold tracking-tight text-rose-950">
              Selected projects
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {data.projects.map((project, index) => (
                <div
                  key={index}
                  className={`rounded-3xl border p-5 transition hover:shadow-sm ${projectTone(project.tone)}`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-bold">{project.title}</h3>
                    {project.url.length > 0 && (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noreferrer"
                        className="shrink-0 text-[11px] font-medium underline underline-offset-2"
                      >
                        Open ↗
                      </a>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed opacity-80">{project.description}</p>
                  {project.tags.length > 0 && (
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {project.tags.map((tag) => (
                        <li key={tag} className="rounded-full bg-black/10 px-2 py-0.5 text-[11px]">
                          {tag}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Skills */}
        {data.skills.length > 0 && (
          <section id="skills">
            <h2 className="font-serif text-2xl font-bold tracking-tight text-rose-950">
              Skills &amp; tools
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {data.skills.map((skill) => (
                <li
                  key={skill}
                  className="rounded-full border border-rose-100 bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700"
                >
                  {skill}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Footer */}
        <footer id="contact" className="flex flex-wrap items-center justify-between gap-3 border-t border-rose-100 pt-6 text-xs text-neutral-500">
          <span>
            © {new Date().getFullYear()} {data.hero.name}
            {data.about.location.length > 0 ? ` · ${data.about.location}` : ""}
          </span>
          <span className="flex flex-wrap items-center gap-4">
            {data.contact.email.length > 0 && (
              <a href={`mailto:${data.contact.email}`} className="font-medium text-rose-500 hover:underline">
                {data.contact.email}
              </a>
            )}
            {SOCIAL_LABELS.filter((entry) => data.social[entry.key].length > 0).map((entry) => (
              <a key={entry.key} href={data.social[entry.key]} target="_blank" rel="noreferrer" className="hover:text-neutral-900">
                {entry.label}
              </a>
            ))}
          </span>
        </footer>
      </div>
    </article>
  );
}
