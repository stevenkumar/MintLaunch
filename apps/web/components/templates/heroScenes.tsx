/**
 * heroScenes.tsx — clay-style SVG hero scene for CreativePortfolioV1
 * (`creative-portfolio-v1`). Drop-in replaceable by a raster asset later.
 */

import type { ReactNode } from "react";

/** Shared facial features, drawn at a 400×300 origin around (200, 160). */
function ClayFace({ skinId }: { skinId: string }): ReactNode {
  return (
    <>
      <ellipse cx="200" cy="160" rx="46" ry="50" fill={`url(#${skinId})`} />
      <circle cx="155" cy="165" r="9" fill={`url(#${skinId})`} />
      <circle cx="245" cy="165" r="9" fill={`url(#${skinId})`} />
      <ellipse cx="184" cy="162" rx="4.5" ry="6" fill="#292524" />
      <ellipse cx="216" cy="162" rx="4.5" ry="6" fill="#292524" />
      <path
        d="M188 181 Q200 191 212 181"
        stroke="#292524"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="171" cy="176" r="6" fill="#fb7185" opacity="0.4" />
      <circle cx="229" cy="176" r="6" fill="#fb7185" opacity="0.4" />
    </>
  );
}

/** Creative: charcoal + teal, maker with a tablet and stylus. */
export function CreativeHeroScene(): ReactNode {
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      role="img"
      aria-label="Illustration of a creative developer drawing on a tablet"
    >
      <defs>
        <radialGradient id="cr-skin" cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#f7cfa9" />
          <stop offset="100%" stopColor="#dd9e6e" />
        </radialGradient>
        <linearGradient id="cr-tee" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2dd4bf" />
          <stop offset="100%" stopColor="#14b8a6" />
        </linearGradient>
        <radialGradient id="cr-glow" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#14b8a6" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="400" height="300" fill="#101010" />
      <circle cx="270" cy="120" r="140" fill="url(#cr-glow)" />
      <circle cx="70" cy="66" r="30" fill="none" stroke="#2dd4bf" strokeWidth="3" opacity="0.5" />

      {/* figure */}
      <ellipse cx="176" cy="288" rx="80" ry="11" fill="#000" opacity="0.4" />
      <path d="M118 300 Q120 226 176 222 Q232 226 234 300 Z" fill="url(#cr-tee)" />
      <rect x="164" y="198" width="24" height="32" rx="12" fill="#d99b6c" />
      <g transform="translate(-24 0)">
        <ClayFace skinId="cr-skin" />
      </g>
      {/* swept hair */}
      <path
        d="M128 148 Q124 98 176 96 Q228 98 226 142 Q216 118 198 112 Q176 126 148 118 Q134 126 128 148 Z"
        fill="#1f2937"
      />

      {/* tablet */}
      <g transform="rotate(-8 268 236)">
        <rect x="222" y="204" width="94" height="66" rx="8" fill="#1f2937" stroke="#374151" />
        <rect x="230" y="212" width="78" height="50" rx="4" fill="#0f766e" />
        <path d="M238 250 q14 -22 30 -10 q16 12 32 -14" stroke="#5eead4" strokeWidth="3" fill="none" />
        <circle cx="252" cy="226" r="6" fill="#5eead4" opacity="0.8" />
      </g>
      {/* stylus arm */}
      <path
        d="M226 246 Q252 244 272 236"
        stroke="#14b8a6"
        strokeWidth="18"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="276" cy="235" r="9" fill="#dd9e6e" />
      <path d="M282 232 l16 -12" stroke="#e5e7eb" strokeWidth="5" strokeLinecap="round" />

      {/* floating chips */}
      <rect x="52" y="120" width="58" height="28" rx="9" fill="#18181b" stroke="#2dd4bf" />
      <text x="81" y="139" textAnchor="middle" fill="#5eead4" fontSize="13" fontFamily="monospace">
        {"</>"}
      </text>
      <rect x="64" y="166" width="52" height="28" rx="9" fill="#18181b" stroke="#374151" />
      <text x="90" y="185" textAnchor="middle" fill="#f9a8d4" fontSize="13" fontFamily="monospace">
        {"ui"}
      </text>
      <path
        d="M330 196 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 Z"
        fill="#2dd4bf"
      />
      <circle cx="336" cy="70" r="7" fill="#2dd4bf" opacity="0.7" />
    </svg>
  );
}
