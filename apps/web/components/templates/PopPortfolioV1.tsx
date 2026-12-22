/**
 * TemplatePopPortfolioV1 — PORTFOLIO variant (Phase 9, docs/AGENTS.md §5).
 *
 * Bold and high-contrast: near-black page, saturated yellow accents, serif
 * display line and candy-coloured project cards. Sections: sticky nav, hero
 * with an illustrated panel, featured project, expertise pills, experience,
 * project grid and a yellow CTA footer.
 */

import type { ReactNode } from "react";
import { SOCIAL_LABELS, projectTone, toVariantData } from "./portfolioVariant";
import type { TemplateUiProps } from "./types";

export function TemplatePopPortfolioV1({ content }: TemplateUiProps): ReactNode {
  const data = toVariantData(content, { defaultTone: "yellow" });
  const hasFeatured = data.featured.title.length > 0;

  return (
    <article className="overflow-clip rounded-xl bg-[#0d0d0d] text-neutral-100 shadow-sm">
      {/* Sticky nav */}
      <nav className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-neutral-800 bg-[#0d0d0d]/90 px-6 py-3 backdrop-blur sm:px-10">
        <span className="text-base font-extrabold tracking-tight text-amber-300">
          {data.hero.name}
        </span>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-neutral-400">
          <a className="transition hover:text-white" href="#featured">Work</a>
          <a className="transition hover:text-white" href="#experience">Experience</a>
          <a className="transition hover:text-white" href="#projects">Projects</a>
          <a
            href="#contact"
            className="rounded-full bg-amber-300 px-3 py-1.5 font-semibold text-neutral-950 transition hover:bg-amber-200"
          >
            {data.hero.ctaLabel}
          </a>
        </div>
      </nav>

      {/* Hero */}
      <header className="grid gap-8 px-6 py-12 sm:px-10 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-neutral-500">
            {data.hero.role}
          </p>
          <h1 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
            Hi, I&apos;m {data.hero.name}
          </h1>
          {data.hero.headline.length > 0 && (
            <p className="mt-2 max-w-xl font-serif text-2xl italic leading-snug text-amber-300 sm:text-3xl">
              {data.hero.headline}
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={data.hero.ctaHref}
              className="rounded-full bg-amber-300 px-5 py-2.5 text-sm font-bold text-neutral-950 transition hover:bg-amber-200"
            >
              {data.hero.ctaLabel}
            </a>
            <a
              href="#projects"
              className="rounded-full border border-neutral-700 px-5 py-2.5 text-sm font-medium text-neutral-300 transition hover:border-amber-300 hover:text-amber-300"
            >
              View my work
            </a>
          </div>
        </div>

        {/* Illustrated panel (CSS scene — swap for an asset later) */}
        <div className="relative min-h-56 overflow-hidden rounded-3xl bg-amber-300 sm:min-h-72">
          <div className="absolute -bottom-8 -left-6 h-40 w-40 rounded-full bg-amber-400" />
          <div className="absolute right-6 top-8 h-28 w-24 rounded-2xl bg-neutral-950 shadow-lg">
            <div className="mx-auto mt-4 h-10 w-10 rounded-full bg-amber-300" />
            <div className="mx-auto mt-3 h-2.5 w-16 rounded bg-neutral-700" />
            <div className="mx-auto mt-2 h-2.5 w-12 rounded bg-neutral-800" />
          </div>
          <span className="absolute left-8 top-10 rounded-xl bg-neutral-950 px-3 py-2 font-mono text-xs font-bold text-amber-300">
            {"</>"}
          </span>
          <span className="absolute bottom-12 right-10 rounded-xl bg-white px-3 py-2 font-mono text-xs font-bold text-neutral-950 shadow">
            {"{ }"}
          </span>
          <span className="absolute bottom-6 left-1/2 rounded-full bg-neutral-950 px-3 py-1.5 text-[11px] font-bold text-white">
            ship it
          </span>
        </div>
      </header>

      <div className="space-y-10 px-6 pb-10 sm:px-10">
        {/* Featured project */}
        {hasFeatured && (
          <section id="featured" className="overflow-hidden rounded-3xl border border-neutral-800 bg-neutral-900">
            <div className="grid lg:grid-cols-2">
              <div className="relative min-h-44 bg-gradient-to-br from-amber-400 to-orange-500 p-6">
                <div className="rounded-xl bg-neutral-950 p-3 shadow-lg">
                  <div className="flex gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-neutral-700" />
                    <span className="h-2 w-2 rounded-full bg-neutral-700" />
                    <span className="h-2 w-2 rounded-full bg-neutral-700" />
                  </div>
                  <div className="mt-3 h-2.5 w-2/3 rounded bg-amber-300" />
                  <div className="mt-2 h-2 w-full rounded bg-neutral-800" />
                  <div className="mt-1.5 h-2 w-4/5 rounded bg-neutral-800" />
                </div>
              </div>
              <div className="p-6 sm:p-8">
                <p className="font-mono text-[11px] uppercase tracking-widest text-amber-300">
                  Featured project
                </p>
                <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-white">
                  {data.featured.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                  {data.featured.description}
                </p>
                {data.featured.tags.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {data.featured.tags.map((tag) => (
                      <li key={tag} className="rounded-full bg-neutral-800 px-2.5 py-0.5 text-[11px] text-neutral-300">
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
                    className="mt-4 inline-block rounded-full bg-amber-300 px-4 py-2 text-xs font-bold text-neutral-950 transition hover:bg-amber-200"
                  >
                    View live ↗
                  </a>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Expertise */}
        {data.skills.length > 0 && (
          <section id="skills">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
              Expertise
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {data.skills.map((skill) => (
                <li
                  key={skill}
                  className="rounded-full border border-neutral-700 px-3.5 py-1.5 text-xs font-semibold text-neutral-200 transition hover:border-amber-300 hover:text-amber-300"
                >
                  {skill}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* About */}
        {data.about.bio.length > 0 && (
          <section id="about" className="max-w-3xl">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
              About
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-neutral-300">{data.about.bio}</p>
            {data.about.location.length > 0 && (
              <p className="mt-2 text-xs font-medium uppercase tracking-wide text-neutral-600">
                {data.about.location}
              </p>
            )}
          </section>
        )}

        {/* Experience */}
        {data.experience.length > 0 && (
          <section id="experience">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
              Experience
            </h2>
            <ul className="mt-3 divide-y divide-neutral-800">
              {data.experience.map((entry, index) => (
                <li key={index} className="flex flex-col gap-1 py-4 sm:flex-row sm:gap-6">
                  <span className="w-36 shrink-0 font-mono text-[11px] text-amber-300">
                    {entry.period}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-white">{entry.role}</h3>
                    <p className="text-xs font-semibold text-amber-300">{entry.company}</p>
                    {entry.blurb.length > 0 && (
                      <p className="mt-1 max-w-2xl text-xs leading-relaxed text-neutral-400">
                        {entry.blurb}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Projects — candy cards */}
        {data.projects.length > 0 && (
          <section id="projects">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
              Projects
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.projects.map((project, index) => (
                <div
                  key={index}
                  className={`group rounded-3xl border p-5 transition hover:-translate-y-0.5 ${projectTone(project.tone)}`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-base font-extrabold">{project.title}</h3>
                    {project.url.length > 0 && (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noreferrer"
                        className="shrink-0 text-lg font-bold transition group-hover:translate-x-0.5"
                        aria-label={`Open ${project.title}`}
                      >
                        ↗
                      </a>
                    )}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed opacity-85">{project.description}</p>
                  {project.tags.length > 0 && (
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {project.tags.map((tag) => (
                        <li key={tag} className="rounded-full bg-black/15 px-2 py-0.5 text-[11px] font-medium">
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

        {/* Testimonials */}
        {data.testimonials.length > 0 && (
          <section id="testimonials">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
              What people say
            </h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {data.testimonials.map((item, index) => (
                <figure key={index} className="rounded-3xl border border-neutral-800 bg-neutral-900 p-5">
                  <blockquote className="text-sm leading-relaxed text-neutral-300">
                    <span className="mr-1 text-xl font-bold text-amber-300">“</span>
                    {item.quote}
                  </blockquote>
                  <figcaption className="mt-3 text-xs text-neutral-500">
                    <span className="font-semibold text-white">{item.author}</span>
                    {item.role.length > 0 ? ` — ${item.role}` : ""}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* CTA footer */}
        <footer id="contact" className="rounded-3xl border border-neutral-800 bg-neutral-900 p-6 sm:p-10">
          <h2 className="max-w-lg font-serif text-3xl font-bold italic leading-snug tracking-tight text-amber-300">
            Let&apos;s Work Together
          </h2>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-neutral-300">
            {data.contact.email.length > 0 && (
              <a href={`mailto:${data.contact.email}`} className="font-semibold hover:text-amber-300">
                {data.contact.email}
              </a>
            )}
            {data.contact.phone.length > 0 && (
              <a href={`tel:${data.contact.phone.replace(/\s+/g, "")}`} className="hover:text-amber-300">
                {data.contact.phone}
              </a>
            )}
            {data.contact.location.length > 0 && <span className="text-neutral-500">{data.contact.location}</span>}
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-800 pt-5 text-xs text-neutral-600">
            <span>
              © {new Date().getFullYear()} {data.hero.name}
            </span>
            <span className="flex flex-wrap gap-4">
              {SOCIAL_LABELS.filter((entry) => data.social[entry.key].length > 0).map((entry) => (
                <a key={entry.key} href={data.social[entry.key]} target="_blank" rel="noreferrer" className="hover:text-amber-300">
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
