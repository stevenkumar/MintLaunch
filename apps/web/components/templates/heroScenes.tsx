/**
 * heroScenes.tsx — clay-style SVG hero scenes for the six Phase 9.1
 * portfolio templates (docs/AGENTS.md §5).
 *
 * The image-generation provider was unavailable, so each scene is a
 * hand-built vector illustration: soft radial shading, rounded forms, a
 * simple face and a soft ground shadow — the "3D clay render" look of the
 * reference designs. Every scene fills its panel (`preserveAspectRatio
 * slice`) and carries its own background so it is drop-in replaceable by a
 * raster asset later.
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

/** 1/6 — Editorial: charcoal study, warm rim light, developer at a desk. */
export function EditorialHeroScene(): ReactNode {
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      role="img"
      aria-label="Illustration of a developer working at a desk"
    >
      <defs>
        <radialGradient id="ed-skin" cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#f7cfa9" />
          <stop offset="100%" stopColor="#e0a374" />
        </radialGradient>
        <radialGradient id="ed-glow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ed-screen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#292524" />
          <stop offset="100%" stopColor="#1c1917" />
        </linearGradient>
      </defs>

      <rect width="400" height="300" fill="#171412" />
      <circle cx="300" cy="90" r="150" fill="url(#ed-glow)" />
      <circle cx="70" cy="240" r="90" fill="#f59e0b" opacity="0.06" />

      {/* desk */}
      <rect x="40" y="236" width="320" height="20" rx="10" fill="#44403c" />
      <rect x="60" y="254" width="16" height="34" rx="6" fill="#36322f" />
      <rect x="324" y="254" width="16" height="34" rx="6" fill="#36322f" />

      {/* laptop */}
      <rect x="228" y="196" width="104" height="44" rx="7" fill="url(#ed-screen)" />
      <rect x="222" y="236" width="116" height="9" rx="4.5" fill="#57534e" />
      <rect x="238" y="206" width="52" height="6" rx="3" fill="#fbbf24" opacity="0.9" />
      <rect x="238" y="217" width="72" height="5" rx="2.5" fill="#57534e" />
      <rect x="238" y="226" width="40" height="5" rx="2.5" fill="#2dd4bf" opacity="0.8" />

      {/* figure */}
      <ellipse cx="150" cy="288" rx="76" ry="10" fill="#000" opacity="0.35" />
      <path d="M96 300 Q98 224 150 220 Q202 224 204 300 Z" fill="#78716c" />
      <path d="M150 220 Q176 226 184 250 L172 262 Q160 238 142 234 Z" fill="#8b827b" />
      <rect x="138" y="196" width="24" height="32" rx="12" fill="#d99b6c" />
      <g transform="translate(-50 0)">
        <ClayFace skinId="ed-skin" />
        {/* hair */}
        <path
          d="M154 148 Q150 102 200 100 Q250 102 246 148 Q240 124 224 118 Q204 132 176 122 Q160 126 154 148 Z"
          fill="#292524"
        />
      </g>
      {/* arm reaching to keyboard */}
      <path
        d="M186 240 Q216 234 236 228"
        stroke="#8b827b"
        strokeWidth="18"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="240" cy="227" r="10" fill="#e0a374" />

      {/* floating chips */}
      <g>
        <rect x="292" y="60" width="56" height="30" rx="9" fill="#292524" stroke="#57534e" />
        <text
          x="320"
          y="80"
          textAnchor="middle"
          fill="#fbbf24"
          fontSize="14"
          fontFamily="monospace"
        >
          {"</>"}
        </text>
        <rect x="52" y="86" width="52" height="30" rx="9" fill="#292524" stroke="#57534e" />
        <text
          x="78"
          y="106"
          textAnchor="middle"
          fill="#2dd4bf"
          fontSize="14"
          fontFamily="monospace"
        >
          {"{ }"}
        </text>
        <rect x="300" y="140" width="46" height="28" rx="9" fill="#292524" stroke="#57534e" />
        <text
          x="323"
          y="159"
          textAnchor="middle"
          fill="#f9a8d4"
          fontSize="13"
          fontFamily="monospace"
        >
          {"//"}
        </text>
      </g>
    </svg>
  );
}

