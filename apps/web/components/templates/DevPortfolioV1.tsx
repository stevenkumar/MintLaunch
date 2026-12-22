/**
 * TemplateDevPortfolioV1 — the PORTFOLIO starter (docs/AGENTS.md §5).
 *
 * Typography-led, light, minimal: sticky nav, big name hero, about, skills,
 * project grid, experience, contact and a footer. Content shape mirrors
 * `defaultData` in the Phase 1 seed (extended in Phase 8).
 */

import type { ReactNode } from "react";
import { bool, rec, recList, strList, txt } from "./coerce";
import type { TemplateUiProps } from "./types";

interface PortfolioData {
  hero: { name: string; role: string; summary: string; ctaLabel: string; ctaHref: string };
  about: { bio: string; location: string; availableForWork: boolean };
  skills: string[];
  projects: { title: string; description: string; url: string; tags: string[] }[];
  experience: { role: string; company: string; period: string; blurb: string }[];
  contact: { email: string };
  social: { github: string; linkedin: string; x: string };
  accent: string;
}

function toData(content: unknown): PortfolioData {
  const root = rec(content);
  const hero = rec(root.hero);
  const about = rec(root.about);
  const contact = rec(root.contact);
  const social = rec(root.social);
  const theme = rec(root.theme);

  return {
    hero: {
      name: txt(hero.name, "Your name"),
      role: txt(hero.role, "Your role"),
      summary: txt(hero.summary),
      ctaLabel: txt(hero.ctaLabel, "View my work"),
      ctaHref: txt(hero.ctaHref, "#projects"),
    },
    about: {
      bio: txt(about.bio),
      location: txt(about.location),
      availableForWork: bool(about.availableForWork),
    },
    skills: strList(root.skills),
    projects: recList(root.projects).map((item) => ({
      title: txt(item.title),
      description: txt(item.description),
      url: txt(item.url),
      tags: strList(item.tags),
    })),
    experience: recList(root.experience).map((item) => ({
      role: txt(item.role),
      company: txt(item.company),
      period: txt(item.period),
      blurb: txt(item.blurb),
    })),
    contact: { email: txt(contact.email) },
    social: {
      github: txt(social.github),
      linkedin: txt(social.linkedin),
      x: txt(social.x),
    },
    accent: txt(theme.accent, "#2563eb"),
  };
}

const SOCIAL_LABELS: readonly { key: keyof PortfolioData["social"]; label: string }[] = [
  { key: "github", label: "GitHub" },
  { key: "linkedin", label: "LinkedIn" },
  { key: "x", label: "X" },
];

export function TemplateDevPortfolioV1({ content }: TemplateUiProps): ReactNode {
  const data = toData(content);

  return (
    <article className="overflow-clip rounded-xl bg-white text-neutral-900 shadow-sm">
      {/* Sticky nav — the sections below are its anchor targets. */}
      <nav className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-neutral-100 bg-white/90 px-6 py-3 backdrop-blur sm:px-10">
        <span className="text-sm font-semibold tracking-tight">{data.hero.name}</span>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-neutral-500">
          <a className="transition hover:text-neutral-950" href="#about">About</a>
          <a className="transition hover:text-neutral-950" href="#skills">Skills</a>
          <a className="transition hover:text-neutral-950" href="#projects">Projects</a>
          <a className="transition hover:text-neutral-950" href="#experience">Experience</a>
          <a className="transition hover:text-neutral-950" href="#contact">Contact</a>
        </div>
      </nav>

      {/* Hero — the name is the design. */}
      <header className="border-b border-neutral-100 px-6 py-12 sm:px-10 sm:py-16">
        <p className="font-mono text-xs uppercase tracking-widest text-neutral-500">
          {data.hero.role}
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
          {data.hero.name}
        </h1>
        {data.hero.summary.length > 0 && (
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-neutral-600">
            {data.hero.summary}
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
        {/* About */}
        {(data.about.bio.length > 0 || data.about.location.length > 0) && (
          <section id="about">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
              About
            </h2>
            <div className="mt-3 grid gap-6 sm:grid-cols-[2fr_1fr]">
              {data.about.bio.length > 0 && (
                <p className="text-sm leading-relaxed text-neutral-700">{data.about.bio}</p>
              )}
              {data.about.location.length > 0 && (
                <p className="text-sm text-neutral-500">
                  <span className="block text-xs font-medium uppercase tracking-wide text-neutral-400">
                    Based in
                  </span>
                  {data.about.location}
                  {data.about.availableForWork && (
                    <span
                      className="mt-2 inline-block rounded-full px-2 py-0.5 text-xs font-medium text-white"
                      style={{ backgroundColor: data.accent }}
                    >
                      Available for work
                    </span>
                  )}
                </p>
              )}
            </div>
          </section>
        )}

        {/* Skills */}
        {data.skills.length > 0 && (
          <section id="skills">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
              Skills
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {data.skills.map((skill) => (
                <li
                  key={skill}
                  className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-700"
                >
                  {skill}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Projects */}
        {data.projects.length > 0 && (
          <section id="projects">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
              Selected projects
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {data.projects.map((project, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-neutral-200 p-4 transition hover:border-neutral-300 hover:shadow-sm"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold">{project.title}</h3>
                    {project.url.length > 0 && (
                      <a
                        href={project.url}
                        className="shrink-0 font-mono text-[10px] uppercase tracking-wide hover:underline"
                        style={{ color: data.accent }}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Open ↗
                      </a>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                    {project.description}
                  </p>
                  {project.tags.length > 0 && (
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {project.tags.map((tag) => (
                        <li
                          key={tag}
                          className="rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] text-neutral-600"
                        >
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
            <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
              Experience
            </h2>
            <ul className="mt-3 divide-y divide-neutral-100">
              {data.experience.map((entry, index) => (
                <li key={index} className="flex gap-4 py-3">
                  <span className="w-28 shrink-0 pt-0.5 font-mono text-[11px] text-neutral-400">
                    {entry.period}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold">{entry.role}</h3>
                    <p className="text-xs font-medium" style={{ color: data.accent }}>
                      {entry.company}
                    </p>
                    {entry.blurb.length > 0 && (
                      <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                        {entry.blurb}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Contact */}
        {(data.contact.email.length > 0 ||
          data.social.github.length > 0 ||
          data.social.linkedin.length > 0 ||
          data.social.x.length > 0) && (
          <section id="contact">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
              Contact
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-4">
              {data.contact.email.length > 0 && (
                <a
                  href={`mailto:${data.contact.email}`}
                  className="rounded-lg px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:opacity-90"
                  style={{ backgroundColor: data.accent }}
                >
                  {data.contact.email}
                </a>
              )}
              {SOCIAL_LABELS.filter((entry) => data.social[entry.key].length > 0).map((entry) => (
                <a
                  key={entry.key}
                  href={data.social[entry.key]}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-medium text-neutral-700 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-900"
                >
                  {entry.label}
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-5 text-xs text-neutral-400">
          <span>
            © {new Date().getFullYear()} {data.hero.name}
          </span>
          {data.about.location.length > 0 && <span>{data.about.location}</span>}
        </footer>
      </div>
    </article>
  );
}
