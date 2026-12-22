/**
 * TemplateEditorialPortfolioV1 — PORTFOLIO variant (Phase 9, docs/AGENTS.md §5).
 *
 * Warm editorial look: cream page, serif display type, charcoal panels.
 * Sections: sticky nav, hero with an illustrated panel, featured project,
 * experience, skills grid, services and a dark contact footer.
 */

import type { ReactNode } from "react";
import { SOCIAL_LABELS, projectTone, toVariantData } from "./portfolioVariant";
import type { TemplateUiProps } from "./types";

export function TemplateEditorialPortfolioV1({ content }: TemplateUiProps): ReactNode {
  const data = toVariantData(content, { defaultTone: "cream" });
  const hasFeatured = data.featured.title.length > 0;

  return (
    <article className="overflow-clip rounded-xl bg-[#f7f3ea] text-stone-900 shadow-sm">
      {/* Sticky nav */}
      <nav className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-stone-900/10 bg-[#f7f3ea]/90 px-6 py-3 backdrop-blur sm:px-10">
        <span className="font-serif text-base font-bold tracking-tight">
          {data.hero.name}.
        </span>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-stone-600">
          <a className="transition hover:text-stone-950" href="#featured">Work</a>
          <a className="transition hover:text-stone-950" href="#experience">Experience</a>
          <a className="transition hover:text-stone-950" href="#services">Services</a>
          <a
            href="#contact"
            className="rounded-full bg-stone-900 px-3 py-1.5 text-white transition hover:opacity-90"
          >
            {data.hero.ctaLabel}
          </a>
        </div>
      </nav>

      {/* Hero */}
      <header className="grid gap-8 px-6 py-12 sm:px-10 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-stone-500">
            {data.hero.role}
          </p>
          <h1 className="mt-3 font-serif text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Hey, I&apos;m {data.hero.name}
          </h1>
          {data.hero.headline.length > 0 && (
            <p className="mt-3 max-w-xl font-serif text-xl italic leading-snug text-stone-600 sm:text-2xl">
              <span className="decoration-amber-300 decoration-[6px] underline-offset-4 [text-decoration-style:wavy] underline">
                {data.hero.headline}
              </span>
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={data.hero.ctaHref}
              className="rounded-full bg-stone-900 px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
            >
              {data.hero.ctaLabel}
            </a>
            <a
              href="#projects"
              className="rounded-full border border-stone-900/25 px-5 py-2.5 text-sm font-medium text-stone-700 transition hover:border-stone-900"
            >
              View my work
            </a>
          </div>
        </div>

        {/* Illustrated panel (CSS scene — swap for an asset later) */}
        <div className="relative min-h-56 overflow-hidden rounded-2xl bg-stone-900 p-6 sm:min-h-72">
          <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-amber-300/25 blur-2xl" />
          <div className="absolute bottom-4 left-4 h-24 w-40 rounded-lg border border-stone-700 bg-stone-800">
            <div className="h-3 w-full rounded-t-lg bg-stone-700" />
            <div className="mt-3 ml-3 h-2 w-20 rounded bg-amber-300/70" />
            <div className="mt-2 ml-3 h-2 w-14 rounded bg-stone-600" />
            <div className="mt-2 ml-3 h-2 w-24 rounded bg-stone-600" />
          </div>
          <span className="absolute right-8 top-10 rounded-lg border border-stone-700 bg-stone-800 px-3 py-2 font-mono text-xs text-amber-300">
            {"</>"}
          </span>
          <span className="absolute right-24 top-28 rounded-lg border border-stone-700 bg-stone-800 px-3 py-2 font-mono text-xs text-stone-300">
            {"{ }"}
          </span>
          <span className="absolute bottom-12 right-10 rounded-lg border border-stone-700 bg-stone-800 px-3 py-2 font-mono text-xs text-teal-300">
            {"//"}
          </span>
        </div>
      </header>

      <div className="space-y-10 px-6 pb-10 sm:px-10">
        {/* About */}
        {data.about.bio.length > 0 && (
          <section id="about" className="max-w-3xl">
            <h2 className="font-serif text-2xl font-bold tracking-tight">A little about me</h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">{data.about.bio}</p>
            {data.about.location.length > 0 && (
              <p className="mt-2 text-xs font-medium uppercase tracking-wide text-stone-400">
                Based in {data.about.location}
              </p>
            )}
          </section>
        )}

        {/* Featured project */}
        {hasFeatured && (
          <section id="featured" className="overflow-hidden rounded-2xl border border-stone-900/10 bg-white">
            <div className="grid lg:grid-cols-2">
              <div className="relative min-h-44 bg-stone-900 p-6">
                <div className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-stone-600" />
                  <span className="h-2.5 w-2.5 rounded-full bg-stone-600" />
                  <span className="h-2.5 w-2.5 rounded-full bg-stone-600" />
                </div>
                <div className="mt-4 h-3 w-3/4 rounded bg-amber-300/80" />
                <div className="mt-2.5 h-2.5 w-full rounded bg-stone-700" />
                <div className="mt-2 h-2.5 w-5/6 rounded bg-stone-700" />
                <div className="mt-4 grid grid-cols-3 gap-2">
                  <span className="h-12 rounded bg-stone-800" />
                  <span className="h-12 rounded bg-stone-800" />
                  <span className="h-12 rounded bg-stone-800" />
                </div>
              </div>
              <div className="p-6 sm:p-8">
                <p className="font-mono text-[11px] uppercase tracking-widest text-stone-400">
                  Featured project
                </p>
                <h3 className="mt-2 font-serif text-2xl font-bold tracking-tight">
                  {data.featured.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  {data.featured.description}
                </p>
                {data.featured.tags.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {data.featured.tags.map((tag) => (
                      <li key={tag} className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] text-stone-600">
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
                    className="mt-4 inline-block rounded-full bg-stone-900 px-4 py-2 text-xs font-medium text-white transition hover:opacity-90"
                  >
                    View live ↗
                  </a>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Experience */}
        {data.experience.length > 0 && (
          <section id="experience" className="rounded-2xl bg-stone-900 p-6 text-stone-100 sm:p-8">
            <h2 className="font-serif text-2xl font-bold tracking-tight text-stone-50">
              Experience
            </h2>
            <ul className="mt-4 divide-y divide-stone-800">
              {data.experience.map((entry, index) => (
                <li key={index} className="flex flex-col gap-1 py-4 sm:flex-row sm:gap-6">
                  <span className="w-36 shrink-0 font-mono text-[11px] text-stone-500">
                    {entry.period}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-stone-50">{entry.role}</h3>
                    <p className="text-xs font-medium text-amber-300">{entry.company}</p>
                    {entry.blurb.length > 0 && (
                      <p className="mt-1 max-w-2xl text-xs leading-relaxed text-stone-400">
                        {entry.blurb}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Skills grid */}
        {data.skills.length > 0 && (
          <section id="skills">
            <h2 className="font-serif text-2xl font-bold tracking-tight">Skills &amp; tools</h2>
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {data.skills.map((skill, index) => (
                <li
                  key={skill}
                  className="flex items-center gap-3 rounded-xl border border-stone-900/10 bg-white p-3"
                >
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg font-mono text-xs font-bold text-white"
                    style={{ backgroundColor: index % 2 === 0 ? data.accent : "#1c1917" }}
                  >
                    {skill.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="text-xs font-semibold text-stone-700">{skill}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Services */}
        {data.services.length > 0 && (
          <section id="services">
            <h2 className="font-serif text-2xl font-bold tracking-tight">Services</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {data.services.map((service, index) => (
                <div key={index} className="rounded-2xl border border-stone-900/10 bg-white p-6">
                  <span className="font-mono text-xs text-stone-400">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-2 font-serif text-lg font-bold tracking-tight">
                    {service.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600">{service.blurb}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {data.projects.length > 0 && (
          <section id="projects">
            <h2 className="font-serif text-2xl font-bold tracking-tight">Selected work</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {data.projects.map((project, index) => (
                <div
                  key={index}
                  className={`rounded-2xl border p-5 transition hover:shadow-sm ${projectTone(project.tone)}`}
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

        {/* Contact footer */}
        <footer id="contact" className="rounded-2xl bg-stone-900 p-6 text-stone-100 sm:p-10">
          <h2 className="max-w-xl font-serif text-3xl font-bold leading-snug tracking-tight text-stone-50">
            Let&apos;s create something awesome together
          </h2>
          <div className="mt-6 grid gap-4 text-sm sm:grid-cols-3">
            {data.contact.email.length > 0 && (
              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-stone-500">Email</p>
                <a href={`mailto:${data.contact.email}`} className="mt-1 block text-amber-300 hover:underline">
                  {data.contact.email}
                </a>
              </div>
            )}
            {data.contact.phone.length > 0 && (
              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-stone-500">Phone</p>
                <a href={`tel:${data.contact.phone.replace(/\s+/g, "")}`} className="mt-1 block hover:text-amber-300">
                  {data.contact.phone}
                </a>
              </div>
            )}
            {data.contact.location.length > 0 && (
              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-stone-500">Location</p>
                <p className="mt-1 text-stone-300">{data.contact.location}</p>
              </div>
            )}
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-stone-800 pt-5 text-xs text-stone-500">
            <span>
              © {new Date().getFullYear()} {data.hero.name}
            </span>
            <span className="flex flex-wrap gap-4">
              {SOCIAL_LABELS.filter((entry) => data.social[entry.key].length > 0).map((entry) => (
                <a
                  key={entry.key}
                  href={data.social[entry.key]}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-amber-300"
                >
                  {entry.label}
                </a>
              ))}
            </span>
          </div>
        </footer>
      </div>
    </article>
  );
}
