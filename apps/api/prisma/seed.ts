/**
 * MintLaunch seed — the 4 locked V1 starter templates plus the 6 PORTFOLIO
 * variants added in Phase 9 (10 rows total).
 *
 * docs/AGENTS.md §5: PORTFOLIO, AGENCY, LOCAL_BUSINESS, SAAS. Never add,
 * rename or remove a row here without an explicit user decision.
 *
 * Idempotent: every row is written with `upsert` keyed on `slug`, so running
 * `npx prisma db seed` any number of times converges to the same state.
 *
 * Run from `apps/api`:  npx prisma db seed
 */

import { TemplateCategory, type Prisma } from "@prisma/client";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Everything except `slug`, which is supplied by `TemplateSeed` itself so the
 * upsert can key on it without `create` specifying it twice.
 */
type TemplateSeedData = Omit<Prisma.TemplateUncheckedCreateInput, "slug">;

interface TemplateSeed {
  slug: string;
  data: TemplateSeedData;
}

/**
 * One editable field in a seed `fieldsSchema`. Structurally the shared
 * `TemplateField` plus the two editor hints the shared type does not carry
 * (`placeholder`, `default`) — all values stay JSON-safe for the Prisma
 * `Json` column.
 */
type SeedField = {
  key: string;
  label?: string;
  type?: string;
  required?: boolean;
  maxLength?: number;
  maxItems?: number;
  options?: string[];
  itemFields?: SeedField[];
  placeholder?: string;
  default?: string;
};

/** Experience list — rendered by every Phase 9 PORTFOLIO variant. */
function experienceField(): SeedField {
  return {
    key: "experience",
    label: "Experience",
    type: "list",
    required: false,
    maxItems: 8,
    itemFields: [
      { key: "role", label: "Role", type: "text", required: true, maxLength: 80 },
      { key: "company", label: "Company", type: "text", required: true, maxLength: 80 },
      { key: "period", label: "Period", type: "text", required: false, maxLength: 40 },
      { key: "blurb", label: "What you did", type: "textarea", required: false, maxLength: 280 },
    ],
  };
}

/** Project list with a colour `tone` — rendered by every variant. */
function projectsField(): SeedField {
  return {
    key: "projects",
    label: "Projects",
    type: "list",
    required: false,
    maxItems: 12,
    itemFields: [
      { key: "title", label: "Title", type: "text", required: true, maxLength: 80 },
      { key: "description", label: "Description", type: "textarea", required: true, maxLength: 300 },
      { key: "url", label: "Link", type: "url", required: false },
      { key: "tags", label: "Tags", type: "tags", required: false, maxItems: 6 },
      {
        key: "tone",
        label: "Card colour",
        type: "select",
        required: false,
        options: ["dark", "white", "cream", "pink", "blue", "yellow", "violet", "teal"],
        default: "dark",
      },
    ],
  };
}

/**
 * Featured project / case-study block (five of the six variants), dotted keys
 * so the schema-driven editor renders it like `hero.*` / `contact.*`.
 */
function featuredFields(): SeedField[] {
  return [
    { key: "featured.title", label: "Featured project title", type: "text", required: true, maxLength: 80 },
    { key: "featured.description", label: "Featured project description", type: "textarea", required: true, maxLength: 300 },
    { key: "featured.tags", label: "Featured project tags", type: "tags", required: false, maxItems: 6 },
    { key: "featured.url", label: "Featured project link", type: "url", required: false },
  ];
}

/** Services list (editorial, minimal, creative). */
function servicesField(): SeedField {
  return {
    key: "services",
    label: "Services",
    type: "list",
    required: false,
    maxItems: 6,
    itemFields: [
      { key: "title", label: "Title", type: "text", required: true, maxLength: 80 },
      { key: "blurb", label: "Description", type: "textarea", required: true, maxLength: 300 },
    ],
  };
}

/** Testimonials list (minimal, conversion, creative). */
function testimonialsField(): SeedField {
  return {
    key: "testimonials",
    label: "Testimonials",
    type: "list",
    required: false,
    maxItems: 6,
    itemFields: [
      { key: "quote", label: "Quote", type: "textarea", required: true, maxLength: 400 },
      { key: "author", label: "Author", type: "text", required: true, maxLength: 80 },
      { key: "role", label: "Author role", type: "text", required: false, maxLength: 80 },
    ],
  };
}

/** Numbered process steps (creative only). */
function processField(): SeedField {
  return {
    key: "process",
    label: "Process steps",
    type: "list",
    required: false,
    maxItems: 6,
    itemFields: [
      { key: "step", label: "Step number", type: "text", required: false, maxLength: 6 },
      { key: "title", label: "Title", type: "text", required: true, maxLength: 80 },
      { key: "blurb", label: "Description", type: "textarea", required: false, maxLength: 240 },
    ],
  };
}

/**
 * Editable-field vocabulary shared by the six Phase 9 PORTFOLIO variants.
 * `extra` appends only the sections a variant actually renders, so the editor
 * never offers a field the template does not display (docs/AGENTS.md §5).
 * `accent` is `null` for variants whose palette is fixed by the design.
 */
function portfolioVariantFields(accent: string | null, extra: SeedField[] = []): SeedField[] {
  const core: SeedField[] = [
    { key: "hero.name", label: "Your name", type: "text", required: true, maxLength: 60 },
    { key: "hero.role", label: "Role", type: "text", required: true, maxLength: 80 },
    { key: "hero.headline", label: "Hero headline", type: "textarea", required: true, maxLength: 200 },
    { key: "hero.ctaLabel", label: "Primary button label", type: "text", required: true, maxLength: 30 },
    { key: "about.bio", label: "About you", type: "textarea", required: true, maxLength: 1200 },
    { key: "skills", label: "Skills & tools", type: "tags", required: false, maxItems: 20 },
    experienceField(),
    projectsField(),
    { key: "contact.email", label: "Contact email", type: "email", required: false },
    { key: "contact.phone", label: "Contact phone", type: "text", required: false, maxLength: 30 },
    { key: "contact.location", label: "Location", type: "text", required: false, maxLength: 80 },
    { key: "social.github", label: "GitHub URL", type: "url", required: false },
    { key: "social.linkedin", label: "LinkedIn URL", type: "url", required: false },
    { key: "social.x", label: "X URL", type: "url", required: false },
  ];
  if (accent !== null) {
    core.push({ key: "theme.accent", label: "Accent colour", type: "color", required: false, default: accent });
  }
  return [...core, ...extra];
}

