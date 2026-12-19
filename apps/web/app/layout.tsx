import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://mintlaunch.app"),
  title: "MintLaunch",
  description:
    "MintLaunch — global white-label website templates with instant previews. Launch a portfolio, agency, local business or SaaS site in minutes.",
  keywords: ["white-label", "website templates", "instant preview", "MintLaunch"],
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>): ReactNode {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
