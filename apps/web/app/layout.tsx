import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Archivo, Fraunces, Space_Grotesk } from "next/font/google";
import "./globals.css";

/**
 * Display faces for the template catalogue (Phase 9.1). Each template root
 * picks one via the `font-*` utilities defined in globals.css; body copy
 * stays on the system stack.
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
  title: "MintLaunch — Launch client-ready websites in minutes",
  description:
    "MintLaunch — global white-label website templates with instant previews, live schema editing, and built-in lead capture.",
  keywords: ["white-label", "website templates", "instant preview", "MintLaunch"],
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("mintlaunch.theme.v1");if(t==="light"){document.documentElement.classList.remove("dark");}else{document.documentElement.classList.add("dark");}}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>): ReactNode {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`dark ${fraunces.variable} ${archivo.variable} ${spaceGrotesk.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
