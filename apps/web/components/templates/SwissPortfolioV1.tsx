/**
 * TemplateSwissPortfolioV1 — PORTFOLIO variant (Phase 9, docs/AGENTS.md §5).
 *
 * Swiss-style clarity: white page, black display type, one red accent, strict
 * grid. Sections: sticky nav, hero with an illustrated panel, statement about,
 * expertise pills, experience rows, dark project cards and a minimal footer.
 */

import type { ReactNode } from "react";
import { SOCIAL_LABELS, projectTone, toVariantData } from "./portfolioVariant";
import type { TemplateUiProps } from "./types";

export function TemplateSwissPortfolioV1({ content }: TemplateUiProps): ReactNode {
  const data = toVariantData(content, { defaultTone: "dark" });

  return (
    <article className="overflow-clip rounded-xl bg-white text-neutral-950 shadow-sm">
      {/* Sticky nav */}
      <nav className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-neutral-200 bg-white/90 px-6 py-3 backdrop-blur sm:px-10">
        <span className="text-sm font-extrabold uppercase tracking-tight">
          {data.hero.name}
          <span style={{ color: data.accent }}>.</span>
        </span>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold uppercase tracking-wide text-neutral-500">
          <a className="transition hover:text-neutral-950" href="#about">About</a>
          <a className="transition hover:text-neutral-950" href="#skills">Expertise</a>
          <a className="transition hover:text-neutral-950" href="#experience">Experience</a>
          <a className="transition hover:text-neutral-950" href="#projects">Work</a>
          <a
            href="#contact"
            className="bg-neutral-950 px-3 py-1.5 text-white transition hover:opacity-85"
          >
            {data.hero.ctaLabel}
          </a>
        </div>
      </nav>

      {/* Hero */}
      <header className="grid gap-8 px-6 py-12 sm:px-10 sm:py-16 lg:grid-cols-[1.15fr_1fr] lg:items-center">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest" style={{ color: data.accent }}>
            {data.hero.role}
          </p>
          <h1 className="mt-3 text-4xl font-black uppercase leading-[0.95] tracking-tight sm:text-6xl">
            Hi, I&apos;m
            <br />
            {data.hero.name}
          </h1>
          {data.hero.headline.length > 0 && (
            <p className="mt-4 max-w-xl text-base leading-relaxed text-neutral-500 sm:text-lg">
              {data.hero.headline}
            </p>
          )}
          <a
            href={data.hero.ctaHref}
            className="mt-6 inline-block bg-neutral-950 px-6 py-3 text-sm font-bold uppercase tracking-wide text-white transition hover:opacity-85"
          >
            {data.hero.ctaLabel}
          </a>
        </div>

        {/* Illustrated panel (CSS scene — swap for an asset later) */}
        <div className="relative min-h-56 overflow-hidden rounded-3xl bg-sky-100 sm:min-h-72">
          <div className="absolute -bottom-10 left-8 h-44 w-44 rounded-full bg-amber-300" />
          <div className="absolute right-8 top-8 h-32 w-28 rounded-2xl bg-white shadow-sm">
            <div className="mx-auto mt-5 h-12 w-12 rounded-full bg-sky-200" />
            <div className="mx-auto mt-3 h-2.5 w-16 rounded-full bg-neutral-900" />
            <div className="mx-auto mt-2 h-2.5 w-10 rounded-full bg-neutral-300" />
          </div>
          <span
            className="absolute right-12 bottom-10 rounded-lg px-3 py-2 font-mono text-xs font-bold text-white"
            style={{ backgroundColor: data.accent }}
          >
            {"</>"}
          </span>
          <span className="absolute left-10 top-10 rounded-lg bg-white px-3 py-2 font-mono text-xs font-bold text-neutral-900 shadow-sm">
            {"{ }"}
          </span>
        </div>
      </header>

      <div className="space-y-10 px-6 pb-10 sm:px-10">
        {/* About — statement type */}
        {data.about.bio.length > 0 && (
          <section id="about" className="border-t border-neutral-200 pt-8">
            <p className="max-w-4xl text-xl font-medium leading-snug tracking-tight sm:text-3xl">
              {data.about.bio}
            </p>
            {data.about.location.length > 0 && (
              <p className="mt-4 font-mono text-xs uppercase tracking-widest text-neutral-400">
                {data.about.location}
              </p>
            )}
          </section>
        )}

        {/* Expertise */}
        {data.skills.length > 0 && (
          <section id="skills">
            <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-400">
              Expertise
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {data.skills.map((skill) => (
                <li
                  key={skill}
                  className="border border-neutral-300 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide transition hover:border-neutral-950 hover:bg-neutral-950 hover:text-white"
                >
                  {skill}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Experience */}
        {data.experience.length > 0 && (
          <section id="experience">
            <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-400">
              Experience
            </h2>
            <ul className="mt-3 divide-y divide-neutral-200 border-t border-neutral-200">
              {data.experience.map((entry, index) => (
                <li key={index} className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
                  <span className="font-mono text-[11px] uppercase tracking-wide text-neutral-400">
                    {entry.period}
                  </span>
                  <div>
                    <h3 className="text-sm font-extrabold uppercase tracking-tight">
                      {entry.role}
                    </h3>
                    <p className="text-xs font-bold" style={{ color: data.accent }}>
                      {entry.company}
                    </p>
                    {entry.blurb.length > 0 && (
                      <p className="mt-1 max-w-2xl text-xs leading-relaxed text-neutral-500">
                        {entry.blurb}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Projects — dark cards */}
        {data.projects.length > 0 && (
          <section id="projects">
            <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-400">
              Selected work
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {data.projects.map((project, index) => (
                <div
                  key={index}
                  className={`overflow-hidden rounded-2xl border transition hover:-translate-y-0.5 ${projectTone(project.tone)}`}
                >
                  <div
                    className="h-24 w-full"
                    style={{
                      background:
                        index % 3 === 0
                          ? "linear-gradient(135deg, #1f2937, #4b5563)"
                          : index % 3 === 1
                            ? "linear-gradient(135deg, #0f172a, #334155)"
                            : "linear-gradient(135deg, #111827, #6b7280)",
                    }}
                  />
                  <div className="p-5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-sm font-extrabold uppercase tracking-tight">
                        {project.title}
                      </h3>
                      {project.url.length > 0 && (
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noreferrer"
                          className="shrink-0 text-[11px] font-bold underline underline-offset-2"
                          style={{ color: data.accent }}
                        >
                          Open ↗
                        </a>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed opacity-80">
                      {project.description}
                    </p>
                    {project.tags.length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {project.tags.map((tag) => (
                          <li key={tag} className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-medium">
                            {tag}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Footer */}
        <footer id="contact" className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-6 text-xs text-neutral-500">
          <span className="font-bold uppercase tracking-wide text-neutral-950">
            © {new Date().getFullYear()} {data.hero.name}
          </span>
          <span className="flex flex-wrap items-center gap-4">
            {data.contact.email.length > 0 && (
              <a href={`mailto:${data.contact.email}`} className="font-semibold hover:underline" style={{ color: data.accent }}>
                {data.contact.email}
              </a>
            )}
            {data.contact.location.length > 0 && <span>{data.contact.location}</span>}
            {SOCIAL_LABELS.filter((entry) => data.social[entry.key].length > 0).map((entry) => (
              <a key={entry.key} href={data.social[entry.key]} target="_blank" rel="noreferrer" className="font-semibold hover:text-neutral-950">
                {entry.label}
              </a>
            ))}
          </span>
        </footer>
      </div>
    </article>
  );
}
