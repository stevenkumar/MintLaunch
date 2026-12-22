/**
 * TemplateConversionPortfolioV1 — PORTFOLIO variant (Phase 9, docs/AGENTS.md §5).
 *
 * Results-first dark page: deep navy, high-energy yellow, big outcome
 * headline. Sections: sticky nav, hero with an illustrated panel, featured
 * project, about, colour-blocked project cards, testimonials and a CTA
 * footer.
 */

import type { ReactNode } from "react";
import { SOCIAL_LABELS, projectTone, toVariantData } from "./portfolioVariant";
import type { TemplateUiProps } from "./types";

export function TemplateConversionPortfolioV1({ content }: TemplateUiProps): ReactNode {
  const data = toVariantData(content, { defaultTone: "yellow" });
  const hasFeatured = data.featured.title.length > 0;

  return (
    <article className="overflow-clip rounded-xl bg-slate-950 text-slate-100 shadow-sm">
      {/* Sticky nav */}
      <nav className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-slate-800 bg-slate-950/90 px-6 py-3 backdrop-blur sm:px-10">
        <span className="text-sm font-extrabold tracking-tight text-white">
          {data.hero.name}
          <span className="text-amber-300">.</span>
        </span>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-400">
          <a className="transition hover:text-white" href="#featured">Work</a>
          <a className="transition hover:text-white" href="#projects">Projects</a>
          <a className="transition hover:text-white" href="#testimonials">Reviews</a>
          <a
            href="#contact"
            className="rounded-lg bg-amber-300 px-3 py-1.5 font-bold text-slate-950 transition hover:bg-amber-200"
          >
            {data.hero.ctaLabel}
          </a>
        </div>
      </nav>

      {/* Hero */}
      <header className="grid gap-8 px-6 py-12 sm:px-10 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-amber-300">
            {data.hero.role}
          </p>
          <h1 className="mt-3 text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl">
            Hi, I&apos;m {data.hero.name}
          </h1>
          {data.hero.headline.length > 0 && (
            <p className="mt-3 max-w-xl text-lg font-semibold leading-snug text-slate-300 sm:text-xl">
              {data.hero.headline}
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={data.hero.ctaHref}
              className="rounded-lg bg-amber-300 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-200"
            >
              {data.hero.ctaLabel}
            </a>
            <a
              href="#projects"
              className="rounded-lg border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-amber-300 hover:text-amber-300"
            >
              See the work
            </a>
          </div>
        </div>

        {/* Illustrated panel (CSS scene — swap for an asset later) */}
        <div className="relative min-h-56 overflow-hidden rounded-3xl bg-amber-300 sm:min-h-72">
          <div className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-amber-400" />
          <div className="absolute bottom-6 left-6 h-32 w-40 rounded-2xl bg-slate-950 p-3 shadow-xl">
            <div className="flex items-end gap-1.5 h-14">
              <span className="w-3 rounded-t bg-amber-300" style={{ height: "40%" }} />
              <span className="w-3 rounded-t bg-amber-300" style={{ height: "65%" }} />
              <span className="w-3 rounded-t bg-amber-300" style={{ height: "85%" }} />
              <span className="w-3 rounded-t bg-white/70" style={{ height: "100%" }} />
            </div>
            <div className="mt-2.5 h-2 w-3/4 rounded bg-slate-700" />
          </div>
          <div className="absolute right-6 top-8 rounded-xl border border-slate-900/10 bg-white px-3 py-2 shadow-lg">
            <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Conv. rate</p>
            <p className="text-lg font-black text-slate-950">+38%</p>
          </div>
          <span className="absolute right-10 bottom-12 rounded-lg bg-slate-950 px-3 py-2 font-mono text-xs font-bold text-amber-300 shadow">
            {"</>"}
          </span>
        </div>
      </header>

      <div className="space-y-10 px-6 pb-10 sm:px-10">
        {/* Featured project */}
        {hasFeatured && (
          <section id="featured" className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
            <div className="grid lg:grid-cols-2">
              <div className="relative min-h-44 bg-gradient-to-br from-amber-300 to-yellow-500 p-6">
                <div className="rounded-xl bg-slate-950 p-3 shadow-lg">
                  <div className="flex gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-slate-700" />
                    <span className="h-2 w-2 rounded-full bg-slate-700" />
                    <span className="h-2 w-2 rounded-full bg-slate-700" />
                  </div>
                  <div className="mt-3 h-2.5 w-2/3 rounded bg-amber-300" />
                  <div className="mt-2 h-2 w-full rounded bg-slate-800" />
                  <div className="mt-1.5 h-2 w-4/5 rounded bg-slate-800" />
                </div>
              </div>
              <div className="p-6 sm:p-8">
                <p className="font-mono text-[11px] uppercase tracking-widest text-amber-300">
                  Featured project
                </p>
                <h3 className="mt-2 text-2xl font-black tracking-tight text-white">
                  {data.featured.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {data.featured.description}
                </p>
                {data.featured.tags.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {data.featured.tags.map((tag) => (
                      <li key={tag} className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] text-slate-300">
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
                    className="mt-4 inline-block rounded-lg bg-amber-300 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-200"
                  >
                    View live ↗
                  </a>
                )}
              </div>
            </div>
          </section>
        )}

        {/* About */}
        {data.about.bio.length > 0 && (
          <section id="about" className="max-w-3xl">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">About</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{data.about.bio}</p>
            {data.about.location.length > 0 && (
              <p className="mt-2 text-xs font-medium uppercase tracking-wide text-slate-600">
                {data.about.location}
              </p>
            )}
          </section>
        )}

        {/* Projects — colour blocks */}
        {data.projects.length > 0 && (
          <section id="projects">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">
              Selected projects
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.projects.map((project, index) => (
                <div
                  key={index}
                  className={`group rounded-2xl border p-5 transition hover:-translate-y-0.5 ${projectTone(project.tone)}`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-base font-black">{project.title}</h3>
                    {project.url.length > 0 && (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noreferrer"
                        className="shrink-0 text-lg font-black transition group-hover:translate-x-0.5"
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
                        <li key={tag} className="rounded-full bg-black/15 px-2 py-0.5 text-[11px] font-bold">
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

        {/* Experience */}
        {data.experience.length > 0 && (
          <section id="experience">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">
              Experience
            </h2>
            <ul className="mt-3 divide-y divide-slate-800">
              {data.experience.map((entry, index) => (
                <li key={index} className="flex flex-col gap-1 py-4 sm:flex-row sm:gap-6">
                  <span className="w-36 shrink-0 font-mono text-[11px] text-amber-300">
                    {entry.period}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-white">{entry.role}</h3>
                    <p className="text-xs font-semibold text-amber-300">{entry.company}</p>
                    {entry.blurb.length > 0 && (
                      <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-400">
                        {entry.blurb}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Testimonials */}
        {data.testimonials.length > 0 && (
          <section id="testimonials">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">
              What clients say
            </h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {data.testimonials.map((item, index) => (
                <figure key={index} className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                  <blockquote className="text-sm leading-relaxed text-slate-300">
                    <span className="mr-1 text-xl font-black text-amber-300">“</span>
                    {item.quote}
                  </blockquote>
                  <figcaption className="mt-3 text-xs text-slate-500">
                    <span className="font-bold text-white">{item.author}</span>
                    {item.role.length > 0 ? ` — ${item.role}` : ""}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* Footer */}
        <footer id="contact" className="rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-10">
          <h2 className="text-3xl font-black tracking-tight text-white">
            Let&apos;s Work <span className="text-amber-300">Together</span>
          </h2>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-300">
            {data.contact.email.length > 0 && (
              <a href={`mailto:${data.contact.email}`} className="font-bold hover:text-amber-300">
                {data.contact.email}
              </a>
            )}
            {data.contact.phone.length > 0 && (
              <a href={`tel:${data.contact.phone.replace(/\s+/g, "")}`} className="hover:text-amber-300">
                {data.contact.phone}
              </a>
            )}
            {data.contact.location.length > 0 && <span className="text-slate-500">{data.contact.location}</span>}
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5 text-xs text-slate-600">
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
