import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Archivo, Fraunces, Space_Grotesk } from "next/font/google";
import "./globals.css";

/**
 * Display faces for the template catalogue (Phase 9.1). Each template root
 * picks one via the `font-*` utilities defined in globals.css; body copy
 * stays on the system stack. The `variable` names are emitted on <body> so
 * the Tailwind theme can resolve them.
 */
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  axes: ["opsz"],
  display: "swap",
});

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://mintlaunch.app"),
  title: "MintLaunch",
  description:
    "MintLaunch — global white-label website templates with instant previews. Launch a portfolio, agency, local business or SaaS site in minutes.",
  keywords: ["white-label", "website templates", "instant preview", "MintLaunch"],
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>): ReactNode {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${archivo.variable} ${spaceGrotesk.variable}`}
    >
      {/* Variables live on <html> so the @theme utilities in globals.css,
          which are declared on :root, can resolve them on the same element. */}
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
