/**
 * Shared content shape for the six Phase 9 PORTFOLIO variants
 * (docs/AGENTS.md §5 — several templates may share one locked vertical).
 *
 * Every variant coerces the untrusted `SiteDetail.content` through the same
 * accessor helpers as the Phase 3 templates. The shape is common so the seed
 * can reuse one field vocabulary while each component stays style-independent.
 */

import { rec, recList, strList, txt } from "./coerce";

export interface PortfolioVariantData {
  hero: { name: string; role: string; headline: string; ctaLabel: string; ctaHref: string };
  about: { bio: string; location: string };
  featured: { title: string; description: string; tags: string[]; url: string };
  skills: string[];
  services: { title: string; blurb: string }[];
  process: { step: string; title: string; blurb: string }[];
  experience: { role: string; company: string; period: string; blurb: string }[];
  projects: { title: string; description: string; tags: string[]; url: string; tone: string }[];
  testimonials: { quote: string; author: string; role: string }[];
  contact: { email: string; phone: string; location: string };
  social: { github: string; linkedin: string; x: string };
  accent: string;
}

export interface VariantOptions {
  /** Fallback `tone` when a project does not declare one. */
  defaultTone: string;
}

/** Narrow `content` into the common variant shape (never `any`). */
export function toVariantData(content: unknown, options: VariantOptions): PortfolioVariantData {
  const root = rec(content);
  const hero = rec(root.hero);
  const about = rec(root.about);
  const featured = rec(root.featured);
  const contact = rec(root.contact);
  const social = rec(root.social);
  const theme = rec(root.theme);

  return {
    hero: {
      name: txt(hero.name, "Your name"),
      role: txt(hero.role, "Your role"),
      headline: txt(hero.headline),
      ctaLabel: txt(hero.ctaLabel, "Let's talk"),
      ctaHref: txt(hero.ctaHref, "#contact"),
    },
    about: { bio: txt(about.bio), location: txt(about.location) },
    featured: {
      title: txt(featured.title),
      description: txt(featured.description),
      tags: strList(featured.tags),
      url: txt(featured.url),
    },
    skills: strList(root.skills),
    services: recList(root.services).map((item) => ({
      title: txt(item.title),
      blurb: txt(item.blurb),
    })),
    process: recList(root.process).map((item) => ({
      step: txt(item.step),
      title: txt(item.title),
      blurb: txt(item.blurb),
    })),
    experience: recList(root.experience).map((item) => ({
      role: txt(item.role),
      company: txt(item.company),
      period: txt(item.period),
      blurb: txt(item.blurb),
    })),
    projects: recList(root.projects).map((item) => ({
      title: txt(item.title),
      description: txt(item.description),
      tags: strList(item.tags),
      url: txt(item.url),
      tone: txt(item.tone, options.defaultTone),
    })),
    testimonials: recList(root.testimonials).map((item) => ({
      quote: txt(item.quote),
      author: txt(item.author),
      role: txt(item.role),
    })),
    contact: {
      email: txt(contact.email),
      phone: txt(contact.phone),
      location: txt(contact.location),
    },
    social: {
      github: txt(social.github),
      linkedin: txt(social.linkedin),
      x: txt(social.x),
    },
    accent: txt(theme.accent, "#2563eb"),
  };
}

export const SOCIAL_LABELS: readonly { key: keyof PortfolioVariantData["social"]; label: string }[] = [
  { key: "github", label: "GitHub" },
  { key: "linkedin", label: "LinkedIn" },
  { key: "x", label: "X" },
];

/**
 * Project-card colour themes. Every class is written literally so the Tailwind
 * JIT can see it; unknown tones fall back to the dark card.
 */
const PROJECT_TONES: Record<string, string> = {
  dark: "bg-neutral-900 text-white border-neutral-800",
  white: "bg-white text-neutral-900 border-neutral-200",
  cream: "bg-amber-50 text-neutral-900 border-amber-100",
  pink: "bg-pink-400 text-neutral-950 border-pink-400",
  blue: "bg-sky-400 text-neutral-950 border-sky-400",
  yellow: "bg-amber-300 text-neutral-950 border-amber-300",
  violet: "bg-violet-400 text-white border-violet-400",
  teal: "bg-teal-300 text-neutral-950 border-teal-300",
};

/** Tone → card classes (dark card when the tone is missing or unknown). */
export function projectTone(tone: string): string {
  return PROJECT_TONES[tone] ?? "bg-neutral-900 text-white border-neutral-800";
}
