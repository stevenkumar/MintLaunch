"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import type { PublicSiteSettings } from "@mintlaunch/shared";
import { readStoredSession } from "@/lib/auth-storage";
import { usePublicSettings } from "@/lib/settings-api";
import { ThemeToggle } from "./ThemeToggle";

function subscribeAuth(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }
  const handler = (): void => onStoreChange();
  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
}

function getIsSignedIn(): boolean {
  return readStoredSession() !== null;
}

export function MintLaunchLogo({
  name = "MintLaunch",
  logoUrl = "",
}: {
  name?: string;
  logoUrl?: string;
}): ReactNode {
  return (
    <span className="flex items-center gap-2.5">
      {logoUrl.length > 0 ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logoUrl}
          alt={name}
          className="h-8 w-8 shrink-0 rounded-lg object-cover"
        />
      ) : (
        <svg viewBox="0 0 32 32" fill="none" className="h-8 w-8 shrink-0" aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="#10B981" />
          <path
            d="M9 22V10l7 7 7-7v12"
            stroke="#09090B"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      <span className="text-base font-bold tracking-tight text-[var(--ml-fg)]">
        {name}
      </span>
    </span>
  );
}

const NAV_LINKS = [
  { href: "/templates", label: "Templates" },
  { href: "/pricing", label: "Pricing" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/custom", label: "Custom Build" },
] as const;

export function SiteHeader({ settings }: { settings?: PublicSiteSettings }): ReactNode {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const signedIn = useSyncExternalStore(subscribeAuth, getIsSignedIn, () => false);
  const liveSettings = usePublicSettings();
  const activeSettings = settings ?? liveSettings;
  const { brand } = activeSettings;

  return (
    <div className="sticky top-0 z-30">
      {brand.announcement.length > 0 && (
        <div className="border-b border-emerald-500/30 bg-emerald-500/15 px-4 py-1.5 text-center text-xs font-medium text-[var(--ml-fg)]">
          {brand.announcement}
        </div>
      )}
      <header className="border-b border-[var(--ml-border)] bg-[var(--ml-bg)]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <Link href="/" className="shrink-0">
            <MintLaunchLogo name={brand.name} logoUrl={brand.logoUrl} />
          </Link>

          {/* Center links — exactly 4 crisp routes */}
          <nav className="hidden items-center gap-7 text-sm font-medium md:flex">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={
                    active
                      ? "font-semibold text-emerald-500"
                      : "text-[var(--ml-muted)] transition hover:text-[var(--ml-fg)]"
                  }
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right actions — zero duplicate links */}
          <div className="flex items-center gap-2.5">
            <ThemeToggle />

            {signedIn ? (
              <>
                <Link
                  href="/dashboard"
                  className="hidden rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 transition hover:bg-emerald-400 sm:inline-flex"
                >
                  My Drafts
                </Link>
                <Link
                  href="/account"
                  className="hidden rounded-lg border border-[var(--ml-border)] bg-[var(--ml-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ml-fg)] transition hover:border-emerald-500/50 sm:inline-flex"
                >
                  Account
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden rounded-lg border border-[var(--ml-border)] bg-[var(--ml-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ml-fg)] transition hover:border-emerald-500/50 sm:inline-flex"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="hidden rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 transition hover:bg-emerald-400 sm:inline-flex"
                >
                  Start Free →
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--ml-border)] bg-[var(--ml-surface)] text-[var(--ml-fg)] md:hidden"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4" aria-hidden="true">
                {mobileOpen ? (
                  <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
                ) : (
                  <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="border-t border-[var(--ml-border)] bg-[var(--ml-surface)] px-5 py-4 md:hidden">
            <nav className="flex flex-col gap-3 text-sm font-medium">
              {NAV_LINKS.map((link) => {
                const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={
                      active
                        ? "font-semibold text-emerald-500"
                        : "text-[var(--ml-muted)] hover:text-[var(--ml-fg)]"
                    }
                  >
                    {link.label}
                  </Link>
                );
              })}
              <div className="mt-2 flex flex-wrap gap-2 border-t border-[var(--ml-border)] pt-3">
                {signedIn ? (
                  <>
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950"
                    >
                      My Drafts
                    </Link>
                    <Link
                      href="/account"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg border border-[var(--ml-border)] px-3.5 py-2 text-xs font-semibold text-[var(--ml-fg)]"
                    >
                      Account
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg border border-[var(--ml-border)] px-3.5 py-2 text-xs font-semibold text-[var(--ml-fg)]"
                    >
                      Sign in
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950"
                    >
                      Start Free →
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>
    </div>
  );
}