/** 2/6 — Minimal: blush gradient, white clay avatar in a rose tee. */
export function MinimalHeroScene(): ReactNode {
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      role="img"
      aria-label="Illustration of a designer waving hello"
    >
      <defs>
        <radialGradient id="mn-skin" cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#fff7f2" />
          <stop offset="100%" stopColor="#f3ded2" />
        </radialGradient>
        <linearGradient id="mn-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#fce7f3" />
        </linearGradient>
        <linearGradient id="mn-tee" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f472b6" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
      </defs>

      <rect width="400" height="300" fill="url(#mn-bg)" />
      <circle cx="200" cy="176" r="116" fill="#ffffff" opacity="0.75" />
      <circle cx="330" cy="70" r="34" fill="#fbcfe8" />
      <circle cx="64" cy="96" r="18" fill="#f9a8d4" opacity="0.7" />

      {/* figure */}
      <ellipse cx="200" cy="288" rx="84" ry="11" fill="#be185d" opacity="0.14" />
      <path d="M140 300 Q142 224 200 220 Q258 224 260 300 Z" fill="url(#mn-tee)" />
      <rect x="188" y="196" width="24" height="32" rx="12" fill="#efcbb8" />
      <ClayFace skinId="mn-skin" />
      {/* bob hair */}
      <path
        d="M152 168 Q146 98 200 96 Q254 98 248 168 Q252 138 240 124 Q216 140 178 128 Q158 138 152 168 Z"
        fill="#6b4a3a"
      />
      <path d="M152 168 Q148 190 156 204 Q164 186 162 164 Z" fill="#6b4a3a" />
      <path d="M248 168 Q252 190 244 204 Q236 186 238 164 Z" fill="#6b4a3a" />
      {/* waving arm */}
      <path
        d="M254 244 Q284 226 292 192"
        stroke="#f472b6"
        strokeWidth="20"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="294" cy="186" r="12" fill="#f3ded2" />

      {/* floating hearts + dots */}
      <path d="M96 150 q6 -12 14 0 q8 -12 14 0 q0 12 -14 22 q-14 -10 -14 -22" fill="#f472b6" />
      <circle cx="320" cy="140" r="7" fill="#f9a8d4" />
      <circle cx="84" cy="212" r="5" fill="#ec4899" opacity="0.6" />
      <circle cx="332" cy="230" r="9" fill="#fbcfe8" />
    </svg>
  );
}

/** 3/6 — Pop: black stage, yellow blob, hoodie character with peace sign. */
export function PopHeroScene(): ReactNode {
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      role="img"
      aria-label="Illustration of a developer flashing a peace sign"
    >
      <defs>
        <radialGradient id="pp-skin" cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#fbcfa0" />
          <stop offset="100%" stopColor="#e0a374" />
        </radialGradient>
        <linearGradient id="pp-hoodie" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#facc15" />
        </linearGradient>
      </defs>

      <rect width="400" height="300" fill="#0d0d0d" />
      <circle cx="210" cy="170" r="124" fill="#facc15" />
      <circle cx="60" cy="56" r="26" fill="#facc15" opacity="0.25" />
      <circle cx="348" cy="252" r="18" fill="#facc15" opacity="0.3" />

      {/* figure */}
      <ellipse cx="204" cy="288" rx="82" ry="11" fill="#000" opacity="0.28" />
      <path d="M144 300 Q146 224 204 220 Q262 224 264 300 Z" fill="url(#pp-hoodie)" />
      {/* hood + strings */}
      <path
        d="M164 232 Q204 252 244 232 Q238 224 232 220 Q204 234 176 220 Q170 224 164 232 Z"
        fill="#eab308"
      />
      <path d="M194 236 l-3 26" stroke="#fde047" strokeWidth="4" strokeLinecap="round" />
      <path d="M214 236 l3 26" stroke="#fde047" strokeWidth="4" strokeLinecap="round" />
      <rect x="192" y="196" width="24" height="32" rx="12" fill="#d99b6c" />
      <ClayFace skinId="pp-skin" />
      {/* curly hair */}
      <g fill="#171717">
        <circle cx="170" cy="128" r="20" />
        <circle cx="196" cy="112" r="22" />
        <circle cx="224" cy="118" r="21" />
        <circle cx="242" cy="138" r="17" />
        <circle cx="158" cy="150" r="15" />
        <circle cx="248" cy="158" r="13" />
      </g>
      {/* peace-sign arm */}
      <path
        d="M258 246 Q288 234 296 206"
        stroke="#fde047"
        strokeWidth="20"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="298" cy="200" r="12" fill="#e0a374" />
      <path d="M294 196 l-4 -20 M303 196 l5 -19" stroke="#e0a374" strokeWidth="7" strokeLinecap="round" />

      {/* sparkles */}
      <path
        d="M92 96 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 Z"
        fill="#fde047"
      />
      <path
        d="M330 92 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z"
        fill="#fff"
        opacity="0.85"
      />
      <rect x="70" y="210" width="34" height="14" rx="7" fill="#facc15" opacity="0.35" />
    </svg>
  );
}

