import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,

  // docs/AGENTS.md is the single authoritative rulebook for this repository.
  // `next dev` / `next build` otherwise generate apps/web/AGENTS.md with
  // competing rules, which undermines the "read docs/AGENTS.md first" chain
  // set up by the root AGENTS.md / CLAUDE.md / .cursorrules pointers.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
