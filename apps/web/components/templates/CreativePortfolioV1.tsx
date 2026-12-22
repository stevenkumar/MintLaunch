/**
 * TemplateCreativePortfolioV1 — PORTFOLIO variant (Phase 9, docs/AGENTS.md §5).
 *
 * Dark creative studio feel: charcoal page, teal-to-sky accents, glyph chips.
 * Sections: sticky nav, hero with an illustrated panel, services, process
 * steps, featured project, projects, testimonials, contact block and footer.
 */

import type { ReactNode } from "react";
import { SOCIAL_LABELS, projectTone, toVariantData } from "./portfolioVariant";
import type { TemplateUiProps } from "./types";

export function TemplateCreativePortfolioV1({ content }: TemplateUiProps): ReactNode {
  const data = toVariantData(content, { defaultTone: "dark" });
  const hasFeatured = data.featured.title.length > 0;

  return (
    <article className="overflow-clip rounded-xl bg-[#101010] text-neutral-200 shadow-sm">
      {/* Sticky nav */}
      <nav className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-neutral-800 bg-[#101010]/90 px-6 py-3 backdrop-blur sm:px-10">
        <span className="text-sm font-extrabold tracking-tight text-white">
          {data.hero.name}
        </span>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-neutral-400">
          <a className="transition hover:text-white" href="#services">Services</a>
          <a className="transition hover:text-white" href="#process">Process</a>
          <a className="transition hover:text-white" href="#projects">Work</a>
          <a
            href="#contact"
            className="rounded-lg bg-teal-400 px-3 py-1.5 font-bold text-neutral-950 transition hover:bg-teal-300"
          >
            {data.hero.ctaLabel}
          </a>
        </div>
      </nav>

      {/* Hero */}
      <header className="grid gap-8 px-6 py-12 sm:px-10 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-teal-400">
            {data.hero.role}
          </p>
          <h1 className="mt-3 text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl">
            Hi, I&apos;m {data.hero.name}
          </h1>
          {data.hero.headline.length > 0 && (
            <p className="mt-3 max-w-xl text-2xl font-bold leading-snug text-teal-300 sm:text-3xl">
              {data.hero.headline}
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={data.hero.ctaHref}
              className="rounded-lg bg-teal-400 px-5 py-3 text-sm font-bold text-neutral-950 transition hover:bg-teal-300"
            >
              {data.hero.ctaLabel}
            </a>
            <a
              href="#projects"
              className="rounded-lg border border-neutral-700 px-5 py-3 text-sm font-semibold text-neutral-300 transition hover:border-teal-400 hover:text-teal-300"
            >
              View my work
            </a>
          </div>
        </div>

        {/* Illustrated panel (CSS scene — swap for an asset later) */}
        <div className="relative min-h-56 overflow-hidden rounded-3xl bg-gradient-to-br from-teal-400 to-sky-500 sm:min-h-72">
          <div className="absolute -bottom-10 -right-6 h-44 w-44 rounded-full bg-teal-300/70" />
          <div className="absolute left-6 top-8 h-32 w-40 rounded-2xl bg-[#101010] p-3 shadow-xl">
            <div className="flex gap-1.5">
              <span className="h-2 w-2 rounded-full bg-teal-400" />
              <span className="h-2 w-2 rounded-full bg-neutral-700" />
              <span className="h-2 w-2 rounded-full bg-neutral-700" />
            </div>
            <div className="mt-3 h-2.5 w-3/4 rounded bg-teal-400" />
            <div className="mt-2 h-2 w-full rounded bg-neutral-800" />
            <div className="mt-1.5 h-2 w-5/6 rounded bg-neutral-800" />
          </div>
          <span className="absolute right-8 top-10 rounded-xl bg-[#101010] px-3 py-2 font-mono text-xs font-bold text-teal-300 shadow">
            {"</>"}
          </span>
          <span className="absolute bottom-12 right-16 rounded-xl bg-white px-3 py-2 font-mono text-xs font-bold text-neutral-950 shadow">
            {"{ }"}
          </span>
          <span className="absolute bottom-6 left-10 rounded-full bg-[#101010] px-3 py-1.5 text-[11px] font-bold text-teal-300">
            make it speak
          </span>
        </div>
      </header>

      <div className="space-y-10 px-6 pb-10 sm:px-10">
        {/* About */}
        {data.about.bio.length > 0 && (
          <section id="about" className="max-w-3xl">
            <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-500">About</h2>
            <p className="mt-3 text-sm leading-relaxed text-neutral-400">{data.about.bio}</p>
            {data.about.location.length > 0 && (
              <p className="mt-2 text-xs font-medium uppercase tracking-wide text-neutral-600">
                {data.about.location}
              </p>
            )}
          </section>
        )}

        {/* Services */}
        {data.services.length > 0 && (
          <section id="services">
            <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-500">
              Services
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {data.services.map((service, index) => (
                <div key={index} className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-5">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-400/15 font-mono text-sm font-bold text-teal-300">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-3 text-sm font-bold text-white">{service.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-neutral-400">{service.blurb}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Process */}
        {data.process.length > 0 && (
          <section id="process">
            <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-500">
              How I work
            </h2>
            <ol className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {data.process.map((step, index) => (
                <li key={index} className="border-t-2 border-teal-400 pt-3">
                  <span className="font-mono text-xs font-bold text-teal-400">
                    {step.step.length > 0 ? step.step : String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-1.5 text-sm font-bold text-white">{step.title}</h3>
                  {step.blurb.length > 0 && (
                    <p className="mt-1 text-xs leading-relaxed text-neutral-500">{step.blurb}</p>
                  )}
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Featured project */}
        {hasFeatured && (
          <section id="featured" className="overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900/70">
            <div className="grid lg:grid-cols-2">
              <div className="relative min-h-44 bg-gradient-to-br from-teal-400 to-sky-500 p-6">
                <div className="rounded-xl bg-[#101010] p-3 shadow-lg">
                  <div className="flex gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-teal-400" />
                    <span className="h-2 w-2 rounded-full bg-neutral-700" />
                    <span className="h-2 w-2 rounded-full bg-neutral-700" />
                  </div>
                  <div className="mt-3 h-2.5 w-2/3 rounded bg-teal-400" />
                  <div className="mt-2 h-2 w-full rounded bg-neutral-800" />
                  <div className="mt-1.5 h-2 w-4/5 rounded bg-neutral-800" />
                </div>
              </div>
              <div className="p-6 sm:p-8">
                <p className="font-mono text-[11px] uppercase tracking-widest text-teal-400">
                  Featured project
                </p>
                <h3 className="mt-2 text-2xl font-black tracking-tight text-white">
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
                    className="mt-4 inline-block rounded-lg bg-teal-400 px-4 py-2 text-xs font-bold text-neutral-950 transition hover:bg-teal-300"
                  >
                    View live ↗
                  </a>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Projects */}
        {data.projects.length > 0 && (
          <section id="projects">
            <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-500">
              Selected work
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {data.projects.map((project, index) => (
                <div
                  key={index}
                  className={`overflow-hidden rounded-2xl border transition hover:-translate-y-0.5 ${projectTone(project.tone)}`}
                >
                  <div
                    className="h-20 w-full"
                    style={{
                      background:
                        index % 3 === 0
                          ? "linear-gradient(135deg, #14b8a6, #0ea5e9)"
                          : index % 3 === 1
                            ? "linear-gradient(135deg, #0f172a, #1e293b)"
                            : "linear-gradient(135deg, #334155, #64748b)",
                    }}
                  />
                  <div className="p-5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-sm font-extrabold text-white">{project.title}</h3>
                      {project.url.length > 0 && (
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noreferrer"
                          className="shrink-0 text-[11px] font-bold text-teal-300 underline underline-offset-2"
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
                          <li key={tag} className="rounded-full bg-black/20 px-2 py-0.5 text-[11px] font-medium">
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

        {/* Experience */}
        {data.experience.length > 0 && (
          <section id="experience">
            <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-500">
              Experience
            </h2>
            <ul className="mt-3 divide-y divide-neutral-800">
              {data.experience.map((entry, index) => (
                <li key={index} className="flex flex-col gap-1 py-4 sm:flex-row sm:gap-6">
                  <span className="w-36 shrink-0 font-mono text-[11px] text-teal-400">
                    {entry.period}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-white">{entry.role}</h3>
                    <p className="text-xs font-semibold text-teal-300">{entry.company}</p>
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

        {/* Testimonials */}
        {data.testimonials.length > 0 && (
          <section id="testimonials">
            <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-500">
              Testimonials
            </h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {data.testimonials.map((item, index) => (
                <figure key={index} className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-5">
                  <blockquote className="text-sm leading-relaxed text-neutral-300">
                    <span className="mr-1 text-xl font-black text-teal-400">“</span>
                    {item.quote}
                  </blockquote>
                  <figcaption className="mt-3 text-xs text-neutral-500">
                    <span className="font-bold text-white">{item.author}</span>
                    {item.role.length > 0 ? ` — ${item.role}` : ""}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* Contact */}
        <footer id="contact" className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-6 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <h2 className="text-3xl font-black tracking-tight text-white">
                Let&apos;s talk about your <span className="text-teal-300">project</span>
              </h2>
              <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                {data.contact.email.length > 0 && (
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-widest text-neutral-600">Email</p>
                    <a href={`mailto:${data.contact.email}`} className="mt-0.5 block text-teal-300 hover:underline">
                      {data.contact.email}
                    </a>
                  </div>
                )}
                {data.contact.phone.length > 0 && (
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-widest text-neutral-600">Phone</p>
                    <a href={`tel:${data.contact.phone.replace(/\s+/g, "")}`} className="mt-0.5 block hover:text-teal-300">
                      {data.contact.phone}
                    </a>
                  </div>
                )}
                {data.contact.location.length > 0 && (
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-widest text-neutral-600">Location</p>
                    <p className="mt-0.5 text-neutral-400">{data.contact.location}</p>
                  </div>
                )}
              </div>
            </div>
            {data.contact.email.length > 0 && (
              <a
                href={`mailto:${data.contact.email}`}
                className="block rounded-2xl bg-teal-400 p-6 text-center font-bold text-neutral-950 transition hover:bg-teal-300"
              >
                Start a conversation
                <span className="mt-1 block text-xs font-semibold opacity-70">
                  {data.contact.email}
                </span>
              </a>
            )}
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-800 pt-5 text-xs text-neutral-600">
            <span>
              © {new Date().getFullYear()} {data.hero.name}
            </span>
            <span className="flex flex-wrap gap-4">
              {SOCIAL_LABELS.filter((entry) => data.social[entry.key].length > 0).map((entry) => (
                <a key={entry.key} href={data.social[entry.key]} target="_blank" rel="noreferrer" className="hover:text-teal-300">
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