/** 4/6 — Swiss: white grid, red hoodie, strict geometry. */
export function SwissHeroScene(): ReactNode {
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      role="img"
      aria-label="Illustration of a designer in a red hoodie"
    >
      <defs>
        <radialGradient id="sw-skin" cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#fbd7b5" />
          <stop offset="100%" stopColor="#e0a374" />
        </radialGradient>
        <linearGradient id="sw-hoodie" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#dc2626" />
        </linearGradient>
      </defs>

      <rect width="400" height="300" fill="#ffffff" />
      {/* strict grid */}
      <g stroke="#e5e5e5" strokeWidth="1">
        {[40, 80, 120, 160, 200, 240, 280, 320, 360].map((x) => (
          <line key={`v${x}`} x1={x} y1="0" x2={x} y2="300" />
        ))}
        {[40, 80, 120, 160, 200, 240, 280].map((y) => (
          <line key={`h${y}`} x1="0" y1={y} x2="400" y2={y} />
        ))}
      </g>
      <rect x="40" y="40" width="80" height="80" fill="#dc2626" opacity="0.12" />
      <circle cx="336" cy="80" r="40" fill="none" stroke="#dc2626" strokeWidth="3" />
      <rect x="300" y="216" width="64" height="64" fill="#171717" opacity="0.9" />

      {/* figure */}
      <ellipse cx="196" cy="288" rx="82" ry="11" fill="#000" opacity="0.16" />
      <path d="M136 300 Q138 224 196 220 Q254 224 256 300 Z" fill="url(#sw-hoodie)" />
      <path
        d="M158 232 Q196 252 234 232 Q228 224 222 220 Q196 234 170 220 Q164 224 158 232 Z"
        fill="#b91c1c"
      />
      <rect x="184" y="196" width="24" height="32" rx="12" fill="#d99b6c" />
      <ClayFace skinId="sw-skin" />
      {/* neat side-part hair */}
      <path
        d="M150 152 Q146 100 196 98 Q246 100 242 146 Q236 122 222 116 Q198 128 172 120 Q156 128 150 152 Z"
        fill="#171717"
      />
      {/* arms folded */}
      <path
        d="M156 252 Q196 268 238 250"
        stroke="#b91c1c"
        strokeWidth="20"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="238" cy="250" r="10" fill="#e0a374" />

      {/* red index marks */}
      <rect x="40" y="40" width="26" height="6" fill="#dc2626" />
      <text x="52" y="268" fill="#dc2626" fontSize="18" fontWeight="700" fontFamily="sans-serif">
        01
      </text>
    </svg>
  );
}

/** 5/6 — Conversion: navy stage, amber chart, presenter pointing up-right. */
export function ConversionHeroScene(): ReactNode {
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      role="img"
      aria-label="Illustration of a marketer presenting a rising chart"
    >
      <defs>
        <radialGradient id="cv-skin" cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#f7cfa9" />
          <stop offset="100%" stopColor="#dd9e6e" />
        </radialGradient>
        <linearGradient id="cv-shirt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#facc15" />
        </linearGradient>
        <radialGradient id="cv-glow" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#1d4ed8" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="400" height="300" fill="#0b1224" />
      <circle cx="140" cy="130" r="150" fill="url(#cv-glow)" />

      {/* rising chart */}
      <g>
        <rect x="252" y="212" width="26" height="44" rx="6" fill="#1e3a8a" />
        <rect x="286" y="184" width="26" height="72" rx="6" fill="#2563eb" />
        <rect x="320" y="146" width="26" height="110" rx="6" fill="#facc15" />
        <path
          d="M256 176 L300 146 L338 106"
          stroke="#fde047"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />
        <path d="M338 106 l-14 3 M338 106 l-3 14" stroke="#fde047" strokeWidth="5" strokeLinecap="round" />
      </g>

      {/* figure */}
      <ellipse cx="140" cy="288" rx="76" ry="10" fill="#000" opacity="0.4" />
      <path d="M84 300 Q86 226 140 222 Q194 226 196 300 Z" fill="url(#cv-shirt)" />
      <rect x="128" y="198" width="24" height="32" rx="12" fill="#d99b6c" />
      <g transform="translate(-60 0)">
        <ClayFace skinId="cv-skin" />
      </g>
      {/* short neat hair */}
      <path
        d="M94 150 Q90 102 140 100 Q190 102 186 146 Q180 124 166 118 Q144 130 118 122 Q102 128 94 150 Z"
        fill="#3f2d1f"
      />
      {/* collar */}
      <path d="M124 226 L140 240 L156 226" stroke="#0b1224" strokeWidth="4" fill="none" />
      {/* pointing arm */}
      <path
        d="M188 244 Q224 224 244 186"
        stroke="#fde047"
        strokeWidth="18"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="247" cy="180" r="10" fill="#dd9e6e" />

      {/* stat chips */}
      <rect x="44" y="64" width="74" height="30" rx="9" fill="#111c3a" stroke="#1d4ed8" />
      <text x="81" y="84" textAnchor="middle" fill="#fde047" fontSize="14" fontWeight="700" fontFamily="sans-serif">
        +38%
      </text>
      <rect x="44" y="106" width="74" height="30" rx="9" fill="#111c3a" stroke="#1d4ed8" />
      <text x="81" y="126" textAnchor="middle" fill="#93c5fd" fontSize="13" fontWeight="600" fontFamily="sans-serif">
        2.4x ROI
      </text>
    </svg>
  );
}

/** 6/6 — Creative: charcoal + teal, maker with a tablet and stylus. */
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
