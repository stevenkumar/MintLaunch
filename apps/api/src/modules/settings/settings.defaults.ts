import type { PublicSiteSettings } from "@mintlaunch/shared";

/**
 * Neutral fallback defaults for global white-label CMS settings (Phase 13).
 * Never hardcode personal emails, passwords, or real bank details here.
 */
export const DEFAULT_SITE_SETTINGS: PublicSiteSettings = {
  brand: {
    name: "MintLaunch",
    tagline: "White-label website templates with instant previews.",
    logoUrl: "",
    announcement: "",
  },
  hero: {
    eyebrow: "White-label website & preview platform",
    headline: "Launch client-ready websites in minutes, not weeks.",
    subtitle:
      "Pick a vertical template, customize every section in our live schema editor, share instant preview links, and capture leads in one unified dashboard.",
    primaryCtaLabel: "Explore Templates",
    secondaryCtaLabel: "See Live Preview",
    heroImageUrl: "",
  },
  contact: {
    email: "hello@example.com",
    phone: "",
    whatsappNumber: "",
    location: "",
    twitterUrl: "",
    instagramUrl: "",
    linkedinUrl: "",
  },
  payment: {
    currencyDefault: "INR",
    upiId: "",
    upiQrUrl: "",
    bankName: "",
    accountHolder: "",
    accountNumber: "",
    ifscCode: "",
    paymentNote: "",
    checkoutEnabled: false,
  },
  cta: {
    headline: "Ready to launch your next website?",
    subtitle:
      "Browse the full catalogue, spin up an instant preview, and customize every detail in minutes.",
    buttonLabel: "Browse Templates",
    footerNote: "© 2026 MintLaunch. All rights reserved.",
  },
  addons: {
    items: [
      {
        id: "custom-domain-ssl",
        label: "Custom Domain & SSL Setup",
        description: "DNS configuration, HTTPS certificate, and live domain cutover.",
        priceInr: 999,
        priceUsd: 15,
        enabled: true,
      },
      {
        id: "extra-custom-page",
        label: "Extra Custom Page",
        description: "One additional tailored section or sub-page matched to your brand.",
        priceInr: 1499,
        priceUsd: 25,
        enabled: true,
      },
      {
        id: "seo-analytics",
        label: "SEO & Analytics Setup",
        description: "OpenGraph tags, sitemap, Google Analytics, and Search Console.",
        priceInr: 799,
        priceUsd: 12,
        enabled: true,
      },
      {
        id: "whatsapp-booking",
        label: "WhatsApp / Booking Widget",
        description: "Floating WhatsApp chat button or calendar booking integration.",
        priceInr: 699,
        priceUsd: 10,
        enabled: true,
      },
      {
        id: "priority-24h",
        label: "Priority 24h Delivery",
        description: "Fast-track customization and launch within 24 hours.",
        priceInr: 1999,
        priceUsd: 29,
        enabled: true,
      },
    ],
  },
  integrations: {
    googleAuthEnabled: false,
    googleClientId: "",
    razorpayEnabled: false,
    razorpayKeyId: "",
    razorpayMode: "test",
  },
};