const templates: TemplateSeed[] = [
  // -------------------------------------------------------------------------
  // 1/4 — PORTFOLIO
  // -------------------------------------------------------------------------
  {
    slug: "dev-portfolio-v1",
    data: {
      name: "Developer Portfolio",
      category: TemplateCategory.PORTFOLIO,
      description:
        "A typography-led portfolio for individual developers: hero, bio, skills, experience, project grid, contact and social links. Built for speed and accessibility.",
      componentKey: "TemplateDevPortfolioV1",
      videoUrl: null,
      thumbnailUrl: "/templates/dev-portfolio-v1/thumbnail.png",
      basePriceUsd: "49.00",
      basePriceInr: "3999.00",
      isActive: true,
      fieldsSchema: {
        version: 1,
        fields: [
          {
            key: "hero.name",
            label: "Your name",
            type: "text",
            required: true,
            maxLength: 60,
            placeholder: "Aarav Sharma",
          },
          {
            key: "hero.role",
            label: "Role",
            type: "text",
            required: true,
            maxLength: 80,
            placeholder: "Full-stack engineer",
          },
          {
            key: "hero.summary",
            label: "Headline",
            type: "textarea",
            required: true,
            maxLength: 200,
            placeholder: "I build fast, accessible web products.",
          },
          {
            key: "hero.ctaLabel",
            label: "Primary button label",
            type: "text",
            required: true,
            maxLength: 30,
            placeholder: "View my work",
          },
          {
            key: "about.bio",
            label: "About you",
            type: "textarea",
            required: true,
            maxLength: 1200,
          },
          {
            key: "skills",
            label: "Skills & tools",
            type: "tags",
            required: false,
            maxItems: 20,
          },
          {
            key: "projects",
            label: "Projects",
            type: "list",
            required: false,
            maxItems: 12,
            itemFields: [
              { key: "title", label: "Title", type: "text", required: true, maxLength: 80 },
              { key: "description", label: "Description", type: "textarea", required: true, maxLength: 300 },
              { key: "url", label: "Link", type: "url", required: false },
              { key: "tags", label: "Tags", type: "tags", required: false, maxItems: 6 },
            ],
          },
          {
            key: "experience",
            label: "Experience",
            type: "list",
            required: false,
            maxItems: 8,
            itemFields: [
              { key: "role", label: "Role", type: "text", required: true, maxLength: 80 },
              { key: "company", label: "Company", type: "text", required: true, maxLength: 80 },
              { key: "period", label: "Period", type: "text", required: false, maxLength: 40 },
              { key: "blurb", label: "What you did", type: "textarea", required: false, maxLength: 280 },
            ],
          },
          { key: "contact.email", label: "Contact email", type: "email", required: false },
          { key: "social.github", label: "GitHub URL", type: "url", required: false },
          { key: "social.linkedin", label: "LinkedIn URL", type: "url", required: false },
          { key: "social.x", label: "X URL", type: "url", required: false },
          { key: "theme.accent", label: "Accent colour", type: "color", required: false, default: "#2563eb" },
          { key: "theme.mode", label: "Colour mode", type: "select", required: false, options: ["light", "dark"], default: "light" },
        ],
      },
      defaultData: {
        hero: {
          name: "Aarav Sharma",
          role: "Full-stack engineer",
          summary: "I build fast, accessible web products from database to design.",
          ctaLabel: "View my work",
          ctaHref: "#projects",
        },
        about: {
          bio: "Six years shipping production software for startups and scale-ups. I care about measurable performance budgets, honest accessibility, and code the next engineer can read.",
          location: "Bengaluru, India",
          availableForWork: true,
        },
        skills: [
          "TypeScript",
          "React",
          "Next.js",
          "Node.js",
          "PostgreSQL",
          "Prisma",
          "Tailwind CSS",
          "Docker",
          "AWS",
          "Vitest",
        ],
        experience: [
          {
            role: "Senior Full-stack Engineer",
            company: "Loop Finance",
            period: "2023 — present",
            blurb: "Lead the web platform team: cut page-load budgets by 40% and shipped the design system six squads now build on.",
          },
          {
            role: "Full-stack Engineer",
            company: "Kettle & Co",
            period: "2021 — 2023",
            blurb: "Built the storefront and headless CMS integration that carried the brand's DTC launch.",
          },
          {
            role: "Software Engineer",
            company: "Openmetrics",
            period: "2019 — 2021",
            blurb: "Shipped the alerting pipeline and dashboard UI for a self-hosted monitoring product.",
          },
        ],
        contact: { email: "aarav@example.com" },
        projects: [
          {
            title: "Ledgerly",
            description: "Double-entry bookkeeping for small teams, with bank sync and monthly close reports.",
            url: "https://example.com/ledgerly",
            tags: ["Next.js", "PostgreSQL", "Stripe"],
          },
          {
            title: "RouteMate",
            description: "Last-mile route planner that cut delivery costs 18% for a regional courier.",
            url: "https://example.com/routemate",
            tags: ["React", "Node.js", "Maps"],
          },
          {
            title: "Openmetrics",
            description: "Lightweight, self-hosted uptime monitoring with alerting over webhook.",
            url: "https://example.com/openmetrics",
            tags: ["TypeScript", "Go", "Docker"],
          },
        ],
        social: {
          github: "https://github.com/aaravsharma",
          linkedin: "https://www.linkedin.com/in/aaravsharma",
          x: "https://x.com/aaravdev",
        },
        theme: {
          accent: "#2563eb",
          mode: "light",
          fontScale: "comfortable",
        },
      },
    },
  },

  // -------------------------------------------------------------------------
  // 2/4 — AGENCY
  // -------------------------------------------------------------------------
  {
    slug: "studio-agency-v1",
    data: {
      name: "Studio Agency",
      category: TemplateCategory.AGENCY,
      description:
        "A conversion-focused site for creative and marketing studios: positioning hero, studio about, services, selected work, testimonials, stats and an enquiry block.",
      componentKey: "TemplateStudioAgencyV1",
      videoUrl: "https://cdn.mintlaunch.app/templates/studio-agency-v1/preview.mp4",
      thumbnailUrl: "/templates/studio-agency-v1/thumbnail.png",
      basePriceUsd: "149.00",
      basePriceInr: "12499.00",
      isActive: true,
      fieldsSchema: {
        version: 1,
        fields: [
          { key: "studio.name", label: "Studio name", type: "text", required: true, maxLength: 60 },
          { key: "studio.about", label: "About the studio", type: "textarea", required: false, maxLength: 600 },
          { key: "hero.headline", label: "Hero headline", type: "textarea", required: true, maxLength: 180 },
          { key: "hero.subheadline", label: "Hero subheadline", type: "textarea", required: true, maxLength: 320 },
          { key: "hero.ctaLabel", label: "Primary button label", type: "text", required: true, maxLength: 40 },
          {
            key: "services",
            label: "Services",
            type: "list",
            required: true,
            maxItems: 8,
            itemFields: [
              { key: "title", label: "Service title", type: "text", required: true, maxLength: 80 },
              { key: "blurb", label: "Blurb", type: "textarea", required: true, maxLength: 280 },
            ],
          },
          {
            key: "work",
            label: "Selected work",
            type: "list",
            required: false,
            maxItems: 10,
            itemFields: [
              { key: "client", label: "Client", type: "text", required: true, maxLength: 80 },
              { key: "title", label: "Case study title", type: "text", required: true, maxLength: 120 },
              { key: "url", label: "Case study link", type: "url", required: false },
              { key: "cover", label: "Cover image", type: "image", required: false },
            ],
          },
          {
            key: "testimonials",
            label: "Testimonials",
            type: "list",
            required: false,
            maxItems: 6,
            itemFields: [
              { key: "quote", label: "Quote", type: "textarea", required: true, maxLength: 400 },
              { key: "author", label: "Author", type: "text", required: true, maxLength: 80 },
              { key: "company", label: "Company", type: "text", required: false, maxLength: 80 },
            ],
          },
          { key: "contact.email", label: "Enquiry email", type: "email", required: true },
          { key: "contact.phone", label: "Phone", type: "tel", required: false },
          { key: "theme.accent", label: "Accent colour", type: "color", required: false, default: "#f97316" },
        ],
      },
      defaultData: {
        studio: {
          name: "Northline Studio",
          founded: 2019,
          about:
            "We are a six-person studio that works as one team from research to launch — strategists, designers and engineers in the same room. No account layers, no hand-offs to juniors: the people who pitch the work are the people who ship it. Every engagement ends with a system your team can run without us.",
        },
        hero: {
          headline: "Brands that look as sharp as the work behind them.",
          subheadline: "Northline is a six-person studio building identity, websites and campaigns for ambitious teams.",
          ctaLabel: "Start a project",
          ctaHref: "#enquiry",
        },
        services: [
          { title: "Brand identity", blurb: "Naming, logo systems, type and colour — delivered as a usable design language." },
          { title: "Web design & build", blurb: "Marketing sites designed and shipped in-house, on a stack your team can maintain." },
          { title: "Campaigns", blurb: "Launch campaigns across paid, owned and earned channels with one narrative." },
          { title: "Motion & video", blurb: "Product films, explainers and social cutdowns that stay on brand." },
        ],
        work: [
          // Covers are empty on purpose: the work rows render the highlighted
          // "cover image goes here" slot until real art is uploaded.
          { client: "Vantage Health", title: "Repositioning a clinic network for national growth", url: "https://example.com/work/vantage", cover: "" },
          { client: "Loop Finance", title: "A launch site that doubled demo requests", url: "https://example.com/work/loop", cover: "" },
          { client: "Kettle & Co", title: "Packaging and identity for a DTC coffee brand", url: "https://example.com/work/kettle", cover: "" },
        ],
        testimonials: [
          { quote: "Northline shipped in eight weeks what our previous agency scoped for six months.", author: "Priya Nair", company: "Vantage Health" },
          { quote: "The clearest creative process we've been through. No theatre, just good work.", author: "Tom Reilly", company: "Loop Finance" },
        ],
        stats: [
          { value: "40+", label: "Projects shipped" },
          { value: "8 wks", label: "Average build" },
          { value: "96", label: "Avg. Lighthouse" },
        ],
        contact: { email: "hello@northline.studio", phone: "+91 98765 43210", city: "Mumbai, India" },
        theme: { accent: "#f97316", mode: "dark", fontScale: "comfortable" },
      },
    },
  },

  // -------------------------------------------------------------------------
  // 3/4 — LOCAL_BUSINESS
  // -------------------------------------------------------------------------
  {
    slug: "clinic-local-v1",
    data: {
      name: "Local Clinic",
      category: TemplateCategory.LOCAL_BUSINESS,
      description:
        "A trust-first site for clinics and local service businesses: services, patient reviews, opening hours, address with map, phone CTA and online appointment enquiry.",
      componentKey: "TemplateClinicLocalV1",
      videoUrl: null,
      thumbnailUrl: "/templates/clinic-local-v1/thumbnail.png",
      basePriceUsd: "79.00",
      basePriceInr: "6499.00",
      isActive: true,
      fieldsSchema: {
        version: 1,
        fields: [
          { key: "practice.name", label: "Business name", type: "text", required: true, maxLength: 80 },
          { key: "hero.headline", label: "Hero headline", type: "textarea", required: true, maxLength: 160 },
          { key: "hero.subheadline", label: "Hero subheadline", type: "textarea", required: true, maxLength: 300 },
          { key: "contact.phone", label: "Phone number", type: "tel", required: true },
          { key: "contact.email", label: "Email", type: "email", required: false },
          { key: "address.line1", label: "Address line 1", type: "text", required: true, maxLength: 120 },
          { key: "address.city", label: "City", type: "text", required: true, maxLength: 60 },
          { key: "address.postcode", label: "Postcode", type: "text", required: true, maxLength: 12 },
          { key: "address.mapEmbedUrl", label: "Map embed URL", type: "url", required: false },
          {
            key: "services",
            label: "Services",
            type: "list",
            required: true,
            maxItems: 12,
            itemFields: [
              { key: "title", label: "Service", type: "text", required: true, maxLength: 80 },
              { key: "blurb", label: "Description", type: "textarea", required: false, maxLength: 240 },
              { key: "price", label: "From price", type: "text", required: false, maxLength: 30 },
            ],
          },
          {
            key: "hours",
            label: "Opening hours",
            type: "hours",
            required: true,
          },
          {
            key: "testimonials",
            label: "Patient reviews",
            type: "list",
            required: false,
            maxItems: 6,
            itemFields: [
              { key: "quote", label: "Review", type: "textarea", required: true, maxLength: 400 },
              { key: "author", label: "Author", type: "text", required: true, maxLength: 80 },
              { key: "context", label: "Context", type: "text", required: false, maxLength: 80 },
            ],
          },
          { key: "hero.ctaLabel", label: "Primary button label", type: "text", required: true, maxLength: 40 },
          { key: "theme.accent", label: "Accent colour", type: "color", required: false, default: "#0d9488" },
        ],
      },
      defaultData: {
        practice: { name: "Clearview Dental & Care", tagline: "Gentle dentistry for the whole family", established: 2009 },
        hero: {
          headline: "Same-week appointments, honest pricing.",
          subheadline: "Clearview is a family dental practice in Indiranagar — preventive care, cosmetic work and emergency appointments.",
          ctaLabel: "Book an appointment",
          ctaHref: "tel:+919876543210",
        },
        services: [
          { title: "Check-up & hygiene", blurb: "Full examination, scaling and a written care plan.", price: "₹1,200" },
          { title: "Fillings & root canal", blurb: "Tooth-coloured restorations and single-visit RCT.", price: "₹2,500" },
          { title: "Whitening", blurb: "In-clinic bleaching with a take-home top-up kit.", price: "₹6,500" },
          { title: "Emergency care", blurb: "Same-day slots held open for pain and trauma.", price: "On assessment" },
        ],
        hours: {
          monday: "09:00 – 19:00",
          tuesday: "09:00 – 19:00",
          wednesday: "09:00 – 19:00",
          thursday: "09:00 – 19:00",
          friday: "09:00 – 19:00",
          saturday: "09:00 – 14:00",
          sunday: "Closed",
        },
        address: {
          line1: "12/4 Cambridge Layout, Indiranagar",
          city: "Bengaluru",
          state: "Karnataka",
          postcode: "560038",
          mapEmbedUrl: "https://maps.google.com/?q=Indiranagar+Bengaluru",
        },
        contact: { phone: "+91 98765 43210", email: "appointments@clearview.example" },
        testimonials: [
          {
            quote:
              "They explained every step and never pushed treatment I didn't need. My whole family goes here now.",
            author: "Meera R.",
            context: "Patient since 2021",
          },
          {
            quote:
              "Booked for tooth pain at 9am and was seen by noon the same day. Honest, written estimate up front.",
            author: "Arjun K.",
            context: "Emergency visit",
          },
        ],
        trust: [
          "Registered with the Dental Council of India",
          "Sterilisation protocol published on site",
          "Transparent written estimates before treatment",
        ],
        theme: { accent: "#0d9488", mode: "light", fontScale: "comfortable" },
      },
    },
  },

  // -------------------------------------------------------------------------
  // 4/4 — SAAS
  // -------------------------------------------------------------------------
  {
    slug: "saas-launch-v1",
    data: {
      name: "SaaS Launch",
      category: TemplateCategory.SAAS,
      description:
        "A launch page for software products: benefit-led hero, feature grid, pricing tiers, social proof, FAQ and a repeated signup CTA — wrapped in a sticky nav and footer.",
      componentKey: "TemplateSaaSLaunchV1",
      videoUrl: "https://cdn.mintlaunch.app/templates/saas-launch-v1/preview.mp4",
      thumbnailUrl: "/templates/saas-launch-v1/thumbnail.png",
      basePriceUsd: "199.00",
      basePriceInr: "16499.00",
      isActive: true,
      fieldsSchema: {
        version: 1,
        fields: [
          { key: "product.name", label: "Product name", type: "text", required: true, maxLength: 60 },
          { key: "hero.headline", label: "Hero headline", type: "textarea", required: true, maxLength: 160 },
          { key: "hero.subheadline", label: "Hero subheadline", type: "textarea", required: true, maxLength: 300 },
          { key: "hero.ctaLabel", label: "Primary button label", type: "text", required: true, maxLength: 40 },
          { key: "hero.ctaHref", label: "Primary button link", type: "url", required: true },
          { key: "hero.screenshot", label: "Product screenshot", type: "image", required: false },
          {
            key: "features",
            label: "Features",
            type: "list",
            required: true,
            maxItems: 9,
            itemFields: [
              { key: "title", label: "Feature", type: "text", required: true, maxLength: 80 },
              { key: "blurb", label: "Benefit", type: "textarea", required: true, maxLength: 240 },
              { key: "icon", label: "Icon key", type: "text", required: false, maxLength: 40 },
            ],
          },
          {
            key: "pricing",
            label: "Pricing tiers",
            type: "list",
            required: true,
            maxItems: 4,
            itemFields: [
              { key: "plan", label: "Plan name", type: "text", required: true, maxLength: 40 },
              { key: "price", label: "Price", type: "text", required: true, maxLength: 20 },
              { key: "period", label: "Billing period", type: "text", required: false, maxLength: 20 },
              { key: "features", label: "Included", type: "tags", required: false, maxItems: 10 },
            ],
          },
          {
            key: "faq",
            label: "FAQ",
            type: "list",
            required: false,
            maxItems: 8,
            itemFields: [
              { key: "question", label: "Question", type: "text", required: true, maxLength: 160 },
              { key: "answer", label: "Answer", type: "textarea", required: true, maxLength: 600 },
            ],
          },
          { key: "theme.accent", label: "Accent colour", type: "color", required: false, default: "#7c3aed" },
        ],
      },
      defaultData: {
        product: { name: "Pulseline", tagline: "Incident response without the spreadsheet" },
        hero: {
          headline: "Detect, coordinate and resolve incidents in one timeline.",
          subheadline: "Pulseline gives on-call teams a live incident timeline, automatic status pages and a post-mortem that writes itself.",
          ctaLabel: "Start free trial",
          ctaHref: "https://example.com/pulseline/signup",
          // No stock art ships with the template — an empty screenshot renders
          // the highlighted "image goes here" slot (docs/AGENTS.md Phase 9.1).
          screenshot: "",
        },
        features: [
          { title: "Live incident timeline", blurb: "Every action, alert and decision stamped on one shared timeline.", icon: "timeline" },
          { title: "Auto status page", blurb: "Publish customer-facing updates in two clicks, hosted on your domain.", icon: "megaphone" },
          { title: "On-call routing", blurb: "Escalation policies with overrides, follow-the-sun handoffs and quiet hours.", icon: "bell" },
          { title: "Post-mortems", blurb: "Draft a blameless review from the timeline, then export to your wiki.", icon: "document" },
          { title: "Integrations", blurb: "Slack, PagerDuty, GitHub, Jira and a webhook for everything else.", icon: "plug" },
          { title: "Audit log", blurb: "Immutable history with export for SOC 2 evidence collection.", icon: "shield" },
        ],
        pricing: [
          { plan: "Starter", price: "$0", period: "forever", features: ["1 project", "5 teammates", "7-day history"] },
          { plan: "Team", price: "$29", period: "per month", features: ["Unlimited projects", "50 teammates", "1-year history", "Status pages"] },
          { plan: "Business", price: "$99", period: "per month", features: ["SSO/SAML", "Audit log", "99.9% SLA", "Priority support"] },
        ],
        socialProof: {
          quote: "We cut mean time to resolution by 41% in the first quarter.",
          author: "Head of Platform, Loop Finance",
          logos: ["Loop Finance", "Vantage Health", "Kettle & Co", "Northline"],
        },
        faq: [
          { question: "Is there a free trial?", answer: "Yes — every plan includes a 14-day trial with no card required. Cancel any time." },
          { question: "Can I use my own domain for the status page?", answer: "Team and Business plans support a custom domain with automatic HTTPS." },
          { question: "How do you handle data residency?", answer: "Business customers can pin data to an EU or IN region on request." },
        ],
        theme: { accent: "#7c3aed", mode: "dark", fontScale: "comfortable" },
      },
    },
  },

  // -------------------------------------------------------------------------
  // 5/10 — PORTFOLIO variant (Phase 9): editorial
  // -------------------------------------------------------------------------
  {
    slug: "editorial-portfolio-v1",
    data: {
      name: "Editorial Portfolio",
      category: TemplateCategory.PORTFOLIO,
      description:
        "A warm editorial portfolio: cream page, serif display type, featured project, dark experience block, skills grid, services and a contact footer.",
      componentKey: "TemplateEditorialPortfolioV1",
      videoUrl: null,
      thumbnailUrl: "/templates/editorial-portfolio-v1/thumbnail.png",
      basePriceUsd: "49.00",
      basePriceInr: "3999.00",
      isActive: true,
      fieldsSchema: {
        version: 1,
        fields: portfolioVariantFields("#b45309", [...featuredFields(), servicesField()]),
      },
      defaultData: {
        hero: {
          name: "Aditya Dhere",
          role: "Flutter & web developer",
          headline: "Turning ideas into seamless digital experiences",
          ctaLabel: "Let's talk",
          ctaHref: "#contact",
        },
        about: {
          bio: "I build cross-platform apps and fast marketing sites for founders who need to ship this quarter. Five years in, I still write the first draft of every schema myself.",
          location: "Pune, India",
        },
        featured: {
          title: "Jyotishcall",
          description:
            "A complete astrology ecosystem — live video calls, matching reports and subscriptions, with a web admin built from the same design system.",
          tags: ["Flutter", "Firebase", "Stripe"],
          url: "https://example.com/jyotishcall",
        },
        skills: ["Flutter", "Dart", "React", "TypeScript", "Firebase", "REST APIs", "Git", "Figma"],
        services: [
          {
            title: "Flutter app development",
            blurb: "Cross-platform apps with one codebase, a native feel and store-ready builds.",
          },
          {
            title: "Web development",
            blurb: "Fast, accessible marketing sites and dashboards built with React.",
          },
        ],
        experience: [
          {
            role: "Senior Flutter Developer",
            company: "Krenovate",
            period: "2023 — present",
            blurb: "Own the mobile platform: offline-first sync, a shared design kit and a release train that ships fortnightly.",
          },
          {
            role: "Freelance developer",
            company: "Independent",
            period: "2021 — 2023",
            blurb: "Shipped 20+ client apps and sites across fintech, health and local retail.",
          },
          {
            role: "Junior Developer",
            company: "Brightworks",
            period: "2019 — 2021",
            blurb: "Maintained a React dashboard and learned to write tests that catch real regressions.",
          },
        ],
        projects: [
          {
            title: "Jyotishcall",
            description: "Astrology platform with video calls, reports and subscriptions.",
            url: "https://example.com/jyotishcall",
            tags: ["Flutter", "Firebase"],
            tone: "cream",
          },
          {
            title: "Fleetly",
            description: "Route planner for regional couriers that cut delivery costs 18%.",
            url: "https://example.com/fleetly",
            tags: ["React", "Maps"],
            tone: "white",
          },
          {
            title: "ChaiPOS",
            description: "Offline-first point of sale for independent cafés.",
            url: "https://example.com/chaipos",
            tags: ["Flutter", "SQLite"],
            tone: "dark",
          },
        ],
        contact: {
          email: "aditya@example.com",
          phone: "+91 98200 11223",
          location: "Pune, India",
        },
        social: {
          github: "https://github.com/adityadhere",
          linkedin: "https://www.linkedin.com/in/adityadhere",
          x: "https://x.com/adityabuilds",
        },
        theme: { accent: "#b45309", mode: "light", fontScale: "comfortable" },
      },
    },
  },

  // -------------------------------------------------------------------------
  // 6/10 — PORTFOLIO variant (Phase 9): minimal
  // -------------------------------------------------------------------------
  {
    slug: "minimal-portfolio-v1",
    data: {
      name: "Minimal Portfolio",
      category: TemplateCategory.PORTFOLIO,
      description:
        "A soft light portfolio: blush accents, gradient serif headline, about, case study, experience, services, testimonials, skill pills and a minimal footer.",
      componentKey: "TemplateMinimalPortfolioV1",
      videoUrl: null,
      thumbnailUrl: "/templates/minimal-portfolio-v1/thumbnail.png",
      basePriceUsd: "49.00",
      basePriceInr: "3999.00",
      isActive: true,
      fieldsSchema: {
        version: 1,
        fields: portfolioVariantFields("#db2777", [
          ...featuredFields(),
          servicesField(),
          testimonialsField(),
        ]),
      },
      defaultData: {
        hero: {
          name: "Sanjana",
          role: "UI/UX designer & frontend developer",
          headline: "I design and build calm, conversion-ready web experiences.",
          ctaLabel: "Let's connect",
          ctaHref: "#contact",
        },
        about: {
          bio: "Six years turning messy requirements into interfaces people actually finish. I prototype in the browser, sweat the empty states and ship with the engineers instead of tossing files over a wall.",
          location: "Bengaluru, India",
        },
        featured: {
          title: "Jyotishcall — a complete astrology ecosystem",
          description:
            "End-to-end redesign of booking, live calls and reports — one design system across web and mobile, shipped with the client's two-person eng team.",
          tags: ["Product design", "Design system", "Next.js"],
          url: "https://example.com/jyotishcall",
        },
        skills: ["Figma", "Prototyping", "Design systems", "Next.js", "React", "Tailwind CSS", "Accessibility", "User research"],
        services: [
          { title: "Web development", blurb: "Production front-ends in React and Next.js, typed end to end." },
          { title: "UI/UX design", blurb: "Flows, wireframes and polished interfaces validated with real users." },
          { title: "Digital strategy & growth", blurb: "Landing pages and experiments tuned around a single conversion goal." },
        ],
        experience: [
          {
            role: "Product designer & frontend developer",
            company: "Sanchi Web Solutions",
            period: "2023 — present",
            blurb: "Lead design and front-end for four client products; built the shared component library they all ship on.",
          },
          {
            role: "Web developer intern",
            company: "DevRavii",
            period: "2022 — 2023",
            blurb: "Rebuilt the marketing site in Next.js — LCP from 4.1s to 1.3s.",
          },
          {
            role: "Freelance designer",
            company: "Independent",
            period: "2020 — 2022",
            blurb: "Brand and web for a dozen small businesses, from café to clinic.",
          },
        ],
        projects: [
          {
            title: "Astro Connect",
            description: "Booking flow redesign that lifted completed appointments 31%.",
            url: "https://example.com/astro-connect",
            tags: ["Figma", "Next.js"],
            tone: "white",
          },
          {
            title: "Bloom CRM",
            description: "A tiny CRM for florists — orders, routes and reminders in one view.",
            url: "https://example.com/bloom-crm",
            tags: ["React", "PostgreSQL"],
            tone: "cream",
          },
          {
            title: "Nimbus Docs",
            description: "Documentation theme with instant search and zero client JS.",
            url: "https://example.com/nimbus-docs",
            tags: ["Astro", "MDX"],
            tone: "pink",
          },
        ],
        testimonials: [
          {
            quote: "Sanjana shipped a design system our engineers actually enjoy using — and she wrote half the components herself.",
            author: "Rhea Kapoor",
            role: "Head of Product, Kite",
          },
          {
            quote: "Clear thinking, fast iterations, and every handoff came with the edge cases already solved.",
            author: "Marcus Lee",
            role: "Founder, Northwind",
          },
        ],
        contact: {
          email: "sanjana@example.com",
          phone: "+91 99001 22334",
          location: "Bengaluru, India",
        },
        social: {
          github: "https://github.com/sanjanadesigns",
          linkedin: "https://www.linkedin.com/in/sanjanadesigns",
          x: "https://x.com/sanjanaux",
        },
        theme: { accent: "#db2777", mode: "light", fontScale: "comfortable" },
      },
    },
  },

  // -------------------------------------------------------------------------
  // 7/10 — PORTFOLIO variant (Phase 9): pop
  // -------------------------------------------------------------------------
  {
    slug: "pop-portfolio-v1",
    data: {
      name: "Pop Portfolio",
      category: TemplateCategory.PORTFOLIO,
      description:
        "A bold high-contrast portfolio: near-black page, yellow accents, serif display line, candy-coloured project cards and a punchy CTA footer.",
      componentKey: "TemplatePopPortfolioV1",
      videoUrl: null,
      thumbnailUrl: "/templates/pop-portfolio-v1/thumbnail.png",
      basePriceUsd: "49.00",
      basePriceInr: "3999.00",
      isActive: true,
      fieldsSchema: {
        version: 1,
        fields: portfolioVariantFields(null, featuredFields()),
      },
      defaultData: {
        hero: {
          name: "Anjali",
          role: "Web developer",
          headline: "Let's Work Together",
          ctaLabel: "Let's connect",
          ctaHref: "#contact",
        },
        about: {
          bio: "I build bright, fast websites for brands that refuse to blend in. Three years of client work, one rule: if it loads slow or reads generic, it does not ship.",
          location: "Jaipur, India",
        },
        featured: {
          title: "Jyotishcall",
          description:
            "A complete astrology ecosystem with video calls, reports and subscriptions — redesigned end to end and shipped in eleven weeks.",
          tags: ["React", "Node.js", "Stripe"],
          url: "https://example.com/jyotishcall",
        },
        skills: ["Flutter", "React", "JavaScript", "Tailwind CSS", "Firebase", "Git", "Figma"],
        experience: [
          {
            role: "Web developer intern",
            company: "Krenovate",
            period: "2024 — present",
            blurb: "Ship landing pages and dashboard features weekly; own the component library's dark themes.",
          },
          {
            role: "Freelance web developer",
            company: "Aarav Web Solution",
            period: "2022 — 2024",
            blurb: "Built and maintained 15+ client sites with hand-rolled CMS admin panels.",
          },
        ],
        projects: [
          {
            title: "Astro Connect",
            description: "Live consultation app with in-app payments and Hindi/English content.",
            url: "https://example.com/astro-connect",
            tags: ["Flutter", "Firebase"],
            tone: "pink",
          },
          {
            title: "Eco Ride",
            description: "EV rental booking with real-time station availability.",
            url: "https://example.com/eco-ride",
            tags: ["React", "Maps"],
            tone: "blue",
          },
          {
            title: "Krenovate CRM",
            description: "A scrappy CRM that replaced three spreadsheets for a 40-person team.",
            url: "https://example.com/krenovate-crm",
            tags: ["Next.js", "PostgreSQL"],
            tone: "yellow",
          },
        ],
        contact: {
          email: "anjali@example.com",
          phone: "+91 91234 56780",
          location: "Jaipur, India",
        },
        social: {
          github: "https://github.com/anjali-codes",
          linkedin: "https://www.linkedin.com/in/anjali-codes",
          x: "https://x.com/anjaliwbuilds",
        },
        theme: { accent: "#facc15", mode: "dark", fontScale: "comfortable" },
      },
    },
  },

  // -------------------------------------------------------------------------
  // 8/10 — PORTFOLIO variant (Phase 9): swiss
  // -------------------------------------------------------------------------
  {
    slug: "swiss-portfolio-v1",
    data: {
      name: "Swiss Portfolio",
      category: TemplateCategory.PORTFOLIO,
      description:
        "A Swiss-style portfolio: strict grid, black display type, one red accent, statement about, expertise pills, experience rows and dark project cards.",
      componentKey: "TemplateSwissPortfolioV1",
      videoUrl: null,
      thumbnailUrl: "/templates/swiss-portfolio-v1/thumbnail.png",
      basePriceUsd: "49.00",
      basePriceInr: "3999.00",
      isActive: true,
      fieldsSchema: {
        version: 1,
        fields: portfolioVariantFields("#dc2626"),
      },
      defaultData: {
        hero: {
          name: "Nikita Soni",
          role: "UI/UX designer & frontend developer",
          headline: "A passionate designer who ships pixel-tight, accessible interfaces.",
          ctaLabel: "Let's connect",
          ctaHref: "#contact",
        },
        about: {
          bio: "I design and build interfaces where nothing is accidental — type, spacing, states and the boring edge cases included. Currently freelancing with product teams who care about the details.",
          location: "Ahmedabad, India",
        },
        skills: ["UI/UX design", "Frontend development", "Responsive design", "Figma", "Wireframing", "Prototyping", "Design systems"],
        experience: [
          {
            role: "UI/UX & frontend developer",
            company: "Sanchi Web Solutions",
            period: "2023 — present",
            blurb: "Design and ship client front-ends; own the review that keeps every release on-system.",
          },
          {
            role: "Web developer intern",
            company: "Freelance",
            period: "2022 — 2023",
            blurb: "Landing pages and small storefronts for local businesses.",
          },
          {
            role: "Design trainee",
            company: "Studio Nine",
            period: "2021 — 2022",
            blurb: "Learned the craft: grid systems, hierarchy and critiquing my own work out loud.",
          },
        ],
        projects: [
          {
            title: "Astro Connect",
            description: "Consultation booking rebuilt around a single, calm scheduling flow.",
            url: "https://example.com/astro-connect",
            tags: ["Figma", "Next.js"],
            tone: "dark",
          },
          {
            title: "Ledgerly",
            description: "Bookkeeping dashboard with bank sync and monthly close reports.",
            url: "https://example.com/ledgerly",
            tags: ["React", "PostgreSQL"],
            tone: "dark",
          },
          {
            title: "Mint Docs",
            description: "Design-system documentation site with live component playground.",
            url: "https://example.com/mint-docs",
            tags: ["Astro", "Storybook"],
            tone: "dark",
          },
        ],
        contact: {
          email: "nikita@example.com",
          phone: "+91 90000 11223",
          location: "Ahmedabad, India",
        },
        social: {
          github: "https://github.com/nikitasoni-ux",
          linkedin: "https://www.linkedin.com/in/nikitasoni-ux",
          x: "https://x.com/nikitaux",
        },
        theme: { accent: "#dc2626", mode: "light", fontScale: "comfortable" },
      },
    },
  },

  // -------------------------------------------------------------------------
  // 9/10 — PORTFOLIO variant (Phase 9): conversion
  // -------------------------------------------------------------------------
  {
    slug: "conversion-portfolio-v1",
    data: {
      name: "Conversion Portfolio",
      category: TemplateCategory.PORTFOLIO,
      description:
        "A results-first portfolio: deep navy, outcome headline, featured project, colour-blocked project cards, testimonials and a CTA footer.",
      componentKey: "TemplateConversionPortfolioV1",
      videoUrl: null,
      thumbnailUrl: "/templates/conversion-portfolio-v1/thumbnail.png",
      basePriceUsd: "49.00",
      basePriceInr: "3999.00",
      isActive: true,
      fieldsSchema: {
        version: 1,
        fields: portfolioVariantFields(null, [...featuredFields(), testimonialsField()]),
      },
      defaultData: {
        hero: {
          name: "Aditya",
          role: "Web designer & developer",
          headline: "I design websites that turn visitors into customers.",
          ctaLabel: "Let's connect",
          ctaHref: "#contact",
        },
        about: {
          bio: "Freelance designer-developer for service businesses and early-stage products. I treat every page as a conversion argument: one goal, clear hierarchy, measurable results.",
          location: "Mumbai, India",
        },
        featured: {
          title: "Jyotishcall",
          description:
            "Rebuilt the funnel from ad click to booked call — page speed, pricing clarity and a checkout that finally made sense. Trial-to-paid up 38%.",
          tags: ["Next.js", "CRO", "Stripe"],
          url: "https://example.com/jyotishcall",
        },
        experience: [
          {
            role: "Independent designer & developer",
            company: "Freelance",
            period: "2022 — present",
            blurb: "25+ landing pages and product sites; typical engagement ships in three weeks.",
          },
          {
            role: "Frontend developer",
            company: "Northline Digital",
            period: "2020 — 2022",
            blurb: "Built the agency's component kit and A/B testing pipeline.",
          },
        ],
        projects: [
          {
            title: "Astro Connect",
            description: "Funnel redesign that lifted trial starts 38% in six weeks.",
            url: "https://example.com/astro-connect",
            tags: ["Next.js", "CRO"],
            tone: "yellow",
          },
          {
            title: "Eco Ride",
            description: "Launch site for an EV rental startup — 12k waitlist signups.",
            url: "https://example.com/eco-ride",
            tags: ["React", "Analytics"],
            tone: "blue",
          },
          {
            title: "Krenovate CRM",
            description: "Pricing page and onboarding flow that cut churn 17%.",
            url: "https://example.com/krenovate-crm",
            tags: ["Next.js", "Stripe"],
            tone: "pink",
          },
        ],
        testimonials: [
          {
            quote: "He rewrote our homepage copy, shipped the new design, and our demo requests doubled the same month.",
            author: "Priya Nair",
            role: "Co-founder, Kite Labs",
          },
          {
            quote: "Fast, opinionated and right about the things that mattered. The rare designer who reads the analytics.",
            author: "Daniel Osei",
            role: "Growth lead, Fleetly",
          },
        ],
        contact: {
          email: "aditya@example.com",
          phone: "+91 98111 22334",
          location: "Mumbai, India",
        },
        social: {
          github: "https://github.com/adityagrows",
          linkedin: "https://www.linkedin.com/in/adityagrows",
          x: "https://x.com/adityagrows",
        },
        theme: { accent: "#f59e0b", mode: "dark", fontScale: "comfortable" },
      },
    },
  },

  // -------------------------------------------------------------------------
  // 10/10 — PORTFOLIO variant (Phase 9): creative
  // -------------------------------------------------------------------------
  {
    slug: "creative-portfolio-v1",
    data: {
      name: "Creative Portfolio",
      category: TemplateCategory.PORTFOLIO,
      description:
        "A dark creative portfolio: teal accents, services, numbered process, featured work, project grid, testimonials and a contact block.",
      componentKey: "TemplateCreativePortfolioV1",
      videoUrl: null,
      thumbnailUrl: "/templates/creative-portfolio-v1/thumbnail.png",
      basePriceUsd: "49.00",
      basePriceInr: "3999.00",
      isActive: true,
      fieldsSchema: {
        version: 1,
        fields: portfolioVariantFields(null, [
          ...featuredFields(),
          servicesField(),
          testimonialsField(),
          processField(),
        ]),
      },
      defaultData: {
        hero: {
          name: "Abhinav Dhar Dwivedi",
          role: "Creative developer",
          headline: "I craft websites that speak.",
          ctaLabel: "Let's talk",
          ctaHref: "#contact",
        },
        about: {
          bio: "Designer-developer hybrid working the whole arc: research, interface, code and the launch. I like projects where the brand has a point of view and the engineering has to keep up.",
          location: "Lucknow, India",
        },
        featured: {
          title: "Jyotishcall",
          description:
            "A complete astrology ecosystem — brand, booking flow, live video calls and a subscription backend, built as one coherent product.",
          tags: ["Next.js", "WebRTC", "Stripe"],
          url: "https://example.com/jyotishcall",
        },
        services: [
          { title: "Web development", blurb: "Typed, tested front-ends and APIs that hold up after launch day." },
          { title: "UI/UX design", blurb: "Interfaces with a voice — clear, fast and unmistakably yours." },
          { title: "Responsive design", blurb: "Every breakpoint deliberate; every touch target thumb-sized." },
          { title: "Performance optimization", blurb: "Budgets, audits and the unglamorous work that keeps Core Web Vitals green." },
        ],
        process: [
          { step: "01", title: "Discover & research", blurb: "Goals, audience and constraints before a single pixel." },
          { step: "02", title: "Design & prototype", blurb: "Flows and high-fidelity screens, validated in the browser." },
          { step: "03", title: "Develop", blurb: "Typed components, reviews, and a staging URL you can poke daily." },
          { step: "04", title: "Launch & support", blurb: "Deploy, monitor, iterate — the launch is the midpoint." },
        ],
        skills: ["Next.js", "TypeScript", "WebRTC", "Figma", "Motion design", "Node.js", "PostgreSQL"],
        experience: [
          {
            role: "Creative developer",
            company: "Freelance",
            period: "2022 — present",
            blurb: "End-to-end product work for studios and startups across India and the EU.",
          },
          {
            role: "Frontend engineer",
            company: "Loop Finance",
            period: "2020 — 2022",
            blurb: "Owned the marketing site and design system; Lighthouse 74 → 98.",
          },
        ],
        projects: [
          {
            title: "Astro Connect",
            description: "Live consultation platform with WebRTC calls and bilingual content.",
            url: "https://example.com/astro-connect",
            tags: ["Next.js", "WebRTC"],
            tone: "dark",
          },
          {
            title: "Krenovate CRM",
            description: "Internal tool with keyboard-first navigation and audit trails.",
            url: "https://example.com/krenovate-crm",
            tags: ["React", "PostgreSQL"],
            tone: "dark",
          },
          {
            title: "Eco Ride",
            description: "Brand site with a scroll-driven story of the fleet rollout.",
            url: "https://example.com/eco-ride",
            tags: ["Astro", "GSAP"],
            tone: "teal",
          },
        ],
        testimonials: [
          {
            quote: "Abhinav is the rare person who can take a brand from Figma to production without losing the idea in between.",
            author: "Ishaan Verma",
            role: "Creative director, Studio Nine",
          },
          {
            quote: "Shipped early, hit every performance budget, and the motion design still makes us smile.",
            author: "Elena Petrova",
            role: "Product lead, Nimbus",
          },
        ],
        contact: {
          email: "abhinav@example.com",
          phone: "+91 97000 11223",
          location: "Lucknow, India",
        },
        social: {
          github: "https://github.com/abhinav-builds",
          linkedin: "https://www.linkedin.com/in/abhinav-builds",
          x: "https://x.com/abhinavcodes",
        },
        theme: { accent: "#2dd4bf", mode: "dark", fontScale: "comfortable" },
      },
    },
  },
];

async function main(): Promise<void> {
  for (const template of templates) {
    const { slug, data } = template;

    const record = await prisma.template.upsert({
      where: { slug },
      update: data,
      create: { slug, ...data },
    });

    console.log(`✓ ${record.slug} (${record.category}) -> id=${record.id}`);
  }

  console.log(`\nSeeded ${templates.length} template(s).`);
}

main()
  .catch((error: unknown) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(() => {
    void prisma.$disconnect();
  });
