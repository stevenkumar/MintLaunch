/**
 * MintLaunch seed — the 4 locked V1 starter templates.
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
          { client: "Vantage Health", title: "Repositioning a clinic network for national growth", url: "https://example.com/work/vantage", cover: "/templates/studio-agency-v1/work-vantage.png" },
          { client: "Loop Finance", title: "A launch site that doubled demo requests", url: "https://example.com/work/loop", cover: "/templates/studio-agency-v1/work-loop.png" },
          { client: "Kettle & Co", title: "Packaging and identity for a DTC coffee brand", url: "https://example.com/work/kettle", cover: "/templates/studio-agency-v1/work-kettle.png" },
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
          screenshot: "/templates/saas-launch-v1/hero.png",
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
