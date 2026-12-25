"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { PublicSiteSettings } from "@mintlaunch/shared";
import { usePublicSettings } from "@/lib/settings-api";
import { MintLaunchLogo } from "./SiteHeader";

export function SiteFooter({ settings }: { settings?: PublicSiteSettings }): ReactNode {
  const liveSettings = usePublicSettings();
  const active = settings ?? liveSettings;
  const { brand, contact, cta } = active;

  return (
    <footer className="border-t border-[var(--ml-border)] bg-[var(--ml-surface)]">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <MintLaunchLogo name={brand.name} logoUrl={brand.logoUrl} />
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-[var(--ml-muted)]">
              {brand.tagline}
            </p>
            {(contact.email.length > 0 || contact.phone.length > 0 || contact.location.length > 0) && (
              <div className="mt-3 space-y-1 text-xs text-[var(--ml-muted)]">
                {contact.email.length > 0 && (
                  <p>
                    <a href={`mailto:${contact.email}`} className="hover:text-[var(--ml-fg)]">
                      {contact.email}
                    </a>
                  </p>
                )}
                {contact.phone.length > 0 && <p>{contact.phone}</p>}
                {contact.location.length > 0 && <p>{contact.location}</p>}
              </div>
            )}
          </div>

          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[var(--ml-fg)]">
              Product
            </p>
            <ul className="mt-3 space-y-2 text-xs text-[var(--ml-muted)]">
              <li>
                <Link href="/templates" className="transition hover:text-[var(--ml-fg)]">
                  Templates
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="transition hover:text-[var(--ml-fg)]">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="transition hover:text-[var(--ml-fg)]">
                  How it works
                </Link>
              </li>
              <li>
                <Link href="/custom" className="transition hover:text-[var(--ml-fg)]">
                  Custom Build
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="transition hover:text-[var(--ml-fg)]">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[var(--ml-fg)]">
              Verticals
            </p>
            <ul className="mt-3 space-y-2 text-xs text-[var(--ml-muted)]">
              <li>
                <Link href="/templates" className="transition hover:text-[var(--ml-fg)]">
                  Portfolio
                </Link>
              </li>
              <li>
                <Link href="/templates" className="transition hover:text-[var(--ml-fg)]">
                  Agency
                </Link>
              </li>
              <li>
                <Link href="/templates" className="transition hover:text-[var(--ml-fg)]">
                  Local Business
                </Link>
              </li>
              <li>
                <Link href="/templates" className="transition hover:text-[var(--ml-fg)]">
                  SaaS
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[var(--ml-fg)]">
              Auth &amp; Socials
            </p>
            <ul className="mt-3 space-y-2 text-xs text-[var(--ml-muted)]">
              <li>
                <Link href="/login" className="transition hover:text-[var(--ml-fg)]">
                  Sign in
                </Link>
              </li>
              <li>
                <Link href="/register" className="transition hover:text-[var(--ml-fg)]">
                  Create Account
                </Link>
              </li>
              {contact.twitterUrl.length > 0 && (
                <li>
                  <a href={contact.twitterUrl} target="_blank" rel="noreferrer" className="transition hover:text-[var(--ml-fg)]">
                    X / Twitter
                  </a>
                </li>
              )}
              {contact.instagramUrl.length > 0 && (
                <li>
                  <a href={contact.instagramUrl} target="_blank" rel="noreferrer" className="transition hover:text-[var(--ml-fg)]">
                    Instagram
                  </a>
                </li>
              )}
              {contact.linkedinUrl.length > 0 && (
                <li>
                  <a href={contact.linkedinUrl} target="_blank" rel="noreferrer" className="transition hover:text-[var(--ml-fg)]">
                    LinkedIn
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ml-border)] pt-6 text-xs text-[var(--ml-muted)]">
          <span>{cta.footerNote}</span>
          <span className="font-mono text-[11px]">mintlaunch.app</span>
        </div>
      </div>
    </footer>
  );
}
