var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/runner.ts
import fs2 from "fs";
import path2 from "path";

// ../packages/core/src/svg/primitives.ts
var FONT_MONO = "'JetBrains Mono', 'Cascadia Code', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
var FONT_SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
function escapeXml(value) {
  return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
}
function slugPart(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
function defsId(blockId, mode, localName) {
  return ["gps", slugPart(blockId) || "block", mode, slugPart(localName) || "id"].join("-");
}
function sanitizeUrl(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
function truncateText(text, maxChars) {
  const clean = text.trim().replace(/\s+/g, " ");
  if (clean.length <= maxChars) return clean;
  if (maxChars <= 1) return "\u2026";
  return `${clean.slice(0, maxChars - 1).trimEnd()}\u2026`;
}
function wrapLines(text, maxCharsPerLine, maxLines) {
  const clean = text.trim().replace(/\s+/g, " ");
  if (!clean || maxLines <= 0) return [];
  const words = clean.split(" ");
  const lines = [];
  let current = "";
  for (let i = 0; i < words.length; i++) {
    const word = words[i] ?? "";
    const next = current ? `${current} ${word}` : word;
    if (next.length <= maxCharsPerLine) {
      current = next;
      continue;
    }
    if (lines.length === maxLines - 1) {
      const remaining = [current, ...words.slice(i)].filter(Boolean).join(" ");
      lines.push(truncateText(remaining, maxCharsPerLine));
      return lines;
    }
    if (current) {
      lines.push(current);
      current = word.length > maxCharsPerLine ? truncateText(word, maxCharsPerLine) : word;
    } else {
      lines.push(truncateText(word, maxCharsPerLine));
      current = "";
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}
function formatCompactNumber(num) {
  const value = Number.isFinite(num) ? Math.max(0, num) : 0;
  if (value >= 1e6) {
    const formatted = (value / 1e6).toFixed(1).replace(/\.0$/, "");
    return `${formatted}M`;
  }
  if (value >= 1e3) {
    const formatted = (value / 1e3).toFixed(1).replace(/\.0$/, "");
    return `${formatted}k`;
  }
  return String(Math.round(value));
}
function reducedMotionCss(enabled) {
  if (!enabled) return "";
  return "@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.001ms !important; animation-iteration-count: 1 !important; transition-duration: 0.001ms !important; } }";
}
function svgDoc({ width, height, title, defs, style, body }) {
  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" fill="none">`
  ];
  if (title) {
    parts.push(`  <title>${escapeXml(title)}</title>`);
  }
  if (defs?.trim()) {
    parts.push(`  <defs>
${defs.trim()}
  </defs>`);
  }
  if (style?.trim()) {
    parts.push(`  <style>
${style.trim()}
  </style>`);
  }
  parts.push(body.trim());
  parts.push("</svg>");
  return `${parts.join("\n")}
`;
}

// ../packages/core/src/emblems/index.ts
var VOLCANO_GRID = [
  "................",
  "................",
  ".......L........",
  "......LlL.......",
  ".....MlLLlM.....",
  "....MMmllmMM....",
  "...MMmmMlmmMM...",
  "...MMmMMlMmMM...",
  "..MMmmMMlMMmMM..",
  "..MMMmMMllMmMMM.",
  ".MMmmMMMMlMMmMM.",
  ".MMMMmMMMMlMMMM.",
  "MMMMMMMMMMMMMMMM",
  "gggggggggggggggg"
];
function renderVolcano(ctx) {
  const { tokens, mode, blockId, animations } = ctx;
  const px = 8;
  const ox = 16;
  const oy = 18;
  const p = mode === "dark" ? {
    box: "#111015",
    stars: "#fef08a",
    M: "#3f3632",
    m: "#5c4b43",
    L: "#fbbf24",
    l: "#f97316",
    g: "#166534",
    smoke: "#a8a29e"
  } : {
    box: "#f8fafc",
    stars: "#f59e0b",
    M: "#57534e",
    m: "#78716c",
    L: "#f59e0b",
    l: "#ea580c",
    g: "#15803d",
    smoke: "#94a3b8"
  };
  const cls = (name) => animations ? ` class="${defsId(blockId, mode, name)}"` : "";
  const cells = [];
  VOLCANO_GRID.forEach((line, row) => {
    for (let col = 0; col < line.length; col++) {
      const key = line[col] ?? ".";
      if (key === ".") continue;
      const color = p[key] ?? "#71717a";
      const attr = key === "L" || key === "l" ? cls("lava") : "";
      cells.push(
        `<rect x="${ox + col * px}" y="${oy + row * px}" width="${px}" height="${px}" fill="${color}"${attr}/>`
      );
    }
  });
  const stars = [
    [1, 1],
    [13, 0],
    [3, 3],
    [14, 4]
  ].map(
    ([c, r]) => `<rect x="${ox + (c ?? 0) * px + 2}" y="${oy + (r ?? 0) * px + 2}" width="4" height="4" fill="${p.stars}"${cls("star")}/>`
  ).join("\n    ");
  const smoke = [
    [7, 1, "smokeA"],
    [8, 0, "smokeB"],
    [6, 0, "smokeC"]
  ].map(
    ([c, r, name]) => `<rect x="${ox + Number(c) * px}" y="${oy + Number(r) * px}" width="${px}" height="${px}" fill="${p.smoke}"${cls(String(name))}/>`
  ).join("\n    ");
  const idLava = defsId(blockId, mode, "lava");
  const idSmokeA = defsId(blockId, mode, "smokeA");
  const idSmokeB = defsId(blockId, mode, "smokeB");
  const idSmokeC = defsId(blockId, mode, "smokeC");
  const idStar = defsId(blockId, mode, "star");
  const css = animations ? `@keyframes ${idLava}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.58; } }
@keyframes ${idSmokeA}-kf { 0% { transform: translateY(8px); opacity: 0; } 30% { opacity: 0.78; } 100% { transform: translateY(-10px); opacity: 0; } }
@keyframes ${idStar}-kf { 0%, 100% { opacity: 0.25; } 50% { opacity: 1; } }
.${idLava} { animation: ${idLava}-kf 1.6s steps(2, end) infinite; }
.${idSmokeA} { animation: ${idSmokeA}-kf 2.6s steps(5, end) infinite; }
.${idSmokeB} { animation: ${idSmokeA}-kf 2.6s steps(5, end) infinite 0.9s; }
.${idSmokeC} { animation: ${idSmokeA}-kf 2.6s steps(5, end) infinite 1.7s; }
.${idStar} { animation: ${idStar}-kf 2.2s steps(2, end) infinite; }` : "";
  return {
    markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${p.box}" stroke="${tokens.border}" stroke-width="1"/>
    ${stars}
    ${cells.join("\n    ")}
    ${smoke}`,
    css
  };
}
function renderPcRgb(ctx) {
  const { tokens, mode, blockId, animations } = ctx;
  const idSpin = defsId(blockId, mode, "fan-spin");
  const idPulse = defsId(blockId, mode, "rgb-pulse");
  const clsSpin = animations ? ` class="${idSpin}"` : "";
  const clsPulse = animations ? ` class="${idPulse}"` : "";
  const css = animations ? `@keyframes ${idSpin}-kf { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
@keyframes ${idPulse}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
.${idSpin} { transform-origin: 80px 76px; animation: ${idSpin}-kf 3.2s linear infinite; }
.${idPulse} { animation: ${idPulse}-kf 2s ease-in-out infinite; }` : "";
  return {
    markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
    <rect x="34" y="18" width="92" height="112" rx="10" fill="${tokens.bg}" stroke="${tokens.border}" stroke-width="2"/>
    <rect x="42" y="28" width="76" height="6" rx="3" fill="${tokens.accent}" fill-opacity="0.25"/>
    <circle cx="52" cy="31" r="2.2" fill="${tokens.accent}"${clsPulse}/>
    <circle cx="62" cy="31" r="2.2" fill="${tokens.accentSecondary}"${clsPulse}/>
    <circle cx="80" cy="76" r="30" fill="${tokens.surface}" stroke="${tokens.accent}" stroke-width="2.5" stroke-opacity="0.85"/>
    <g${clsSpin}>
      <path d="M80 76 L80 51 A25 25 0 0 1 101 64 Z" fill="${tokens.accent}" fill-opacity="0.55"/>
      <path d="M80 76 L105 76 A25 25 0 0 1 92 97 Z" fill="${tokens.accentSecondary}" fill-opacity="0.55"/>
      <path d="M80 76 L80 101 A25 25 0 0 1 59 88 Z" fill="${tokens.accent}" fill-opacity="0.4"/>
      <path d="M80 76 L55 76 A25 25 0 0 1 68 55 Z" fill="${tokens.accentSecondary}" fill-opacity="0.4"/>
    </g>
    <circle cx="80" cy="76" r="7" fill="${tokens.surfaceAlt}" stroke="${tokens.accent}" stroke-width="1.5"/>
    <rect x="46" y="114" width="68" height="4" rx="2" fill="${tokens.accent}"${clsPulse}/>`,
    css
  };
}
function renderRocket(ctx) {
  const { tokens, mode, blockId, animations } = ctx;
  const idHover = defsId(blockId, mode, "rocket-hover");
  const idFlame = defsId(blockId, mode, "rocket-flame");
  const clsHover = animations ? ` class="${idHover}"` : "";
  const clsFlame = animations ? ` class="${idFlame}"` : "";
  const css = animations ? `@keyframes ${idHover}-kf { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-6px); } }
@keyframes ${idFlame}-kf { 0%, 100% { transform: scaleY(1); opacity: 0.95; } 50% { transform: scaleY(0.7); opacity: 0.65; } }
.${idHover} { animation: ${idHover}-kf 2.6s ease-in-out infinite; }
.${idFlame} { transform-origin: 80px 104px; animation: ${idFlame}-kf 0.6s ease-in-out infinite; }` : "";
  return {
    markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
    <circle cx="30" cy="30" r="1.8" fill="${tokens.accentSecondary}"/>
    <circle cx="132" cy="40" r="1.4" fill="${tokens.accent}"/>
    <circle cx="24" cy="96" r="1.4" fill="${tokens.textMuted}"/>
    <circle cx="128" cy="112" r="1.8" fill="${tokens.accentSecondary}"/>
    <g${clsHover}>
      <path d="M68 102 L80 128 L92 102 Z" fill="${tokens.accentSecondary}"${clsFlame}/>
      <path d="M73 102 L80 118 L87 102 Z" fill="${tokens.accent}"${clsFlame}/>
      <path d="M62 78 L44 96 L58 100 L64 90 Z" fill="${tokens.accent}" fill-opacity="0.8"/>
      <path d="M98 78 L116 96 L102 100 L96 90 Z" fill="${tokens.accent}" fill-opacity="0.8"/>
      <path d="M80 26 C64 46 62 72 64 100 H96 C98 72 96 46 80 26 Z" fill="${tokens.text}" stroke="${tokens.border}" stroke-width="1.5"/>
      <path d="M80 26 C73 35 70 43 68 50 H92 C90 43 87 35 80 26 Z" fill="${tokens.accent}"/>
      <circle cx="80" cy="68" r="10" fill="${tokens.bg}" stroke="${tokens.accentSecondary}" stroke-width="2.5"/>
      <circle cx="80" cy="68" r="5" fill="${tokens.accentSecondary}" fill-opacity="0.45"/>
    </g>`,
    css
  };
}
function renderCoffee(ctx) {
  const { tokens, mode, blockId, animations } = ctx;
  const idSteam = defsId(blockId, mode, "coffee-steam");
  const clsSteam = animations ? ` class="${idSteam}"` : "";
  const clsSteam2 = animations ? ` class="${idSteam}-2"` : "";
  const css = animations ? `@keyframes ${idSteam}-kf { 0% { transform: translateY(4px); opacity: 0; } 40% { opacity: 0.8; } 100% { transform: translateY(-12px); opacity: 0; } }
.${idSteam} { animation: ${idSteam}-kf 2.4s ease-in-out infinite; }
.${idSteam}-2 { animation: ${idSteam}-kf 2.4s ease-in-out infinite 1s; }` : "";
  return {
    markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
    <path d="M60 52 C56 44 64 38 60 30" stroke="${tokens.accent}" stroke-width="3" stroke-linecap="round"${clsSteam}/>
    <path d="M78 50 C74 41 82 35 78 26" stroke="${tokens.accentSecondary}" stroke-width="3" stroke-linecap="round"${clsSteam2}/>
    <path d="M96 52 C92 44 100 38 96 30" stroke="${tokens.accent}" stroke-width="3" stroke-linecap="round"${clsSteam}/>
    <rect x="44" y="60" width="66" height="52" rx="10" fill="${tokens.bg}" stroke="${tokens.text}" stroke-width="2.5"/>
    <path d="M110 72 H118 A11 11 0 0 1 118 94 H110" stroke="${tokens.text}" stroke-width="2.5" fill="none"/>
    <rect x="52" y="68" width="50" height="10" rx="4" fill="${tokens.accent}" fill-opacity="0.75"/>
    <text x="77" y="99" text-anchor="middle" font-family="ui-monospace,monospace" font-size="13" font-weight="700" fill="${tokens.accentSecondary}">&lt;/&gt;</text>
    <rect x="34" y="116" width="88" height="6" rx="3" fill="${tokens.border}"/>`,
    css
  };
}
function renderTerminalCat(ctx) {
  const { tokens, mode, blockId, animations } = ctx;
  const idBlink = defsId(blockId, mode, "cat-blink");
  const idCursor = defsId(blockId, mode, "cat-cursor");
  const clsBlink = animations ? ` class="${idBlink}"` : "";
  const clsCursor = animations ? ` class="${idCursor}"` : "";
  const css = animations ? `@keyframes ${idBlink}-kf { 0%, 88%, 100% { transform: scaleY(1); } 94% { transform: scaleY(0.1); } }
@keyframes ${idCursor}-kf { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
.${idBlink} { transform-origin: 80px 76px; animation: ${idBlink}-kf 3.6s ease-in-out infinite; }
.${idCursor} { animation: ${idCursor}-kf 1.1s steps(1, end) infinite; }` : "";
  return {
    markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
    <path d="M44 68 L50 30 L72 52 H88 L110 30 L116 68 C118 96 102 114 80 114 C58 114 42 96 44 68 Z" fill="${tokens.bg}" stroke="${tokens.accent}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M52 56 L55 41 L66 52 Z" fill="${tokens.accentSecondary}" fill-opacity="0.7"/>
    <path d="M108 56 L105 41 L94 52 Z" fill="${tokens.accentSecondary}" fill-opacity="0.7"/>
    <g${clsBlink}>
      <circle cx="65" cy="76" r="5" fill="${tokens.accent}"/>
      <circle cx="95" cy="76" r="5" fill="${tokens.accent}"/>
    </g>
    <path d="M76 86 H84 L80 91 Z" fill="${tokens.accentSecondary}"/>
    <path d="M70 96 Q80 103 90 96" stroke="${tokens.text}" stroke-width="2" stroke-linecap="round"/>
    <text x="80" y="134" text-anchor="middle" font-family="ui-monospace,monospace" font-size="11" font-weight="700" fill="${tokens.accent}">&gt; meow<tspan${clsCursor}>_</tspan></text>`,
    css
  };
}
function renderGlobe(ctx) {
  const { tokens, mode, blockId, animations } = ctx;
  const idOrbit = defsId(blockId, mode, "globe-orbit");
  const idClip = defsId(blockId, mode, "globe-clip");
  const clsOrbit = animations ? ` class="${idOrbit}"` : "";
  const css = animations ? `@keyframes ${idOrbit}-kf { from { transform: translateX(0px); } to { transform: translateX(-44px); } }
.${idOrbit} { animation: ${idOrbit}-kf 6s linear infinite; }` : "";
  return {
    markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
    <defs>
      <clipPath id="${idClip}"><circle cx="80" cy="74" r="40"/></clipPath>
    </defs>
    <circle cx="80" cy="74" r="46" stroke="${tokens.accent}" stroke-opacity="0.25" stroke-width="1.5" stroke-dasharray="4 4"/>
    <circle cx="80" cy="74" r="40" fill="${tokens.bg}" stroke="${tokens.accentSecondary}" stroke-width="2"/>
    <g clip-path="url(#${idClip})">
      <g${clsOrbit}>
        <ellipse cx="70" cy="64" rx="16" ry="10" fill="${tokens.accent}" fill-opacity="0.72"/>
        <ellipse cx="96" cy="86" rx="13" ry="12" fill="${tokens.accent}" fill-opacity="0.62"/>
        <ellipse cx="114" cy="64" rx="16" ry="10" fill="${tokens.accent}" fill-opacity="0.72"/>
        <ellipse cx="140" cy="86" rx="13" ry="12" fill="${tokens.accent}" fill-opacity="0.62"/>
      </g>
      <ellipse cx="80" cy="74" rx="40" ry="14" stroke="${tokens.accentSecondary}" stroke-opacity="0.35" stroke-width="1.2"/>
      <ellipse cx="80" cy="74" rx="16" ry="40" stroke="${tokens.accentSecondary}" stroke-opacity="0.35" stroke-width="1.2"/>
    </g>
    <circle cx="80" cy="74" r="40" stroke="${tokens.accentSecondary}" stroke-width="2"/>`,
    css
  };
}
function renderCustomPixelEmblem(emblem, ctx) {
  const { tokens, mode, blockId, animations } = ctx;
  const px = 8;
  const ox = 16;
  const oy = 10;
  const cells = [];
  for (let row = 0; row < emblem.grid.length; row++) {
    const line = emblem.grid[row] ?? "";
    for (let col = 0; col < line.length; col++) {
      const key = line[col] ?? ".";
      if (key === ".") continue;
      const color = emblem.palette[key];
      if (!color) continue;
      cells.push(
        `<rect x="${ox + col * px}" y="${oy + row * px}" width="${px}" height="${px}" fill="${color}"/>`
      );
    }
  }
  const effectId = defsId(blockId, mode, `custom-${emblem.effect}`);
  let css = "";
  let groupAttr = "";
  if (animations && emblem.effect !== "none") {
    groupAttr = ` class="${effectId}"`;
    if (emblem.effect === "glow") {
      css = `@keyframes ${effectId}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.7; } }
.${effectId} { animation: ${effectId}-kf 2s ease-in-out infinite; }`;
    } else if (emblem.effect === "twinkle") {
      css = `@keyframes ${effectId}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
.${effectId} { animation: ${effectId}-kf 1.4s steps(2, end) infinite; }`;
    } else if (emblem.effect === "float") {
      css = `@keyframes ${effectId}-kf { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-5px); } }
.${effectId} { animation: ${effectId}-kf 2.6s ease-in-out infinite; }`;
    }
  }
  return {
    markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
    <g${groupAttr}>
      ${cells.join("\n      ")}
    </g>`,
    css
  };
}
function renderEmblemGroup(emblemId, ctx) {
  if (!emblemId) return { markup: "", css: "" };
  if (emblemId.startsWith("custom:")) {
    const key = emblemId.slice("custom:".length);
    const custom2 = ctx.customEmblems[key];
    if (custom2) {
      return renderCustomPixelEmblem(custom2, ctx);
    }
    return renderVolcano(ctx);
  }
  switch (emblemId) {
    case "pc-rgb":
      return renderPcRgb(ctx);
    case "rocket":
      return renderRocket(ctx);
    case "coffee":
      return renderCoffee(ctx);
    case "terminal-cat":
      return renderTerminalCat(ctx);
    case "globe":
      return renderGlobe(ctx);
    default:
      return renderVolcano(ctx);
  }
}

// ../packages/core/src/github/types.ts
var LANGUAGE_COLORS = {
  TypeScript: "#3178C6",
  JavaScript: "#F7DF1E",
  Go: "#00ADD8",
  Rust: "#EA580C",
  Python: "#3776AB",
  PHP: "#777BB4",
  Java: "#E76F00",
  Vue: "#42B883",
  Svelte: "#FF3E00",
  HTML: "#E34F26",
  CSS: "#1572B6",
  SCSS: "#CC6699",
  "C#": "#512BD4",
  "C++": "#00599C",
  C: "#A8B9CC",
  Kotlin: "#7F52FF",
  Swift: "#F05138",
  Dart: "#0175C2",
  Ruby: "#CC342D",
  Shell: "#89E051",
  PowerShell: "#5391FE",
  SQL: "#336791",
  Astro: "#FF5D01"
};
function getLanguageColor(name, fallback) {
  if (fallback && /^#[0-9a-fA-F]{6}$/.test(fallback)) return fallback;
  return LANGUAGE_COLORS[name] ?? "#64748b";
}
var DEFAULT_SAMPLE_METRICS = {
  username: "ImSyrp",
  publicRepos: 42,
  totalStars: 318,
  followers: 124,
  totalContributions: 1284,
  languageWeightMode: "bytes",
  topLanguages: [
    { name: "TypeScript", color: "#3178C6", pct: 34 },
    { name: "Go", color: "#00ADD8", pct: 22 },
    { name: "PHP", color: "#777BB4", pct: 18 },
    { name: "Python", color: "#3776AB", pct: 12 },
    { name: "Rust", color: "#EA580C", pct: 8 },
    { name: "CSS", color: "#1572B6", pct: 6 }
  ],
  streak: {
    totalContributions: 1284,
    firstContribution: "2023-03-14",
    currentStreak: 19,
    currentStart: "2026-12-03",
    currentEnd: "2026-12-21",
    longestStreak: 47,
    longestStart: "2026-08-04",
    longestEnd: "2026-09-19"
  },
  featuredRepos: [
    {
      name: "octokraft",
      description: "All-in-one animated GitHub profile SVG studio with zero external API dependency.",
      language: "TypeScript",
      languageColor: "#3178C6",
      stars: 148,
      url: "https://github.com/ImSyrp/octokraft",
      tags: ["svg", "github-action", "studio"]
    },
    {
      name: "saken-uninstaller",
      description: "Fast Windows application uninstaller that cleans leftovers and registry entries safely.",
      language: "Go",
      languageColor: "#00ADD8",
      stars: 86,
      url: "https://github.com/ImSyrp/saken-uninstaller",
      tags: ["windows", "go", "cli"]
    },
    {
      name: "pos-engine",
      description: "Transactional point-of-sale platform built for real-world retail and restaurant workflows.",
      language: "PHP",
      languageColor: "#777BB4",
      stars: 52,
      url: "https://github.com/ImSyrp/pos-engine",
      tags: ["laravel", "pos", "mysql"]
    },
    {
      name: "geoseed",
      description: "Deterministic QA synthetic data engine with real geographic coherence and Docker API.",
      language: "Python",
      languageColor: "#3776AB",
      stars: 32,
      url: "https://github.com/ImSyrp/geoseed",
      tags: ["qa", "testing", "fastapi"]
    }
  ]
};

// ../packages/core/src/renderers/types.ts
function pickFonts(fontStyle) {
  if (fontStyle === "sans") {
    return { heading: FONT_SANS, body: FONT_SANS, mono: FONT_MONO };
  }
  if (fontStyle === "mixed") {
    return { heading: FONT_SANS, body: FONT_SANS, mono: FONT_MONO };
  }
  return { heading: FONT_MONO, body: FONT_MONO, mono: FONT_MONO };
}
function getModeTokens(theme, mode) {
  return mode === "dark" ? theme.dark : theme.light;
}

// ../packages/core/src/renderers/code-card.ts
var LANG_BADGE = {
  ts: { label: "TS", color: "#3178C6" },
  python: { label: "PY", color: "#3776AB" },
  go: { label: "GO", color: "#00ADD8" },
  rust: { label: "RS", color: "#EA580C" },
  json: { label: "{}", color: "#F59E0B" }
};
function buildCodeLines(block) {
  const name = truncateText(block.symbolName || "profile", 24);
  const entries = block.entries.slice(0, 8);
  const lines = [];
  if (block.language === "json") {
    lines.push([{ cls: "punc", text: "{" }]);
    entries.forEach((e, i) => {
      const comma = i < entries.length - 1 ? "," : "";
      lines.push([
        { cls: "prop", text: `  "${escapeXml(truncateText(e.key, 20))}"` },
        { cls: "punc", text: ": " },
        { cls: "str", text: `"${escapeXml(truncateText(e.value, 54))}"` },
        { cls: "punc", text: comma }
      ]);
    });
    lines.push([{ cls: "punc", text: "}" }]);
    return lines;
  }
  if (block.language === "python") {
    lines.push([
      { cls: "var", text: escapeXml(name) },
      { cls: "punc", text: " = {" }
    ]);
    for (const e of entries) {
      lines.push([
        { cls: "str", text: `    "${escapeXml(truncateText(e.key, 20))}"` },
        { cls: "punc", text: ": " },
        { cls: "str", text: `"${escapeXml(truncateText(e.value, 52))}"` },
        { cls: "punc", text: "," }
      ]);
    }
    lines.push([{ cls: "punc", text: "}" }]);
    return lines;
  }
  if (block.language === "go") {
    lines.push([
      { cls: "kw", text: "var " },
      { cls: "var", text: escapeXml(name) },
      { cls: "punc", text: " = " },
      { cls: "kw2", text: "map[string]string" },
      { cls: "punc", text: "{" }
    ]);
    for (const e of entries) {
      lines.push([
        { cls: "str", text: `  "${escapeXml(truncateText(e.key, 20))}"` },
        { cls: "punc", text: ": " },
        { cls: "str", text: `"${escapeXml(truncateText(e.value, 52))}"` },
        { cls: "punc", text: "," }
      ]);
    }
    lines.push([{ cls: "punc", text: "}" }]);
    return lines;
  }
  if (block.language === "rust") {
    lines.push([
      { cls: "kw", text: "let " },
      { cls: "var", text: escapeXml(name) },
      { cls: "punc", text: " = " },
      { cls: "kw2", text: "Profile" },
      { cls: "punc", text: " {" }
    ]);
    for (const e of entries) {
      lines.push([
        { cls: "prop", text: `  ${escapeXml(truncateText(e.key, 20))}` },
        { cls: "punc", text: ": " },
        { cls: "str", text: `"${escapeXml(truncateText(e.value, 52))}"` },
        { cls: "punc", text: "," }
      ]);
    }
    lines.push([{ cls: "punc", text: "};" }]);
    return lines;
  }
  lines.push([
    { cls: "kw", text: "export const " },
    { cls: "var", text: escapeXml(name) },
    { cls: "punc", text: " = {" }
  ]);
  for (const e of entries) {
    lines.push([
      { cls: "prop", text: `  ${escapeXml(truncateText(e.key, 20))}` },
      { cls: "punc", text: ": " },
      { cls: "str", text: `"${escapeXml(truncateText(e.value, 52))}"` },
      { cls: "punc", text: "," }
    ]);
  }
  lines.push([
    { cls: "punc", text: "} " },
    { cls: "kw2", text: "as const" },
    { cls: "punc", text: ";" }
  ]);
  return lines;
}
function renderOne(block, ctx, mode) {
  const t = getModeTokens(ctx.theme, mode);
  const fonts = pickFonts(ctx.theme.fontStyle);
  const anim = ctx.theme.animations;
  const rx = ctx.theme.radiusPx;
  const idEqA = defsId(block.id, mode, "eqA");
  const idEqB = defsId(block.id, mode, "eqB");
  const idAccent = defsId(block.id, mode, "tab");
  const badge = LANG_BADGE[block.language];
  const codeLines = buildCodeLines(block);
  const height = 112 + codeLines.length * 24;
  const tabsMarkup = block.tabs.slice(0, 3).map((tab, idx) => {
    const x = 82 + idx * 156;
    const active = idx === 0;
    return `<rect x="${x}" y="0" width="154" height="36" fill="${active ? t.bg : t.surfaceAlt}"/>
  ${active ? `<rect x="${x}" y="0" width="154" height="2" fill="url(#${idAccent})"/>` : ""}
  <rect x="${x + 12}" y="11" width="18" height="14" rx="3" fill="${active ? badge.color : t.border}"/>
  <text x="${x + 21}" y="21" text-anchor="middle" font-family="${fonts.mono}" font-size="8" font-weight="800" fill="#ffffff">${badge.label}</text>
  <text x="${x + 36}" y="22" font-family="${fonts.mono}" font-size="11.5" font-weight="${active ? "600" : "500"}" fill="${active ? t.text : t.textMuted}">${escapeXml(truncateText(tab, 15))}</text>`;
  }).join("\n  ");
  const lineMarkup = codeLines.map((tokens, i) => {
    const y = 68 + i * 24;
    const spans = tokens.map((tok) => `<tspan class="${tok.cls}">${tok.text}</tspan>`).join("");
    return `<text x="42" y="${y}" text-anchor="end" font-family="${fonts.mono}" font-size="12" fill="${t.textMuted}">${i + 1}</text>
  <text x="64" y="${y}" font-family="${fonts.mono}" font-size="13">${spans}</text>`;
  }).join("\n  ");
  const statusY = height - 34;
  const eqMarkup = [0, 1, 2, 3].map((i) => {
    const h = i % 2 === 0 ? 12 : 9;
    const cls = anim ? ` class="${i % 2 === 0 ? idEqA : idEqB}"` : "";
    return `<rect x="${30 + i * 5}" y="${statusY + 11}" width="3" height="${h}" rx="1.2" fill="${t.accent}" style="transform-origin: ${31.5 + i * 5}px ${statusY + 23}px;"${cls}/>`;
  }).join("\n  ");
  const defs = `    <linearGradient id="${idAccent}" x1="0" y1="0" x2="154" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}"/>
      <stop offset="100%" stop-color="${t.accentSecondary}"/>
    </linearGradient>`;
  const style = [
    `.kw { fill: ${t.syntax.keyword}; }`,
    `.kw2 { fill: ${t.syntax.keywordAlt}; }`,
    `.var { fill: ${t.syntax.variable}; }`,
    `.prop { fill: ${t.syntax.property}; }`,
    `.str { fill: ${t.syntax.string}; }`,
    `.punc { fill: ${t.syntax.punctuation}; }`,
    anim ? `@keyframes ${idEqA}-kf { 0%, 100% { transform: scaleY(0.35); } 50% { transform: scaleY(1); } }
@keyframes ${idEqB}-kf { 0%, 100% { transform: scaleY(0.95); } 50% { transform: scaleY(0.3); } }
.${idEqA} { animation: ${idEqA}-kf 1.05s ease-in-out infinite; }
.${idEqB} { animation: ${idEqB}-kf 0.9s ease-in-out infinite; }` : "",
    reducedMotionCss(anim)
  ].filter(Boolean).join("\n");
  const body = `  <rect x="1" y="1" width="898" height="${height - 2}" rx="${rx}" fill="${t.bg}" stroke="${t.border}" stroke-width="1.5"/>
  <path d="M2 ${rx + 1} A${rx} ${rx} 0 0 1 ${rx + 1} 2 H${899 - rx} A${rx} ${rx} 0 0 1 898 ${rx + 1} V36 H2 Z" fill="${t.surfaceAlt}"/>
  <circle cx="24" cy="18" r="5.5" fill="#ef4444"/>
  <circle cx="42" cy="18" r="5.5" fill="#f59e0b"/>
  <circle cx="60" cy="18" r="5.5" fill="#10b981"/>
  ${tabsMarkup}
  <line x1="2" y1="36" x2="898" y2="36" stroke="${t.border}" stroke-width="1"/>
  ${lineMarkup}
  <line x1="2" y1="${statusY}" x2="898" y2="${statusY}" stroke="${t.border}" stroke-width="1"/>
  <rect x="2" y="${statusY + 1}" width="896" height="31" rx="${Math.max(4, rx - 4)}" fill="${t.surfaceAlt}"/>
  ${eqMarkup}
  <text x="58" y="${statusY + 21}" font-family="${fonts.mono}" font-size="11.5" font-weight="600" fill="${t.accent}">${escapeXml(truncateText(block.vibeLabel || "NOW PLAYING", 24))}</text>
  <text x="200" y="${statusY + 21}" font-family="${fonts.mono}" font-size="11.5" fill="${t.textMuted}">${escapeXml(truncateText(block.vibeValue || "Lo-fi beats to ship to", 52))}</text>
  <text x="876" y="${statusY + 21}" text-anchor="end" font-family="${fonts.mono}" font-size="11" fill="${t.textMuted}">${block.language.toUpperCase()} \xB7 UTF-8</text>`;
  return svgDoc({ width: 900, height, title: block.tabs[0] || "Code Card", defs, style, body });
}
function renderCodeCard(block, ctx) {
  const height = 112 + (Math.min(8, block.entries.length) + 2) * 24;
  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height,
      dark: renderOne(block, ctx, "dark"),
      light: renderOne(block, ctx, "light"),
      alt: block.tabs[0] || "Code Card"
    }
  ];
}

// ../packages/core/src/icons/dividers.ts
var DIVIDER_ICON_IDS = [
  "code",
  "layers",
  "chart",
  "gamepad",
  "rocket",
  "terminal",
  "star",
  "book",
  "heart",
  "bolt"
];
var DIVIDER_ICONS = {
  code: (p, s) => `<path d="M5 3.5L1.5 7 5 10.5M9 3.5L12.5 7 9 10.5" stroke="${p}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/><line x1="7.8" y1="2.5" x2="6.2" y2="11.5" stroke="${s}" stroke-width="1.25" stroke-linecap="round"/>`,
  layers: (p, s) => `<path d="M7 1.6 L12.6 4.5 L7 7.4 L1.4 4.5 Z" stroke="${p}" stroke-width="1.35" stroke-linejoin="round"/><path d="M1.4 7.4 L7 10.3 L12.6 7.4" stroke="${s}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M1.4 10.1 L7 13 L12.6 10.1" stroke="${p}" stroke-opacity="0.75" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`,
  chart: (p, s) => `<rect x="1.5" y="7.8" width="2.6" height="4.8" rx="1" fill="${s}" fill-opacity="0.85"/><rect x="5.7" y="4.8" width="2.6" height="7.8" rx="1" fill="${p}"/><rect x="9.9" y="1.8" width="2.6" height="10.8" rx="1" fill="${s}"/>`,
  gamepad: (p, s) => `<rect x="0.8" y="3" width="12.4" height="8" rx="4" stroke="${p}" stroke-width="1.35"/><path d="M4.2 5.4 V8.6 M2.6 7 H5.8" stroke="${s}" stroke-width="1.3" stroke-linecap="round"/><circle cx="9.2" cy="6" r="0.9" fill="${p}"/><circle cx="10.8" cy="7.8" r="0.9" fill="${s}"/>`,
  rocket: (p, s) => `<path d="M7 1.4C9.2 3.2 9.8 6.4 9.2 9.6H4.8C4.2 6.4 4.8 3.2 7 1.4Z" stroke="${p}" stroke-width="1.3" stroke-linejoin="round"/><circle cx="7" cy="5.5" r="1.2" fill="${s}"/><path d="M5.2 9.8L7 12.8L8.8 9.8" stroke="${s}" stroke-width="1.25" stroke-linecap="round"/>`,
  terminal: (p, s) => `<rect x="1" y="2" width="12" height="10" rx="2" stroke="${p}" stroke-width="1.3"/><path d="M3.5 5.2L5.5 7 3.5 8.8" stroke="${s}" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/><line x1="7" y1="8.8" x2="10.2" y2="8.8" stroke="${p}" stroke-width="1.25" stroke-linecap="round"/>`,
  star: (p, s) => `<polygon points="7,1.4 8.7,5 12.6,5.5 9.8,8.2 10.5,12.1 7,10.2 3.5,12.1 4.2,8.2 1.4,5.5 5.3,5" stroke="${p}" stroke-width="1.25" stroke-linejoin="round" fill="${s}" fill-opacity="0.25"/>`,
  book: (p, s) => `<path d="M7 3.2C5.2 2.2 2.8 2.4 1.5 3.4V11.2C2.8 10.2 5.2 10 7 11C8.8 10 11.2 10.2 12.5 11.2V3.4C11.2 2.4 8.8 2.2 7 3.2Z" stroke="${p}" stroke-width="1.25" stroke-linejoin="round"/><line x1="7" y1="3.2" x2="7" y2="11" stroke="${s}" stroke-width="1.2"/>`,
  heart: (p, s) => `<path d="M7 12L2.2 7.2A2.9 2.9 0 0 1 6.3 3.1L7 3.8L7.7 3.1A2.9 2.9 0 0 1 11.8 7.2L7 12Z" stroke="${p}" stroke-width="1.3" stroke-linejoin="round" fill="${s}" fill-opacity="0.3"/>`,
  bolt: (p, s) => `<polygon points="8,1.2 2.6,7.8 6.8,7.8 6,12.8 11.4,6.2 7.2,6.2" stroke="${p}" stroke-width="1.25" stroke-linejoin="round" fill="${s}" fill-opacity="0.35"/>`
};
function getDividerIconSvg(id, primary, secondary) {
  return DIVIDER_ICONS[id](primary, secondary);
}

// ../packages/core/src/renderers/divider.ts
function renderPillIcon(block, ctx, mode) {
  const t = getModeTokens(ctx.theme, mode);
  const fonts = pickFonts(ctx.theme.fontStyle);
  const anim = ctx.theme.animations;
  const label = truncateText((block.label || "SECTION").toUpperCase(), 26);
  const w = Math.max(176, Math.min(340, label.length * 10 + 78));
  const pillLeft = 450 - w / 2;
  const pillRight = 450 + w / 2;
  const leftEnd = pillLeft - 14;
  const rightStart = pillRight + 14;
  const span = leftEnd - 16;
  const idL1 = defsId(block.id, mode, "wl1");
  const idL2 = defsId(block.id, mode, "wl2");
  const idR1 = defsId(block.id, mode, "wr1");
  const idR2 = defsId(block.id, mode, "wr2");
  const idStroke = defsId(block.id, mode, "ps");
  const idPulse = defsId(block.id, mode, "np");
  const defs = `    <linearGradient id="${idL1}" x1="16" y1="0" x2="${leftEnd}" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0"/>
      <stop offset="55%" stop-color="${t.accent}" stop-opacity="0.62"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0.95"/>
    </linearGradient>
    <linearGradient id="${idL2}" x1="16" y1="0" x2="${leftEnd}" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accentSecondary}" stop-opacity="0"/>
      <stop offset="65%" stop-color="${t.accentSecondary}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${t.accentSecondary}" stop-opacity="0.6"/>
    </linearGradient>
    <linearGradient id="${idR1}" x1="${rightStart}" y1="0" x2="884" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0.95"/>
      <stop offset="45%" stop-color="${t.accent}" stop-opacity="0.62"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${idR2}" x1="${rightStart}" y1="0" x2="884" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accentSecondary}" stop-opacity="0.6"/>
      <stop offset="40%" stop-color="${t.accentSecondary}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${t.accentSecondary}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${idStroke}" x1="${pillLeft}" y1="7" x2="${pillRight}" y2="37" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}"/>
      <stop offset="50%" stop-color="${t.accentSecondary}"/>
      <stop offset="100%" stop-color="${t.accent}"/>
    </linearGradient>`;
  const style = [
    anim ? `@keyframes ${idPulse}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
.${idPulse} { animation: ${idPulse}-kf 2.4s ease-in-out infinite; }` : "",
    reducedMotionCss(anim)
  ].filter(Boolean).join("\n");
  const body = `  <path d="M 16 22 Q ${16 + span / 4} 11, ${16 + span / 2} 22 T ${leftEnd} 22" stroke="url(#${idL1})" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M 16 22 Q ${16 + span / 4} 33, ${16 + span / 2} 22 T ${leftEnd} 22" stroke="url(#${idL2})" stroke-width="1.05" stroke-linecap="round"/>
  <line x1="${leftEnd + 4}" y1="22" x2="${pillLeft}" y2="22" stroke="${t.accent}" stroke-opacity="0.55" stroke-width="1.15" stroke-linecap="round"/>
  <circle cx="${leftEnd}" cy="22" r="2.6" fill="${t.accent}"${anim ? ` class="${idPulse}"` : ""}/>
  <rect x="${pillLeft}" y="7" width="${w}" height="30" rx="15" fill="${t.surface}" stroke="url(#${idStroke})" stroke-opacity="0.7" stroke-width="1.2"/>
  <g transform="translate(${pillLeft + 16}, 15)">${getDividerIconSvg(block.icon, t.accent, t.accentSecondary)}</g>
  <text x="454" y="26" text-anchor="middle" font-family="${fonts.mono}" font-size="11.5" font-weight="700" letter-spacing="0.14em" fill="${t.text}">${escapeXml(label)}</text>
  <circle cx="${pillRight - 18}" cy="22" r="2.2" fill="${t.accentSecondary}"/>
  <line x1="${pillRight}" y1="22" x2="${rightStart - 4}" y2="22" stroke="${t.accent}" stroke-opacity="0.55" stroke-width="1.15" stroke-linecap="round"/>
  <circle cx="${rightStart}" cy="22" r="2.6" fill="${t.accent}"${anim ? ` class="${idPulse}"` : ""}/>
  <path d="M ${rightStart} 22 Q ${rightStart + span / 4} 33, ${rightStart + span / 2} 22 T 884 22" stroke="url(#${idR1})" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M ${rightStart} 22 Q ${rightStart + span / 4} 11, ${rightStart + span / 2} 22 T 884 22" stroke="url(#${idR2})" stroke-width="1.05" stroke-linecap="round"/>`;
  return svgDoc({ width: 900, height: 44, title: block.label || "Divider", defs, style, body });
}
function renderMinimalWave(block, ctx, mode) {
  const t = getModeTokens(ctx.theme, mode);
  const idGrad = defsId(block.id, mode, "mw");
  const defs = `    <linearGradient id="${idGrad}" x1="20" y1="0" x2="880" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0"/>
      <stop offset="30%" stop-color="${t.accent}" stop-opacity="0.7"/>
      <stop offset="50%" stop-color="${t.accentSecondary}" stop-opacity="0.9"/>
      <stop offset="70%" stop-color="${t.accent}" stop-opacity="0.7"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0"/>
    </linearGradient>`;
  const body = `  <path d="M20 22 Q160 8, 300 22 T580 22 T880 22" stroke="url(#${idGrad})" stroke-width="2" stroke-linecap="round"/>
  <circle cx="450" cy="22" r="3.5" fill="${t.accent}"/>`;
  return svgDoc({ width: 900, height: 44, defs, body });
}
function renderTerminalPath(block, ctx, mode) {
  const t = getModeTokens(ctx.theme, mode);
  const fonts = pickFonts(ctx.theme.fontStyle);
  const raw = truncateText(block.label || "section", 28).toLowerCase().replace(/\s+/g, "-");
  const body = `  <line x1="16" y1="22" x2="884" y2="22" stroke="${t.border}" stroke-dasharray="4 4"/>
  <rect x="28" y="9" width="${Math.max(120, raw.length * 8 + 46)}" height="26" rx="6" fill="${t.surface}" stroke="${t.border}"/>
  <text x="44" y="26" font-family="${fonts.mono}" font-size="12" font-weight="700" fill="${t.accent}">~/</text>
  <text x="61" y="26" font-family="${fonts.mono}" font-size="12" font-weight="600" fill="${t.text}">${escapeXml(raw)}</text>`;
  return svgDoc({ width: 900, height: 44, title: raw, body });
}
function renderAnimatedGradient(block, ctx, mode) {
  const t = getModeTokens(ctx.theme, mode);
  const anim = ctx.theme.animations;
  const idGrad = defsId(block.id, mode, "ag");
  const idMove = defsId(block.id, mode, "mv");
  const idClip = defsId(block.id, mode, "cp");
  const defs = `    <linearGradient id="${idGrad}" x1="0" y1="0" x2="900" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0.1"/>
      <stop offset="35%" stop-color="${t.accent}"/>
      <stop offset="65%" stop-color="${t.accentSecondary}"/>
      <stop offset="100%" stop-color="${t.accentSecondary}" stop-opacity="0.1"/>
    </linearGradient>
    <clipPath id="${idClip}"><rect x="16" y="20" width="868" height="4" rx="2"/></clipPath>`;
  const style = [
    anim ? `@keyframes ${idMove}-kf { 0% { transform: translateX(-220px); } 50% { transform: translateX(220px); } 100% { transform: translateX(-220px); } }
.${idMove} { animation: ${idMove}-kf 5s ease-in-out infinite; }` : "",
    reducedMotionCss(anim)
  ].filter(Boolean).join("\n");
  const body = `  <rect x="16" y="20" width="868" height="4" rx="2" fill="${t.border}" fill-opacity="0.5"/>
  <g clip-path="url(#${idClip})">
    <rect x="-200" y="20" width="1300" height="4" fill="url(#${idGrad})"${anim ? ` class="${idMove}"` : ""}/>
  </g>`;
  return svgDoc({ width: 900, height: 44, defs, style, body });
}
function renderCliCommand(block, ctx, mode) {
  const t = getModeTokens(ctx.theme, mode);
  const fonts = pickFonts(ctx.theme.fontStyle);
  const raw = truncateText((block.label || "whoami").replace(/^\$\s*/, ""), 48);
  const parts = raw.split(/\s+/);
  const spans = parts.map((tok, i) => {
    const fill = tok.startsWith("-") ? t.accentSecondary : i === 0 ? t.text : t.textMuted;
    const weight = i === 0 ? "700" : "600";
    return `<tspan fill="${fill}" font-weight="${weight}">${escapeXml(tok)}</tspan>`;
  }).join(" ");
  const pillW = Math.min(860, Math.max(170, raw.length * 8.4 + 54));
  const body = `  <line x1="16" y1="22" x2="884" y2="22" stroke="${t.border}" stroke-opacity="0.8" stroke-width="1"/>
  <rect x="16" y="7" width="${pillW}" height="30" rx="8" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
  <text x="30" y="26" font-family="${fonts.mono}" font-size="13" font-weight="800" fill="${t.accent}">$</text>
  <text x="48" y="26" font-family="${fonts.mono}" font-size="13">${spans}</text>`;
  return svgDoc({ width: 900, height: 44, title: raw, body });
}
function renderDivider(block, ctx) {
  const render = (mode) => {
    switch (block.variant) {
      case "minimal-wave":
        return renderMinimalWave(block, ctx, mode);
      case "terminal-path":
        return renderTerminalPath(block, ctx, mode);
      case "animated-gradient":
        return renderAnimatedGradient(block, ctx, mode);
      case "cli-command":
        return renderCliCommand(block, ctx, mode);
      default:
        return renderPillIcon(block, ctx, mode);
    }
  };
  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height: 44,
      dark: render("dark"),
      light: render("light"),
      alt: block.label || ""
    }
  ];
}

// ../packages/core/src/renderers/emblem.ts
function renderOne2(block, ctx, mode) {
  const t = getModeTokens(ctx.theme, mode);
  const fonts = pickFonts(ctx.theme.fontStyle);
  const anim = ctx.theme.animations;
  const emblem = renderEmblemGroup(block.emblemId, {
    tokens: t,
    mode,
    blockId: block.id,
    animations: anim,
    customEmblems: ctx.customEmblems
  });
  const style = [emblem.css, reducedMotionCss(anim)].filter(Boolean).join("\n");
  const body = `  <rect x="1" y="1" width="898" height="178" rx="${ctx.theme.radiusPx}" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
  <g transform="translate(32, 16)">${emblem.markup}</g>
  <text x="224" y="80" font-family="${fonts.heading}" font-size="26" font-weight="800" fill="${t.text}">${escapeXml(truncateText(block.caption || "Custom Emblem", 36))}</text>
  <text x="224" y="110" font-family="${fonts.body}" font-size="14" fill="${t.textMuted}">${escapeXml(truncateText(block.subcaption || "Pure vector pixel-art rendered directly in SVG", 64))}</text>`;
  return svgDoc({ width: 900, height: 180, title: block.caption || "Emblem", style, body });
}
function renderEmblemBlock(block, ctx) {
  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height: 180,
      dark: renderOne2(block, ctx, "dark"),
      light: renderOne2(block, ctx, "light"),
      alt: block.caption || "Custom Emblem"
    }
  ];
}

// ../packages/core/src/renderers/featured-projects.ts
function resolveItems(block, ctx) {
  const limit = Math.max(2, Math.min(4, block.maxItems));
  if (block.source === "github-auto" && ctx.metrics.featuredRepos.length > 0) {
    return ctx.metrics.featuredRepos.slice(0, limit).map((repo) => ({
      name: repo.name,
      description: repo.description || "Open-source repository on GitHub.",
      language: repo.language || "Code",
      languageColor: repo.languageColor,
      stars: repo.stars,
      tags: repo.tags.slice(0, 3),
      url: repo.url
    }));
  }
  return block.items.slice(0, limit);
}
function renderCard(blockId, index, item, ctx, mode) {
  const t = getModeTokens(ctx.theme, mode);
  const fonts = pickFonts(ctx.theme.fontStyle);
  const rx = ctx.theme.radiusPx;
  const idGlow = defsId(`${blockId}-p${index + 1}`, mode, "accent");
  const langColor = getLanguageColor(item.language, item.languageColor);
  const descLines = wrapLines(item.description || "Open-source project.", 52, 2);
  const badgeText = item.status ? truncateText(item.status, 14) : item.stars !== void 0 ? `\u2605 ${formatCompactNumber(item.stars)}` : "";
  let tagX = 20;
  const tagsMarkup = item.tags.slice(0, 3).map((tag) => {
    const clean = truncateText(tag, 14);
    const w = Math.max(42, clean.length * 6.8 + 16);
    if (tagX + w > 420) return "";
    const out = `<rect x="${tagX}" y="94" width="${w}" height="19" rx="9.5" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
  <text x="${tagX + w / 2}" y="106.5" text-anchor="middle" font-family="${fonts.mono}" font-size="9.5" fill="${t.textMuted}">${escapeXml(clean)}</text>`;
    tagX += w + 6;
    return out;
  }).join("\n  ");
  const defs = `    <linearGradient id="${idGlow}" x1="0" y1="0" x2="440" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}"/>
      <stop offset="100%" stop-color="${t.accentSecondary}"/>
    </linearGradient>`;
  const body = `  <rect x="1" y="1" width="438" height="146" rx="${rx}" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
  <rect x="18" y="1" width="84" height="3" rx="1.5" fill="url(#${idGlow})"/>
  <text x="20" y="34" font-family="${fonts.heading}" font-size="16" font-weight="700" fill="${t.text}">${escapeXml(truncateText(item.name, 26))}</text>
  ${badgeText ? `<rect x="${420 - Math.max(52, badgeText.length * 7 + 16)}" y="17" width="${Math.max(52, badgeText.length * 7 + 16)}" height="22" rx="11" fill="${t.badgeBg}"/>
  <text x="${420 - Math.max(52, badgeText.length * 7 + 16) / 2}" y="31.5" text-anchor="middle" font-family="${fonts.mono}" font-size="10.5" font-weight="700" fill="${t.badgeText}">${escapeXml(badgeText)}</text>` : ""}
  ${descLines.map(
    (line, i) => `<text x="20" y="${58 + i * 17}" font-family="${fonts.body}" font-size="12.5" fill="${t.textMuted}">${escapeXml(line)}</text>`
  ).join("\n  ")}
  ${tagsMarkup}
  <circle cx="25" cy="129" r="4.5" fill="${langColor}"/>
  <text x="36" y="133" font-family="${fonts.mono}" font-size="11" font-weight="600" fill="${t.text}">${escapeXml(truncateText(item.language || "Code", 20))}</text>
  <text x="420" y="133" text-anchor="end" font-family="${fonts.mono}" font-size="11" font-weight="600" fill="${t.accent}">View repo \u2192</text>`;
  return svgDoc({
    width: 440,
    height: 148,
    title: item.name,
    defs,
    style: reducedMotionCss(ctx.theme.animations),
    body
  });
}
function renderFeaturedProjects(block, ctx) {
  const items = resolveItems(block, ctx);
  return items.map((item, idx) => ({
    assetKey: `${block.id}-item-${idx + 1}`,
    filenameBase: `${block.id}-item-${idx + 1}`,
    width: 440,
    height: 148,
    dark: renderCard(block.id, idx, item, ctx, "dark"),
    light: renderCard(block.id, idx, item, ctx, "light"),
    alt: `${item.name} \u2014 ${item.description || item.language}`,
    href: sanitizeUrl(item.url) ?? void 0
  }));
}

// ../packages/core/src/renderers/github-stats.ts
function renderOne3(block, ctx, mode) {
  const t = getModeTokens(ctx.theme, mode);
  const fonts = pickFonts(ctx.theme.fontStyle);
  const anim = ctx.theme.animations;
  const rx = ctx.theme.radiusPx;
  const m = ctx.metrics;
  const height = block.showLanguages ? 205 : 132;
  const kpis = [
    { label: "PUBLIC REPOS", val: formatCompactNumber(m.publicRepos), accent: false },
    { label: "TOTAL STARS", val: formatCompactNumber(m.totalStars), accent: true },
    { label: "FOLLOWERS", val: formatCompactNumber(m.followers), accent: false },
    {
      label: "CONTRIBUTIONS",
      val: m.totalContributions > 0 ? formatCompactNumber(m.totalContributions) : "\u2014",
      accent: true
    }
  ];
  const kpiSvg = kpis.map((item, idx) => {
    const x = 24 + idx * 218;
    return `<rect x="${x}" y="52" width="200" height="58" rx="9" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
  <text x="${x + 14}" y="72" font-family="${fonts.mono}" font-size="10.5" font-weight="700" letter-spacing="0.08em" fill="${t.textMuted}">${item.label}</text>
  ${item.accent ? `<circle cx="${x + 184}" cy="67" r="3" fill="${t.accent}"/>` : ""}
  <text x="${x + 14}" y="99" font-family="${fonts.heading}" font-size="22" font-weight="800" fill="${item.accent ? t.accent : t.text}">${escapeXml(item.val)}</text>`;
  }).join("\n  ");
  let langMarkup = "";
  const idBarClip = defsId(block.id, mode, "lang-clip");
  let defs = "";
  if (block.showLanguages) {
    const langs = m.topLanguages.slice(0, 6);
    const barW = 852;
    let barX = 24;
    const segs = langs.map((lang, i) => {
      const w = i === langs.length - 1 ? Math.max(0, 876 - barX) : Math.max(6, Math.round(lang.pct / 100 * barW));
      const seg = `<rect x="${barX}" y="140" width="${w}" height="12" fill="${lang.color}"/>`;
      barX += w;
      return seg;
    });
    const legend = langs.map((lang, i) => {
      const lx = 24 + i * 144;
      return `<circle cx="${lx + 5}" cy="176" r="4.5" fill="${lang.color}"/>
  <text x="${lx + 15}" y="180" font-family="${fonts.mono}" font-size="11" font-weight="600" fill="${t.textMuted}">${escapeXml(truncateText(lang.name, 11))} ${lang.pct}%</text>`;
    }).join("\n  ");
    defs = `    <clipPath id="${idBarClip}"><rect x="24" y="140" width="${barW}" height="12" rx="6"/></clipPath>`;
    langMarkup = `<text x="24" y="132" font-family="${fonts.mono}" font-size="10.5" font-weight="700" letter-spacing="0.08em" fill="${t.textMuted}">TOP LANGUAGES</text>
  <rect x="24" y="140" width="${barW}" height="12" rx="6" fill="${t.surfaceAlt}"/>
  ${langs.length > 0 ? `<g clip-path="url(#${idBarClip})">${segs.join("")}</g>` : ""}
  ${legend}`;
  }
  const body = `  <rect x="1" y="1" width="898" height="${height - 2}" rx="${rx}" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
  <rect x="24" y="17" width="10" height="10" rx="2" fill="${t.accent}"/>
  <text x="42" y="26" font-family="${fonts.mono}" font-size="12" font-weight="700" letter-spacing="0.08em" fill="${t.accent}">${escapeXml(truncateText((block.heading || "GITHUB ANALYTICS").toUpperCase(), 38))}</text>
  <text x="876" y="26" text-anchor="end" font-family="${fonts.mono}" font-size="11" font-weight="600" fill="${t.textMuted}">@${escapeXml(truncateText(m.username || "developer", 24))}</text>
  <line x1="24" y1="39" x2="876" y2="39" stroke="${t.border}" stroke-width="1"/>
  ${kpiSvg}
  ${langMarkup}`;
  return svgDoc({
    width: 900,
    height,
    title: block.heading || "GitHub Analytics",
    defs,
    style: reducedMotionCss(anim),
    body
  });
}
function renderGitHubStats(block, ctx) {
  const height = block.showLanguages ? 205 : 132;
  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height,
      dark: renderOne3(block, ctx, "dark"),
      light: renderOne3(block, ctx, "light"),
      alt: `${ctx.metrics.username} GitHub Analytics`
    }
  ];
}

// ../packages/core/src/themes/presets.ts
var THEME_PRESET_IDS = [
  "emerald-terminal",
  "volcano-obsidian",
  "tokyo-night",
  "catppuccin",
  "dracula",
  "nord",
  "minimal-ink",
  "sunset-synth",
  "city-pop"
];
var THEME_PRESETS = {
  "emerald-terminal": {
    id: "emerald-terminal",
    name: "Emerald Terminal",
    description: "Deep zinc obsidian paired with crisp terminal green",
    dark: {
      bg: "#09090b",
      bgAlt: "#0b2a18",
      surface: "#0d1117",
      surfaceAlt: "#18181b",
      border: "#27272a",
      text: "#f4f4f5",
      textMuted: "#a1a1aa",
      accent: "#4ade80",
      accentSecondary: "#38bdf8",
      badgeBg: "#14532d",
      badgeText: "#dcfce7",
      syntax: {
        keyword: "#569cd6",
        keywordAlt: "#c586c0",
        variable: "#4fc1ff",
        property: "#9cdcfe",
        string: "#ce9178",
        comment: "#6a9955",
        punctuation: "#d4d4d4"
      }
    },
    light: {
      bg: "#ffffff",
      bgAlt: "#ecfdf5",
      surface: "#f8fafc",
      surfaceAlt: "#f1f5f9",
      border: "#d4d4d8",
      text: "#09090b",
      textMuted: "#52525b",
      accent: "#15803d",
      accentSecondary: "#0284c7",
      badgeBg: "#dcfce7",
      badgeText: "#14532d",
      syntax: {
        keyword: "#0550ae",
        keywordAlt: "#8250df",
        variable: "#0969da",
        property: "#0a3069",
        string: "#9a3412",
        comment: "#166534",
        punctuation: "#3f3f46"
      }
    }
  },
  "volcano-obsidian": {
    id: "volcano-obsidian",
    name: "Volcano Obsidian",
    description: "Warm charcoal surfaces ignited with molten amber and ember",
    dark: {
      bg: "#0c0a09",
      bgAlt: "#29150b",
      surface: "#141110",
      surfaceAlt: "#1c1917",
      border: "#292524",
      text: "#fafaf9",
      textMuted: "#a8a29e",
      accent: "#f97316",
      accentSecondary: "#fbbf24",
      badgeBg: "#431407",
      badgeText: "#ffedd5",
      syntax: {
        keyword: "#fb923c",
        keywordAlt: "#f43f5e",
        variable: "#fbbf24",
        property: "#fdba74",
        string: "#86efac",
        comment: "#78716c",
        punctuation: "#d6d3d1"
      }
    },
    light: {
      bg: "#fffaf5",
      bgAlt: "#ffedd5",
      surface: "#ffffff",
      surfaceAlt: "#f5f5f4",
      border: "#d6d3d1",
      text: "#1c1917",
      textMuted: "#57534e",
      accent: "#c2410c",
      accentSecondary: "#b45309",
      badgeBg: "#ffedd5",
      badgeText: "#7c2d12",
      syntax: {
        keyword: "#c2410c",
        keywordAlt: "#be123c",
        variable: "#b45309",
        property: "#7c2d12",
        string: "#15803d",
        comment: "#78716c",
        punctuation: "#44403c"
      }
    }
  },
  "tokyo-night": {
    id: "tokyo-night",
    name: "Tokyo Night",
    description: "Midnight indigo with electric cyan and violet accents",
    dark: {
      bg: "#1a1b26",
      bgAlt: "#24283b",
      surface: "#16161e",
      surfaceAlt: "#24283b",
      border: "#3b4261",
      text: "#c0caf5",
      textMuted: "#8892b0",
      accent: "#7aa2f7",
      accentSecondary: "#bb9af7",
      badgeBg: "#283457",
      badgeText: "#c0caf5",
      syntax: {
        keyword: "#bb9af7",
        keywordAlt: "#f7768e",
        variable: "#7dcfff",
        property: "#7aa2f7",
        string: "#9ece6a",
        comment: "#565f89",
        punctuation: "#a9b1d6"
      }
    },
    light: {
      bg: "#f5f6fa",
      bgAlt: "#e4e8f5",
      surface: "#ffffff",
      surfaceAlt: "#ebeef5",
      border: "#cbd2e6",
      text: "#1f2335",
      textMuted: "#565f89",
      accent: "#2e5cb8",
      accentSecondary: "#7847bd",
      badgeBg: "#dfe6fa",
      badgeText: "#1e3a8a",
      syntax: {
        keyword: "#7847bd",
        keywordAlt: "#c53b53",
        variable: "#0f6b8a",
        property: "#2e5cb8",
        string: "#3e7330",
        comment: "#6c769b",
        punctuation: "#343b58"
      }
    }
  },
  catppuccin: {
    id: "catppuccin",
    name: "Catppuccin",
    description: "Soothing pastel Mocha dark and crisp Latte light palettes",
    dark: {
      bg: "#1e1e2e",
      bgAlt: "#313244",
      surface: "#181825",
      surfaceAlt: "#292c3c",
      border: "#45475a",
      text: "#cdd6f4",
      textMuted: "#a6adc8",
      accent: "#cba6f7",
      accentSecondary: "#89dceb",
      badgeBg: "#313244",
      badgeText: "#f5c2e7",
      syntax: {
        keyword: "#cba6f7",
        keywordAlt: "#f38ba8",
        variable: "#89b4fa",
        property: "#89dceb",
        string: "#a6e3a1",
        comment: "#6c7086",
        punctuation: "#bac2de"
      }
    },
    light: {
      bg: "#eff1f5",
      bgAlt: "#e6e9ef",
      surface: "#ffffff",
      surfaceAlt: "#dce0e8",
      border: "#bcc0cc",
      text: "#4c4f69",
      textMuted: "#6c6f85",
      accent: "#8839ef",
      accentSecondary: "#04a5e5",
      badgeBg: "#e4d4fc",
      badgeText: "#4c1d95",
      syntax: {
        keyword: "#8839ef",
        keywordAlt: "#d20f39",
        variable: "#1e66f5",
        property: "#0477a8",
        string: "#40a02b",
        comment: "#7c7f93",
        punctuation: "#5c5f77"
      }
    }
  },
  dracula: {
    id: "dracula",
    name: "Dracula",
    description: "High-contrast vampire purple with mint and pink highlights",
    dark: {
      bg: "#21222c",
      bgAlt: "#282a36",
      surface: "#191a21",
      surfaceAlt: "#282a36",
      border: "#44475a",
      text: "#f8f8f2",
      textMuted: "#a6adc8",
      accent: "#bd93f9",
      accentSecondary: "#50fa7b",
      badgeBg: "#3b2d54",
      badgeText: "#f8f8f2",
      syntax: {
        keyword: "#ff79c6",
        keywordAlt: "#bd93f9",
        variable: "#8be9fd",
        property: "#50fa7b",
        string: "#f1fa8c",
        comment: "#6272a4",
        punctuation: "#f8f8f2"
      }
    },
    light: {
      bg: "#faf8ff",
      bgAlt: "#efe9fb",
      surface: "#ffffff",
      surfaceAlt: "#f3f1f9",
      border: "#d1cbe0",
      text: "#282a36",
      textMuted: "#5b5e73",
      accent: "#6d28d9",
      accentSecondary: "#15803d",
      badgeBg: "#ede9fe",
      badgeText: "#4c1d95",
      syntax: {
        keyword: "#be185d",
        keywordAlt: "#6d28d9",
        variable: "#0369a1",
        property: "#15803d",
        string: "#92400e",
        comment: "#6272a4",
        punctuation: "#3f3f46"
      }
    }
  },
  nord: {
    id: "nord",
    name: "Nord",
    description: "Arctic slate blue-gray balanced with frosted cyan tones",
    dark: {
      bg: "#242933",
      bgAlt: "#2e3440",
      surface: "#1f242d",
      surfaceAlt: "#3b4252",
      border: "#434c5e",
      text: "#eceff4",
      textMuted: "#aeb8c9",
      accent: "#88c0d0",
      accentSecondary: "#81a1c1",
      badgeBg: "#3b4252",
      badgeText: "#d8dee9",
      syntax: {
        keyword: "#81a1c1",
        keywordAlt: "#b48ead",
        variable: "#88c0d0",
        property: "#8fbcbb",
        string: "#a3be8c",
        comment: "#6b768c",
        punctuation: "#d8dee9"
      }
    },
    light: {
      bg: "#f8fafc",
      bgAlt: "#e5e9f0",
      surface: "#ffffff",
      surfaceAlt: "#edf1f7",
      border: "#c7d0dd",
      text: "#2e3440",
      textMuted: "#4c566a",
      accent: "#2c6e91",
      accentSecondary: "#4c6788",
      badgeBg: "#e2ebf2",
      badgeText: "#1e3a4c",
      syntax: {
        keyword: "#3a5882",
        keywordAlt: "#824d7a",
        variable: "#1f6f8b",
        property: "#2f6d6c",
        string: "#4d7337",
        comment: "#647086",
        punctuation: "#434c5e"
      }
    }
  },
  "minimal-ink": {
    id: "minimal-ink",
    name: "Minimal Ink",
    description: "Swiss monochrome editorial styling with restrained contrast",
    dark: {
      bg: "#0a0a0a",
      bgAlt: "#171717",
      surface: "#111111",
      surfaceAlt: "#1f1f1f",
      border: "#2e2e2e",
      text: "#fafafa",
      textMuted: "#a3a3a3",
      accent: "#e5e5e5",
      accentSecondary: "#737373",
      badgeBg: "#262626",
      badgeText: "#f5f5f5",
      syntax: {
        keyword: "#f5f5f5",
        keywordAlt: "#d4d4d4",
        variable: "#a3a3a3",
        property: "#e5e5e5",
        string: "#c4c4c4",
        comment: "#737373",
        punctuation: "#a3a3a3"
      }
    },
    light: {
      bg: "#ffffff",
      bgAlt: "#f4f4f5",
      surface: "#fafafa",
      surfaceAlt: "#f4f4f5",
      border: "#d4d4d8",
      text: "#09090b",
      textMuted: "#52525b",
      accent: "#18181b",
      accentSecondary: "#52525b",
      badgeBg: "#e4e4e7",
      badgeText: "#09090b",
      syntax: {
        keyword: "#09090b",
        keywordAlt: "#3f3f46",
        variable: "#27272a",
        property: "#18181b",
        string: "#52525b",
        comment: "#71717a",
        punctuation: "#3f3f46"
      }
    }
  },
  "sunset-synth": {
    id: "sunset-synth",
    name: "Sunset Synth",
    description: "Twilight plum paired with coral rose and golden aura",
    dark: {
      bg: "#130d1e",
      bgAlt: "#2e1330",
      surface: "#1a1127",
      surfaceAlt: "#261836",
      border: "#442b5c",
      text: "#fdf2f8",
      textMuted: "#c4b5d0",
      accent: "#fb7185",
      accentSecondary: "#fbbf24",
      badgeBg: "#4c1d43",
      badgeText: "#fce7f3",
      syntax: {
        keyword: "#f472b6",
        keywordAlt: "#c084fc",
        variable: "#38bdf8",
        property: "#fda4af",
        string: "#fcd34d",
        comment: "#8b73a3",
        punctuation: "#e9d5ff"
      }
    },
    light: {
      bg: "#fff7fb",
      bgAlt: "#fce7f3",
      surface: "#ffffff",
      surfaceAlt: "#f8eef7",
      border: "#e5cde0",
      text: "#2e1033",
      textMuted: "#6b4d73",
      accent: "#be123c",
      accentSecondary: "#b45309",
      badgeBg: "#fce7f3",
      badgeText: "#831843",
      syntax: {
        keyword: "#be185d",
        keywordAlt: "#7e22ce",
        variable: "#0369a1",
        property: "#9f1239",
        string: "#b45309",
        comment: "#7d5f86",
        punctuation: "#4a2e52"
      }
    }
  },
  "city-pop": {
    id: "city-pop",
    name: "City-Pop Pastel",
    description: "Retro midnight indigo paired with coral pink, lavender, and mint",
    dark: {
      bg: "#13131a",
      bgAlt: "#1f1d2e",
      surface: "#191923",
      surfaceAlt: "#232232",
      border: "#343446",
      text: "#f0e6f0",
      textMuted: "#9f9db5",
      accent: "#f78ca0",
      accentSecondary: "#76d8d2",
      badgeBg: "#2d243b",
      badgeText: "#f7c5d1",
      syntax: {
        keyword: "#c7a4f5",
        keywordAlt: "#f78ca0",
        variable: "#76d8d2",
        property: "#f3d29b",
        string: "#9de4d1",
        comment: "#7a7894",
        punctuation: "#c8c4dc"
      }
    },
    light: {
      bg: "#fbf9ff",
      bgAlt: "#f3ecff",
      surface: "#ffffff",
      surfaceAlt: "#f5effa",
      border: "#d9cfe8",
      text: "#1e1b2e",
      textMuted: "#5b5573",
      accent: "#c83b65",
      accentSecondary: "#0f766e",
      badgeBg: "#fce7f0",
      badgeText: "#881337",
      syntax: {
        keyword: "#6d28d9",
        keywordAlt: "#be185d",
        variable: "#0f766e",
        property: "#b45309",
        string: "#047857",
        comment: "#726b8c",
        punctuation: "#3b3554"
      }
    }
  }
};

// ../packages/core/src/themes/resolve.ts
function parseHexRgb(hex) {
  const clean = hex.replace("#", "");
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return [r, g, b];
}
function toHexRgb(r, g, b) {
  const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));
  return `#${clamp(r).toString(16).padStart(2, "0")}${clamp(g).toString(16).padStart(2, "0")}${clamp(b).toString(16).padStart(2, "0")}`;
}
function relativeLuminance(hex) {
  const [r, g, b] = parseHexRgb(hex);
  const linear = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}
function darkenForLightSurface(hex, maxLuminance = 0.3) {
  if (relativeLuminance(hex) <= maxLuminance) return hex;
  let [r, g, b] = parseHexRgb(hex);
  for (let i = 0; i < 16; i++) {
    r *= 0.85;
    g *= 0.85;
    b *= 0.85;
    const candidate = toHexRgb(r, g, b);
    if (relativeLuminance(candidate) <= maxLuminance) return candidate;
  }
  return toHexRgb(r, g, b);
}
var RADIUS_MAP = {
  sharp: 4,
  rounded: 14,
  pill: 20
};
function resolveTheme(theme) {
  const preset = THEME_PRESETS[theme.preset];
  const dark = {
    ...preset.dark,
    syntax: { ...preset.dark.syntax }
  };
  const light = {
    ...preset.light,
    syntax: { ...preset.light.syntax }
  };
  if (theme.accentOverride) {
    dark.accent = theme.accentOverride;
    light.accent = darkenForLightSurface(theme.accentOverride);
  }
  return {
    presetId: preset.id,
    dark,
    light,
    radiusPx: RADIUS_MAP[theme.radius],
    animations: theme.animations,
    fontStyle: theme.fontStyle
  };
}

// ../packages/core/src/renderers/hero.ts
function resolveHeroTokens(block, ctx, mode) {
  const base = getModeTokens(ctx.theme, mode);
  const tokens = { ...base, syntax: { ...base.syntax } };
  if (block.accentOverride) {
    tokens.accent = mode === "light" ? darkenForLightSurface(block.accentOverride) : block.accentOverride;
  }
  if (block.secondaryOverride) {
    tokens.accentSecondary = mode === "light" ? darkenForLightSurface(block.secondaryOverride) : block.secondaryOverride;
  }
  return tokens;
}
function resolvePattern(block, variantDefault) {
  if (!block.pattern || block.pattern === "auto") return variantDefault;
  return block.pattern;
}
function resolveEffectiveVisual(block, variantDefault) {
  if (!block.visualMode || block.visualMode === "auto") return variantDefault;
  return block.visualMode;
}
function renderBackdropPattern(patternId, pattern, width, height, rx, t, mode) {
  if (pattern === "none") return { def: "", rect: "" };
  let def = "";
  if (pattern === "dots") {
    def = `<pattern id="${patternId}" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="${t.border}" opacity="${mode === "dark" ? "0.72" : "0.62"}"/>
    </pattern>`;
  } else if (pattern === "grid") {
    def = `<pattern id="${patternId}" width="28" height="28" patternUnits="userSpaceOnUse">
      <path d="M 28 0 L 0 0 0 28" fill="none" stroke="${t.border}" stroke-width="0.9" stroke-opacity="${mode === "dark" ? "0.52" : "0.45"}"/>
    </pattern>`;
  } else {
    def = `<pattern id="${patternId}" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="16" stroke="${t.border}" stroke-width="1" stroke-opacity="${mode === "dark" ? "0.42" : "0.35"}"/>
    </pattern>`;
  }
  return {
    def,
    rect: `<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="${rx}" fill="url(#${patternId})"/>`
  };
}
function renderRolePills(pills, xStart, y, maxRight, accent, badgeBg, badgeText, mono) {
  let x = xStart;
  const out = [];
  for (const pill of pills.slice(0, 4)) {
    const label = truncateText(pill, 20);
    const width = Math.max(58, label.length * 7.2 + 22);
    if (x + width > maxRight) break;
    out.push(
      `<rect x="${x}" y="${y}" width="${width}" height="24" rx="12" fill="${badgeBg}" stroke="${accent}" stroke-opacity="0.45" stroke-width="1"/><text x="${x + width / 2}" y="${y + 15.5}" text-anchor="middle" font-family="${mono}" font-size="10.5" font-weight="600" fill="${badgeText}">${escapeXml(label)}</text>`
    );
    x += width + 8;
  }
  return out.join("\n  ");
}
function renderDitherPortraitMarkup(pixels, x, y, cellSize, ramp) {
  const rects = [];
  for (let row = 0; row < 32; row++) {
    let col = 0;
    while (col < 32) {
      const ch = pixels[row * 32 + col] ?? "0";
      let span = 1;
      while (col + span < 32 && pixels[row * 32 + col + span] === ch) {
        span += 1;
      }
      const tone = Number(ch);
      const fill = ramp[tone === 1 ? 1 : tone === 2 ? 2 : tone === 3 ? 3 : 0];
      if (tone > 0) {
        rects.push(
          `<rect x="${x + col * cellSize}" y="${y + row * cellSize}" width="${span * cellSize}" height="${cellSize}" fill="${fill}"/>`
        );
      }
      col += span;
    }
  }
  return rects.join("\n      ");
}
function renderTaglineMarkup(options) {
  const lines = options.block.taglines.map((line) => line.trim()).filter(Boolean).slice(0, 3);
  const fallback = options.block.subtitle || "Shipping clean systems & open-source tools";
  const items = lines.length > 0 ? lines : [fallback];
  const anchorAttr = options.textAnchor ? ` text-anchor="${options.textAnchor}"` : "";
  const prefix = options.prefix ?? "";
  const cursor = options.showCursor ? `<tspan${options.anim && options.cursorClass ? ` class="${options.cursorClass}"` : ""}>_</tspan>` : "";
  if (items.length <= 1 || !options.anim) {
    return {
      markup: `<text x="${options.x}" y="${options.y}"${anchorAttr} class="${options.className}">${escapeXml(`${prefix}${truncateText(items[0] ?? "", options.maxChars)}`)}${cursor}</text>`,
      css: ""
    };
  }
  const count = items.length;
  const cycleSec = count * 3.6;
  const holdEnd = Number((1 / count * 100 - 4).toFixed(1));
  const fadeOut = Number((1 / count * 100).toFixed(1));
  const kfName = `${options.idBase}-tag-kf`;
  const css = `@keyframes ${kfName} { 0%, ${Math.max(4, holdEnd)}% { opacity: 1; } ${fadeOut}%, 100% { opacity: 0; } }
.${options.idBase}-tag { opacity: 0; animation: ${kfName} ${cycleSec.toFixed(1)}s ease-in-out infinite; }`;
  const markup = items.map((item, idx) => {
    const delay = (idx * 3.6).toFixed(1);
    return `<text x="${options.x}" y="${options.y}"${anchorAttr} class="${options.className} ${options.idBase}-tag" style="animation-delay:${delay}s">${escapeXml(`${prefix}${truncateText(item, options.maxChars)}`)}${cursor}</text>`;
  }).join("\n  ");
  return { markup, css };
}
function renderPortraitFrame(options) {
  const { block, x, y, size, clipId, t, mono } = options;
  const ramp = [t.bg, t.border, t.accentSecondary, t.accent];
  const inner = block.portrait ? renderDitherPortraitMarkup(block.portrait.pixels, x, y, size / 32, ramp) : `<circle cx="${x + size / 2}" cy="${y + size * 0.42}" r="${size * 0.2}" fill="${t.accent}" fill-opacity="0.28" stroke="${t.accent}" stroke-width="1.5"/>
      <path d="M${x + size * 0.22} ${y + size * 0.86} C${x + size * 0.22} ${y + size * 0.64} ${x + size * 0.78} ${y + size * 0.64} ${x + size * 0.78} ${y + size * 0.86}" fill="${t.accentSecondary}" fill-opacity="0.32" stroke="${t.accentSecondary}" stroke-width="1.5"/>
      <text x="${x + size / 2}" y="${y + size * 0.94}" text-anchor="middle" font-family="${mono}" font-size="9" fill="${t.textMuted}">${escapeXml(truncateText(block.title, 16))}</text>`;
  return {
    def: `<clipPath id="${clipId}"><rect x="${x}" y="${y}" width="${size}" height="${size}" rx="10"/></clipPath>`,
    markup: `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="10" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1.2"/>
    <g clip-path="url(#${clipId})">
      ${inner}
    </g>`
  };
}
function renderCodeCardSlot(options) {
  const { block, x, y, width, height, t, mono, anim, pulseClass, floatClass } = options;
  const header = truncateText(block.windowTitle || "status.ts", 22);
  const content = `<rect x="0" y="0" width="${width}" height="${height}" rx="12" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
    <text x="16" y="28" font-family="${mono}" font-size="11" fill="${t.syntax.comment}">// ${escapeXml(header)}</text>
    <text x="16" y="54" font-family="${mono}" font-size="12" fill="${t.syntax.keyword}">const</text>
    <text x="58" y="54" font-family="${mono}" font-size="12" fill="${t.syntax.variable}">mode</text>
    <text x="95" y="54" font-family="${mono}" font-size="12" fill="${t.syntax.punctuation}">=</text>
    <text x="110" y="54" font-family="${mono}" font-size="12" fill="${t.syntax.string}">&quot;shipping&quot;</text>
    <text x="16" y="78" font-family="${mono}" font-size="12" fill="${t.syntax.keyword}">const</text>
    <text x="58" y="78" font-family="${mono}" font-size="12" fill="${t.syntax.variable}">base</text>
    <text x="95" y="78" font-family="${mono}" font-size="12" fill="${t.syntax.punctuation}">=</text>
    <text x="110" y="78" font-family="${mono}" font-size="12" fill="${t.accent}">&quot;${escapeXml(truncateText(block.location || "earth", 11))}&quot;</text>
    <circle cx="24" cy="${height - 24}" r="4" fill="${t.accent}"${anim ? ` class="${pulseClass}"` : ""}/>
    <text x="36" y="${height - 20}" font-family="${mono}" font-size="11" fill="${t.textMuted}">${escapeXml(truncateText(block.statusBadge || "Online", 22))}</text>`;
  return floatClass && anim ? `<g transform="translate(${x}, ${y})"><g class="${floatClass}">${content}</g></g>` : `<g transform="translate(${x}, ${y})">${content}</g>`;
}
function renderVisualSlot(options) {
  const { visual, block, ctx, mode, t, mono, x, y, size, anim, floatClass, pulseClass } = options;
  if (visual === "none") return { def: "", css: "", markup: "" };
  if (visual === "portrait") {
    const clipId = defsId(block.id, mode, "slot-pclip");
    const p = renderPortraitFrame({ block, x, y, size, clipId, t, mono });
    return { def: p.def, css: "", markup: p.markup };
  }
  if (visual === "emblem") {
    const emblem = renderEmblemGroup(block.emblemId || "volcano", {
      tokens: t,
      mode,
      blockId: `${block.id}-emb`,
      animations: anim,
      customEmblems: ctx.customEmblems
    });
    if (!emblem) return { def: "", css: "", markup: "" };
    const scale = Number((size / 156).toFixed(3));
    return {
      def: "",
      css: emblem.css,
      markup: `<g transform="translate(${x}, ${y}) scale(${scale})"><g${anim ? ` class="${floatClass}"` : ""}>${emblem.markup}</g></g>`
    };
  }
  return {
    def: "",
    css: "",
    markup: renderCodeCardSlot({
      block,
      x,
      y: y + Math.max(0, Math.round((size - (options.cardHeight ?? 132)) / 2)),
      width: options.cardWidth ?? 212,
      height: options.cardHeight ?? 132,
      t,
      mono,
      anim,
      pulseClass,
      floatClass
    })
  };
}
function renderTerminalDev(block, ctx, mode) {
  const t = resolveHeroTokens(block, ctx, mode);
  const fonts = pickFonts(ctx.theme.fontStyle);
  const anim = ctx.theme.animations;
  const rx = ctx.theme.radiusPx;
  const showGlow = block.showGlow !== false;
  const showBorder = block.showBorder !== false;
  const visual = resolveEffectiveVisual(block, block.emblemId ? "emblem" : "code-card");
  const isLeft = block.visualPosition === "left" && visual !== "none";
  const textX = isLeft ? visual === "code-card" ? 276 : 232 : 36;
  const maxPillRight = isLeft ? 868 : visual === "code-card" ? 634 : visual === "none" ? 868 : 684;
  const idBg = defsId(block.id, mode, "bg");
  const idGlow = defsId(block.id, mode, "glow");
  const idGrid = defsId(block.id, mode, "grid");
  const idFloat = defsId(block.id, mode, "float");
  const idPulse = defsId(block.id, mode, "pulse");
  const idBlink = defsId(block.id, mode, "blink");
  const pat = renderBackdropPattern(idGrid, resolvePattern(block, "dots"), 900, 210, rx, t, mode);
  const slot = renderVisualSlot({
    visual,
    block,
    ctx,
    mode,
    t,
    mono: fonts.mono,
    x: isLeft ? 34 : visual === "code-card" ? 654 : 706,
    y: 30,
    size: 150,
    cardWidth: 212,
    cardHeight: 132,
    anim,
    floatClass: idFloat,
    pulseClass: idPulse
  });
  const tagline = renderTaglineMarkup({
    block,
    x: textX,
    y: 138,
    maxChars: visual === "none" ? 76 : 56,
    className: "prompt",
    prefix: "> ",
    showCursor: true,
    cursorClass: idBlink,
    anim,
    idBase: defsId(block.id, mode, "t")
  });
  const pills = renderRolePills(
    block.rolePills,
    textX,
    152,
    maxPillRight,
    t.accent,
    t.badgeBg,
    t.badgeText,
    fonts.mono
  );
  const style = [
    `.greet { font: 600 13.5px ${fonts.mono}; fill: ${t.textMuted}; }`,
    `.title { font: 800 42px ${fonts.heading}; fill: ${t.text}; letter-spacing: -0.025em; }`,
    `.prompt { font: 700 13.5px ${fonts.mono}; fill: ${t.accent}; }`,
    anim ? `@keyframes ${idFloat}-kf { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-6px); } }
@keyframes ${idPulse}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
@keyframes ${idBlink}-kf { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
.${idFloat} { animation: ${idFloat}-kf 4s ease-in-out infinite; }
.${idPulse} { animation: ${idPulse}-kf 2.2s ease-in-out infinite; }
.${idBlink} { animation: ${idBlink}-kf 1.1s steps(1, end) infinite; }` : "",
    tagline.css,
    reducedMotionCss(anim),
    slot.css
  ].filter(Boolean).join("\n");
  const defs = [
    `<linearGradient id="${idBg}" x1="0" y1="0" x2="900" y2="210" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg}"/>
      <stop offset="60%" stop-color="${t.surface}"/>
      <stop offset="100%" stop-color="${t.bgAlt}"/>
    </linearGradient>`,
    showGlow ? `<radialGradient id="${idGlow}" cx="${isLeft ? "140" : "770"}" cy="40" r="340" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="${mode === "dark" ? "0.24" : "0.16"}"/>
      <stop offset="60%" stop-color="${t.accentSecondary}" stop-opacity="${mode === "dark" ? "0.08" : "0.05"}"/>
      <stop offset="100%" stop-color="${t.bg}" stop-opacity="0"/>
    </radialGradient>` : "",
    pat.def,
    slot.def
  ].filter(Boolean).join("\n    ");
  const statusPill = block.statusBadge ? `<g transform="translate(${textX}, 22)">
    <rect x="0" y="0" width="${Math.max(88, block.statusBadge.length * 7 + 34)}" height="24" rx="12" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
    <circle cx="13" cy="12" r="3.6" fill="${t.accent}"${anim ? ` class="${idPulse}"` : ""}/>
    <text x="24" y="15.5" font-family="${fonts.mono}" font-size="10.5" font-weight="600" fill="${t.text}">${escapeXml(truncateText(block.statusBadge, 24))}</text>
  </g>` : "";
  const body = `  <rect x="1" y="1" width="898" height="208" rx="${rx}" fill="url(#${idBg})"${showBorder ? ` stroke="${t.border}" stroke-width="1.5"` : ""}/>
  ${pat.rect}
  ${showGlow ? `<rect x="1" y="1" width="898" height="208" rx="${rx}" fill="url(#${idGlow})"/>` : ""}
  ${statusPill}
  <text x="${textX}" y="72" class="greet">${escapeXml(truncateText(block.greeting || "Hello world!", 50))}</text>
  <text x="${textX}" y="114" class="title">${escapeXml(truncateText(block.title, visual === "none" ? 30 : 24))}</text>
  ${tagline.markup}
  ${pills}
  ${slot.markup}`;
  return svgDoc({ width: 900, height: 210, title: block.title, defs, style, body });
}
function renderSpotlightGlass(block, ctx, mode) {
  const t = resolveHeroTokens(block, ctx, mode);
  const fonts = pickFonts(ctx.theme.fontStyle);
  const anim = ctx.theme.animations;
  const rx = ctx.theme.radiusPx;
  const showGlow = block.showGlow !== false;
  const showBorder = block.showBorder !== false;
  const visual = resolveEffectiveVisual(
    block,
    block.portrait ? "portrait" : block.emblemId ? "emblem" : "code-card"
  );
  const isLeft = block.visualPosition === "left" && visual !== "none";
  const textX = isLeft ? visual === "code-card" ? 286 : 242 : 44;
  const maxPillRight = isLeft ? 856 : visual === "code-card" ? 626 : visual === "none" ? 856 : 670;
  const idBg = defsId(block.id, mode, "bg");
  const idBar = defsId(block.id, mode, "bar");
  const idPat = defsId(block.id, mode, "pat");
  const idGlow1 = defsId(block.id, mode, "g1");
  const idGlow2 = defsId(block.id, mode, "g2");
  const idFloat = defsId(block.id, mode, "float");
  const idPulse = defsId(block.id, mode, "pulse");
  const idBlink = defsId(block.id, mode, "blink");
  const pat = renderBackdropPattern(idPat, resolvePattern(block, "grid"), 900, 240, rx, t, mode);
  const slot = renderVisualSlot({
    visual,
    block,
    ctx,
    mode,
    t,
    mono: fonts.mono,
    x: isLeft ? 44 : visual === "code-card" ? 644 : 690,
    y: 44,
    size: 152,
    cardWidth: 212,
    cardHeight: 132,
    anim,
    floatClass: idFloat,
    pulseClass: idPulse
  });
  const tagline = renderTaglineMarkup({
    block,
    x: textX,
    y: 162,
    maxChars: visual === "none" ? 74 : 52,
    className: "prompt",
    prefix: "$ ",
    showCursor: true,
    cursorClass: idBlink,
    anim,
    idBase: defsId(block.id, mode, "t")
  });
  const pills = renderRolePills(
    block.rolePills,
    textX,
    182,
    maxPillRight,
    t.accent,
    t.badgeBg,
    t.badgeText,
    fonts.mono
  );
  const defs = [
    `<linearGradient id="${idBg}" x1="0" y1="0" x2="900" y2="240" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg}"/>
      <stop offset="100%" stop-color="${t.bgAlt}"/>
    </linearGradient>`,
    `<linearGradient id="${idBar}" x1="0" y1="0" x2="180" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}"/>
      <stop offset="100%" stop-color="${t.accentSecondary}"/>
    </linearGradient>`,
    showGlow ? `<radialGradient id="${idGlow1}" cx="${isLeft ? "180" : "740"}" cy="48" r="290" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="${mode === "dark" ? "0.32" : "0.2"}"/>
      <stop offset="100%" stop-color="${t.bg}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${idGlow2}" cx="${isLeft ? "760" : "160"}" cy="208" r="250" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accentSecondary}" stop-opacity="${mode === "dark" ? "0.24" : "0.16"}"/>
      <stop offset="100%" stop-color="${t.bg}" stop-opacity="0"/>
    </radialGradient>` : "",
    pat.def,
    slot.def
  ].filter(Boolean).join("\n    ");
  const style = [
    `.title { font: 800 40px ${fonts.heading}; fill: ${t.text}; letter-spacing: -0.025em; }`,
    `.sub { font: 500 14px ${fonts.body}; fill: ${t.textMuted}; }`,
    `.prompt { font: 600 12.5px ${fonts.mono}; fill: ${t.accent}; }`,
    anim ? `@keyframes ${idFloat}-kf { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-5px); } }
@keyframes ${idPulse}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
@keyframes ${idBlink}-kf { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
.${idFloat} { animation: ${idFloat}-kf 4.2s ease-in-out infinite; }
.${idPulse} { animation: ${idPulse}-kf 2.2s ease-in-out infinite; }
.${idBlink} { animation: ${idBlink}-kf 1.1s steps(1, end) infinite; }` : "",
    tagline.css,
    reducedMotionCss(anim),
    slot.css
  ].filter(Boolean).join("\n");
  const statusW = Math.max(88, (block.statusBadge || "Online").length * 7 + 34);
  const locText = truncateText(block.location || "", 22);
  const locChip = locText ? `<rect x="${textX + statusW + 8}" y="38" width="${Math.max(66, locText.length * 6.8 + 20)}" height="22" rx="11" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
  <text x="${textX + statusW + 8 + Math.max(66, locText.length * 6.8 + 20) / 2}" y="52.5" text-anchor="middle" font-family="${fonts.mono}" font-size="10" font-weight="600" fill="${t.textMuted}">${escapeXml(locText)}</text>` : "";
  const body = `  <rect x="1" y="1" width="898" height="238" rx="${rx}" fill="url(#${idBg})"${showBorder ? ` stroke="${t.border}" stroke-width="1.5"` : ""}/>
  ${pat.rect}
  ${showGlow ? `<rect x="1" y="1" width="898" height="238" rx="${rx}" fill="url(#${idGlow1})"/>
  <rect x="1" y="1" width="898" height="238" rx="${rx}" fill="url(#${idGlow2})"/>` : ""}
  <rect x="18" y="18" width="864" height="204" rx="${Math.max(8, rx - 2)}" fill="${t.surface}" fill-opacity="${mode === "dark" ? "0.78" : "0.86"}" stroke="${t.border}" stroke-opacity="0.85" stroke-width="1"/>
  <rect x="${textX}" y="38" width="${statusW}" height="22" rx="11" fill="${t.surfaceAlt}" stroke="${t.accent}" stroke-opacity="0.45" stroke-width="1"/>
  <circle cx="${textX + 12}" cy="49" r="3.5" fill="${t.accent}"${anim ? ` class="${idPulse}"` : ""}/>
  <text x="${textX + 22}" y="52.5" font-family="${fonts.mono}" font-size="10" font-weight="700" fill="${t.text}">${escapeXml(truncateText(block.statusBadge || "Online", 22))}</text>
  ${locChip}
  <text x="${textX}" y="106" class="title">${escapeXml(truncateText(block.title, visual === "none" ? 30 : 24))}</text>
  <rect x="${textX}" y="116" width="132" height="3.5" rx="2" fill="url(#${idBar})"/>
  <text x="${textX}" y="139" class="sub">${escapeXml(truncateText(block.subtitle || block.greeting || "", visual === "none" ? 76 : 54))}</text>
  ${tagline.markup}
  ${pills}
  ${slot.markup}`;
  return svgDoc({ width: 900, height: 240, title: block.title, defs, style, body });
}
function renderAuroraWave(block, ctx, mode) {
  const t = resolveHeroTokens(block, ctx, mode);
  const fonts = pickFonts(ctx.theme.fontStyle);
  const anim = ctx.theme.animations;
  const rx = ctx.theme.radiusPx;
  const showGlow = block.showGlow !== false;
  const showBorder = block.showBorder !== false;
  const visual = resolveEffectiveVisual(block, "none");
  const isLeft = block.visualPosition === "left" && visual !== "none";
  const hasVisual = visual !== "none";
  const textX = isLeft ? visual === "code-card" ? 286 : 238 : hasVisual ? 42 : 450;
  const anchor = hasVisual ? "start" : "middle";
  const idBg = defsId(block.id, mode, "bg");
  const idWave1 = defsId(block.id, mode, "wave1");
  const idWave2 = defsId(block.id, mode, "wave2");
  const idClip = defsId(block.id, mode, "clip");
  const idPat = defsId(block.id, mode, "pat");
  const idDrift = defsId(block.id, mode, "drift");
  const idFloat = defsId(block.id, mode, "float");
  const idPulse = defsId(block.id, mode, "pulse");
  const pat = renderBackdropPattern(idPat, resolvePattern(block, "none"), 900, 230, rx, t, mode);
  const slot = renderVisualSlot({
    visual,
    block,
    ctx,
    mode,
    t,
    mono: fonts.mono,
    x: isLeft ? 40 : visual === "code-card" ? 648 : 700,
    y: 40,
    size: 150,
    cardWidth: 212,
    cardHeight: 132,
    anim,
    floatClass: idFloat,
    pulseClass: idPulse
  });
  const tagline = renderTaglineMarkup({
    block,
    x: textX,
    y: 136,
    maxChars: hasVisual ? 54 : 72,
    className: "sub",
    anim,
    idBase: defsId(block.id, mode, "t"),
    textAnchor: anchor
  });
  const defs = [
    `<linearGradient id="${idBg}" x1="0" y1="0" x2="900" y2="230" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg}"/>
      <stop offset="50%" stop-color="${t.bgAlt}"/>
      <stop offset="100%" stop-color="${t.surface}"/>
    </linearGradient>
    <linearGradient id="${idWave1}" x1="0" y1="120" x2="900" y2="220" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="${mode === "dark" ? "0.32" : "0.2"}"/>
      <stop offset="100%" stop-color="${t.accentSecondary}" stop-opacity="${mode === "dark" ? "0.18" : "0.12"}"/>
    </linearGradient>
    <linearGradient id="${idWave2}" x1="900" y1="110" x2="0" y2="230" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accentSecondary}" stop-opacity="${mode === "dark" ? "0.26" : "0.16"}"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="${mode === "dark" ? "0.1" : "0.07"}"/>
    </linearGradient>
    <clipPath id="${idClip}"><rect x="1" y="1" width="898" height="228" rx="${rx}"/></clipPath>`,
    pat.def,
    slot.def
  ].filter(Boolean).join("\n    ");
  const style = [
    `.sub { font: 500 15px ${fonts.body}; fill: ${t.textMuted}; }`,
    anim ? `@keyframes ${idDrift}-kf { 0%, 100% { transform: translateX(0px); } 50% { transform: translateX(-28px); } }
@keyframes ${idFloat}-kf { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-5px); } }
@keyframes ${idPulse}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
.${idDrift} { animation: ${idDrift}-kf 9s ease-in-out infinite; }
.${idDrift}-b { animation: ${idDrift}-kf 12s ease-in-out infinite reverse; }
.${idFloat} { animation: ${idFloat}-kf 4.2s ease-in-out infinite; }
.${idPulse} { animation: ${idPulse}-kf 2.2s ease-in-out infinite; }` : "",
    tagline.css,
    reducedMotionCss(anim),
    slot.css
  ].filter(Boolean).join("\n");
  const pillStartX = hasVisual ? textX : 0;
  const pillMaxRight = isLeft ? 856 : visual === "code-card" ? 626 : hasVisual ? 676 : 820;
  const pills = renderRolePills(
    block.rolePills,
    pillStartX,
    hasVisual ? 162 : 0,
    pillMaxRight,
    t.accent,
    t.badgeBg,
    t.badgeText,
    fonts.mono
  );
  const pillCountWidth = block.rolePills.slice(0, 4).reduce((acc, p) => acc + Math.max(58, truncateText(p, 20).length * 7.2 + 22) + 8, -8);
  const body = `  <rect x="1" y="1" width="898" height="228" rx="${rx}" fill="url(#${idBg})"${showBorder ? ` stroke="${t.border}" stroke-width="1.5"` : ""}/>
  ${pat.rect}
  <g clip-path="url(#${idClip})">
    <path${anim ? ` class="${idDrift}"` : ""} d="M-40 165 C140 115, 320 205, 520 150 C700 102, 820 185, 960 140 L960 240 L-40 240 Z" fill="url(#${idWave1})"/>
    <path${anim ? ` class="${idDrift}-b"` : ""} d="M-40 182 C160 132, 340 215, 560 168 C730 130, 840 198, 960 164 L960 240 L-40 240 Z" fill="url(#${idWave2})"/>
    ${showGlow ? `<circle cx="150" cy="48" r="120" fill="${t.accent}" fill-opacity="${mode === "dark" ? "0.09" : "0.06"}"/>
    <circle cx="760" cy="60" r="150" fill="${t.accentSecondary}" fill-opacity="${mode === "dark" ? "0.1" : "0.06"}"/>` : ""}
  </g>
  <text x="${textX}" y="54" text-anchor="${anchor}" font-family="${fonts.mono}" font-size="11.5" font-weight="700" letter-spacing="0.16em" fill="${t.accent}">${escapeXml(truncateText((block.greeting || "WELCOME").toUpperCase(), 38))}</text>
  <text x="${textX}" y="106" text-anchor="${anchor}" font-family="${fonts.heading}" font-size="${hasVisual ? "40" : "44"}" font-weight="800" letter-spacing="-0.03em" fill="${t.text}">${escapeXml(truncateText(block.title, hasVisual ? 24 : 28))}</text>
  ${tagline.markup}
  ${hasVisual ? pills : pillCountWidth > 0 ? `<g transform="translate(${Math.max(24, Math.round(450 - Math.min(pillCountWidth, 820) / 2))}, 162)">${pills}</g>` : ""}
  ${slot.markup}
  ${showBorder ? `<rect x="1" y="1" width="898" height="228" rx="${rx}" stroke="${t.border}" stroke-width="1.5"/>` : ""}`;
  return svgDoc({ width: 900, height: 230, title: block.title, defs, style, body });
}
function renderCyberGrid(block, ctx, mode) {
  const t = resolveHeroTokens(block, ctx, mode);
  const fonts = pickFonts(ctx.theme.fontStyle);
  const anim = ctx.theme.animations;
  const rx = ctx.theme.radiusPx;
  const showGlow = block.showGlow !== false;
  const showBorder = block.showBorder !== false;
  const visual = resolveEffectiveVisual(block, "none");
  const isLeft = block.visualPosition === "left" && visual !== "none";
  const textX = isLeft ? visual === "code-card" ? 286 : 238 : 44;
  const maxPillRight = isLeft ? 856 : visual === "code-card" ? 626 : visual === "none" ? 856 : 676;
  const idBg = defsId(block.id, mode, "bg");
  const idClip = defsId(block.id, mode, "clip");
  const idPat = defsId(block.id, mode, "pat");
  const idScan = defsId(block.id, mode, "scan");
  const idFloat = defsId(block.id, mode, "float");
  const idPulse = defsId(block.id, mode, "pulse");
  const pat = renderBackdropPattern(idPat, resolvePattern(block, "none"), 900, 220, rx, t, mode);
  const slot = renderVisualSlot({
    visual,
    block,
    ctx,
    mode,
    t,
    mono: fonts.mono,
    x: isLeft ? 40 : visual === "code-card" ? 648 : 700,
    y: 36,
    size: 148,
    cardWidth: 212,
    cardHeight: 132,
    anim,
    floatClass: idFloat,
    pulseClass: idPulse
  });
  const tagline = renderTaglineMarkup({
    block,
    x: textX,
    y: 122,
    maxChars: visual === "none" ? 62 : 48,
    className: "sub",
    anim,
    idBase: defsId(block.id, mode, "t")
  });
  const defs = [
    `<linearGradient id="${idBg}" x1="0" y1="0" x2="0" y2="220" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg}"/>
      <stop offset="100%" stop-color="${t.bgAlt}"/>
    </linearGradient>
    <clipPath id="${idClip}"><rect x="1" y="1" width="898" height="218" rx="${rx}"/></clipPath>`,
    pat.def,
    slot.def
  ].filter(Boolean).join("\n    ");
  const gridLines = [];
  for (let i = 0; i <= 12; i++) {
    const xBottom = -120 + i * 95;
    gridLines.push(
      `<line x1="${450 + (i - 6) * 28}" y1="126" x2="${xBottom}" y2="220" stroke="${t.accent}" stroke-opacity="${mode === "dark" ? "0.26" : "0.18"}" stroke-width="1"/>`
    );
  }
  for (let y = 136; y <= 216; y += 16) {
    gridLines.push(
      `<line x1="0" y1="${y}" x2="900" y2="${y}" stroke="${t.accentSecondary}" stroke-opacity="${mode === "dark" ? "0.22" : "0.16"}" stroke-width="1"/>`
    );
  }
  const style = [
    `.sub { font: 600 13.5px ${fonts.mono}; fill: ${t.accent}; }`,
    anim ? `@keyframes ${idScan}-kf { 0% { transform: translateY(-20px); opacity: 0; } 20% { opacity: 0.45; } 80% { opacity: 0.45; } 100% { transform: translateY(240px); opacity: 0; } }
@keyframes ${idFloat}-kf { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-5px); } }
@keyframes ${idPulse}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
.${idScan} { animation: ${idScan}-kf 4.8s linear infinite; }
.${idFloat} { animation: ${idFloat}-kf 4s ease-in-out infinite; }
.${idPulse} { animation: ${idPulse}-kf 2.2s ease-in-out infinite; }` : "",
    tagline.css,
    reducedMotionCss(anim),
    slot.css
  ].filter(Boolean).join("\n");
  const pills = renderRolePills(
    block.rolePills,
    textX,
    158,
    maxPillRight,
    t.accent,
    t.surfaceAlt,
    t.accent,
    fonts.mono
  );
  const body = `  <rect x="1" y="1" width="898" height="218" rx="${rx}" fill="url(#${idBg})"${showBorder ? ` stroke="${t.border}" stroke-width="1.5"` : ""}/>
  ${pat.rect}
  <g clip-path="url(#${idClip})">
    <line x1="0" y1="126" x2="900" y2="126" stroke="${t.accent}" stroke-opacity="0.55" stroke-width="1.5"/>
    ${gridLines.join("\n    ")}
    ${showGlow && visual === "none" ? `<circle cx="745" cy="96" r="56" fill="${t.accentSecondary}" fill-opacity="${mode === "dark" ? "0.2" : "0.14"}"/>
    <circle cx="745" cy="96" r="40" fill="${t.accent}" fill-opacity="${mode === "dark" ? "0.22" : "0.14"}"/>` : ""}
    ${anim ? `<rect x="0" y="0" width="900" height="3" fill="${t.accent}" class="${idScan}"/>` : ""}
  </g>
  <rect x="${textX}" y="28" width="${Math.max(108, (block.statusBadge || "SYSTEM READY").length * 7.2 + 24)}" height="22" rx="4" fill="${t.badgeBg}" stroke="${t.accent}" stroke-width="1"/>
  <text x="${textX + 12}" y="42.5" font-family="${fonts.mono}" font-size="10.5" font-weight="700" letter-spacing="0.08em" fill="${t.badgeText}">${escapeXml(truncateText((block.statusBadge || "SYSTEM READY").toUpperCase(), 24))}</text>
  <text x="${textX}" y="96" font-family="${fonts.mono}" font-size="${visual === "none" ? "40" : "36"}" font-weight="800" letter-spacing="0.01em" fill="${t.text}">${escapeXml(truncateText(block.title, visual === "none" ? 26 : 22))}</text>
  ${tagline.markup}
  ${pills}
  ${slot.markup}
  ${showBorder ? `<rect x="1" y="1" width="898" height="218" rx="${rx}" stroke="${t.accent}" stroke-opacity="0.35" stroke-width="1.5"/>` : ""}`;
  return svgDoc({ width: 900, height: 220, title: block.title, defs, style, body });
}
function renderMinimalSwiss(block, ctx, mode) {
  const t = resolveHeroTokens(block, ctx, mode);
  const fonts = pickFonts(ctx.theme.fontStyle);
  const anim = ctx.theme.animations;
  const rx = ctx.theme.radiusPx;
  const showBorder = block.showBorder !== false;
  const visual = resolveEffectiveVisual(block, "none");
  const isLeft = block.visualPosition === "left" && visual !== "none";
  const hasVisual = visual !== "none";
  const textX = isLeft ? visual === "code-card" ? 286 : 224 : 62;
  const ruleRight = hasVisual && !isLeft ? visual === "code-card" ? 630 : 690 : 860;
  const idDraw = defsId(block.id, mode, "draw");
  const idPat = defsId(block.id, mode, "pat");
  const idFloat = defsId(block.id, mode, "float");
  const idPulse = defsId(block.id, mode, "pulse");
  const pat = renderBackdropPattern(idPat, resolvePattern(block, "none"), 900, 200, rx, t, mode);
  const slot = renderVisualSlot({
    visual,
    block,
    ctx,
    mode,
    t,
    mono: fonts.mono,
    x: isLeft ? 54 : visual === "code-card" ? 652 : 714,
    y: 28,
    size: 144,
    cardWidth: 212,
    cardHeight: 132,
    anim,
    floatClass: idFloat,
    pulseClass: idPulse
  });
  const tagline = renderTaglineMarkup({
    block,
    x: textX,
    y: 152,
    maxChars: hasVisual ? 52 : 72,
    className: "sub",
    anim,
    idBase: defsId(block.id, mode, "t")
  });
  const style = [
    `.sub { font: 500 14.5px ${fonts.body}; fill: ${t.textMuted}; }`,
    anim ? `@keyframes ${idDraw}-kf { from { stroke-dashoffset: 820; } to { stroke-dashoffset: 0; } }
@keyframes ${idFloat}-kf { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-4px); } }
@keyframes ${idPulse}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
.${idDraw} { stroke-dasharray: 820; animation: ${idDraw}-kf 1.3s ease-out forwards; }
.${idFloat} { animation: ${idFloat}-kf 4.2s ease-in-out infinite; }
.${idPulse} { animation: ${idPulse}-kf 2.2s ease-in-out infinite; }` : "",
    tagline.css,
    reducedMotionCss(anim),
    slot.css
  ].filter(Boolean).join("\n");
  const defs = [pat.def, slot.def].filter(Boolean).join("\n    ");
  const body = `  <rect x="1" y="1" width="898" height="198" rx="${rx}" fill="${t.bg}"${showBorder ? ` stroke="${t.border}" stroke-width="1.5"` : ""}/>
  ${pat.rect}
  <rect x="36" y="34" width="6" height="132" fill="${t.accent}"/>
  <text x="${textX}" y="50" font-family="${fonts.mono}" font-size="11" font-weight="700" letter-spacing="0.18em" fill="${t.textMuted}">${escapeXml(truncateText((block.greeting || "PROFILE").toUpperCase(), 32))}</text>
  <text x="${textX}" y="102" font-family="${fonts.heading}" font-size="${hasVisual ? "40" : "44"}" font-weight="800" letter-spacing="-0.03em" fill="${t.text}">${escapeXml(truncateText(block.title, hasVisual ? 22 : 26))}</text>
  <line x1="${textX}" y1="122" x2="${ruleRight}" y2="122" stroke="${t.border}" stroke-width="1"/>
  <line x1="${textX}" y1="122" x2="${Math.min(ruleRight, textX + 298)}" y2="122" stroke="${t.accent}" stroke-width="2"${anim ? ` class="${idDraw}"` : ""}/>
  ${tagline.markup}
  <text x="${ruleRight}" y="50" text-anchor="end" font-family="${fonts.mono}" font-size="11" font-weight="600" fill="${t.accent}">${escapeXml(truncateText(block.location || "", 26))}</text>
  ${!hasVisual ? `<text x="860" y="152" text-anchor="end" font-family="${fonts.mono}" font-size="11" font-weight="600" fill="${t.textMuted}">${escapeXml(truncateText(block.statusBadge || "", 24))}</text>` : ""}
  ${slot.markup}`;
  return svgDoc({ width: 900, height: 200, title: block.title, defs, style, body });
}
function renderBentoCover(block, ctx, mode) {
  const t = resolveHeroTokens(block, ctx, mode);
  const fonts = pickFonts(ctx.theme.fontStyle);
  const anim = ctx.theme.animations;
  const rx = ctx.theme.radiusPx;
  const showBorder = block.showBorder !== false;
  const visual = resolveEffectiveVisual(block, block.emblemId ? "emblem" : "none");
  const isLeft = block.visualPosition === "left";
  const mainX = isLeft ? 296 : 20;
  const sideX = isLeft ? 20 : 618;
  const cardRx = Math.max(8, rx - 2);
  const idPulse = defsId(block.id, mode, "pulse");
  const idPat = defsId(block.id, mode, "pat");
  const idFloat = defsId(block.id, mode, "float");
  const pat = renderBackdropPattern(idPat, resolvePattern(block, "none"), 900, 240, rx, t, mode);
  const tallVisual = visual === "portrait" || visual === "code-card";
  const slot = visual === "portrait" ? renderVisualSlot({
    visual: "portrait",
    block,
    ctx,
    mode,
    t,
    mono: fonts.mono,
    x: sideX + 42,
    y: 30,
    size: 178,
    anim,
    floatClass: idFloat,
    pulseClass: idPulse
  }) : visual === "code-card" ? renderVisualSlot({
    visual: "code-card",
    block,
    ctx,
    mode,
    t,
    mono: fonts.mono,
    x: sideX + 25,
    y: 54,
    size: 132,
    cardWidth: 212,
    cardHeight: 132,
    anim,
    floatClass: idFloat,
    pulseClass: idPulse
  }) : visual === "emblem" ? renderVisualSlot({
    visual: "emblem",
    block,
    ctx,
    mode,
    t,
    mono: fonts.mono,
    x: sideX + 150,
    y: 134,
    size: 80,
    anim,
    floatClass: idFloat,
    pulseClass: idPulse
  }) : { def: "", css: "", markup: "" };
  const tagline = renderTaglineMarkup({
    block,
    x: mainX + 20,
    y: 160,
    maxChars: 56,
    className: "tag",
    anim,
    idBase: defsId(block.id, mode, "t")
  });
  const style = [
    `.tag { font: 500 12px ${fonts.mono}; fill: ${t.accentSecondary}; }`,
    anim ? `@keyframes ${idPulse}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
@keyframes ${idFloat}-kf { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-4px); } }
.${idPulse} { animation: ${idPulse}-kf 2s ease-in-out infinite; }
.${idFloat} { animation: ${idFloat}-kf 4s ease-in-out infinite; }` : "",
    tagline.css,
    reducedMotionCss(anim),
    slot.css
  ].filter(Boolean).join("\n");
  const defs = [pat.def, slot.def].filter(Boolean).join("\n    ");
  const pills = renderRolePills(
    block.rolePills,
    mainX + 20,
    178,
    mainX + 564,
    t.accent,
    t.badgeBg,
    t.badgeText,
    fonts.mono
  );
  const sideColumn = tallVisual ? `<rect x="${sideX}" y="20" width="262" height="198" rx="${cardRx}" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
  ${slot.markup}` : `<rect x="${sideX}" y="20" width="262" height="92" rx="${cardRx}" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
  <text x="${sideX + 20}" y="46" font-family="${fonts.mono}" font-size="10.5" font-weight="700" letter-spacing="0.1em" fill="${t.textMuted}">STATUS</text>
  <circle cx="${sideX + 27}" cy="74" r="4.5" fill="${t.accent}"${anim ? ` class="${idPulse}"` : ""}/>
  <text x="${sideX + 40}" y="79" font-family="${fonts.heading}" font-size="17" font-weight="700" fill="${t.text}">${escapeXml(truncateText(block.statusBadge || "Available", 20))}</text>
  <rect x="${sideX}" y="126" width="262" height="92" rx="${cardRx}" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
  ${visual === "emblem" && slot.markup ? `${slot.markup}
  <text x="${sideX + 20}" y="152" font-family="${fonts.mono}" font-size="10.5" font-weight="700" letter-spacing="0.1em" fill="${t.textMuted}">BASE</text>
  <text x="${sideX + 20}" y="184" font-family="${fonts.heading}" font-size="16" font-weight="700" fill="${t.text}">${escapeXml(truncateText(block.location || "Remote", 13))}</text>` : `<text x="${sideX + 20}" y="152" font-family="${fonts.mono}" font-size="10.5" font-weight="700" letter-spacing="0.1em" fill="${t.textMuted}">LOCATION</text>
  <text x="${sideX + 20}" y="185" font-family="${fonts.heading}" font-size="18" font-weight="700" fill="${t.text}">${escapeXml(truncateText(block.location || "Remote", 20))}</text>`}`;
  const body = `  <rect x="1" y="1" width="898" height="238" rx="${rx}" fill="${t.bg}"${showBorder ? ` stroke="${t.border}" stroke-width="1.5"` : ""}/>
  ${pat.rect}
  <rect x="${mainX}" y="20" width="584" height="198" rx="${cardRx}" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
  <text x="${mainX + 20}" y="56" font-family="${fonts.mono}" font-size="12" font-weight="600" fill="${t.accent}">${escapeXml(truncateText(block.greeting || "Hi there,", 42))}</text>
  <text x="${mainX + 20}" y="106" font-family="${fonts.heading}" font-size="40" font-weight="800" letter-spacing="-0.025em" fill="${t.text}">${escapeXml(truncateText(block.title, 22))}</text>
  <text x="${mainX + 20}" y="138" font-family="${fonts.body}" font-size="14.5" fill="${t.textMuted}">${escapeXml(truncateText(block.subtitle || "", 56))}</text>
  ${tagline.markup}
  ${pills}
  ${sideColumn}`;
  return svgDoc({ width: 900, height: 240, title: block.title, defs, style, body });
}
function renderVimSplit(block, ctx, mode) {
  const t = resolveHeroTokens(block, ctx, mode);
  const fonts = pickFonts(ctx.theme.fontStyle);
  const anim = ctx.theme.animations;
  const rx = ctx.theme.radiusPx;
  const showBorder = block.showBorder !== false;
  const winTitle = truncateText(block.windowTitle || "vim profile.yml", 36);
  const fileName = truncateText(
    block.windowTitle ? block.windowTitle.replace(/^vim\s+/i, "") : "profile.yml",
    28
  );
  const visualDefault = block.portrait ? "portrait" : block.emblemId ? "emblem" : "none";
  const visual = resolveEffectiveVisual(block, visualDefault);
  const hideLeftPane = block.visualMode === "none";
  const flipRight = block.visualPosition === "right" && !hideLeftPane;
  const visualPaneX = flipRight ? 606 : 22;
  const yamlPaneX = hideLeftPane ? 22 : flipRight ? 22 : 312;
  const yamlPaneW = hideLeftPane ? 856 : 566;
  const idBlink = defsId(block.id, mode, "vimcur");
  const idPat = defsId(block.id, mode, "pat");
  const idFloat = defsId(block.id, mode, "float");
  const idPulse = defsId(block.id, mode, "pulse");
  const pat = renderBackdropPattern(idPat, resolvePattern(block, "none"), 900, 360, rx, t, mode);
  const defaultYamlLines = [
    { key: "name", value: block.title },
    { key: "role", value: block.subtitle || "Software Engineer" },
    { key: "status", value: block.statusBadge || "online" },
    { key: "location", value: block.location || "Remote" },
    { key: "focus", value: block.rolePills.join(" \xB7 ") || "Systems & Tooling" },
    { key: "tagline", value: block.taglines[0] || block.greeting || "Building cleanly." }
  ];
  const yamlRows = (block.yamlLines && block.yamlLines.length > 0 ? block.yamlLines : defaultYamlLines).slice(0, 9);
  const slot = visual === "portrait" ? renderVisualSlot({
    visual: "portrait",
    block,
    ctx,
    mode,
    t,
    mono: fonts.mono,
    x: visualPaneX + 24,
    y: 106,
    size: 224,
    anim,
    floatClass: idFloat,
    pulseClass: idPulse
  }) : visual === "emblem" ? renderVisualSlot({
    visual: "emblem",
    block,
    ctx,
    mode,
    t,
    mono: fonts.mono,
    x: visualPaneX + 46,
    y: 128,
    size: 175,
    anim,
    floatClass: idFloat,
    pulseClass: idPulse
  }) : visual === "code-card" ? renderVisualSlot({
    visual: "code-card",
    block,
    ctx,
    mode,
    t,
    mono: fonts.mono,
    x: visualPaneX + 30,
    y: 146,
    size: 132,
    cardWidth: 212,
    cardHeight: 132,
    anim,
    floatClass: idFloat,
    pulseClass: idPulse
  }) : {
    def: "",
    css: "",
    markup: `<rect x="${visualPaneX + 24}" y="106" width="224" height="224" rx="8" fill="${t.bg}" stroke="${t.border}" stroke-width="1"/>
    <circle cx="${visualPaneX + 136}" cy="196" r="46" fill="${t.accent}" fill-opacity="0.22" stroke="${t.accent}" stroke-width="2"/>
    <circle cx="${visualPaneX + 136}" cy="196" r="24" fill="${t.accentSecondary}" fill-opacity="0.35"/>
    <text x="${visualPaneX + 136}" y="286" text-anchor="middle" font-family="${fonts.mono}" font-size="11" font-weight="600" fill="${t.textMuted}">${escapeXml(truncateText(block.title, 22))}</text>`
  };
  const lineValMax = hideLeftPane ? 76 : 46;
  const lineMarkup = yamlRows.map((row, idx) => {
    const y = 122 + idx * 21;
    const lineNum = String(idx + 1).padStart(2, " ");
    return `<text x="${yamlPaneX + 52}" y="${y}" text-anchor="end" font-family="${fonts.mono}" font-size="12" fill="${t.textMuted}" opacity="0.6">${lineNum}</text>
  <text x="${yamlPaneX + 70}" y="${y}" font-family="${fonts.mono}" font-size="12.5"><tspan fill="${t.syntax.property}" font-weight="600">${escapeXml(truncateText(row.key, 18))}:</tspan> <tspan fill="${t.syntax.string}">${escapeXml(truncateText(row.value, lineValMax))}</tspan></text>`;
  }).join("\n  ");
  const curY = 122 + yamlRows.length * 21;
  const defs = [pat.def, slot.def].filter(Boolean).join("\n    ");
  const style = [
    anim ? `@keyframes ${idBlink}-kf { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
@keyframes ${idFloat}-kf { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-4px); } }
@keyframes ${idPulse}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
.${idBlink} { animation: ${idBlink}-kf 1.1s steps(1, end) infinite; }
.${idFloat} { animation: ${idFloat}-kf 4.2s ease-in-out infinite; }
.${idPulse} { animation: ${idPulse}-kf 2.2s ease-in-out infinite; }` : "",
    slot.css,
    reducedMotionCss(anim)
  ].filter(Boolean).join("\n");
  const paneHeader = visual === "portrait" ? `dither://${block.portrait?.algorithm ?? "atkinson"}-32px` : visual === "code-card" ? "status://snippet" : "emblem://preview";
  const visualPane = hideLeftPane ? "" : `<rect x="${visualPaneX}" y="54" width="272" height="288" rx="8" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
  <line x1="${visualPaneX}" y1="84" x2="${visualPaneX + 272}" y2="84" stroke="${t.border}" stroke-width="1"/>
  <text x="${visualPaneX + 14}" y="73" font-family="${fonts.mono}" font-size="11" font-weight="700" fill="${t.accent}">${paneHeader}</text>
  ${slot.markup}`;
  const statusRight = yamlPaneX + yamlPaneW;
  const body = `  <rect x="1" y="1" width="898" height="358" rx="${rx}" fill="${t.bg}"${showBorder ? ` stroke="${t.border}" stroke-width="1.5"` : ""}/>
  ${pat.rect}
  <path d="M2 ${rx + 1} A${rx} ${rx} 0 0 1 ${rx + 1} 2 H${899 - rx} A${rx} ${rx} 0 0 1 898 ${rx + 1} V38 H2 Z" fill="${t.surfaceAlt}"/>
  <line x1="2" y1="38" x2="898" y2="38" stroke="${t.border}" stroke-width="1"/>
  <circle cx="24" cy="20" r="5.5" fill="#ff5f57"/>
  <circle cx="42" cy="20" r="5.5" fill="#febc2e"/>
  <circle cx="60" cy="20" r="5.5" fill="#28c840"/>
  <text x="450" y="24" text-anchor="middle" font-family="${fonts.mono}" font-size="12" font-weight="600" fill="${t.textMuted}">${escapeXml(winTitle)}</text>

  ${visualPane}

  <rect x="${yamlPaneX}" y="54" width="${yamlPaneW}" height="288" rx="8" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
  <line x1="${yamlPaneX}" y1="84" x2="${statusRight}" y2="84" stroke="${t.border}" stroke-width="1"/>
  <text x="${yamlPaneX + 16}" y="73" font-family="${fonts.mono}" font-size="11" font-weight="700" fill="${t.syntax.keyword}">${escapeXml(fileName)}</text>
  <text x="${statusRight - 14}" y="73" text-anchor="end" font-family="${fonts.mono}" font-size="10.5" fill="${t.textMuted}">yaml \xB7 readonly</text>
  <text x="${yamlPaneX + 70}" y="102" font-family="${fonts.mono}" font-size="11.5" font-style="italic" fill="${t.syntax.comment}"># ${escapeXml(truncateText(block.greeting || "Welcome to my GitHub profile", hideLeftPane ? 76 : 52))}</text>
  ${lineMarkup}
  <text x="${yamlPaneX + 52}" y="${curY}" text-anchor="end" font-family="${fonts.mono}" font-size="12" fill="${t.textMuted}" opacity="0.5">${String(yamlRows.length + 1).padStart(2, " ")}</text>
  <rect x="${yamlPaneX + 70}" y="${curY - 11}" width="8" height="14" rx="1" fill="${t.accent}"${anim ? ` class="${idBlink}"` : ""}/>

  <line x1="${yamlPaneX}" y1="308" x2="${statusRight}" y2="308" stroke="${t.border}" stroke-width="1"/>
  <path d="M${yamlPaneX + 1} 309 H${statusRight - 1} V334 A7 7 0 0 1 ${statusRight - 8} 341 H${yamlPaneX + 8} A7 7 0 0 1 ${yamlPaneX + 1} 334 Z" fill="${t.surfaceAlt}"/>
  <rect x="${yamlPaneX + 12}" y="315" width="66" height="20" rx="4" fill="${t.accent}"/>
  <text x="${yamlPaneX + 45}" y="329" text-anchor="middle" font-family="${fonts.mono}" font-size="10.5" font-weight="800" fill="${t.bg}">NORMAL</text>
  <text x="${yamlPaneX + 92}" y="329" font-family="${fonts.mono}" font-size="11.5" font-weight="600" fill="${t.text}">${escapeXml(fileName)}</text>
  <text x="${statusRight - 16}" y="329" text-anchor="end" font-family="${fonts.mono}" font-size="11" fill="${t.textMuted}">${yamlRows.length}L \xB7 ${escapeXml(truncateText(block.statusBadge || "online", 18))}</text>`;
  return svgDoc({ width: 900, height: 360, title: block.title, defs, style, body });
}
function renderHero(block, ctx) {
  const pick = (mode) => {
    switch (block.variant) {
      case "aurora-wave":
        return renderAuroraWave(block, ctx, mode);
      case "cyber-grid":
        return renderCyberGrid(block, ctx, mode);
      case "minimal-swiss":
        return renderMinimalSwiss(block, ctx, mode);
      case "bento-cover":
        return renderBentoCover(block, ctx, mode);
      case "vim-split":
        return renderVimSplit(block, ctx, mode);
      case "spotlight-glass":
        return renderSpotlightGlass(block, ctx, mode);
      default:
        return renderTerminalDev(block, ctx, mode);
    }
  };
  const height = block.variant === "vim-split" ? 360 : block.variant === "bento-cover" || block.variant === "spotlight-glass" ? 240 : block.variant === "aurora-wave" ? 230 : block.variant === "cyber-grid" ? 220 : block.variant === "minimal-swiss" ? 200 : 210;
  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height,
      dark: pick("dark"),
      light: pick("light"),
      alt: `${block.title} \u2014 ${block.subtitle}`.trim()
    }
  ];
}

// ../packages/core/src/renderers/neofetch.ts
function renderOne4(block, ctx, mode) {
  const t = getModeTokens(ctx.theme, mode);
  const fonts = pickFonts(ctx.theme.fontStyle);
  const anim = ctx.theme.animations;
  const rx = ctx.theme.radiusPx;
  const idBlink = defsId(block.id, mode, "cursor");
  const entries = block.entries.slice(0, 8);
  const height = Math.max(246, 108 + entries.length * 24);
  const emblem = renderEmblemGroup(block.emblemId || "volcano", {
    tokens: t,
    mode,
    blockId: `${block.id}-emb`,
    animations: anim,
    customEmblems: ctx.customEmblems
  });
  const rows = entries.map((entry, idx) => {
    const y = 78 + idx * 24;
    return `<text x="228" y="${y}" font-family="${fonts.mono}" font-size="13" font-weight="700" fill="${t.accent}">${escapeXml(truncateText(entry.key, 16))}</text>
  <text x="366" y="${y}" font-family="${fonts.mono}" font-size="13" fill="${t.text}">${escapeXml(truncateText(entry.value, 54))}</text>`;
  }).join("\n  ");
  const promptY = height - 26;
  const style = [
    anim ? `@keyframes ${idBlink}-kf { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
.${idBlink} { animation: ${idBlink}-kf 1.1s steps(1, end) infinite; }` : "",
    emblem.css,
    reducedMotionCss(anim)
  ].filter(Boolean).join("\n");
  const body = `  <rect x="1" y="1" width="898" height="${height - 2}" rx="${rx}" fill="${t.bg}" stroke="${t.border}" stroke-width="1.5"/>
  <path d="M2 ${rx + 1} A${rx} ${rx} 0 0 1 ${rx + 1} 2 H${899 - rx} A${rx} ${rx} 0 0 1 898 ${rx + 1} V36 H2 Z" fill="${t.surfaceAlt}"/>
  <line x1="2" y1="36" x2="898" y2="36" stroke="${t.border}" stroke-width="1"/>
  <circle cx="22" cy="19" r="5.5" fill="#ef4444"/>
  <circle cx="40" cy="19" r="5.5" fill="#f59e0b"/>
  <circle cx="58" cy="19" r="5.5" fill="#10b981"/>
  <text x="450" y="23" text-anchor="middle" font-family="${fonts.mono}" font-size="12" font-weight="600" fill="${t.textMuted}">${escapeXml(truncateText(block.windowTitle || "dev@github: ~/neofetch", 52))}</text>
  <g transform="translate(36, ${Math.round((height + 36 - 148) / 2)})">${emblem.markup}</g>
  <line x1="228" y1="54" x2="862" y2="54" stroke="${t.border}" stroke-dasharray="4 4"/>
  ${rows}
  <text x="228" y="${promptY}" font-family="${fonts.mono}" font-size="13" font-weight="600" fill="${t.accent}">${escapeXml(truncateText(block.prompt || "user@github:~$", 36))}</text>
  <rect x="${Math.min(850, 236 + Math.min(36, (block.prompt || "user@github:~$").length) * 8)}" y="${promptY - 12}" width="8" height="14" rx="1" fill="${t.accent}"${anim ? ` class="${idBlink}"` : ""}/>`;
  return svgDoc({
    width: 900,
    height,
    title: block.windowTitle || "Terminal Neofetch",
    style,
    body
  });
}
function renderNeofetch(block, ctx) {
  const height = Math.max(246, 108 + Math.min(8, block.entries.length) * 24);
  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height,
      dark: renderOne4(block, ctx, "dark"),
      light: renderOne4(block, ctx, "light"),
      alt: block.windowTitle || "Neofetch Terminal"
    }
  ];
}

// ../packages/core/src/renderers/now-timeline.ts
function renderNowQuote(block, ctx, mode) {
  const t = getModeTokens(ctx.theme, mode);
  const fonts = pickFonts(ctx.theme.fontStyle);
  const anim = ctx.theme.animations;
  const rx = ctx.theme.radiusPx;
  const idPulse = defsId(block.id, mode, "pulse");
  const nowLines = wrapLines(block.nowText || "Building tools that matter.", 54, 2);
  const quoteLines = wrapLines(block.quote || "Simplicity is prerequisite for reliability.", 44, 2);
  const style = [
    anim ? `@keyframes ${idPulse}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
.${idPulse} { animation: ${idPulse}-kf 2s ease-in-out infinite; }` : "",
    reducedMotionCss(anim)
  ].filter(Boolean).join("\n");
  const body = `  <rect x="1" y="1" width="898" height="148" rx="${rx}" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
  <rect x="24" y="24" width="${Math.max(106, (block.statusLabel || "CURRENTLY BUILDING").length * 7 + 30)}" height="24" rx="12" fill="${t.badgeBg}"/>
  <circle cx="38" cy="36" r="3.8" fill="${t.accent}"${anim ? ` class="${idPulse}"` : ""}/>
  <text x="48" y="40" font-family="${fonts.mono}" font-size="10.5" font-weight="700" letter-spacing="0.06em" fill="${t.badgeText}">${escapeXml(truncateText((block.statusLabel || "CURRENTLY BUILDING").toUpperCase(), 24))}</text>
  ${nowLines.map(
    (line, i) => `<text x="24" y="${78 + i * 24}" font-family="${fonts.heading}" font-size="17" font-weight="700" fill="${t.text}">${escapeXml(line)}</text>`
  ).join("\n  ")}
  <line x1="510" y1="24" x2="510" y2="126" stroke="${t.border}" stroke-dasharray="3 4"/>
  <text x="536" y="44" font-family="${fonts.mono}" font-size="10.5" font-weight="700" letter-spacing="0.1em" fill="${t.accentSecondary}">NOTE</text>
  ${quoteLines.map(
    (line, i) => `<text x="536" y="${72 + i * 21}" font-family="${fonts.body}" font-size="14" font-style="italic" fill="${t.text}">&quot;${escapeXml(line)}&quot;</text>`
  ).join("\n  ")}
  <text x="536" y="122" font-family="${fonts.mono}" font-size="11.5" fill="${t.textMuted}">\u2014 ${escapeXml(truncateText(block.quoteAuthor || "Unknown", 32))}</text>`;
  return svgDoc({ width: 900, height: 150, title: block.statusLabel || "Now", style, body });
}
function renderTimeline(block, ctx, mode) {
  const t = getModeTokens(ctx.theme, mode);
  const fonts = pickFonts(ctx.theme.fontStyle);
  const rx = ctx.theme.radiusPx;
  const items = block.milestones.slice(0, 5);
  const count = Math.max(1, items.length);
  const height = 74 + count * 56;
  const rows = items.map((m, i) => {
    const y = 78 + i * 56;
    return `<circle cx="138" cy="${y}" r="5.5" fill="${i === 0 ? t.accent : t.surface}" stroke="${i === 0 ? t.accent : t.accentSecondary}" stroke-width="2"/>
  <text x="116" y="${y + 4}" text-anchor="end" font-family="${fonts.mono}" font-size="11.5" font-weight="700" fill="${t.textMuted}">${escapeXml(truncateText(m.period, 14))}</text>
  <text x="164" y="${y - 2}" font-family="${fonts.heading}" font-size="14.5" font-weight="700" fill="${t.text}">${escapeXml(truncateText(m.role, 34))}</text>
  <text x="868" y="${y - 2}" text-anchor="end" font-family="${fonts.mono}" font-size="11.5" font-weight="600" fill="${t.accent}">${escapeXml(truncateText(m.org, 28))}</text>
  <text x="164" y="${y + 18}" font-family="${fonts.body}" font-size="12.5" fill="${t.textMuted}">${escapeXml(truncateText(m.summary, 78))}</text>`;
  }).join("\n  ");
  const body = `  <rect x="1" y="1" width="898" height="${height - 2}" rx="${rx}" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
  <text x="26" y="30" font-family="${fonts.mono}" font-size="11.5" font-weight="700" letter-spacing="0.1em" fill="${t.accent}">${escapeXml(truncateText((block.statusLabel || "TIMELINE").toUpperCase(), 28))}</text>
  <line x1="26" y1="44" x2="874" y2="44" stroke="${t.border}" stroke-width="1"/>
  <line x1="138" y1="74" x2="138" y2="${78 + (count - 1) * 56}" stroke="${t.border}" stroke-width="2"/>
  ${rows}`;
  return svgDoc({
    width: 900,
    height,
    title: block.statusLabel || "Timeline",
    style: reducedMotionCss(ctx.theme.animations),
    body
  });
}
function renderNowTimeline(block, ctx) {
  const height = block.mode === "timeline" ? 74 + Math.max(1, block.milestones.slice(0, 5).length) * 56 : 150;
  const render = (mode) => block.mode === "timeline" ? renderTimeline(block, ctx, mode) : renderNowQuote(block, ctx, mode);
  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height,
      dark: render("dark"),
      light: render("light"),
      alt: block.statusLabel || (block.mode === "timeline" ? "Experience Timeline" : "Currently Building")
    }
  ];
}

// ../packages/core/src/renderers/quest-log.ts
function renderOne5(block, ctx, mode) {
  const t = getModeTokens(ctx.theme, mode);
  const fonts = pickFonts(ctx.theme.fontStyle);
  const anim = ctx.theme.animations;
  const rx = ctx.theme.radiusPx;
  const skills = block.skills.slice(0, 4);
  const height = Math.max(194, 78 + Math.max(4, skills.length) * 32);
  const barFull = 358;
  const animRules = [];
  const bars = skills.map((skill, idx) => {
    const y = 66 + idx * 32;
    const pct = Math.max(0, Math.min(100, Math.round(skill.percent)));
    const targetW = Math.round(pct / 100 * barFull);
    const barId = defsId(block.id, mode, `bar-${idx}`);
    if (anim) {
      animRules.push(
        `@keyframes ${barId}-kf { from { width: 0px; } to { width: ${targetW}px; } }
.${barId} { animation: ${barId}-kf ${(1 + idx * 0.12).toFixed(2)}s ease-out forwards; }`
      );
    }
    const fill = idx % 2 === 0 ? t.accent : t.accentSecondary;
    return `<text x="514" y="${y}" font-family="${fonts.body}" font-size="12" font-weight="600" fill="${t.text}">${escapeXml(truncateText(skill.label, 24))}</text>
  <text x="872" y="${y}" text-anchor="end" font-family="${fonts.mono}" font-size="11" font-weight="600" fill="${t.textMuted}">${pct}%</text>
  <rect x="514" y="${y + 7}" width="${barFull}" height="8" rx="4" fill="${t.surfaceAlt}"/>
  <rect x="514" y="${y + 7}" width="${targetW}" height="8" rx="4" fill="${fill}"${anim ? ` class="${barId}"` : ""}/>`;
  }).join("\n  ");
  const fieldPairs = [
    ["CLASS", block.fields.class],
    ["MAIN QUEST", block.fields.mainQuest],
    ["SIDE QUEST", block.fields.sideQuest],
    ["FOCUS", block.fields.focus]
  ];
  const fieldsMarkup = fieldPairs.map(([k, v], i) => {
    const y = 74 + i * 28;
    return `<text x="26" y="${y}" font-family="${fonts.mono}" font-size="11" font-weight="700" fill="${t.textMuted}">${k}</text>
  <text x="128" y="${y}" font-family="${fonts.body}" font-size="13" font-weight="600" fill="${t.text}">${escapeXml(truncateText(v, 42))}</text>`;
  }).join("\n  ");
  const style = [...animRules, reducedMotionCss(anim)].filter(Boolean).join("\n");
  const body = `  <rect x="1" y="1" width="898" height="${height - 2}" rx="${rx}" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
  <rect x="24" y="17" width="10" height="10" rx="2" fill="${t.accent}"/>
  <text x="42" y="26" font-family="${fonts.mono}" font-size="12" font-weight="700" letter-spacing="0.08em" fill="${t.accent}">${escapeXml(truncateText((block.heading || "DEVELOPER QUEST LOG").toUpperCase(), 38))}</text>
  <text x="872" y="26" text-anchor="end" font-family="${fonts.mono}" font-size="11" font-weight="600" fill="${t.textMuted}">${escapeXml(truncateText(block.seasonLabel || "SEASON: OPEN SOURCE", 32))}</text>
  <line x1="24" y1="40" x2="876" y2="40" stroke="${t.border}" stroke-width="1"/>
  <line x1="490" y1="52" x2="490" y2="${height - 18}" stroke="${t.border}" stroke-dasharray="3 4"/>
  ${fieldsMarkup}
  ${bars}`;
  return svgDoc({ width: 900, height, title: block.heading || "Quest Log", style, body });
}
function renderQuestLog(block, ctx) {
  const height = Math.max(194, 78 + Math.max(4, Math.min(4, block.skills.length)) * 32);
  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height,
      dark: renderOne5(block, ctx, "dark"),
      light: renderOne5(block, ctx, "light"),
      alt: block.heading || "Developer Quest Log"
    }
  ];
}

// ../packages/core/src/renderers/skill-radar.ts
function polarPoint(radius, idx, total) {
  const angle = -Math.PI / 2 + idx * Math.PI * 2 / total;
  return [Math.cos(angle) * radius, Math.sin(angle) * radius];
}
function fmt(n) {
  return n.toFixed(1);
}
function renderChartGroup(chart, cx, cy, maxRadius, accent, text, textMuted, border, fontHeading, fontBody, animClass) {
  const axes = chart.axes.slice(0, 8);
  const total = Math.max(5, axes.length);
  const ringLevels = [1, 0.75, 0.5, 0.25];
  const rings = ringLevels.map((level, rIdx) => {
    const pts = Array.from({ length: total }, (_, i) => {
      const [x, y] = polarPoint(maxRadius * level, i, total);
      return `${fmt(x)},${fmt(y)}`;
    }).join(" ");
    const opacity = (0.9 - rIdx * 0.16).toFixed(2);
    return `<polygon points="${pts}" fill="none" stroke="${border}" stroke-width="1" stroke-opacity="${opacity}"/>`;
  }).join("\n    ");
  const spokes = Array.from({ length: total }, (_, i) => {
    const [x, y] = polarPoint(maxRadius, i, total);
    return `<line x1="0" y1="0" x2="${fmt(x)}" y2="${fmt(y)}" stroke="${border}" stroke-width="1" stroke-opacity="0.7"/>`;
  }).join("\n    ");
  const dataCoords = axes.map((axis, i) => {
    const pct = Math.max(0, Math.min(100, axis.value)) / 100;
    return polarPoint(maxRadius * pct, i, total);
  });
  const dataPoints = dataCoords.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join(" ");
  const dots = dataCoords.map(([x, y]) => `<circle cx="${fmt(x)}" cy="${fmt(y)}" r="3.4" fill="${accent}"/>`).join("\n      ");
  const labels = axes.map((axis, i) => {
    const [lx, ly] = polarPoint(maxRadius + 20, i, total);
    const anchor = Math.abs(lx) < 10 ? "middle" : lx > 0 ? "start" : "end";
    const label = truncateText(axis.label, 18);
    return `<text x="${fmt(lx)}" y="${fmt(ly + 3)}" text-anchor="${anchor}" font-family="${fontBody}" font-size="11.5" font-weight="600" fill="${textMuted}">${escapeXml(label)}</text>`;
  }).join("\n    ");
  const titleY = -maxRadius - 38;
  return `<g transform="translate(${cx}, ${cy})">
    <text x="0" y="${titleY}" text-anchor="middle" font-family="${fontHeading}" font-size="14" font-weight="700" fill="${text}">${escapeXml(truncateText(chart.title, 30))}</text>
    ${rings}
    ${spokes}
    <g${animClass ? ` class="${animClass}"` : ""}>
      <polygon points="${dataPoints}" fill="${accent}" fill-opacity="0.24" stroke="${accent}" stroke-width="2.2" stroke-linejoin="round"/>
      ${dots}
    </g>
    ${labels}
  </g>`;
}
function renderOne6(block, ctx, mode) {
  const t = getModeTokens(ctx.theme, mode);
  const fonts = pickFonts(ctx.theme.fontStyle);
  const anim = ctx.theme.animations;
  const rx = ctx.theme.radiusPx;
  const hasSecondary = block.mode === "dual" && Boolean(block.secondary);
  const height = block.caption.trim() ? 356 : 332;
  const idScale = defsId(block.id, mode, "grow");
  const style = [
    anim ? `@keyframes ${idScale}-kf { from { transform: scale(0.08); opacity: 0.2; } to { transform: scale(1); opacity: 1; } }
.${idScale} { transform-origin: 0px 0px; animation: ${idScale}-kf 0.95s cubic-bezier(0.22, 1, 0.36, 1) forwards; }` : "",
    reducedMotionCss(anim)
  ].filter(Boolean).join("\n");
  const chartsMarkup = hasSecondary && block.secondary ? `${renderChartGroup(
    block.primary,
    228,
    178,
    92,
    t.accent,
    t.text,
    t.textMuted,
    t.border,
    fonts.heading,
    fonts.body,
    anim ? idScale : ""
  )}
  <line x1="450" y1="38" x2="450" y2="${height - (block.caption.trim() ? 42 : 24)}" stroke="${t.border}" stroke-dasharray="4 4"/>
  ${renderChartGroup(
    block.secondary,
    672,
    178,
    92,
    t.accentSecondary,
    t.text,
    t.textMuted,
    t.border,
    fonts.heading,
    fonts.body,
    anim ? idScale : ""
  )}` : renderChartGroup(
    block.primary,
    450,
    182,
    104,
    t.accent,
    t.text,
    t.textMuted,
    t.border,
    fonts.heading,
    fonts.body,
    anim ? idScale : ""
  );
  const captionMarkup = block.caption.trim() ? `<text x="450" y="${height - 16}" text-anchor="middle" font-family="${fonts.mono}" font-size="11" fill="${t.textMuted}">${escapeXml(truncateText(block.caption, 86))}</text>` : "";
  const body = `  <rect x="1" y="1" width="898" height="${height - 2}" rx="${rx}" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
  ${chartsMarkup}
  ${captionMarkup}`;
  return svgDoc({
    width: 900,
    height,
    title: block.primary.title || "Skill Radar",
    style,
    body
  });
}
function renderSkillRadar(block, ctx) {
  const height = block.caption.trim() ? 356 : 332;
  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height,
      dark: renderOne6(block, ctx, "dark"),
      light: renderOne6(block, ctx, "light"),
      alt: `${block.primary.title}${block.mode === "dual" && block.secondary ? ` & ${block.secondary.title}` : ""}`
    }
  ];
}

// ../packages/core/src/icons/social.ts
var SOCIAL_PLATFORM_IDS = [
  "github",
  "linkedin",
  "x",
  "youtube",
  "discord",
  "website",
  "email",
  "kofi",
  "devto",
  "twitch",
  "instagram",
  "bluesky"
];
var SOCIAL_ICONS = {
  github: {
    id: "github",
    label: "GitHub",
    color: "#6e7681",
    svg: (c) => `<path d="M12 3a9 9 0 0 0-2.85 17.54c.45.08.62-.2.62-.43v-1.5c-2.5.54-3.03-1.06-3.03-1.06-.41-1.04-1-1.32-1-1.32-.82-.56.06-.55.06-.55.9.06 1.38.93 1.38.93.8 1.38 2.11.98 2.62.75.08-.58.31-.98.57-1.2-2-.23-4.1-1-4.1-4.44 0-.98.35-1.78.93-2.4-.09-.23-.4-1.15.09-2.4 0 0 .76-.24 2.48.92a8.6 8.6 0 0 1 4.5 0c1.72-1.16 2.48-.92 2.48-.92.49 1.25.18 2.17.09 2.4.58.62.93 1.42.93 2.4 0 3.45-2.1 4.21-4.11 4.43.32.28.61.82.61 1.66v2.46c0 .24.16.52.62.43A9 9 0 0 0 12 3Z" fill="${c}"/>`
  },
  linkedin: {
    id: "linkedin",
    label: "LinkedIn",
    color: "#0A66C2",
    svg: (c) => `<rect x="3" y="3" width="18" height="18" rx="3" stroke="${c}" stroke-width="1.8"/><path d="M8 10.5V16.5M8 7.5v.1M12 16.5v-6m0 2c0-1.3 1-2 2.2-2s2 .8 2 2.2v3.8" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/>`
  },
  x: {
    id: "x",
    label: "X",
    color: "#71717A",
    svg: (c) => `<path d="M4.5 4h3.2l4.1 5.6L16.5 4H19l-5.8 7 6.3 9h-3.2l-4.6-6.2L6.5 20H4l6.2-7.5L4.5 4Z" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/>`
  },
  youtube: {
    id: "youtube",
    label: "YouTube",
    color: "#FF0000",
    svg: (c) => `<rect x="3" y="5.5" width="18" height="13" rx="3.5" stroke="${c}" stroke-width="1.8"/><polygon points="10.2,9 15.6,12 10.2,15" fill="${c}"/>`
  },
  discord: {
    id: "discord",
    label: "Discord",
    color: "#5865F2",
    svg: (c) => `<path d="M6.5 7.5C9 6.2 15 6.2 17.5 7.5l1.8 7.5c-1.8 1.5-3.8 2.2-5.5 2.5l-.8-1.5m-2 0l-.8 1.5c-1.7-.3-3.7-1-5.5-2.5L6.5 7.5Z" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"/><circle cx="9.5" cy="12" r="1.2" fill="${c}"/><circle cx="14.5" cy="12" r="1.2" fill="${c}"/>`
  },
  website: {
    id: "website",
    label: "Website",
    color: "#0EA5E9",
    svg: (c) => `<circle cx="12" cy="12" r="9" stroke="${c}" stroke-width="1.8"/><ellipse cx="12" cy="12" rx="4" ry="9" stroke="${c}" stroke-width="1.5"/><line x1="3" y1="12" x2="21" y2="12" stroke="${c}" stroke-width="1.5"/>`
  },
  email: {
    id: "email",
    label: "Email",
    color: "#10B981",
    svg: (c) => `<rect x="3" y="5.5" width="18" height="13" rx="2.5" stroke="${c}" stroke-width="1.8"/><path d="M3.8 6.8L12 13l8.2-6.2" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`
  },
  kofi: {
    id: "kofi",
    label: "Ko-fi",
    color: "#FF5E5B",
    svg: (c) => `<rect x="4" y="7" width="13" height="10" rx="3" stroke="${c}" stroke-width="1.8"/><path d="M17 9h1.5a2.5 2.5 0 0 1 0 5H17" stroke="${c}" stroke-width="1.8"/><path d="M10.5 14.3l-2-2a1.3 1.3 0 0 1 2-1.8 1.3 1.3 0 0 1 2 1.8l-2 2Z" fill="${c}"/>`
  },
  devto: {
    id: "devto",
    label: "DEV.to",
    color: "#8B5CF6",
    svg: (c) => `<rect x="3" y="5" width="18" height="14" rx="2.5" stroke="${c}" stroke-width="1.8"/><text x="12" y="14.6" text-anchor="middle" font-family="ui-monospace,monospace" font-size="6.8" font-weight="800" fill="${c}">DEV</text>`
  },
  twitch: {
    id: "twitch",
    label: "Twitch",
    color: "#9146FF",
    svg: (c) => `<path d="M5 4h14v10l-4 4h-3l-2.5 2.5V18H5V4Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><line x1="10" y1="8.5" x2="10" y2="12.5" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/><line x1="14.5" y1="8.5" x2="14.5" y2="12.5" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/>`
  },
  instagram: {
    id: "instagram",
    label: "Instagram",
    color: "#E4405F",
    svg: (c) => `<rect x="4" y="4" width="16" height="16" rx="4.5" stroke="${c}" stroke-width="1.8"/><circle cx="12" cy="12" r="3.6" stroke="${c}" stroke-width="1.7"/><circle cx="16.5" cy="7.5" r="1" fill="${c}"/>`
  },
  bluesky: {
    id: "bluesky",
    label: "Bluesky",
    color: "#0085FF",
    svg: (c) => `<path d="M12 12c-2-3.5-5.8-7.5-7.8-6.2-1.2.8-.6 4.5.3 6.2.7 1.3 2.5 2 4 2-2.2.4-3.8 1.4-3 3.2.8 1.8 3.6 2 6.5-1.2 2.9 3.2 5.7 3 6.5 1.2.8-1.8-.8-2.8-3-3.2 1.5 0 3.3-.7 4-2 .9-1.7 1.5-5.4.3-6.2-2-1.3-5.8 2.7-7.8 6.2Z" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/>`
  }
};
function getSocialIcon(platform) {
  return SOCIAL_ICONS[platform];
}
var SOCIAL_ICON_LIST = SOCIAL_PLATFORM_IDS.map((id) => SOCIAL_ICONS[id]);

// ../packages/core/src/renderers/social-dock.ts
function renderBadge(platform, label, style, ctx, mode) {
  const t = getModeTokens(ctx.theme, mode);
  const fonts = pickFonts(ctx.theme.fontStyle);
  const icon = getSocialIcon(platform);
  const iconColor = platform === "github" || platform === "x" ? t.text : icon.color;
  const cleanLabel = truncateText(label || icon.label, 20);
  if (style === "icon-box") {
    const svg2 = svgDoc({
      width: 44,
      height: 44,
      title: cleanLabel,
      body: `  <rect x="1" y="1" width="42" height="42" rx="10" fill="${t.surface}" stroke="${t.border}" stroke-width="1.25"/>
  <g transform="translate(10, 10)">${icon.svg(iconColor)}</g>`
    });
    return { svg: svg2, width: 44, height: 44 };
  }
  if (style === "terminal-tag") {
    const width2 = Math.max(92, cleanLabel.length * 7.4 + 44);
    const svg2 = svgDoc({
      width: width2,
      height: 34,
      title: cleanLabel,
      body: `  <rect x="1" y="1" width="${width2 - 2}" height="32" rx="6" fill="${t.bg}" stroke="${t.border}" stroke-width="1.25"/>
  <text x="12" y="21" font-family="${fonts.mono}" font-size="11.5" font-weight="700" fill="${t.accent}">[</text>
  <g transform="translate(21, 8) scale(0.75)">${icon.svg(iconColor)}</g>
  <text x="44" y="21" font-family="${fonts.mono}" font-size="11.5" font-weight="600" fill="${t.text}">${escapeXml(cleanLabel)}</text>
  <text x="${width2 - 14}" y="21" font-family="${fonts.mono}" font-size="11.5" font-weight="700" fill="${t.accent}">]</text>`
    });
    return { svg: svg2, width: width2, height: 34 };
  }
  const width = Math.max(92, cleanLabel.length * 7.4 + 48);
  const svg = svgDoc({
    width,
    height: 36,
    title: cleanLabel,
    body: `  <rect x="1" y="1" width="${width - 2}" height="34" rx="17" fill="${t.surface}" stroke="${t.border}" stroke-width="1.25"/>
  <g transform="translate(12, 8) scale(0.84)">${icon.svg(iconColor)}</g>
  <text x="40" y="22" font-family="${fonts.mono}" font-size="11.5" font-weight="600" fill="${t.text}">${escapeXml(cleanLabel)}</text>`
  });
  return { svg, width, height: 36 };
}
function renderSocialDock(block, ctx) {
  return block.links.slice(0, 12).map((link, idx) => {
    const dark = renderBadge(link.platform, link.label, block.style, ctx, "dark");
    const light = renderBadge(link.platform, link.label, block.style, ctx, "light");
    return {
      assetKey: `${block.id}-${link.platform}-${idx + 1}`,
      filenameBase: `${block.id}-${link.platform}-${idx + 1}`,
      width: dark.width,
      height: dark.height,
      dark: dark.svg,
      light: light.svg,
      alt: link.label,
      href: sanitizeUrl(link.url) ?? void 0
    };
  });
}

// ../packages/core/src/renderers/streak-snake.ts
function formatIsoShort(iso, includeYear = false) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1));
  const label = date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC"
  });
  return includeYear ? `${label}, ${y}` : label;
}
function formatRange(startIso, endIso) {
  const s = formatIsoShort(startIso);
  const e = formatIsoShort(endIso);
  if (s && e) return `${s} \u2013 ${e}`;
  return s || e || "\u2014";
}
function prepareEmbeddedSnake(rawSvg) {
  const cleaned = rawSvg.replace(/<\?xml[^>]*\?>/gi, "").trim();
  const vbMatch = cleaned.match(/viewBox="([^"]+)"/i);
  const viewBox = vbMatch?.[1] ?? "0 0 880 192";
  return cleaned.replace(
    /<svg\b[^>]*>/i,
    `<svg x="16" y="172" width="868" height="170" viewBox="${escapeXml(viewBox)}" preserveAspectRatio="xMidYMid meet">`
  );
}
function renderOne7(block, ctx, mode) {
  const t = getModeTokens(ctx.theme, mode);
  const fonts = pickFonts(ctx.theme.fontStyle);
  const rx = ctx.theme.radiusPx;
  const streak = ctx.metrics.streak;
  const rawSnake = mode === "dark" ? ctx.snakeDarkSvg : ctx.snakeLightSvg;
  const hasSnake = Boolean(block.showSnake && rawSnake?.trim());
  const height = hasSnake ? 356 : 168;
  const totalRange = streak.firstContribution ? `${formatIsoShort(streak.firstContribution, true)} \u2013 Present` : "Last 12 months";
  const cards = [
    {
      label: "TOTAL CONTRIBUTIONS",
      val: formatCompactNumber(streak.totalContributions),
      sub: totalRange,
      accent: false
    },
    {
      label: "CURRENT STREAK",
      val: `${streak.currentStreak}d`,
      sub: formatRange(streak.currentStart, streak.currentEnd),
      accent: true
    },
    {
      label: "LONGEST STREAK",
      val: `${streak.longestStreak}d`,
      sub: formatRange(streak.longestStart, streak.longestEnd),
      accent: false
    }
  ];
  const cardsMarkup = cards.map((c, idx) => {
    const x = 24 + idx * 290;
    return `<rect x="${x}" y="52" width="272" height="96" rx="10" fill="${t.surfaceAlt}" stroke="${c.accent ? t.accent : t.border}" stroke-opacity="${c.accent ? "0.65" : "1"}" stroke-width="1.2"/>
  <text x="${x + 136}" y="76" text-anchor="middle" font-family="${fonts.mono}" font-size="10.5" font-weight="700" letter-spacing="0.08em" fill="${c.accent ? t.accent : t.textMuted}">${c.label}</text>
  <text x="${x + 136}" y="114" text-anchor="middle" font-family="${fonts.heading}" font-size="30" font-weight="800" fill="${c.accent ? t.accent : t.text}">${escapeXml(c.val)}</text>
  <text x="${x + 136}" y="135" text-anchor="middle" font-family="${fonts.mono}" font-size="10.5" fill="${t.textMuted}">${escapeXml(c.sub)}</text>`;
  }).join("\n  ");
  const snakeSection = hasSnake && rawSnake ? `<line x1="24" y1="162" x2="876" y2="162" stroke="${t.border}" stroke-width="1"/>
  ${prepareEmbeddedSnake(rawSnake)}` : "";
  const body = `  <rect x="1" y="1" width="898" height="${height - 2}" rx="${rx}" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
  <rect x="24" y="17" width="10" height="10" rx="2" fill="${t.accent}"/>
  <text x="42" y="26" font-family="${fonts.mono}" font-size="12" font-weight="700" letter-spacing="0.08em" fill="${t.accent}">${escapeXml(truncateText((block.heading || "CONTRIBUTION STREAK").toUpperCase(), 42))}</text>
  <text x="876" y="26" text-anchor="end" font-family="${fonts.mono}" font-size="11" font-weight="600" fill="${t.textMuted}">${hasSnake ? "STREAK & LIVE SNAKE" : "ANNUAL ACTIVITY"}</text>
  <line x1="24" y1="39" x2="876" y2="39" stroke="${t.border}" stroke-width="1"/>
  ${cardsMarkup}
  ${snakeSection}`;
  return svgDoc({
    width: 900,
    height,
    title: block.heading || "Contribution Streak",
    style: reducedMotionCss(ctx.theme.animations),
    body
  });
}
function renderStreakSnake(block, ctx) {
  const hasSnake = Boolean(block.showSnake && ctx.snakeDarkSvg?.trim() && ctx.snakeLightSvg?.trim());
  const height = hasSnake ? 356 : 168;
  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height,
      dark: renderOne7(block, ctx, "dark"),
      light: renderOne7(block, ctx, "light"),
      alt: `${ctx.metrics.username} Contribution Streak`
    }
  ];
}

// ../packages/core/src/icons/tech-devops.ts
var DEVOPS_TECH_ICONS = [
  {
    id: "terraform",
    name: "Terraform",
    category: "databases-cloud",
    color: "#844FBA",
    svg: (c) => `<polygon points="4,3.5 9.5,6.7 9.5,13 4,9.8" stroke="${c}" stroke-width="1.5" stroke-linejoin="round" fill="${c}" fill-opacity="0.25"/><polygon points="10.8,7.4 16.3,10.6 16.3,16.9 10.8,13.7" stroke="${c}" stroke-width="1.5" stroke-linejoin="round" fill="${c}" fill-opacity="0.45"/><polygon points="10.8,15.2 16.3,18.4 16.3,22 10.8,18.8" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/><polygon points="17.5,7.4 22.2,4.7 22.2,11 17.5,13.7" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/>`
  },
  {
    id: "ansible",
    name: "Ansible",
    category: "databases-cloud",
    color: "#EE0000",
    svg: (c) => `<circle cx="12" cy="12" r="9" stroke="${c}" stroke-width="1.8"/><path d="M12.2 6.5L16.2 16.5L11.4 12.6L8.2 16.5L12.2 6.5Z" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/>`
  },
  {
    id: "azure",
    name: "Azure",
    category: "databases-cloud",
    color: "#0078D4",
    svg: (c) => `<path d="M13 3.5L5.2 18.5H9.6L15 8L19.5 18.5H11.5L13 15.5H15.5" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 3.5L21 18.5H18" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`
  },
  {
    id: "prometheus",
    name: "Prometheus",
    category: "databases-cloud",
    color: "#E6522C",
    svg: (c) => `<circle cx="12" cy="12" r="9" stroke="${c}" stroke-width="1.7"/><path d="M12 15.5C9.2 15.5 7.8 13.6 8.3 11.1C8.8 12.1 9.6 12.3 9.9 10.6C10.3 8.8 11.6 7.4 12 6.2C12.7 8 13.8 9.2 14.1 10.9C14.5 12 15 11.9 15.6 10.8C16.2 13.4 14.8 15.5 12 15.5Z" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/><line x1="8" y1="18" x2="16" y2="18" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/>`
  },
  {
    id: "grafana",
    name: "Grafana",
    category: "databases-cloud",
    color: "#F46800",
    svg: (c) => `<path d="M12 19C7.8 19 4.8 16 4.8 11.8C4.8 7.5 8 4.6 12.1 4.6C16 4.6 18.8 7.3 18.8 10.8C18.8 13.8 16.5 16 13.6 16C11.4 16 9.8 14.4 9.8 12.3C9.8 10.7 11 9.6 12.5 9.6C13.7 9.6 14.5 10.4 14.5 11.5" stroke="${c}" stroke-width="1.7" stroke-linecap="round"/><path d="M12 2.5V4.6M18.2 5.4L16.7 6.9M21.2 11.5H19M5.8 5.4L7.3 6.9M2.8 11.5H5" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/>`
  },
  {
    id: "datadog",
    name: "Datadog",
    category: "databases-cloud",
    color: "#632CA6",
    svg: (c) => `<rect x="4" y="4" width="16" height="16" rx="3" stroke="${c}" stroke-width="1.7"/><path d="M7.5 16L9.5 10.5L12 13L14.5 8.5L16.5 16" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.5" cy="10.5" r="1" fill="${c}"/><circle cx="14.5" cy="8.5" r="1" fill="${c}"/>`
  },
  {
    id: "sentry",
    name: "Sentry",
    category: "databases-cloud",
    color: "#8B5CF6",
    svg: (c) => `<path d="M13.3 4.2L19.8 15.8C20.2 16.5 19.7 17.5 18.8 17.5H15.5" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 8.2L16.3 17.5H12.4" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.6 12.2L11.7 17.5H5.2C4.3 17.5 3.8 16.5 4.2 15.8L6.8 11.2" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`
  },
  {
    id: "gitlab",
    name: "GitLab",
    category: "databases-cloud",
    color: "#FC6D26",
    svg: (c) => `<path d="M12 20.2L4.2 14.3L6.2 4.5L9.3 10.8H14.7L17.8 4.5L19.8 14.3L12 20.2Z" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"/><path d="M4.2 14.3L9.3 10.8L12 20.2L14.7 10.8L19.8 14.3" stroke="${c}" stroke-width="1.3" stroke-linejoin="round"/>`
  },
  {
    id: "bitbucket",
    name: "Bitbucket",
    category: "databases-cloud",
    color: "#2684FF",
    svg: (c) => `<path d="M3.5 5H20.5L18.4 19H5.6L3.5 5Z" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"/><path d="M8.8 10H15.2L14.3 15H9.7L8.8 10Z" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/>`
  },
  {
    id: "githubactions",
    name: "GitHub Actions",
    category: "databases-cloud",
    color: "#2088FF",
    svg: (c) => `<circle cx="7" cy="7" r="3" stroke="${c}" stroke-width="1.7"/><circle cx="17" cy="7" r="3" stroke="${c}" stroke-width="1.7"/><circle cx="12" cy="17.5" r="3" stroke="${c}" stroke-width="1.7"/><path d="M10 7H14M8.5 9.6L10.8 14.8M15.5 9.6L13.2 14.8" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/><polygon points="6.2,5.6 8.6,7 6.2,8.4" fill="${c}"/>`
  },
  {
    id: "bash",
    name: "Bash",
    category: "languages",
    color: "#4EAA25",
    svg: (c) => `<rect x="3" y="4.5" width="18" height="15" rx="3" stroke="${c}" stroke-width="1.8"/><path d="M7 9.5L10.2 12L7 14.5" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><line x1="12" y1="14.8" x2="16.5" y2="14.8" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/>`
  },
  {
    id: "fastapi",
    name: "FastAPI",
    category: "frameworks",
    color: "#05998B",
    svg: (c) => `<circle cx="12" cy="12" r="9" stroke="${c}" stroke-width="1.8"/><path d="M13 5.5L8 13H12L11 18.5L16 11H12L13 5.5Z" fill="${c}"/>`
  },
  {
    id: "dynamodb",
    name: "DynamoDB",
    category: "databases-cloud",
    color: "#4053D6",
    svg: (c) => `<ellipse cx="12" cy="6" rx="7" ry="2.6" stroke="${c}" stroke-width="1.7"/><path d="M5 6V17.5C5 19 8.1 20 12 20C15.9 20 19 19 19 17.5V6" stroke="${c}" stroke-width="1.7"/><path d="M12.8 9.2L9.4 13.5H12.2L11.2 17.5L14.8 13H12L12.8 9.2Z" fill="${c}"/>`
  },
  {
    id: "sonarqube",
    name: "SonarQube",
    category: "tools-os",
    color: "#4E9BCD",
    svg: (c) => `<path d="M4.5 18.5C4.5 11.8 9.8 6.5 16.5 6.5" stroke="${c}" stroke-width="1.7" stroke-linecap="round"/><path d="M4.5 14C4.5 9.8 7.8 6.5 12 6.5" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0.75"/><path d="M8.5 18.5C8.5 14 12 10.5 16.5 10.5" stroke="${c}" stroke-width="1.7" stroke-linecap="round"/><circle cx="17.5" cy="17.5" r="2.2" fill="${c}"/>`
  },
  {
    id: "trivy",
    name: "Trivy",
    category: "tools-os",
    color: "#19A7CE",
    svg: (c) => `<path d="M12 3L19.5 6V11.8C19.5 16.4 16.4 19.7 12 21.2C7.6 19.7 4.5 16.4 4.5 11.8V6L12 3Z" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"/><path d="M8.5 11.2L11 13.7L15.8 8.8" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
  }
];

// ../packages/core/src/icons/tech-dylan.ts
var DYLAN_TECH_ICONS = [
  {
    id: "go",
    name: "Go",
    category: "languages",
    color: "#00ADD8",
    svg: (c) => `<rect x="2" y="6" width="20" height="12" rx="6" stroke="${c}" stroke-width="2"/><text x="12" y="15" text-anchor="middle" font-family="ui-monospace,monospace" font-size="8.5" font-weight="800" fill="${c}">GO</text>`
  },
  {
    id: "php",
    name: "PHP",
    category: "languages",
    color: "#8892BF",
    svg: (c) => `<ellipse cx="12" cy="12" rx="10.5" ry="6.5" stroke="${c}" stroke-width="1.8"/><text x="12" y="14.5" text-anchor="middle" font-family="ui-monospace,monospace" font-size="7.2" font-weight="800" fill="${c}">PHP</text>`
  },
  {
    id: "java",
    name: "Java",
    category: "languages",
    color: "#F89820",
    svg: (c) => `<path d="M5 10h11v4.5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V10Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><path d="M16 11h2a2 2 0 0 1 0 4h-2" stroke="${c}" stroke-width="1.8"/><path d="M8 7c0-1.5 1.5-2 1.5-3.5M12 7c0-1.5 1.5-2 1.5-3.5" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/><line x1="4" y1="21.5" x2="18" y2="21.5" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/>`
  },
  {
    id: "typescript",
    name: "TypeScript",
    category: "languages",
    color: "#3178C6",
    svg: (c) => `<rect x="3" y="3" width="18" height="18" rx="3.5" stroke="${c}" stroke-width="1.9"/><text x="13" y="16.5" text-anchor="middle" font-family="ui-monospace,monospace" font-size="9" font-weight="800" fill="${c}">TS</text>`
  },
  {
    id: "javascript",
    name: "JavaScript",
    category: "languages",
    color: "#F7DF1E",
    svg: (c) => `<rect x="3" y="3" width="18" height="18" rx="3.5" stroke="${c}" stroke-width="1.9"/><text x="13" y="16.5" text-anchor="middle" font-family="ui-monospace,monospace" font-size="9" font-weight="800" fill="${c}">JS</text>`
  },
  {
    id: "python",
    name: "Python",
    category: "languages",
    color: "#3776AB",
    svg: (c) => `<path d="M12 3c-3.2 0-3 1.4-3 3v2h5.5v1H7c-2.2 0-4 1.5-4 4s1.8 4 4 4h1.5v-2.2c0-1.7 1.3-3 3-3h4c1.4 0 2.5-1.1 2.5-2.5V6c0-1.6-1.4-3-6-3Zm-1.8 2a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8Z" fill="${c}"/><path d="M12 21c3.2 0 3-1.4 3-3v-2H9.5v-1H17c2.2 0 4-1.5 4-4s-1.8-4-4-4h-1.5v2.2c0 1.7-1.3 3-3 3h-4c-1.4 0-2.5 1.1-2.5 2.5V18c0 1.6 1.4 3 6 3Zm1.8-2a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Z" fill="#FFD43B"/>`
  },
  {
    id: "cpp",
    name: "C++",
    category: "languages",
    color: "#00599C",
    svg: (c) => `<polygon points="12,2.5 20.5,7.3 20.5,16.7 12,21.5 3.5,16.7 3.5,7.3" stroke="${c}" stroke-width="1.8"/><text x="12" y="14.5" text-anchor="middle" font-family="ui-monospace,monospace" font-size="7.4" font-weight="800" fill="${c}">C++</text>`
  },
  {
    id: "c",
    name: "C",
    category: "languages",
    color: "#A8B9CC",
    svg: (c) => `<polygon points="12,2.5 20.5,7.3 20.5,16.7 12,21.5 3.5,16.7 3.5,7.3" stroke="${c}" stroke-width="1.8"/><text x="12" y="15.2" text-anchor="middle" font-family="ui-monospace,monospace" font-size="9.5" font-weight="800" fill="${c}">C</text>`
  },
  {
    id: "csharp",
    name: "C#",
    category: "languages",
    color: "#9B4F96",
    svg: (c) => `<polygon points="12,2.5 20.5,7.3 20.5,16.7 12,21.5 3.5,16.7 3.5,7.3" stroke="${c}" stroke-width="1.8"/><text x="12" y="14.8" text-anchor="middle" font-family="ui-monospace,monospace" font-size="8.2" font-weight="800" fill="${c}">C#</text>`
  },
  {
    id: "html5",
    name: "HTML5",
    category: "languages",
    color: "#E34F26",
    svg: (c) => `<path d="M4 3h16l-1.5 15.5L12 21l-6.5-2.5L4 3Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><path d="M16 7.5H8l.4 4h7.2l-.5 4.2L12 16.8l-3.1-1.1-.2-2" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`
  },
  {
    id: "css3",
    name: "CSS3",
    category: "languages",
    color: "#264DE4",
    svg: (c) => `<path d="M4 3h16l-1.5 15.5L12 21l-6.5-2.5L4 3Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><path d="M7.5 7.5h8.8l-.6 3.8H9.2m6.1 0-.4 4.2-2.9 1.1-2.9-1.1-.2-1.8" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`
  },
  {
    id: "laravel",
    name: "Laravel",
    category: "frameworks",
    color: "#FF2D20",
    svg: (c) => `<path d="M4 6l4-2 4 2v7l4-2 4 2v5l-4 2-4-2v-3l-4 2-4-2V6Z" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"/><path d="M8 4v9m4-7v7m4 2v5" stroke="${c}" stroke-width="1.4"/>`
  },
  {
    id: "vue",
    name: "Vue 3",
    category: "frameworks",
    color: "#42B883",
    svg: (c) => `<polygon points="2.5,4.5 9.5,4.5 12,8.8 14.5,4.5 21.5,4.5 12,20.5" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><polyline points="6.8,4.5 12,13.5 17.2,4.5" stroke="#35495E" stroke-width="1.8" stroke-linejoin="round"/>`
  },
  {
    id: "wails",
    name: "Wails",
    category: "frameworks",
    color: "#DF2C35",
    svg: (c) => `<rect x="3" y="4" width="18" height="16" rx="3" stroke="${c}" stroke-width="1.8"/><path d="M6.5 9.5l2.2 6 3.3-4.5 3.3 4.5 2.2-6" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
  },
  {
    id: "express",
    name: "Express",
    category: "frameworks",
    color: "#A1A1AA",
    svg: (c) => `<circle cx="12" cy="12" r="9.2" stroke="${c}" stroke-width="1.6" stroke-dasharray="3 2"/><text x="12" y="15" text-anchor="middle" font-family="ui-monospace,monospace" font-size="8.5" font-weight="700" fill="${c}">ex</text>`
  },
  {
    id: "vite",
    name: "Vite",
    category: "frameworks",
    color: "#BD34FE",
    svg: (c) => `<polygon points="21,4 12,21 3,4 12,7.5" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><polyline points="14,5.5 9.5,12 13,12 10.5,17" stroke="#FFEA83" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`
  },
  {
    id: "nodejs",
    name: "Node.js",
    category: "frameworks",
    color: "#5FA04E",
    svg: (c) => `<polygon points="12,2.5 20,7 20,17 12,21.5 4,17 4,7" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.5 15V9l5 6V9" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
  },
  {
    id: "tailwind",
    name: "Tailwind",
    category: "frameworks",
    color: "#38BDF8",
    svg: (c) => `<path d="M12 6c-2.8 0-4.5 1.4-5.2 4.2 1-1.4 2.2-1.9 3.6-1.6.8.2 1.3.8 1.9 1.4 1 1 2.1 2 4.5 2 2.8 0 4.5-1.4 5.2-4.2-1 1.4-2.2 1.9-3.6 1.6-.8-.2-1.3-.8-1.9-1.4-1-1-2.1-2-4.5-2Zm-5.2 6.8C4 12.8 2.3 14.2 1.6 17c1-1.4 2.2-1.9 3.6-1.6.8.2 1.3.8 1.9 1.4 1 1 2.1 2 4.5 2 2.8 0 4.5-1.4 5.2-4.2-1 1.4-2.2 1.9-3.6 1.6-.8-.2-1.3-.8-1.9-1.4-1-1-2.1-2-4.5-2Z" fill="${c}"/>`
  },
  {
    id: "godot",
    name: "Godot",
    category: "frameworks",
    color: "#478CBF",
    svg: (c) => `<path d="M4.5 9.5 7 5l2.5 2h5L17 5l2.5 4.5v5.5a6 6 0 0 1-6 5.5h-3a6 6 0 0 1-6-5.5V9.5Z" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"/><circle cx="9.2" cy="12" r="1.4" fill="${c}"/><circle cx="14.8" cy="12" r="1.4" fill="${c}"/><path d="M8.5 16h7" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`
  },
  {
    id: "npm",
    name: "npm",
    category: "frameworks",
    color: "#CB3837",
    svg: (c) => `<rect x="2.5" y="7" width="19" height="10" rx="2" stroke="${c}" stroke-width="1.8"/><text x="12" y="14.5" text-anchor="middle" font-family="ui-monospace,monospace" font-size="7.8" font-weight="800" fill="${c}">npm</text>`
  },
  {
    id: "pnpm",
    name: "pnpm",
    category: "frameworks",
    color: "#F69220",
    svg: (c) => `<rect x="3" y="3" width="5" height="5" rx="1" fill="${c}"/><rect x="9.5" y="3" width="5" height="5" rx="1" fill="${c}"/><rect x="16" y="3" width="5" height="5" rx="1" fill="${c}"/><rect x="9.5" y="9.5" width="5" height="5" rx="1" fill="${c}"/><rect x="16" y="9.5" width="5" height="5" rx="1" fill="#A1A1AA"/><rect x="3" y="16" width="5" height="5" rx="1" fill="#A1A1AA"/><rect x="9.5" y="16" width="5" height="5" rx="1" fill="#A1A1AA"/><rect x="16" y="16" width="5" height="5" rx="1" fill="#A1A1AA"/>`
  },
  {
    id: "composer",
    name: "Composer",
    category: "frameworks",
    color: "#C084FC",
    svg: (c) => `<path d="M7 18V7.5L15 5v10.5" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="5.5" cy="18" r="2.2" fill="${c}"/><circle cx="13.5" cy="15.5" r="2.2" fill="${c}"/><path d="M18 8c1.4 1.5 1.4 4 0 5.5" stroke="${c}" stroke-width="1.7" stroke-linecap="round"/>`
  },
  {
    id: "mysql",
    name: "MySQL",
    category: "databases-cloud",
    color: "#00758F",
    svg: (c) => `<ellipse cx="12" cy="6.5" rx="7.5" ry="3" stroke="${c}" stroke-width="1.8"/><path d="M4.5 6.5v11c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-11" stroke="${c}" stroke-width="1.8"/><path d="M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3" stroke="${c}" stroke-width="1.6"/>`
  },
  {
    id: "postgresql",
    name: "PostgreSQL",
    category: "databases-cloud",
    color: "#336791",
    svg: (c) => `<path d="M12 4c-4.5 0-7.5 2.6-7.5 6.8 0 3.2 1.8 5.2 4 6v3.7l2.5-1.5 1 .2c4.5 0 7.5-2.8 7.5-8.4C19.5 6.6 16.5 4 12 4Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="9.8" cy="10" r="1" fill="${c}"/><circle cx="14.2" cy="10" r="1" fill="${c}"/><path d="M16 14c1 1.5.5 3.5-1 4.2" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`
  },
  {
    id: "mongodb",
    name: "MongoDB",
    category: "databases-cloud",
    color: "#47A248",
    svg: (c) => `<path d="M12 2.5c3.8 4 5.5 7.5 5.5 11.2 0 3.2-2.2 5.4-5.5 6.8-3.3-1.4-5.5-3.6-5.5-6.8C6.5 10 8.2 6.5 12 2.5Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><line x1="12" y1="8" x2="12" y2="22" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`
  },
  {
    id: "sqlite",
    name: "SQLite",
    category: "databases-cloud",
    color: "#60A5FA",
    svg: (c) => `<rect x="4" y="4" width="16" height="16" rx="3" stroke="${c}" stroke-width="1.8"/><path d="M7.5 15.5c2-4.5 5-7 9-8-1.5 3.5-4.5 6.5-9 8Z" fill="${c}"/>`
  },
  {
    id: "sqlserver",
    name: "SQL Server",
    category: "databases-cloud",
    color: "#EF4444",
    svg: (c) => `<ellipse cx="11" cy="6.5" rx="6.5" ry="2.6" stroke="${c}" stroke-width="1.7"/><path d="M4.5 6.5v10.5c0 1.4 2.9 2.6 6.5 2.6s6.5-1.2 6.5-2.6V6.5" stroke="${c}" stroke-width="1.7"/><path d="M18.5 12l2.5 2.5-2.5 2.5" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`
  },
  {
    id: "digitalocean",
    name: "DigitalOcean",
    category: "databases-cloud",
    color: "#0080FF",
    svg: (c) => `<path d="M12 19a7 7 0 1 0-7-7h3.2a3.8 3.8 0 1 1 3.8 3.8V19Z" fill="${c}"/><rect x="8.2" y="15.2" width="3" height="3" fill="${c}"/><rect x="5.5" y="18.2" width="2.5" height="2.5" fill="${c}"/>`
  },
  {
    id: "docker",
    name: "Docker",
    category: "databases-cloud",
    color: "#2496ED",
    svg: (c) => `<rect x="6" y="7" width="3" height="3" rx=".5" fill="${c}"/><rect x="10" y="7" width="3" height="3" rx=".5" fill="${c}"/><rect x="10" y="3.3" width="3" height="3" rx=".5" fill="${c}"/><rect x="14" y="7" width="3" height="3" rx=".5" fill="${c}"/><path d="M3 12h16.5c.8 0 1.4-.5 1.8-1.2.4.9.5 2-.1 3-1 2.7-4 5.2-9 5.2-5.3 0-8.7-2.6-9.2-7Z" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"/>`
  },
  {
    id: "git",
    name: "Git",
    category: "databases-cloud",
    color: "#F05032",
    svg: (c) => `<rect x="4.5" y="4.5" width="15" height="15" rx="2.5" transform="rotate(45 12 12)" stroke="${c}" stroke-width="1.8"/><circle cx="12" cy="8.5" r="1.4" fill="${c}"/><circle cx="12" cy="15.5" r="1.4" fill="${c}"/><circle cx="15.5" cy="12" r="1.4" fill="${c}"/><path d="M12 9.8v4.4M12 11l2.5 1" stroke="${c}" stroke-width="1.6"/>`
  },
  {
    id: "github",
    name: "GitHub",
    category: "databases-cloud",
    color: "#94A3B8",
    svg: (c) => `<path d="M12 3a9 9 0 0 0-2.85 17.54c.45.08.62-.2.62-.43v-1.5c-2.5.54-3.03-1.06-3.03-1.06-.41-1.04-1-1.32-1-1.32-.82-.56.06-.55.06-.55.9.06 1.38.93 1.38.93.8 1.38 2.11.98 2.62.75.08-.58.31-.98.57-1.2-2-.23-4.1-1-4.1-4.44 0-.98.35-1.78.93-2.4-.09-.23-.4-1.15.09-2.4 0 0 .76-.24 2.48.92a8.6 8.6 0 0 1 4.5 0c1.72-1.16 2.48-.92 2.48-.92.49 1.25.18 2.17.09 2.4.58.62.93 1.42.93 2.4 0 3.45-2.1 4.21-4.11 4.43.32.28.61.82.61 1.66v2.46c0 .24.16.52.62.43A9 9 0 0 0 12 3Z" fill="${c}"/>`
  },
  {
    id: "postman",
    name: "Postman",
    category: "databases-cloud",
    color: "#FF6C37",
    svg: (c) => `<circle cx="12" cy="12" r="9" stroke="${c}" stroke-width="1.8"/><path d="M8.5 15.5l6.8-6.8m-2.3 0h2.3v2.3" stroke="${c}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`
  },
  {
    id: "linux",
    name: "Linux",
    category: "tools-os",
    color: "#EAB308",
    svg: (c) => `<path d="M12 3.5c-2.2 0-3.5 1.8-3.5 4.2 0 1.4-.6 2.5-1.5 3.6-1 1.2-1.5 2.5-1.5 4 0 2.5 2.8 4.2 6.5 4.2s6.5-1.7 6.5-4.2c0-1.5-.5-2.8-1.5-4-.9-1.1-1.5-2.2-1.5-3.6 0-2.4-1.3-4.2-3.5-4.2Z" stroke="${c}" stroke-width="1.7"/><path d="M10.5 9.5h3l-1.5 1.8-1.5-1.8Z" fill="${c}"/><circle cx="10" cy="7.5" r=".9" fill="${c}"/><circle cx="14" cy="7.5" r=".9" fill="${c}"/>`
  },
  {
    id: "ubuntu",
    name: "Ubuntu",
    category: "tools-os",
    color: "#E95420",
    svg: (c) => `<circle cx="12" cy="12" r="5.5" stroke="${c}" stroke-width="2"/><circle cx="12" cy="4" r="2" fill="${c}"/><circle cx="5.1" cy="16" r="2" fill="${c}"/><circle cx="18.9" cy="16" r="2" fill="${c}"/>`
  },
  {
    id: "arch",
    name: "Arch",
    category: "tools-os",
    color: "#1793D1",
    svg: (c) => `<path d="M12 3c-1.8 4.6-4.4 9.9-8 16.5 2.5-1.4 4.7-2.2 6.6-2.4-.2-.9-.1-2 .6-2.8.8-.8 2-.8 2.8 0 .7.8.8 1.9.6 2.8 1.9.2 4.1 1 6.6 2.4C16.4 12.9 13.8 7.6 12 3Z" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"/>`
  },
  {
    id: "virtualbox",
    name: "VirtualBox",
    category: "tools-os",
    color: "#60A5FA",
    svg: (c) => `<polygon points="12,3 20.5,7.5 20.5,16.5 12,21 3.5,16.5 3.5,7.5" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><polyline points="6,11.5 8.8,11.5 10.6,16 12.4,8 14.3,14 15.8,11.5 18,11.5" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`
  },
  {
    id: "cisco",
    name: "Cisco",
    category: "tools-os",
    color: "#1BA0D7",
    svg: (c) => `<path d="M4 13v-2m3.2 4V9m3.2 6V7m3.2 8V9m3.2 6v-4m3.2 2v-2" stroke="${c}" stroke-width="2" stroke-linecap="round"/><path d="M5 17.5c4.5 2 9.5 2 14 0" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`
  },
  {
    id: "figma",
    name: "Figma",
    category: "tools-os",
    color: "#F24E1E",
    svg: () => `<path d="M9 3h3v6H9a3 3 0 0 1 0-6Z" stroke="#F24E1E" stroke-width="1.6"/><path d="M12 3h3a3 3 0 0 1 0 6h-3V3Z" stroke="#FF7262" stroke-width="1.6"/><path d="M9 9h3v6H9a3 3 0 0 1 0-6Z" stroke="#A259FF" stroke-width="1.6"/><circle cx="15" cy="12" r="3" stroke="#1ABCFE" stroke-width="1.6"/><path d="M9 15h3v3a3 3 0 1 1-3-3Z" stroke="#0ACF83" stroke-width="1.6"/>`
  },
  {
    id: "vscode",
    name: "VS Code",
    category: "tools-os",
    color: "#007ACC",
    svg: (c) => `<path d="M17.5 3.5 20.5 5v14l-3 1.5L7 10.5l-3.5 2.7-1.5-1V11.8l1.5-1 3.5 2.7L17.5 3.5Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><line x1="17.5" y1="4" x2="17.5" y2="20" stroke="${c}" stroke-width="1.7"/>`
  },
  {
    id: "visualstudio",
    name: "Visual Studio",
    category: "tools-os",
    color: "#A855F7",
    svg: (c) => `<path d="M17.5 3.5 20.5 5v14l-3 1.5L9 13.5 5 16.5l-2-1V8.5l2-1 4 3 8.5-7Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><line x1="17.5" y1="4.5" x2="17.5" y2="19.5" stroke="${c}" stroke-width="1.7"/>`
  },
  {
    id: "intellij",
    name: "IntelliJ",
    category: "tools-os",
    color: "#FE315D",
    svg: (c) => `<rect x="3.5" y="3.5" width="17" height="17" rx="3" stroke="${c}" stroke-width="1.8"/><text x="10.5" y="13.5" text-anchor="middle" font-family="ui-monospace,monospace" font-size="8.5" font-weight="800" fill="${c}">IJ</text><line x1="7" y1="16.8" x2="13.5" y2="16.8" stroke="#A855F7" stroke-width="1.8" stroke-linecap="round"/>`
  }
];

// ../packages/core/src/icons/tech-modern.ts
var MODERN_TECH_ICONS = [
  {
    id: "react",
    name: "React",
    category: "frameworks",
    color: "#61DAFB",
    svg: (c) => `<circle cx="12" cy="12" r="2.2" fill="${c}"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="${c}" stroke-width="1.5"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" stroke="${c}" stroke-width="1.5"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" stroke="${c}" stroke-width="1.5"/>`
  },
  {
    id: "nextjs",
    name: "Next.js",
    category: "frameworks",
    color: "#94A3B8",
    svg: (c) => `<circle cx="12" cy="12" r="9" stroke="${c}" stroke-width="1.8"/><path d="M8.5 16V8l8.2 10.2" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><line x1="15.5" y1="8" x2="15.5" y2="13.5" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/>`
  },
  {
    id: "rust",
    name: "Rust",
    category: "languages",
    color: "#EA580C",
    svg: (c) => `<circle cx="12" cy="12" r="8.5" stroke="${c}" stroke-width="1.8" stroke-dasharray="2.6 1.8"/><circle cx="12" cy="12" r="5.5" stroke="${c}" stroke-width="1.6"/><text x="12" y="15" text-anchor="middle" font-family="ui-monospace,monospace" font-size="8.5" font-weight="800" fill="${c}">R</text>`
  },
  {
    id: "svelte",
    name: "Svelte",
    category: "frameworks",
    color: "#FF3E00",
    svg: (c) => `<path d="M16.6 5.2a4.4 4.4 0 0 0-6-1.2L6.8 6.4a4.2 4.2 0 0 0-1.5 5.4 4 4 0 0 0-.3 4.1 4.4 4.4 0 0 0 6 1.5l3.8-2.4a4.2 4.2 0 0 0 1.5-5.4 4 4 0 0 0 .3-4.4Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><path d="M10.2 13.4c-.9-.4-1.2-1.4-.6-2.2l2.6-2" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`
  },
  {
    id: "astro",
    name: "Astro",
    category: "frameworks",
    color: "#FF5D01",
    svg: (c) => `<path d="M8.2 17L12 4l3.8 13-2.6-1.4-1.2-4.6-1.2 4.6L8.2 17Z" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"/><path d="M10 18.2c.6 1.8 1.8 2.8 3.2 2.8-.6-1.2-.6-2.2 0-3" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`
  },
  {
    id: "angular",
    name: "Angular",
    category: "frameworks",
    color: "#DD0031",
    svg: (c) => `<path d="M12 3l8 2.9-1.2 10.6L12 21l-6.8-4.5L4 5.9 12 3Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.5 16L12 7.5 15.5 16M9.6 13.5h4.8" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`
  },
  {
    id: "kotlin",
    name: "Kotlin",
    category: "languages",
    color: "#7F52FF",
    svg: (c) => `<polygon points="4,4 20,4 12,12 20,20 4,20" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><line x1="4" y1="20" x2="20" y2="4" stroke="${c}" stroke-width="1.6"/>`
  },
  {
    id: "swift",
    name: "Swift",
    category: "languages",
    color: "#F05138",
    svg: (c) => `<path d="M20 17c-2.5 2.5-6.8 3.2-10.5 1.5-2.6-1.2-4.5-3.2-5.5-5.5 2.5 1.5 5 1.8 7 1-3-2-5.2-4.8-6.4-7.8 2.2 2 5 3.6 7.8 4.4-1.2-1.8-2-3.8-2.4-5.6 2.8 2.5 5.4 5.4 7.2 8.2.8-.6 1.5-1.5 1.9-2.5.9 2.2.8 4.5.9 6.3Z" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/>`
  },
  {
    id: "dart",
    name: "Dart",
    category: "languages",
    color: "#0175C2",
    svg: (c) => `<path d="M5 9l4-4h8l3 3v8l-4 4H8l-3-3V9Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><path d="M5 9l11 11M9 5l11 11" stroke="${c}" stroke-width="1.6"/>`
  },
  {
    id: "flutter",
    name: "Flutter",
    category: "frameworks",
    color: "#02569B",
    svg: (c) => `<path d="M14 3L5 12l2.8 2.8L19.6 3H14Z" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"/><path d="M14 11l-4 4 4 6h5.5L14 15.5 19.5 11H14Z" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"/>`
  },
  {
    id: "graphql",
    name: "GraphQL",
    category: "databases-cloud",
    color: "#E10098",
    svg: (c) => `<polygon points="12,3 19.8,7.5 19.8,16.5 12,21 4.2,16.5 4.2,7.5" stroke="${c}" stroke-width="1.6"/><polygon points="12,3.8 19,16.2 5,16.2" stroke="${c}" stroke-width="1.3"/><circle cx="12" cy="3" r="1.5" fill="${c}"/><circle cx="19.8" cy="7.5" r="1.5" fill="${c}"/><circle cx="19.8" cy="16.5" r="1.5" fill="${c}"/><circle cx="12" cy="21" r="1.5" fill="${c}"/><circle cx="4.2" cy="16.5" r="1.5" fill="${c}"/><circle cx="4.2" cy="7.5" r="1.5" fill="${c}"/>`
  },
  {
    id: "redis",
    name: "Redis",
    category: "databases-cloud",
    color: "#DC382D",
    svg: (c) => `<path d="M12 4l8 3.5-8 3.5-8-3.5L12 4Z" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"/><path d="M4 11.5L12 15l8-3.5" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 15.5L12 19l8-3.5" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`
  },
  {
    id: "firebase",
    name: "Firebase",
    category: "databases-cloud",
    color: "#FFCA28",
    svg: (c) => `<path d="M6 17L9 4l4 6.5L17 7l1 10-6 4-6-4Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><path d="M6 17l7-6.5" stroke="${c}" stroke-width="1.5"/>`
  },
  {
    id: "supabase",
    name: "Supabase",
    category: "databases-cloud",
    color: "#3ECF8E",
    svg: (c) => `<path d="M13 3L5.5 13H12l-1 8 7.5-10H12l1-8Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/>`
  },
  {
    id: "aws",
    name: "AWS",
    category: "databases-cloud",
    color: "#FF9900",
    svg: (c) => `<text x="12" y="12.5" text-anchor="middle" font-family="ui-monospace,monospace" font-size="7.6" font-weight="800" fill="${c}">AWS</text><path d="M4.5 16c4.5 3 10.5 3 15 0" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/><path d="M17.5 15l2 1-.6 2.1" stroke="${c}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`
  },
  {
    id: "gcp",
    name: "GCP",
    category: "databases-cloud",
    color: "#4285F4",
    svg: (c) => `<path d="M7.5 18H17a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.6-1.4A3.8 3.8 0 0 0 7.5 18Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/>`
  },
  {
    id: "cloudflare",
    name: "Cloudflare",
    category: "databases-cloud",
    color: "#F38020",
    svg: (c) => `<path d="M6.5 17H19a3 3 0 0 0 .4-6 4.8 4.8 0 0 0-9.2-1.2A3.6 3.6 0 0 0 6.5 17Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><path d="M3 13h3M4 15.5h2" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`
  },
  {
    id: "kubernetes",
    name: "Kubernetes",
    category: "databases-cloud",
    color: "#326CE5",
    svg: (c) => `<polygon points="12,3 19.5,6.8 21,15 15.8,20.5 8.2,20.5 3,15 4.5,6.8" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" stroke="${c}" stroke-width="1.6"/><path d="M12 5v4M12 15v4M5.8 9.2l3.4 1.8M18.2 9.2l-3.4 1.8M7 17l2.8-2.6M17 17l-2.8-2.6" stroke="${c}" stroke-width="1.4" stroke-linecap="round"/>`
  },
  {
    id: "nginx",
    name: "Nginx",
    category: "databases-cloud",
    color: "#009639",
    svg: (c) => `<polygon points="12,2.5 20.2,7.2 20.2,16.8 12,21.5 3.8,16.8 3.8,7.2" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.5 16V8l7 8V8" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
  },
  {
    id: "prisma",
    name: "Prisma",
    category: "databases-cloud",
    color: "#5A67D8",
    svg: (c) => `<path d="M11 3.5L4.5 16.5l7 4 8-3L11 3.5Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><line x1="11" y1="3.5" x2="11.5" y2="20.5" stroke="${c}" stroke-width="1.6"/>`
  },
  {
    id: "bun",
    name: "Bun",
    category: "frameworks",
    color: "#FBF0DF",
    svg: (c) => `<ellipse cx="12" cy="13" rx="8.5" ry="7" stroke="${c}" stroke-width="1.8"/><path d="M10 6.5l1.5 1.8M14 6.5l-1.5 1.8" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/><circle cx="9.2" cy="13.2" r="1" fill="${c}"/><circle cx="14.8" cy="13.2" r="1" fill="${c}"/><path d="M10.5 15.8q1.5 1.2 3 0" stroke="${c}" stroke-width="1.4" stroke-linecap="round"/>`
  },
  {
    id: "deno",
    name: "Deno",
    category: "frameworks",
    color: "#70FFAF",
    svg: (c) => `<circle cx="12" cy="12" r="9" stroke="${c}" stroke-width="1.8"/><path d="M8.5 19c0-5 2-8.5 5-9.5 1.8-.6 3.5-.1 4.5.8" stroke="${c}" stroke-width="1.7" stroke-linecap="round"/><circle cx="14.5" cy="11.2" r="1" fill="${c}"/>`
  },
  {
    id: "tauri",
    name: "Tauri",
    category: "frameworks",
    color: "#24C8DB",
    svg: (c) => `<path d="M14.5 5a4.5 4.5 0 0 0-4.3 3.2" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/><path d="M9.5 19a4.5 4.5 0 0 0 4.3-3.2" stroke="#FFC131" stroke-width="1.8" stroke-linecap="round"/><circle cx="14.5" cy="9" r="2" fill="#FFC131"/><circle cx="9.5" cy="15" r="2" fill="${c}"/>`
  },
  {
    id: "electron",
    name: "Electron",
    category: "frameworks",
    color: "#47848F",
    svg: (c) => `<circle cx="12" cy="12" r="1.8" fill="${c}"/><ellipse cx="12" cy="12" rx="9" ry="3.5" transform="rotate(30 12 12)" stroke="${c}" stroke-width="1.5"/><ellipse cx="12" cy="12" rx="9" ry="3.5" transform="rotate(-30 12 12)" stroke="${c}" stroke-width="1.5"/><circle cx="19.5" cy="12" r="1.4" fill="${c}"/>`
  },
  {
    id: "neovim",
    name: "Neovim",
    category: "tools-os",
    color: "#57A143",
    svg: (c) => `<path d="M5 4l3 2v12l-3 2V4Z" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/><path d="M19 4l-3 2v12l3 2V4Z" stroke="#519ABA" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 6l8 12" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`
  },
  {
    id: "sass",
    name: "Sass",
    category: "languages",
    color: "#CC6699",
    svg: (c) => `<circle cx="12" cy="12" r="9" stroke="${c}" stroke-width="1.7"/><text x="12" y="15" text-anchor="middle" font-family="ui-monospace,monospace" font-size="8.2" font-weight="800" font-style="italic" fill="${c}">Sass</text>`
  }
];

// ../packages/core/src/icons/index.ts
var TECH_ICONS = [
  ...DYLAN_TECH_ICONS,
  ...MODERN_TECH_ICONS,
  ...DEVOPS_TECH_ICONS
];
var TECH_ICON_MAP = new Map(TECH_ICONS.map((icon) => [icon.id, icon]));
function getTechIcon(id) {
  return TECH_ICON_MAP.get(id.toLowerCase());
}

// ../packages/core/src/renderers/tech-stack.ts
function renderSingleIconFile(icon, style, ctx, mode) {
  const t = getModeTokens(ctx.theme, mode);
  const fonts = pickFonts(ctx.theme.fontStyle);
  const strokeColor = icon.id === "github" || icon.id === "nextjs" ? t.text : icon.color;
  if (style === "minimal-pill") {
    const label = truncateText(icon.name, 14);
    const width = Math.max(88, label.length * 7.2 + 44);
    const svg2 = svgDoc({
      width,
      height: 36,
      title: icon.name,
      body: `  <rect x="1" y="1" width="${width - 2}" height="34" rx="17" fill="${t.surface}" stroke="${t.border}" stroke-width="1.25"/>
  <g transform="translate(11, 7) scale(0.9)">${icon.svg(strokeColor)}</g>
  <text x="38" y="22" font-family="${fonts.mono}" font-size="11.5" font-weight="600" fill="${t.text}">${escapeXml(label)}</text>`
    });
    return { svg: svg2, width, height: 36 };
  }
  if (style === "compact-tile") {
    const svg2 = svgDoc({
      width: 56,
      height: 56,
      title: icon.name,
      body: `  <rect x="1" y="1" width="54" height="54" rx="10" fill="${t.surface}" stroke="${t.border}" stroke-width="1.25"/>
  <g transform="translate(15, 15) scale(1.08)">${icon.svg(strokeColor)}</g>`
    });
    return { svg: svg2, width: 56, height: 56 };
  }
  const lblSize = icon.name.length > 10 ? 8 : 9.4;
  const svg = svgDoc({
    width: 72,
    height: 68,
    title: icon.name,
    body: `  <rect x="1" y="1" width="70" height="66" rx="12" fill="${t.surface}" stroke="${t.border}" stroke-width="1.25"/>
  <g transform="translate(23, 12) scale(1.08)">${icon.svg(strokeColor)}</g>
  <text x="36" y="55" text-anchor="middle" font-family="${fonts.mono}" font-size="${lblSize}" font-weight="600" fill="${t.text}">${escapeXml(truncateText(icon.name, 12))}</text>`
  });
  return { svg, width: 72, height: 68 };
}
function renderBoard(block, ctx, mode) {
  const t = getModeTokens(ctx.theme, mode);
  const fonts = pickFonts(ctx.theme.fontStyle);
  const rx = ctx.theme.radiusPx;
  const cardW = block.style === "minimal-pill" ? 126 : block.style === "compact-tile" ? 56 : 74;
  const cardH = block.style === "minimal-pill" ? 36 : block.style === "compact-tile" ? 56 : 68;
  const gapX = 10;
  const gapY = 10;
  const innerW = 848;
  const cols = Math.max(1, Math.floor((innerW + gapX) / (cardW + gapX)));
  let y = 24;
  const sections = [];
  for (const group of block.groups) {
    const resolved = group.icons.map((id) => getTechIcon(id)).filter((i) => Boolean(i));
    if (resolved.length === 0) continue;
    sections.push(
      `<text x="26" y="${y + 12}" font-family="${fonts.mono}" font-size="10.5" font-weight="700" letter-spacing="0.12em" fill="${t.accent}">${escapeXml(truncateText(group.title.toUpperCase(), 38))}</text>`
    );
    y += 24;
    for (let i = 0; i < resolved.length; i++) {
      const icon = resolved[i];
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = 26 + col * (cardW + gapX);
      const cy = y + row * (cardH + gapY);
      const strokeColor = icon.id === "github" || icon.id === "nextjs" ? t.text : icon.color;
      if (block.style === "minimal-pill") {
        sections.push(
          `<g transform="translate(${x}, ${cy})">
    <rect x="0" y="0" width="${cardW}" height="${cardH}" rx="18" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
    <g transform="translate(10, 7) scale(0.9)">${icon.svg(strokeColor)}</g>
    <text x="36" y="22" font-family="${fonts.mono}" font-size="10.5" font-weight="600" fill="${t.text}">${escapeXml(truncateText(icon.name, 11))}</text>
  </g>`
        );
      } else if (block.style === "compact-tile") {
        sections.push(
          `<g transform="translate(${x}, ${cy})">
    <title>${escapeXml(icon.name)}</title>
    <rect x="0" y="0" width="${cardW}" height="${cardH}" rx="10" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
    <g transform="translate(15, 15) scale(1.08)">${icon.svg(strokeColor)}</g>
  </g>`
        );
      } else {
        const lblSize = icon.name.length > 10 ? 7.8 : 9.2;
        sections.push(
          `<g transform="translate(${x}, ${cy})">
    <rect x="0" y="0" width="${cardW}" height="${cardH}" rx="11" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
    <line x1="18" y1="0.5" x2="${cardW - 18}" y2="0.5" stroke="${strokeColor}" stroke-opacity="0.7" stroke-width="1.5"/>
    <g transform="translate(24, 12) scale(1.08)">${icon.svg(strokeColor)}</g>
    <text x="37" y="55" text-anchor="middle" font-family="${fonts.mono}" font-size="${lblSize}" font-weight="600" fill="${t.text}">${escapeXml(truncateText(icon.name, 12))}</text>
  </g>`
        );
      }
    }
    const rows = Math.ceil(resolved.length / cols);
    y += rows * cardH + Math.max(0, rows - 1) * gapY + 22;
  }
  const height = Math.max(120, y + 4);
  const body = `  <rect x="1" y="1" width="898" height="${height - 2}" rx="${rx}" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
  ${sections.join("\n  ")}`;
  return {
    svg: svgDoc({
      width: 900,
      height,
      title: "Tech Stack",
      style: reducedMotionCss(ctx.theme.animations),
      body
    }),
    height
  };
}
function renderYamlTree(block, ctx, mode) {
  const t = getModeTokens(ctx.theme, mode);
  const fonts = pickFonts(ctx.theme.fontStyle);
  const rx = ctx.theme.radiusPx;
  const groups = block.groups.slice(0, 6);
  const rows = Math.ceil(groups.length / 2);
  const cellW = 422;
  const cellH = 122;
  const gapX = 16;
  const gapY = 14;
  const bodyTop = 54;
  const bodyBottom = bodyTop + rows * cellH + Math.max(0, rows - 1) * gapY;
  const height = bodyBottom + 54;
  const cmdTitle = truncateText(
    block.commandTitle || `${ctx.metrics.username || "dev"}:~$ cat tech-stack.yaml`,
    52
  );
  const statusFooter = truncateText(
    block.statusFooter || "status: ready  \xB7  environment: production",
    70
  );
  const cells = groups.map((group, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 20 + col * (cellW + gapX);
    const y = bodyTop + row * (cellH + gapY);
    const branch = idx === groups.length - 1 ? "\u2570\u2500" : "\u251C\u2500";
    const keySlug = group.title.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
    const resolved = group.icons.map((id) => getTechIcon(id)).filter((icon) => Boolean(icon)).slice(0, 9);
    const iconsSvg = resolved.map((icon, i) => {
      const strokeColor = icon.id === "github" || icon.id === "nextjs" ? t.text : icon.color;
      const ix = 16 + i * 42;
      return `<g transform="translate(${ix}, 44)">
      <title>${escapeXml(icon.name)}</title>
      <rect x="0" y="0" width="34" height="34" rx="8" fill="${t.bg}" stroke="${t.border}" stroke-width="1"/>
      <g transform="translate(5, 5)">${icon.svg(strokeColor)}</g>
    </g>`;
    }).join("\n    ");
    const namesLine = truncateText(resolved.map((i) => i.name).join(" \xB7 "), 68);
    return `<g transform="translate(${x}, ${y})">
    <rect x="0" y="0" width="${cellW}" height="${cellH}" rx="10" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
    <text x="16" y="26" font-family="${fonts.mono}" font-size="12" font-weight="700"><tspan fill="${t.accent}">${branch}</tspan> <tspan fill="${t.syntax.property}">${escapeXml(keySlug || "stack")}:</tspan></text>
    ${iconsSvg}
    <text x="16" y="104" font-family="${fonts.mono}" font-size="9.2" fill="${t.textMuted}">${escapeXml(namesLine)}</text>
  </g>`;
  }).join("\n  ");
  const body = `  <rect x="1" y="1" width="898" height="${height - 2}" rx="${rx}" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
  <path d="M2 ${rx + 1} A${rx} ${rx} 0 0 1 ${rx + 1} 2 H${899 - rx} A${rx} ${rx} 0 0 1 898 ${rx + 1} V38 H2 Z" fill="${t.surfaceAlt}"/>
  <line x1="2" y1="38" x2="898" y2="38" stroke="${t.border}" stroke-width="1"/>
  <circle cx="22" cy="20" r="5" fill="#ff5f57"/>
  <circle cx="38" cy="20" r="5" fill="#febc2e"/>
  <circle cx="54" cy="20" r="5" fill="#28c840"/>
  <text x="74" y="24" font-family="${fonts.mono}" font-size="11.5" font-weight="600" fill="${t.textMuted}">${escapeXml(cmdTitle)}</text>
  ${cells}
  <line x1="2" y1="${height - 38}" x2="898" y2="${height - 38}" stroke="${t.border}" stroke-width="1"/>
  <circle cx="26" cy="${height - 19}" r="3.5" fill="${t.accent}"/>
  <text x="38" y="${height - 15}" font-family="${fonts.mono}" font-size="11" fill="${t.textMuted}">${escapeXml(statusFooter)}</text>`;
  return {
    svg: svgDoc({
      width: 900,
      height,
      title: "Tech Stack YAML",
      style: reducedMotionCss(ctx.theme.animations),
      body
    }),
    height
  };
}
function renderTechStack(block, ctx) {
  if (block.layout === "individual") {
    const seen = /* @__PURE__ */ new Set();
    const out = [];
    for (const group of block.groups) {
      for (const id of group.icons) {
        if (seen.has(id)) continue;
        const icon = getTechIcon(id);
        if (!icon) continue;
        seen.add(id);
        const dark2 = renderSingleIconFile(icon, block.style, ctx, "dark");
        const light2 = renderSingleIconFile(icon, block.style, ctx, "light");
        out.push({
          assetKey: `${block.id}-icon-${icon.id}`,
          filenameBase: `icons/${icon.id}`,
          width: dark2.width,
          height: dark2.height,
          dark: dark2.svg,
          light: light2.svg,
          alt: icon.name
        });
      }
    }
    return out;
  }
  if (block.style === "yaml-tree") {
    const dark2 = renderYamlTree(block, ctx, "dark");
    const light2 = renderYamlTree(block, ctx, "light");
    return [
      {
        assetKey: block.id,
        filenameBase: block.id,
        width: 900,
        height: dark2.height,
        dark: dark2.svg,
        light: light2.svg,
        alt: "Tech Stack YAML Tree"
      }
    ];
  }
  const dark = renderBoard(block, ctx, "dark");
  const light = renderBoard(block, ctx, "light");
  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height: dark.height,
      dark: dark.svg,
      light: light.svg,
      alt: "Tech Stack"
    }
  ];
}

// ../packages/core/src/renderers/typing-banner.ts
function renderOne8(block, ctx, mode) {
  const t = getModeTokens(ctx.theme, mode);
  const fonts = pickFonts(ctx.theme.fontStyle);
  const anim = ctx.theme.animations;
  const lines = block.lines.slice(0, 4).map((l) => truncateText(l, 64));
  const firstLine = lines[0] ?? "Hello world!";
  const count = Math.max(1, lines.length);
  const speed = Math.max(2, Math.min(8, block.speedSeconds || 3.2));
  const totalDur = count * speed;
  const isLeft = block.align === "left";
  const textX = isLeft ? 28 : 450;
  const anchor = isLeft ? "start" : "middle";
  const prefix = block.prefix ? escapeXml(block.prefix) : "";
  const idCursor = defsId(block.id, mode, "cur");
  const idTypeBase = defsId(block.id, mode, "ln");
  const animRules = [];
  let textMarkup = "";
  if (!anim || count === 1) {
    const cursorSpan = block.showCursor ? `<tspan fill="${t.accentSecondary}"${anim ? ` class="${idCursor}"` : ""}>_</tspan>` : "";
    if (anim && block.showCursor) {
      animRules.push(
        `@keyframes ${idCursor}-kf { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }`,
        `.${idCursor} { animation: ${idCursor}-kf 1s steps(1, end) infinite; }`
      );
    }
    textMarkup = `<text x="${textX}" y="38" text-anchor="${anchor}" font-family="${fonts.mono}" font-size="22" font-weight="700" fill="${t.accent}">${prefix}${escapeXml(firstLine)}${cursorSpan}</text>`;
  } else {
    const segPct = 100 / count;
    const revealPct = segPct * 0.42;
    const holdPct = segPct * 0.86;
    const fadePct = segPct * 0.96;
    if (block.showCursor) {
      animRules.push(
        `@keyframes ${idCursor}-kf { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }`,
        `.${idCursor} { animation: ${idCursor}-kf 0.9s steps(1, end) infinite; }`
      );
    }
    const nodes = lines.map((line, idx) => {
      const cls = `${idTypeBase}-${idx}`;
      const delay = (idx * speed).toFixed(2);
      const chars = Math.max(8, (block.prefix.length + line.length) * 1);
      animRules.push(
        `@keyframes ${cls}-kf { 0% { opacity: 0; clip-path: inset(0 100% 0 0); } 1% { opacity: 1; clip-path: inset(0 100% 0 0); } ${revealPct.toFixed(1)}% { opacity: 1; clip-path: inset(0 0% 0 0); } ${holdPct.toFixed(1)}% { opacity: 1; clip-path: inset(0 0% 0 0); } ${fadePct.toFixed(1)}% { opacity: 0; clip-path: inset(0 0% 0 0); } 100% { opacity: 0; clip-path: inset(0 0% 0 0); } }`,
        `.${cls} { opacity: ${idx === 0 ? "1" : "0"}; animation: ${cls}-kf ${totalDur.toFixed(1)}s steps(${chars}, end) ${delay}s infinite; }`
      );
      const cursorSpan = block.showCursor ? `<tspan fill="${t.accentSecondary}" class="${idCursor}">_</tspan>` : "";
      return `<text x="${textX}" y="38" text-anchor="${anchor}" font-family="${fonts.mono}" font-size="22" font-weight="700" fill="${t.accent}" class="${cls}">${prefix}${escapeXml(line)}${cursorSpan}</text>`;
    });
    textMarkup = nodes.join("\n  ");
  }
  const reducedFallback = anim && count > 1 ? `@media (prefers-reduced-motion: reduce) { .${idTypeBase}-0 { opacity: 1 !important; clip-path: none !important; } ${lines.slice(1).map((_, idx) => `.${idTypeBase}-${idx + 1} { display: none !important; }`).join(" ")} }` : "";
  const style = [...animRules, reducedMotionCss(anim), reducedFallback].filter(Boolean).join("\n");
  const body = `  <rect x="1" y="1" width="898" height="60" rx="${Math.min(14, ctx.theme.radiusPx)}" fill="${t.surface}" fill-opacity="${mode === "dark" ? "0.65" : "0.85"}" stroke="${t.border}" stroke-width="1"/>
  ${textMarkup}`;
  return svgDoc({
    width: 900,
    height: 62,
    title: firstLine,
    style,
    body
  });
}
function renderTypingBanner(block, ctx) {
  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height: 62,
      dark: renderOne8(block, ctx, "dark"),
      light: renderOne8(block, ctx, "light"),
      alt: block.lines[0] ?? "Animated tagline"
    }
  ];
}

// ../packages/core/src/renderers/index.ts
function renderBlockAssets(block, ctx) {
  switch (block.type) {
    case "hero":
      return renderHero(block, ctx);
    case "typing-banner":
      return renderTypingBanner(block, ctx);
    case "emblem":
      return renderEmblemBlock(block, ctx);
    case "neofetch":
      return renderNeofetch(block, ctx);
    case "code-card":
      return renderCodeCard(block, ctx);
    case "quest-log":
      return renderQuestLog(block, ctx);
    case "skill-radar":
      return renderSkillRadar(block, ctx);
    case "featured-projects":
      return renderFeaturedProjects(block, ctx);
    case "now-timeline":
      return renderNowTimeline(block, ctx);
    case "divider":
      return renderDivider(block, ctx);
    case "tech-stack":
      return renderTechStack(block, ctx);
    case "github-stats":
      return renderGitHubStats(block, ctx);
    case "streak-snake":
      return renderStreakSnake(block, ctx);
    case "social-dock":
      return renderSocialDock(block, ctx);
  }
}

// ../packages/core/src/export/readme.ts
function normalizeDir(dir) {
  return dir.replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
}
function pictureMarkup(assetsDir, asset, widthAttr = "100%") {
  const base = `${normalizeDir(assetsDir)}/${asset.filenameBase}`;
  const sizeAttrs = widthAttr === "100%" ? 'width="100%"' : `width="${asset.width}" height="${asset.height}"`;
  return `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./${base}-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./${base}-light.svg" />
  <img src="./${base}-dark.svg" ${sizeAttrs} alt="${escapeXml(asset.alt)}" />
</picture>`;
}
function renderFeaturedProjectsReadmeSection(blockId, assetsDir, assets, wrapWithMarkers) {
  const rows = [];
  for (let i = 0; i < assets.length; i += 2) {
    const pair = assets.slice(i, i + 2);
    const cells = pair.map((asset) => {
      const pic = pictureMarkup(assetsDir, asset, "fixed");
      const content = asset.href ? `<a href="${escapeXml(asset.href)}">
${pic}
</a>` : pic;
      return `<td width="50%" valign="top">
${content}
</td>`;
    });
    rows.push(`<tr>
${cells.join("\n")}
</tr>`);
  }
  const table = `<table align="center" width="100%">
${rows.join("\n")}
</table>`;
  if (!wrapWithMarkers) return table;
  return `<!-- gps:block:${blockId}:start -->
${table}
<!-- gps:block:${blockId}:end -->`;
}
function renderReadmeMarkdown(config, renderedBlocks) {
  const sections = [];
  const assetsDir = normalizeDir(config.meta.assetsDir);
  for (const { block, assets } of renderedBlocks) {
    if (!block.enabled || assets.length === 0) continue;
    if (block.type === "featured-projects") {
      sections.push(
        renderFeaturedProjectsReadmeSection(
          block.id,
          assetsDir,
          assets,
          block.source === "github-auto"
        )
      );
      continue;
    }
    if (block.type === "social-dock") {
      const badges = assets.map((asset) => {
        const pic = pictureMarkup(assetsDir, asset, "fixed");
        return asset.href ? `<a href="${escapeXml(asset.href)}">${pic}</a>` : pic;
      }).join("\n  ");
      const footer = block.footerNote?.trim() ? `
  <p><sub>${escapeXml(block.footerNote.trim())}</sub></p>` : "";
      sections.push(`<div align="center">
  <p>
  ${badges}
  </p>${footer}
</div>`);
      continue;
    }
    if (block.type === "tech-stack" && block.layout === "individual") {
      const icons = assets.map((asset) => pictureMarkup(assetsDir, asset, "fixed")).join("\n  ");
      sections.push(`<div align="center">
  <p>
  ${icons}
  </p>
</div>`);
      continue;
    }
    const pics = assets.map((asset) => pictureMarkup(assetsDir, asset, "100%")).join("\n\n");
    sections.push(`<div align="center">

${pics}

</div>`);
  }
  return `${sections.join("\n\n")}
`;
}

// ../packages/core/src/export/workflow.ts
function hasDynamicBlocks(config) {
  return config.blocks.some(
    (b) => b.enabled && (b.type === "github-stats" || b.type === "streak-snake" || b.type === "featured-projects" && b.source === "github-auto")
  );
}

// ../packages/core/src/github/streak.ts
function parseIsoUtc(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1));
}
function toIsoUtc(date) {
  return date.toISOString().slice(0, 10);
}
function addDaysUtc(dateStr, delta) {
  const d = parseIsoUtc(dateStr);
  d.setUTCDate(d.getUTCDate() + delta);
  return toIsoUtc(d);
}
function computeStreakFromCalendar(days, todayIsoUtc = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)) {
  const sorted = [...days].filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d.date)).sort((a, b) => a.date.localeCompare(b.date));
  if (sorted.length === 0) {
    return {
      totalContributions: 0,
      firstContribution: "",
      currentStreak: 0,
      currentStart: "",
      currentEnd: "",
      longestStreak: 0,
      longestStart: "",
      longestEnd: ""
    };
  }
  let totalContributions = 0;
  let firstContribution = "";
  let longestStreak = 0;
  let longestStart = "";
  let longestEnd = "";
  let runLen = 0;
  let runStart = "";
  let prevDate = "";
  const countByDate = /* @__PURE__ */ new Map();
  for (const day of sorted) {
    const count = Math.max(0, Math.floor(day.count));
    totalContributions += count;
    countByDate.set(day.date, count);
    if (count > 0) {
      if (!firstContribution) firstContribution = day.date;
      if (runLen > 0 && prevDate && addDaysUtc(prevDate, 1) === day.date) {
        runLen += 1;
      } else {
        runLen = 1;
        runStart = day.date;
      }
      prevDate = day.date;
      if (runLen >= longestStreak) {
        longestStreak = runLen;
        longestStart = runStart;
        longestEnd = day.date;
      }
    } else {
      runLen = 0;
      runStart = "";
      prevDate = "";
    }
  }
  let cursor = todayIsoUtc;
  if ((countByDate.get(cursor) ?? 0) === 0) {
    const yesterday = addDaysUtc(todayIsoUtc, -1);
    if ((countByDate.get(yesterday) ?? 0) > 0) {
      cursor = yesterday;
    }
  }
  let currentStreak = 0;
  let currentEnd = "";
  let currentStart = "";
  while ((countByDate.get(cursor) ?? 0) > 0) {
    if (!currentEnd) currentEnd = cursor;
    currentStart = cursor;
    currentStreak += 1;
    cursor = addDaysUtc(cursor, -1);
  }
  return {
    totalContributions,
    firstContribution,
    currentStreak,
    currentStart,
    currentEnd,
    longestStreak,
    longestStart,
    longestEnd
  };
}

// ../packages/core/src/github/mappers.ts
function normalizeLanguageShares(weights) {
  const entries = [...weights.entries()].filter(([, meta]) => meta.value > 0).sort((a, b) => b[1].value - a[1].value).slice(0, 6);
  const total = entries.reduce((sum, [, meta]) => sum + meta.value, 0);
  if (total <= 0) return [];
  const shares = entries.map(([name, meta]) => ({
    name,
    color: meta.color,
    pct: Math.max(1, Math.round(meta.value / total * 100))
  }));
  const sumPct = shares.reduce((sum, item) => sum + item.pct, 0);
  if (shares.length > 0 && sumPct !== 100) {
    const first = shares[0];
    if (first) {
      first.pct = Math.max(1, first.pct + (100 - sumPct));
    }
  }
  return shares;
}
function mapGqlRepo(node) {
  const langName = node.primaryLanguage?.name ?? "";
  return {
    name: node.name,
    description: node.description?.trim() ?? "",
    language: langName,
    languageColor: getLanguageColor(langName, node.primaryLanguage?.color),
    stars: node.stargazerCount ?? 0,
    url: node.url ?? "",
    tags: (node.repositoryTopics?.nodes ?? []).map((t) => t.topic.name).slice(0, 3)
  };
}
function mapRestToMetrics(user, repos) {
  const ownRepos = repos.filter((r) => !r.fork);
  const totalStars = ownRepos.reduce((sum, r) => sum + (r.stargazers_count ?? 0), 0);
  const langWeights = /* @__PURE__ */ new Map();
  for (const repo of ownRepos) {
    if (!repo.language) continue;
    const prev = langWeights.get(repo.language);
    langWeights.set(repo.language, {
      value: (prev?.value ?? 0) + 1,
      color: prev?.color ?? getLanguageColor(repo.language)
    });
  }
  const featuredRepos = [...ownRepos].sort((a, b) => (b.stargazers_count ?? 0) - (a.stargazers_count ?? 0)).slice(0, 4).map((repo) => ({
    name: repo.name,
    description: repo.description?.trim() ?? "",
    language: repo.language ?? "",
    languageColor: getLanguageColor(repo.language ?? ""),
    stars: repo.stargazers_count ?? 0,
    url: repo.html_url ?? "",
    tags: (repo.topics ?? []).slice(0, 3)
  }));
  return {
    username: user.login,
    publicRepos: user.public_repos ?? ownRepos.length,
    totalStars,
    followers: user.followers ?? 0,
    totalContributions: 0,
    languageWeightMode: "repos",
    topLanguages: normalizeLanguageShares(langWeights),
    streak: {
      totalContributions: 0,
      firstContribution: "",
      currentStreak: 0,
      currentStart: "",
      currentEnd: "",
      longestStreak: 0,
      longestStart: "",
      longestEnd: ""
    },
    featuredRepos
  };
}
function mapGraphqlToMetrics(data, todayIsoUtc = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)) {
  const repos = data.repositories?.nodes ?? [];
  const totalStars = repos.reduce((sum, r) => sum + (r.stargazerCount ?? 0), 0);
  const langWeights = /* @__PURE__ */ new Map();
  for (const repo of repos) {
    for (const edge of repo.languages?.edges ?? []) {
      const name = edge.node.name;
      if (!name || edge.size <= 0) continue;
      const prev = langWeights.get(name);
      langWeights.set(name, {
        value: (prev?.value ?? 0) + edge.size,
        color: prev?.color ?? getLanguageColor(name, edge.node.color)
      });
    }
  }
  const calendarDays = (data.contributionsCollection?.contributionCalendar?.weeks ?? []).flatMap(
    (week) => (week.contributionDays ?? []).map((day) => ({
      date: day.date,
      count: day.contributionCount
    }))
  );
  const streak = computeStreakFromCalendar(calendarDays, todayIsoUtc);
  const totalContributions = data.contributionsCollection?.contributionCalendar?.totalContributions ?? streak.totalContributions;
  const pinned = (data.pinnedItems?.nodes ?? []).filter((n) => Boolean(n?.name));
  const featuredSource = pinned.length > 0 ? pinned : repos;
  const featuredRepos = featuredSource.slice(0, 4).map(mapGqlRepo);
  return {
    username: data.login,
    publicRepos: data.repositories?.totalCount ?? repos.length,
    totalStars,
    followers: data.followers?.totalCount ?? 0,
    totalContributions,
    languageWeightMode: "bytes",
    topLanguages: normalizeLanguageShares(langWeights),
    streak: {
      ...streak,
      totalContributions
    },
    featuredRepos
  };
}

// ../node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/external.js
var external_exports = {};
__export(external_exports, {
  BRAND: () => BRAND,
  DIRTY: () => DIRTY,
  EMPTY_PATH: () => EMPTY_PATH,
  INVALID: () => INVALID,
  NEVER: () => NEVER,
  OK: () => OK,
  ParseStatus: () => ParseStatus,
  Schema: () => ZodType,
  ZodAny: () => ZodAny,
  ZodArray: () => ZodArray,
  ZodBigInt: () => ZodBigInt,
  ZodBoolean: () => ZodBoolean,
  ZodBranded: () => ZodBranded,
  ZodCatch: () => ZodCatch,
  ZodDate: () => ZodDate,
  ZodDefault: () => ZodDefault,
  ZodDiscriminatedUnion: () => ZodDiscriminatedUnion,
  ZodEffects: () => ZodEffects,
  ZodEnum: () => ZodEnum,
  ZodError: () => ZodError,
  ZodFirstPartyTypeKind: () => ZodFirstPartyTypeKind,
  ZodFunction: () => ZodFunction,
  ZodIntersection: () => ZodIntersection,
  ZodIssueCode: () => ZodIssueCode,
  ZodLazy: () => ZodLazy,
  ZodLiteral: () => ZodLiteral,
  ZodMap: () => ZodMap,
  ZodNaN: () => ZodNaN,
  ZodNativeEnum: () => ZodNativeEnum,
  ZodNever: () => ZodNever,
  ZodNull: () => ZodNull,
  ZodNullable: () => ZodNullable,
  ZodNumber: () => ZodNumber,
  ZodObject: () => ZodObject,
  ZodOptional: () => ZodOptional,
  ZodParsedType: () => ZodParsedType,
  ZodPipeline: () => ZodPipeline,
  ZodPromise: () => ZodPromise,
  ZodReadonly: () => ZodReadonly,
  ZodRecord: () => ZodRecord,
  ZodSchema: () => ZodType,
  ZodSet: () => ZodSet,
  ZodString: () => ZodString,
  ZodSymbol: () => ZodSymbol,
  ZodTransformer: () => ZodEffects,
  ZodTuple: () => ZodTuple,
  ZodType: () => ZodType,
  ZodUndefined: () => ZodUndefined,
  ZodUnion: () => ZodUnion,
  ZodUnknown: () => ZodUnknown,
  ZodVoid: () => ZodVoid,
  addIssueToContext: () => addIssueToContext,
  any: () => anyType,
  array: () => arrayType,
  bigint: () => bigIntType,
  boolean: () => booleanType,
  coerce: () => coerce,
  custom: () => custom,
  date: () => dateType,
  datetimeRegex: () => datetimeRegex,
  defaultErrorMap: () => en_default,
  discriminatedUnion: () => discriminatedUnionType,
  effect: () => effectsType,
  enum: () => enumType,
  function: () => functionType,
  getErrorMap: () => getErrorMap,
  getParsedType: () => getParsedType,
  instanceof: () => instanceOfType,
  intersection: () => intersectionType,
  isAborted: () => isAborted,
  isAsync: () => isAsync,
  isDirty: () => isDirty,
  isValid: () => isValid,
  late: () => late,
  lazy: () => lazyType,
  literal: () => literalType,
  makeIssue: () => makeIssue,
  map: () => mapType,
  nan: () => nanType,
  nativeEnum: () => nativeEnumType,
  never: () => neverType,
  null: () => nullType,
  nullable: () => nullableType,
  number: () => numberType,
  object: () => objectType,
  objectUtil: () => objectUtil,
  oboolean: () => oboolean,
  onumber: () => onumber,
  optional: () => optionalType,
  ostring: () => ostring,
  pipeline: () => pipelineType,
  preprocess: () => preprocessType,
  promise: () => promiseType,
  quotelessJson: () => quotelessJson,
  record: () => recordType,
  set: () => setType,
  setErrorMap: () => setErrorMap,
  strictObject: () => strictObjectType,
  string: () => stringType,
  symbol: () => symbolType,
  transformer: () => effectsType,
  tuple: () => tupleType,
  undefined: () => undefinedType,
  union: () => unionType,
  unknown: () => unknownType,
  util: () => util,
  void: () => voidType
});

// ../node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/helpers/util.js
var util;
(function(util2) {
  util2.assertEqual = (_) => {
  };
  function assertIs(_arg) {
  }
  util2.assertIs = assertIs;
  function assertNever(_x) {
    throw new Error();
  }
  util2.assertNever = assertNever;
  util2.arrayToEnum = (items) => {
    const obj = {};
    for (const item of items) {
      obj[item] = item;
    }
    return obj;
  };
  util2.getValidEnumValues = (obj) => {
    const validKeys = util2.objectKeys(obj).filter((k) => typeof obj[obj[k]] !== "number");
    const filtered = {};
    for (const k of validKeys) {
      filtered[k] = obj[k];
    }
    return util2.objectValues(filtered);
  };
  util2.objectValues = (obj) => {
    return util2.objectKeys(obj).map(function(e) {
      return obj[e];
    });
  };
  util2.objectKeys = typeof Object.keys === "function" ? (obj) => Object.keys(obj) : (object) => {
    const keys = [];
    for (const key in object) {
      if (Object.prototype.hasOwnProperty.call(object, key)) {
        keys.push(key);
      }
    }
    return keys;
  };
  util2.find = (arr, checker) => {
    for (const item of arr) {
      if (checker(item))
        return item;
    }
    return void 0;
  };
  util2.isInteger = typeof Number.isInteger === "function" ? (val) => Number.isInteger(val) : (val) => typeof val === "number" && Number.isFinite(val) && Math.floor(val) === val;
  function joinValues(array, separator = " | ") {
    return array.map((val) => typeof val === "string" ? `'${val}'` : val).join(separator);
  }
  util2.joinValues = joinValues;
  util2.jsonStringifyReplacer = (_, value) => {
    if (typeof value === "bigint") {
      return value.toString();
    }
    return value;
  };
})(util || (util = {}));
var objectUtil;
(function(objectUtil2) {
  objectUtil2.mergeShapes = (first, second) => {
    return {
      ...first,
      ...second
      // second overwrites first
    };
  };
})(objectUtil || (objectUtil = {}));
var ZodParsedType = util.arrayToEnum([
  "string",
  "nan",
  "number",
  "integer",
  "float",
  "boolean",
  "date",
  "bigint",
  "symbol",
  "function",
  "undefined",
  "null",
  "array",
  "object",
  "unknown",
  "promise",
  "void",
  "never",
  "map",
  "set"
]);
var getParsedType = (data) => {
  const t = typeof data;
  switch (t) {
    case "undefined":
      return ZodParsedType.undefined;
    case "string":
      return ZodParsedType.string;
    case "number":
      return Number.isNaN(data) ? ZodParsedType.nan : ZodParsedType.number;
    case "boolean":
      return ZodParsedType.boolean;
    case "function":
      return ZodParsedType.function;
    case "bigint":
      return ZodParsedType.bigint;
    case "symbol":
      return ZodParsedType.symbol;
    case "object":
      if (Array.isArray(data)) {
        return ZodParsedType.array;
      }
      if (data === null) {
        return ZodParsedType.null;
      }
      if (data.then && typeof data.then === "function" && data.catch && typeof data.catch === "function") {
        return ZodParsedType.promise;
      }
      if (typeof Map !== "undefined" && data instanceof Map) {
        return ZodParsedType.map;
      }
      if (typeof Set !== "undefined" && data instanceof Set) {
        return ZodParsedType.set;
      }
      if (typeof Date !== "undefined" && data instanceof Date) {
        return ZodParsedType.date;
      }
      return ZodParsedType.object;
    default:
      return ZodParsedType.unknown;
  }
};

// ../node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/ZodError.js
var ZodIssueCode = util.arrayToEnum([
  "invalid_type",
  "invalid_literal",
  "custom",
  "invalid_union",
  "invalid_union_discriminator",
  "invalid_enum_value",
  "unrecognized_keys",
  "invalid_arguments",
  "invalid_return_type",
  "invalid_date",
  "invalid_string",
  "too_small",
  "too_big",
  "invalid_intersection_types",
  "not_multiple_of",
  "not_finite"
]);
var quotelessJson = (obj) => {
  const json = JSON.stringify(obj, null, 2);
  return json.replace(/"([^"]+)":/g, "$1:");
};
var ZodError = class _ZodError extends Error {
  get errors() {
    return this.issues;
  }
  constructor(issues) {
    super();
    this.issues = [];
    this.addIssue = (sub) => {
      this.issues = [...this.issues, sub];
    };
    this.addIssues = (subs = []) => {
      this.issues = [...this.issues, ...subs];
    };
    const actualProto = new.target.prototype;
    if (Object.setPrototypeOf) {
      Object.setPrototypeOf(this, actualProto);
    } else {
      this.__proto__ = actualProto;
    }
    this.name = "ZodError";
    this.issues = issues;
  }
  format(_mapper) {
    const mapper = _mapper || function(issue) {
      return issue.message;
    };
    const fieldErrors = { _errors: [] };
    const processError = (error) => {
      for (const issue of error.issues) {
        if (issue.code === "invalid_union") {
          issue.unionErrors.map(processError);
        } else if (issue.code === "invalid_return_type") {
          processError(issue.returnTypeError);
        } else if (issue.code === "invalid_arguments") {
          processError(issue.argumentsError);
        } else if (issue.path.length === 0) {
          fieldErrors._errors.push(mapper(issue));
        } else {
          let curr = fieldErrors;
          let i = 0;
          while (i < issue.path.length) {
            const el = issue.path[i];
            const terminal = i === issue.path.length - 1;
            if (!terminal) {
              curr[el] = curr[el] || { _errors: [] };
            } else {
              curr[el] = curr[el] || { _errors: [] };
              curr[el]._errors.push(mapper(issue));
            }
            curr = curr[el];
            i++;
          }
        }
      }
    };
    processError(this);
    return fieldErrors;
  }
  static assert(value) {
    if (!(value instanceof _ZodError)) {
      throw new Error(`Not a ZodError: ${value}`);
    }
  }
  toString() {
    return this.message;
  }
  get message() {
    return JSON.stringify(this.issues, util.jsonStringifyReplacer, 2);
  }
  get isEmpty() {
    return this.issues.length === 0;
  }
  flatten(mapper = (issue) => issue.message) {
    const fieldErrors = {};
    const formErrors = [];
    for (const sub of this.issues) {
      if (sub.path.length > 0) {
        const firstEl = sub.path[0];
        fieldErrors[firstEl] = fieldErrors[firstEl] || [];
        fieldErrors[firstEl].push(mapper(sub));
      } else {
        formErrors.push(mapper(sub));
      }
    }
    return { formErrors, fieldErrors };
  }
  get formErrors() {
    return this.flatten();
  }
};
ZodError.create = (issues) => {
  const error = new ZodError(issues);
  return error;
};

// ../node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/locales/en.js
var errorMap = (issue, _ctx) => {
  let message;
  switch (issue.code) {
    case ZodIssueCode.invalid_type:
      if (issue.received === ZodParsedType.undefined) {
        message = "Required";
      } else {
        message = `Expected ${issue.expected}, received ${issue.received}`;
      }
      break;
    case ZodIssueCode.invalid_literal:
      message = `Invalid literal value, expected ${JSON.stringify(issue.expected, util.jsonStringifyReplacer)}`;
      break;
    case ZodIssueCode.unrecognized_keys:
      message = `Unrecognized key(s) in object: ${util.joinValues(issue.keys, ", ")}`;
      break;
    case ZodIssueCode.invalid_union:
      message = `Invalid input`;
      break;
    case ZodIssueCode.invalid_union_discriminator:
      message = `Invalid discriminator value. Expected ${util.joinValues(issue.options)}`;
      break;
    case ZodIssueCode.invalid_enum_value:
      message = `Invalid enum value. Expected ${util.joinValues(issue.options)}, received '${issue.received}'`;
      break;
    case ZodIssueCode.invalid_arguments:
      message = `Invalid function arguments`;
      break;
    case ZodIssueCode.invalid_return_type:
      message = `Invalid function return type`;
      break;
    case ZodIssueCode.invalid_date:
      message = `Invalid date`;
      break;
    case ZodIssueCode.invalid_string:
      if (typeof issue.validation === "object") {
        if ("includes" in issue.validation) {
          message = `Invalid input: must include "${issue.validation.includes}"`;
          if (typeof issue.validation.position === "number") {
            message = `${message} at one or more positions greater than or equal to ${issue.validation.position}`;
          }
        } else if ("startsWith" in issue.validation) {
          message = `Invalid input: must start with "${issue.validation.startsWith}"`;
        } else if ("endsWith" in issue.validation) {
          message = `Invalid input: must end with "${issue.validation.endsWith}"`;
        } else {
          util.assertNever(issue.validation);
        }
      } else if (issue.validation !== "regex") {
        message = `Invalid ${issue.validation}`;
      } else {
        message = "Invalid";
      }
      break;
    case ZodIssueCode.too_small:
      if (issue.type === "array")
        message = `Array must contain ${issue.exact ? "exactly" : issue.inclusive ? `at least` : `more than`} ${issue.minimum} element(s)`;
      else if (issue.type === "string")
        message = `String must contain ${issue.exact ? "exactly" : issue.inclusive ? `at least` : `over`} ${issue.minimum} character(s)`;
      else if (issue.type === "number")
        message = `Number must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${issue.minimum}`;
      else if (issue.type === "bigint")
        message = `Number must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${issue.minimum}`;
      else if (issue.type === "date")
        message = `Date must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${new Date(Number(issue.minimum))}`;
      else
        message = "Invalid input";
      break;
    case ZodIssueCode.too_big:
      if (issue.type === "array")
        message = `Array must contain ${issue.exact ? `exactly` : issue.inclusive ? `at most` : `less than`} ${issue.maximum} element(s)`;
      else if (issue.type === "string")
        message = `String must contain ${issue.exact ? `exactly` : issue.inclusive ? `at most` : `under`} ${issue.maximum} character(s)`;
      else if (issue.type === "number")
        message = `Number must be ${issue.exact ? `exactly` : issue.inclusive ? `less than or equal to` : `less than`} ${issue.maximum}`;
      else if (issue.type === "bigint")
        message = `BigInt must be ${issue.exact ? `exactly` : issue.inclusive ? `less than or equal to` : `less than`} ${issue.maximum}`;
      else if (issue.type === "date")
        message = `Date must be ${issue.exact ? `exactly` : issue.inclusive ? `smaller than or equal to` : `smaller than`} ${new Date(Number(issue.maximum))}`;
      else
        message = "Invalid input";
      break;
    case ZodIssueCode.custom:
      message = `Invalid input`;
      break;
    case ZodIssueCode.invalid_intersection_types:
      message = `Intersection results could not be merged`;
      break;
    case ZodIssueCode.not_multiple_of:
      message = `Number must be a multiple of ${issue.multipleOf}`;
      break;
    case ZodIssueCode.not_finite:
      message = "Number must be finite";
      break;
    default:
      message = _ctx.defaultError;
      util.assertNever(issue);
  }
  return { message };
};
var en_default = errorMap;

// ../node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/errors.js
var overrideErrorMap = en_default;
function setErrorMap(map) {
  overrideErrorMap = map;
}
function getErrorMap() {
  return overrideErrorMap;
}

// ../node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/helpers/parseUtil.js
var makeIssue = (params) => {
  const { data, path: path3, errorMaps, issueData } = params;
  const fullPath = [...path3, ...issueData.path || []];
  const fullIssue = {
    ...issueData,
    path: fullPath
  };
  if (issueData.message !== void 0) {
    return {
      ...issueData,
      path: fullPath,
      message: issueData.message
    };
  }
  let errorMessage = "";
  const maps = errorMaps.filter((m) => !!m).slice().reverse();
  for (const map of maps) {
    errorMessage = map(fullIssue, { data, defaultError: errorMessage }).message;
  }
  return {
    ...issueData,
    path: fullPath,
    message: errorMessage
  };
};
var EMPTY_PATH = [];
function addIssueToContext(ctx, issueData) {
  const overrideMap = getErrorMap();
  const issue = makeIssue({
    issueData,
    data: ctx.data,
    path: ctx.path,
    errorMaps: [
      ctx.common.contextualErrorMap,
      // contextual error map is first priority
      ctx.schemaErrorMap,
      // then schema-bound map if available
      overrideMap,
      // then global override map
      overrideMap === en_default ? void 0 : en_default
      // then global default map
    ].filter((x) => !!x)
  });
  ctx.common.issues.push(issue);
}
var ParseStatus = class _ParseStatus {
  constructor() {
    this.value = "valid";
  }
  dirty() {
    if (this.value === "valid")
      this.value = "dirty";
  }
  abort() {
    if (this.value !== "aborted")
      this.value = "aborted";
  }
  static mergeArray(status, results) {
    const arrayValue = [];
    for (const s of results) {
      if (s.status === "aborted")
        return INVALID;
      if (s.status === "dirty")
        status.dirty();
      arrayValue.push(s.value);
    }
    return { status: status.value, value: arrayValue };
  }
  static async mergeObjectAsync(status, pairs) {
    const syncPairs = [];
    for (const pair of pairs) {
      const key = await pair.key;
      const value = await pair.value;
      syncPairs.push({
        key,
        value
      });
    }
    return _ParseStatus.mergeObjectSync(status, syncPairs);
  }
  static mergeObjectSync(status, pairs) {
    const finalObject = {};
    for (const pair of pairs) {
      const { key, value } = pair;
      if (key.status === "aborted")
        return INVALID;
      if (value.status === "aborted")
        return INVALID;
      if (key.status === "dirty")
        status.dirty();
      if (value.status === "dirty")
        status.dirty();
      if (key.value !== "__proto__" && (typeof value.value !== "undefined" || pair.alwaysSet)) {
        finalObject[key.value] = value.value;
      }
    }
    return { status: status.value, value: finalObject };
  }
};
var INVALID = Object.freeze({
  status: "aborted"
});
var DIRTY = (value) => ({ status: "dirty", value });
var OK = (value) => ({ status: "valid", value });
var isAborted = (x) => x.status === "aborted";
var isDirty = (x) => x.status === "dirty";
var isValid = (x) => x.status === "valid";
var isAsync = (x) => typeof Promise !== "undefined" && x instanceof Promise;

// ../node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/helpers/errorUtil.js
var errorUtil;
(function(errorUtil2) {
  errorUtil2.errToObj = (message) => typeof message === "string" ? { message } : message || {};
  errorUtil2.toString = (message) => typeof message === "string" ? message : message?.message;
})(errorUtil || (errorUtil = {}));

// ../node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/types.js
var ParseInputLazyPath = class {
  constructor(parent, value, path3, key) {
    this._cachedPath = [];
    this.parent = parent;
    this.data = value;
    this._path = path3;
    this._key = key;
  }
  get path() {
    if (!this._cachedPath.length) {
      if (Array.isArray(this._key)) {
        this._cachedPath.push(...this._path, ...this._key);
      } else {
        this._cachedPath.push(...this._path, this._key);
      }
    }
    return this._cachedPath;
  }
};
var handleResult = (ctx, result) => {
  if (isValid(result)) {
    return { success: true, data: result.value };
  } else {
    if (!ctx.common.issues.length) {
      throw new Error("Validation failed but no issues detected.");
    }
    return {
      success: false,
      get error() {
        if (this._error)
          return this._error;
        const error = new ZodError(ctx.common.issues);
        this._error = error;
        return this._error;
      }
    };
  }
};
function processCreateParams(params) {
  if (!params)
    return {};
  const { errorMap: errorMap2, invalid_type_error, required_error, description } = params;
  if (errorMap2 && (invalid_type_error || required_error)) {
    throw new Error(`Can't use "invalid_type_error" or "required_error" in conjunction with custom error map.`);
  }
  if (errorMap2)
    return { errorMap: errorMap2, description };
  const customMap = (iss, ctx) => {
    const { message } = params;
    if (iss.code === "invalid_enum_value") {
      return { message: message ?? ctx.defaultError };
    }
    if (typeof ctx.data === "undefined") {
      return { message: message ?? required_error ?? ctx.defaultError };
    }
    if (iss.code !== "invalid_type")
      return { message: ctx.defaultError };
    return { message: message ?? invalid_type_error ?? ctx.defaultError };
  };
  return { errorMap: customMap, description };
}
var ZodType = class {
  get description() {
    return this._def.description;
  }
  _getType(input) {
    return getParsedType(input.data);
  }
  _getOrReturnCtx(input, ctx) {
    return ctx || {
      common: input.parent.common,
      data: input.data,
      parsedType: getParsedType(input.data),
      schemaErrorMap: this._def.errorMap,
      path: input.path,
      parent: input.parent
    };
  }
  _processInputParams(input) {
    return {
      status: new ParseStatus(),
      ctx: {
        common: input.parent.common,
        data: input.data,
        parsedType: getParsedType(input.data),
        schemaErrorMap: this._def.errorMap,
        path: input.path,
        parent: input.parent
      }
    };
  }
  _parseSync(input) {
    const result = this._parse(input);
    if (isAsync(result)) {
      throw new Error("Synchronous parse encountered promise.");
    }
    return result;
  }
  _parseAsync(input) {
    const result = this._parse(input);
    return Promise.resolve(result);
  }
  parse(data, params) {
    const result = this.safeParse(data, params);
    if (result.success)
      return result.data;
    throw result.error;
  }
  safeParse(data, params) {
    const ctx = {
      common: {
        issues: [],
        async: params?.async ?? false,
        contextualErrorMap: params?.errorMap
      },
      path: params?.path || [],
      schemaErrorMap: this._def.errorMap,
      parent: null,
      data,
      parsedType: getParsedType(data)
    };
    const result = this._parseSync({ data, path: ctx.path, parent: ctx });
    return handleResult(ctx, result);
  }
  "~validate"(data) {
    const ctx = {
      common: {
        issues: [],
        async: !!this["~standard"].async
      },
      path: [],
      schemaErrorMap: this._def.errorMap,
      parent: null,
      data,
      parsedType: getParsedType(data)
    };
    if (!this["~standard"].async) {
      try {
        const result = this._parseSync({ data, path: [], parent: ctx });
        return isValid(result) ? {
          value: result.value
        } : {
          issues: ctx.common.issues
        };
      } catch (err) {
        if (err?.message?.toLowerCase()?.includes("encountered")) {
          this["~standard"].async = true;
        }
        ctx.common = {
          issues: [],
          async: true
        };
      }
    }
    return this._parseAsync({ data, path: [], parent: ctx }).then((result) => isValid(result) ? {
      value: result.value
    } : {
      issues: ctx.common.issues
    });
  }
  async parseAsync(data, params) {
    const result = await this.safeParseAsync(data, params);
    if (result.success)
      return result.data;
    throw result.error;
  }
  async safeParseAsync(data, params) {
    const ctx = {
      common: {
        issues: [],
        contextualErrorMap: params?.errorMap,
        async: true
      },
      path: params?.path || [],
      schemaErrorMap: this._def.errorMap,
      parent: null,
      data,
      parsedType: getParsedType(data)
    };
    const maybeAsyncResult = this._parse({ data, path: ctx.path, parent: ctx });
    const result = await (isAsync(maybeAsyncResult) ? maybeAsyncResult : Promise.resolve(maybeAsyncResult));
    return handleResult(ctx, result);
  }
  refine(check, message) {
    const getIssueProperties = (val) => {
      if (typeof message === "string" || typeof message === "undefined") {
        return { message };
      } else if (typeof message === "function") {
        return message(val);
      } else {
        return message;
      }
    };
    return this._refinement((val, ctx) => {
      const result = check(val);
      const setError = () => ctx.addIssue({
        code: ZodIssueCode.custom,
        ...getIssueProperties(val)
      });
      if (typeof Promise !== "undefined" && result instanceof Promise) {
        return result.then((data) => {
          if (!data) {
            setError();
            return false;
          } else {
            return true;
          }
        });
      }
      if (!result) {
        setError();
        return false;
      } else {
        return true;
      }
    });
  }
  refinement(check, refinementData) {
    return this._refinement((val, ctx) => {
      if (!check(val)) {
        ctx.addIssue(typeof refinementData === "function" ? refinementData(val, ctx) : refinementData);
        return false;
      } else {
        return true;
      }
    });
  }
  _refinement(refinement) {
    return new ZodEffects({
      schema: this,
      typeName: ZodFirstPartyTypeKind.ZodEffects,
      effect: { type: "refinement", refinement }
    });
  }
  superRefine(refinement) {
    return this._refinement(refinement);
  }
  constructor(def) {
    this.spa = this.safeParseAsync;
    this._def = def;
    this.parse = this.parse.bind(this);
    this.safeParse = this.safeParse.bind(this);
    this.parseAsync = this.parseAsync.bind(this);
    this.safeParseAsync = this.safeParseAsync.bind(this);
    this.spa = this.spa.bind(this);
    this.refine = this.refine.bind(this);
    this.refinement = this.refinement.bind(this);
    this.superRefine = this.superRefine.bind(this);
    this.optional = this.optional.bind(this);
    this.nullable = this.nullable.bind(this);
    this.nullish = this.nullish.bind(this);
    this.array = this.array.bind(this);
    this.promise = this.promise.bind(this);
    this.or = this.or.bind(this);
    this.and = this.and.bind(this);
    this.transform = this.transform.bind(this);
    this.brand = this.brand.bind(this);
    this.default = this.default.bind(this);
    this.catch = this.catch.bind(this);
    this.describe = this.describe.bind(this);
    this.pipe = this.pipe.bind(this);
    this.readonly = this.readonly.bind(this);
    this.isNullable = this.isNullable.bind(this);
    this.isOptional = this.isOptional.bind(this);
    this["~standard"] = {
      version: 1,
      vendor: "zod",
      validate: (data) => this["~validate"](data)
    };
  }
  optional() {
    return ZodOptional.create(this, this._def);
  }
  nullable() {
    return ZodNullable.create(this, this._def);
  }
  nullish() {
    return this.nullable().optional();
  }
  array() {
    return ZodArray.create(this);
  }
  promise() {
    return ZodPromise.create(this, this._def);
  }
  or(option) {
    return ZodUnion.create([this, option], this._def);
  }
  and(incoming) {
    return ZodIntersection.create(this, incoming, this._def);
  }
  transform(transform) {
    return new ZodEffects({
      ...processCreateParams(this._def),
      schema: this,
      typeName: ZodFirstPartyTypeKind.ZodEffects,
      effect: { type: "transform", transform }
    });
  }
  default(def) {
    const defaultValueFunc = typeof def === "function" ? def : () => def;
    return new ZodDefault({
      ...processCreateParams(this._def),
      innerType: this,
      defaultValue: defaultValueFunc,
      typeName: ZodFirstPartyTypeKind.ZodDefault
    });
  }
  brand() {
    return new ZodBranded({
      typeName: ZodFirstPartyTypeKind.ZodBranded,
      type: this,
      ...processCreateParams(this._def)
    });
  }
  catch(def) {
    const catchValueFunc = typeof def === "function" ? def : () => def;
    return new ZodCatch({
      ...processCreateParams(this._def),
      innerType: this,
      catchValue: catchValueFunc,
      typeName: ZodFirstPartyTypeKind.ZodCatch
    });
  }
  describe(description) {
    const This = this.constructor;
    return new This({
      ...this._def,
      description
    });
  }
  pipe(target) {
    return ZodPipeline.create(this, target);
  }
  readonly() {
    return ZodReadonly.create(this);
  }
  isOptional() {
    return this.safeParse(void 0).success;
  }
  isNullable() {
    return this.safeParse(null).success;
  }
};
var cuidRegex = /^c[^\s-]{8,}$/i;
var cuid2Regex = /^[0-9a-z]+$/;
var ulidRegex = /^[0-9A-HJKMNP-TV-Z]{26}$/i;
var uuidRegex = /^[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}$/i;
var nanoidRegex = /^[a-z0-9_-]{21}$/i;
var jwtRegex = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/;
var durationRegex = /^[-+]?P(?!$)(?:(?:[-+]?\d+Y)|(?:[-+]?\d+[.,]\d+Y$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:(?:[-+]?\d+W)|(?:[-+]?\d+[.,]\d+W$))?(?:(?:[-+]?\d+D)|(?:[-+]?\d+[.,]\d+D$))?(?:T(?=[\d+-])(?:(?:[-+]?\d+H)|(?:[-+]?\d+[.,]\d+H$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:[-+]?\d+(?:[.,]\d+)?S)?)??$/;
var emailRegex = /^(?!\.)(?!.*\.\.)([A-Z0-9_'+\-\.]*)[A-Z0-9_+-]@([A-Z0-9][A-Z0-9\-]*\.)+[A-Z]{2,}$/i;
var _emojiRegex = `^(\\p{Extended_Pictographic}|\\p{Emoji_Component})+$`;
var emojiRegex;
var ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
var ipv4CidrRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/(3[0-2]|[12]?[0-9])$/;
var ipv6Regex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))$/;
var ipv6CidrRegex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
var base64Regex = /^([0-9a-zA-Z+/]{4})*(([0-9a-zA-Z+/]{2}==)|([0-9a-zA-Z+/]{3}=))?$/;
var base64urlRegex = /^([0-9a-zA-Z-_]{4})*(([0-9a-zA-Z-_]{2}(==)?)|([0-9a-zA-Z-_]{3}(=)?))?$/;
var dateRegexSource = `((\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-((0[13578]|1[02])-(0[1-9]|[12]\\d|3[01])|(0[469]|11)-(0[1-9]|[12]\\d|30)|(02)-(0[1-9]|1\\d|2[0-8])))`;
var dateRegex = new RegExp(`^${dateRegexSource}$`);
function timeRegexSource(args) {
  let secondsRegexSource = `[0-5]\\d`;
  if (args.precision) {
    secondsRegexSource = `${secondsRegexSource}\\.\\d{${args.precision}}`;
  } else if (args.precision == null) {
    secondsRegexSource = `${secondsRegexSource}(\\.\\d+)?`;
  }
  const secondsQuantifier = args.precision ? "+" : "?";
  return `([01]\\d|2[0-3]):[0-5]\\d(:${secondsRegexSource})${secondsQuantifier}`;
}
function timeRegex(args) {
  return new RegExp(`^${timeRegexSource(args)}$`);
}
function datetimeRegex(args) {
  let regex = `${dateRegexSource}T${timeRegexSource(args)}`;
  const opts = [];
  opts.push(args.local ? `Z?` : `Z`);
  if (args.offset)
    opts.push(`([+-]\\d{2}:?\\d{2})`);
  regex = `${regex}(${opts.join("|")})`;
  return new RegExp(`^${regex}$`);
}
function isValidIP(ip, version) {
  if ((version === "v4" || !version) && ipv4Regex.test(ip)) {
    return true;
  }
  if ((version === "v6" || !version) && ipv6Regex.test(ip)) {
    return true;
  }
  return false;
}
function isValidJWT(jwt, alg) {
  if (!jwtRegex.test(jwt))
    return false;
  try {
    const [header] = jwt.split(".");
    if (!header)
      return false;
    const base64 = header.replace(/-/g, "+").replace(/_/g, "/").padEnd(header.length + (4 - header.length % 4) % 4, "=");
    const decoded = JSON.parse(atob(base64));
    if (typeof decoded !== "object" || decoded === null)
      return false;
    if ("typ" in decoded && decoded?.typ !== "JWT")
      return false;
    if (!decoded.alg)
      return false;
    if (alg && decoded.alg !== alg)
      return false;
    return true;
  } catch {
    return false;
  }
}
function isValidCidr(ip, version) {
  if ((version === "v4" || !version) && ipv4CidrRegex.test(ip)) {
    return true;
  }
  if ((version === "v6" || !version) && ipv6CidrRegex.test(ip)) {
    return true;
  }
  return false;
}
var ZodString = class _ZodString extends ZodType {
  _parse(input) {
    if (this._def.coerce) {
      input.data = String(input.data);
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.string) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.string,
        received: ctx2.parsedType
      });
      return INVALID;
    }
    const status = new ParseStatus();
    let ctx = void 0;
    for (const check of this._def.checks) {
      if (check.kind === "min") {
        if (input.data.length < check.value) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            minimum: check.value,
            type: "string",
            inclusive: true,
            exact: false,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "max") {
        if (input.data.length > check.value) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            maximum: check.value,
            type: "string",
            inclusive: true,
            exact: false,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "length") {
        const tooBig = input.data.length > check.value;
        const tooSmall = input.data.length < check.value;
        if (tooBig || tooSmall) {
          ctx = this._getOrReturnCtx(input, ctx);
          if (tooBig) {
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_big,
              maximum: check.value,
              type: "string",
              inclusive: true,
              exact: true,
              message: check.message
            });
          } else if (tooSmall) {
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_small,
              minimum: check.value,
              type: "string",
              inclusive: true,
              exact: true,
              message: check.message
            });
          }
          status.dirty();
        }
      } else if (check.kind === "email") {
        if (!emailRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "email",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "emoji") {
        if (!emojiRegex) {
          emojiRegex = new RegExp(_emojiRegex, "u");
        }
        if (!emojiRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "emoji",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "uuid") {
        if (!uuidRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "uuid",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "nanoid") {
        if (!nanoidRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "nanoid",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "cuid") {
        if (!cuidRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "cuid",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "cuid2") {
        if (!cuid2Regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "cuid2",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "ulid") {
        if (!ulidRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "ulid",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "url") {
        try {
          new URL(input.data);
        } catch {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "url",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "regex") {
        check.regex.lastIndex = 0;
        const testResult = check.regex.test(input.data);
        if (!testResult) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "regex",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "trim") {
        input.data = input.data.trim();
      } else if (check.kind === "includes") {
        if (!input.data.includes(check.value, check.position)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: { includes: check.value, position: check.position },
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "toLowerCase") {
        input.data = input.data.toLowerCase();
      } else if (check.kind === "toUpperCase") {
        input.data = input.data.toUpperCase();
      } else if (check.kind === "startsWith") {
        if (!input.data.startsWith(check.value)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: { startsWith: check.value },
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "endsWith") {
        if (!input.data.endsWith(check.value)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: { endsWith: check.value },
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "datetime") {
        const regex = datetimeRegex(check);
        if (!regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: "datetime",
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "date") {
        const regex = dateRegex;
        if (!regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: "date",
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "time") {
        const regex = timeRegex(check);
        if (!regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: "time",
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "duration") {
        if (!durationRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "duration",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "ip") {
        if (!isValidIP(input.data, check.version)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "ip",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "jwt") {
        if (!isValidJWT(input.data, check.alg)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "jwt",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "cidr") {
        if (!isValidCidr(input.data, check.version)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "cidr",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "base64") {
        if (!base64Regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "base64",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "base64url") {
        if (!base64urlRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "base64url",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else {
        util.assertNever(check);
      }
    }
    return { status: status.value, value: input.data };
  }
  _regex(regex, validation, message) {
    return this.refinement((data) => regex.test(data), {
      validation,
      code: ZodIssueCode.invalid_string,
      ...errorUtil.errToObj(message)
    });
  }
  _addCheck(check) {
    return new _ZodString({
      ...this._def,
      checks: [...this._def.checks, check]
    });
  }
  email(message) {
    return this._addCheck({ kind: "email", ...errorUtil.errToObj(message) });
  }
  url(message) {
    return this._addCheck({ kind: "url", ...errorUtil.errToObj(message) });
  }
  emoji(message) {
    return this._addCheck({ kind: "emoji", ...errorUtil.errToObj(message) });
  }
  uuid(message) {
    return this._addCheck({ kind: "uuid", ...errorUtil.errToObj(message) });
  }
  nanoid(message) {
    return this._addCheck({ kind: "nanoid", ...errorUtil.errToObj(message) });
  }
  cuid(message) {
    return this._addCheck({ kind: "cuid", ...errorUtil.errToObj(message) });
  }
  cuid2(message) {
    return this._addCheck({ kind: "cuid2", ...errorUtil.errToObj(message) });
  }
  ulid(message) {
    return this._addCheck({ kind: "ulid", ...errorUtil.errToObj(message) });
  }
  base64(message) {
    return this._addCheck({ kind: "base64", ...errorUtil.errToObj(message) });
  }
  base64url(message) {
    return this._addCheck({
      kind: "base64url",
      ...errorUtil.errToObj(message)
    });
  }
  jwt(options) {
    return this._addCheck({ kind: "jwt", ...errorUtil.errToObj(options) });
  }
  ip(options) {
    return this._addCheck({ kind: "ip", ...errorUtil.errToObj(options) });
  }
  cidr(options) {
    return this._addCheck({ kind: "cidr", ...errorUtil.errToObj(options) });
  }
  datetime(options) {
    if (typeof options === "string") {
      return this._addCheck({
        kind: "datetime",
        precision: null,
        offset: false,
        local: false,
        message: options
      });
    }
    return this._addCheck({
      kind: "datetime",
      precision: typeof options?.precision === "undefined" ? null : options?.precision,
      offset: options?.offset ?? false,
      local: options?.local ?? false,
      ...errorUtil.errToObj(options?.message)
    });
  }
  date(message) {
    return this._addCheck({ kind: "date", message });
  }
  time(options) {
    if (typeof options === "string") {
      return this._addCheck({
        kind: "time",
        precision: null,
        message: options
      });
    }
    return this._addCheck({
      kind: "time",
      precision: typeof options?.precision === "undefined" ? null : options?.precision,
      ...errorUtil.errToObj(options?.message)
    });
  }
  duration(message) {
    return this._addCheck({ kind: "duration", ...errorUtil.errToObj(message) });
  }
  regex(regex, message) {
    return this._addCheck({
      kind: "regex",
      regex,
      ...errorUtil.errToObj(message)
    });
  }
  includes(value, options) {
    return this._addCheck({
      kind: "includes",
      value,
      position: options?.position,
      ...errorUtil.errToObj(options?.message)
    });
  }
  startsWith(value, message) {
    return this._addCheck({
      kind: "startsWith",
      value,
      ...errorUtil.errToObj(message)
    });
  }
  endsWith(value, message) {
    return this._addCheck({
      kind: "endsWith",
      value,
      ...errorUtil.errToObj(message)
    });
  }
  min(minLength, message) {
    return this._addCheck({
      kind: "min",
      value: minLength,
      ...errorUtil.errToObj(message)
    });
  }
  max(maxLength, message) {
    return this._addCheck({
      kind: "max",
      value: maxLength,
      ...errorUtil.errToObj(message)
    });
  }
  length(len, message) {
    return this._addCheck({
      kind: "length",
      value: len,
      ...errorUtil.errToObj(message)
    });
  }
  /**
   * Equivalent to `.min(1)`
   */
  nonempty(message) {
    return this.min(1, errorUtil.errToObj(message));
  }
  trim() {
    return new _ZodString({
      ...this._def,
      checks: [...this._def.checks, { kind: "trim" }]
    });
  }
  toLowerCase() {
    return new _ZodString({
      ...this._def,
      checks: [...this._def.checks, { kind: "toLowerCase" }]
    });
  }
  toUpperCase() {
    return new _ZodString({
      ...this._def,
      checks: [...this._def.checks, { kind: "toUpperCase" }]
    });
  }
  get isDatetime() {
    return !!this._def.checks.find((ch) => ch.kind === "datetime");
  }
  get isDate() {
    return !!this._def.checks.find((ch) => ch.kind === "date");
  }
  get isTime() {
    return !!this._def.checks.find((ch) => ch.kind === "time");
  }
  get isDuration() {
    return !!this._def.checks.find((ch) => ch.kind === "duration");
  }
  get isEmail() {
    return !!this._def.checks.find((ch) => ch.kind === "email");
  }
  get isURL() {
    return !!this._def.checks.find((ch) => ch.kind === "url");
  }
  get isEmoji() {
    return !!this._def.checks.find((ch) => ch.kind === "emoji");
  }
  get isUUID() {
    return !!this._def.checks.find((ch) => ch.kind === "uuid");
  }
  get isNANOID() {
    return !!this._def.checks.find((ch) => ch.kind === "nanoid");
  }
  get isCUID() {
    return !!this._def.checks.find((ch) => ch.kind === "cuid");
  }
  get isCUID2() {
    return !!this._def.checks.find((ch) => ch.kind === "cuid2");
  }
  get isULID() {
    return !!this._def.checks.find((ch) => ch.kind === "ulid");
  }
  get isIP() {
    return !!this._def.checks.find((ch) => ch.kind === "ip");
  }
  get isCIDR() {
    return !!this._def.checks.find((ch) => ch.kind === "cidr");
  }
  get isBase64() {
    return !!this._def.checks.find((ch) => ch.kind === "base64");
  }
  get isBase64url() {
    return !!this._def.checks.find((ch) => ch.kind === "base64url");
  }
  get minLength() {
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      }
    }
    return min;
  }
  get maxLength() {
    let max = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return max;
  }
};
ZodString.create = (params) => {
  return new ZodString({
    checks: [],
    typeName: ZodFirstPartyTypeKind.ZodString,
    coerce: params?.coerce ?? false,
    ...processCreateParams(params)
  });
};
function floatSafeRemainder(val, step) {
  const valDecCount = (val.toString().split(".")[1] || "").length;
  const stepDecCount = (step.toString().split(".")[1] || "").length;
  const decCount = valDecCount > stepDecCount ? valDecCount : stepDecCount;
  const valInt = Number.parseInt(val.toFixed(decCount).replace(".", ""));
  const stepInt = Number.parseInt(step.toFixed(decCount).replace(".", ""));
  return valInt % stepInt / 10 ** decCount;
}
var ZodNumber = class _ZodNumber extends ZodType {
  constructor() {
    super(...arguments);
    this.min = this.gte;
    this.max = this.lte;
    this.step = this.multipleOf;
  }
  _parse(input) {
    if (this._def.coerce) {
      input.data = Number(input.data);
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.number) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.number,
        received: ctx2.parsedType
      });
      return INVALID;
    }
    let ctx = void 0;
    const status = new ParseStatus();
    for (const check of this._def.checks) {
      if (check.kind === "int") {
        if (!util.isInteger(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_type,
            expected: "integer",
            received: "float",
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "min") {
        const tooSmall = check.inclusive ? input.data < check.value : input.data <= check.value;
        if (tooSmall) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            minimum: check.value,
            type: "number",
            inclusive: check.inclusive,
            exact: false,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "max") {
        const tooBig = check.inclusive ? input.data > check.value : input.data >= check.value;
        if (tooBig) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            maximum: check.value,
            type: "number",
            inclusive: check.inclusive,
            exact: false,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "multipleOf") {
        if (floatSafeRemainder(input.data, check.value) !== 0) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.not_multiple_of,
            multipleOf: check.value,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "finite") {
        if (!Number.isFinite(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.not_finite,
            message: check.message
          });
          status.dirty();
        }
      } else {
        util.assertNever(check);
      }
    }
    return { status: status.value, value: input.data };
  }
  gte(value, message) {
    return this.setLimit("min", value, true, errorUtil.toString(message));
  }
  gt(value, message) {
    return this.setLimit("min", value, false, errorUtil.toString(message));
  }
  lte(value, message) {
    return this.setLimit("max", value, true, errorUtil.toString(message));
  }
  lt(value, message) {
    return this.setLimit("max", value, false, errorUtil.toString(message));
  }
  setLimit(kind, value, inclusive, message) {
    return new _ZodNumber({
      ...this._def,
      checks: [
        ...this._def.checks,
        {
          kind,
          value,
          inclusive,
          message: errorUtil.toString(message)
        }
      ]
    });
  }
  _addCheck(check) {
    return new _ZodNumber({
      ...this._def,
      checks: [...this._def.checks, check]
    });
  }
  int(message) {
    return this._addCheck({
      kind: "int",
      message: errorUtil.toString(message)
    });
  }
  positive(message) {
    return this._addCheck({
      kind: "min",
      value: 0,
      inclusive: false,
      message: errorUtil.toString(message)
    });
  }
  negative(message) {
    return this._addCheck({
      kind: "max",
      value: 0,
      inclusive: false,
      message: errorUtil.toString(message)
    });
  }
  nonpositive(message) {
    return this._addCheck({
      kind: "max",
      value: 0,
      inclusive: true,
      message: errorUtil.toString(message)
    });
  }
  nonnegative(message) {
    return this._addCheck({
      kind: "min",
      value: 0,
      inclusive: true,
      message: errorUtil.toString(message)
    });
  }
  multipleOf(value, message) {
    return this._addCheck({
      kind: "multipleOf",
      value,
      message: errorUtil.toString(message)
    });
  }
  finite(message) {
    return this._addCheck({
      kind: "finite",
      message: errorUtil.toString(message)
    });
  }
  safe(message) {
    return this._addCheck({
      kind: "min",
      inclusive: true,
      value: Number.MIN_SAFE_INTEGER,
      message: errorUtil.toString(message)
    })._addCheck({
      kind: "max",
      inclusive: true,
      value: Number.MAX_SAFE_INTEGER,
      message: errorUtil.toString(message)
    });
  }
  get minValue() {
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      }
    }
    return min;
  }
  get maxValue() {
    let max = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return max;
  }
  get isInt() {
    return !!this._def.checks.find((ch) => ch.kind === "int" || ch.kind === "multipleOf" && util.isInteger(ch.value));
  }
  get isFinite() {
    let max = null;
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "finite" || ch.kind === "int" || ch.kind === "multipleOf") {
        return true;
      } else if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      } else if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return Number.isFinite(min) && Number.isFinite(max);
  }
};
ZodNumber.create = (params) => {
  return new ZodNumber({
    checks: [],
    typeName: ZodFirstPartyTypeKind.ZodNumber,
    coerce: params?.coerce || false,
    ...processCreateParams(params)
  });
};
var ZodBigInt = class _ZodBigInt extends ZodType {
  constructor() {
    super(...arguments);
    this.min = this.gte;
    this.max = this.lte;
  }
  _parse(input) {
    if (this._def.coerce) {
      try {
        input.data = BigInt(input.data);
      } catch {
        return this._getInvalidInput(input);
      }
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.bigint) {
      return this._getInvalidInput(input);
    }
    let ctx = void 0;
    const status = new ParseStatus();
    for (const check of this._def.checks) {
      if (check.kind === "min") {
        const tooSmall = check.inclusive ? input.data < check.value : input.data <= check.value;
        if (tooSmall) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            type: "bigint",
            minimum: check.value,
            inclusive: check.inclusive,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "max") {
        const tooBig = check.inclusive ? input.data > check.value : input.data >= check.value;
        if (tooBig) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            type: "bigint",
            maximum: check.value,
            inclusive: check.inclusive,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "multipleOf") {
        if (input.data % check.value !== BigInt(0)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.not_multiple_of,
            multipleOf: check.value,
            message: check.message
          });
          status.dirty();
        }
      } else {
        util.assertNever(check);
      }
    }
    return { status: status.value, value: input.data };
  }
  _getInvalidInput(input) {
    const ctx = this._getOrReturnCtx(input);
    addIssueToContext(ctx, {
      code: ZodIssueCode.invalid_type,
      expected: ZodParsedType.bigint,
      received: ctx.parsedType
    });
    return INVALID;
  }
  gte(value, message) {
    return this.setLimit("min", value, true, errorUtil.toString(message));
  }
  gt(value, message) {
    return this.setLimit("min", value, false, errorUtil.toString(message));
  }
  lte(value, message) {
    return this.setLimit("max", value, true, errorUtil.toString(message));
  }
  lt(value, message) {
    return this.setLimit("max", value, false, errorUtil.toString(message));
  }
  setLimit(kind, value, inclusive, message) {
    return new _ZodBigInt({
      ...this._def,
      checks: [
        ...this._def.checks,
        {
          kind,
          value,
          inclusive,
          message: errorUtil.toString(message)
        }
      ]
    });
  }
  _addCheck(check) {
    return new _ZodBigInt({
      ...this._def,
      checks: [...this._def.checks, check]
    });
  }
  positive(message) {
    return this._addCheck({
      kind: "min",
      value: BigInt(0),
      inclusive: false,
      message: errorUtil.toString(message)
    });
  }
  negative(message) {
    return this._addCheck({
      kind: "max",
      value: BigInt(0),
      inclusive: false,
      message: errorUtil.toString(message)
    });
  }
  nonpositive(message) {
    return this._addCheck({
      kind: "max",
      value: BigInt(0),
      inclusive: true,
      message: errorUtil.toString(message)
    });
  }
  nonnegative(message) {
    return this._addCheck({
      kind: "min",
      value: BigInt(0),
      inclusive: true,
      message: errorUtil.toString(message)
    });
  }
  multipleOf(value, message) {
    return this._addCheck({
      kind: "multipleOf",
      value,
      message: errorUtil.toString(message)
    });
  }
  get minValue() {
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      }
    }
    return min;
  }
  get maxValue() {
    let max = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return max;
  }
};
ZodBigInt.create = (params) => {
  return new ZodBigInt({
    checks: [],
    typeName: ZodFirstPartyTypeKind.ZodBigInt,
    coerce: params?.coerce ?? false,
    ...processCreateParams(params)
  });
};
var ZodBoolean = class extends ZodType {
  _parse(input) {
    if (this._def.coerce) {
      input.data = Boolean(input.data);
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.boolean) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.boolean,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodBoolean.create = (params) => {
  return new ZodBoolean({
    typeName: ZodFirstPartyTypeKind.ZodBoolean,
    coerce: params?.coerce || false,
    ...processCreateParams(params)
  });
};
var ZodDate = class _ZodDate extends ZodType {
  _parse(input) {
    if (this._def.coerce) {
      input.data = new Date(input.data);
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.date) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.date,
        received: ctx2.parsedType
      });
      return INVALID;
    }
    if (Number.isNaN(input.data.getTime())) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_date
      });
      return INVALID;
    }
    const status = new ParseStatus();
    let ctx = void 0;
    for (const check of this._def.checks) {
      if (check.kind === "min") {
        if (input.data.getTime() < check.value) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            message: check.message,
            inclusive: true,
            exact: false,
            minimum: check.value,
            type: "date"
          });
          status.dirty();
        }
      } else if (check.kind === "max") {
        if (input.data.getTime() > check.value) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            message: check.message,
            inclusive: true,
            exact: false,
            maximum: check.value,
            type: "date"
          });
          status.dirty();
        }
      } else {
        util.assertNever(check);
      }
    }
    return {
      status: status.value,
      value: new Date(input.data.getTime())
    };
  }
  _addCheck(check) {
    return new _ZodDate({
      ...this._def,
      checks: [...this._def.checks, check]
    });
  }
  min(minDate, message) {
    return this._addCheck({
      kind: "min",
      value: minDate.getTime(),
      message: errorUtil.toString(message)
    });
  }
  max(maxDate, message) {
    return this._addCheck({
      kind: "max",
      value: maxDate.getTime(),
      message: errorUtil.toString(message)
    });
  }
  get minDate() {
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      }
    }
    return min != null ? new Date(min) : null;
  }
  get maxDate() {
    let max = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return max != null ? new Date(max) : null;
  }
};
ZodDate.create = (params) => {
  return new ZodDate({
    checks: [],
    coerce: params?.coerce || false,
    typeName: ZodFirstPartyTypeKind.ZodDate,
    ...processCreateParams(params)
  });
};
var ZodSymbol = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.symbol) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.symbol,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodSymbol.create = (params) => {
  return new ZodSymbol({
    typeName: ZodFirstPartyTypeKind.ZodSymbol,
    ...processCreateParams(params)
  });
};
var ZodUndefined = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.undefined) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.undefined,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodUndefined.create = (params) => {
  return new ZodUndefined({
    typeName: ZodFirstPartyTypeKind.ZodUndefined,
    ...processCreateParams(params)
  });
};
var ZodNull = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.null) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.null,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodNull.create = (params) => {
  return new ZodNull({
    typeName: ZodFirstPartyTypeKind.ZodNull,
    ...processCreateParams(params)
  });
};
var ZodAny = class extends ZodType {
  constructor() {
    super(...arguments);
    this._any = true;
  }
  _parse(input) {
    return OK(input.data);
  }
};
ZodAny.create = (params) => {
  return new ZodAny({
    typeName: ZodFirstPartyTypeKind.ZodAny,
    ...processCreateParams(params)
  });
};
var ZodUnknown = class extends ZodType {
  constructor() {
    super(...arguments);
    this._unknown = true;
  }
  _parse(input) {
    return OK(input.data);
  }
};
ZodUnknown.create = (params) => {
  return new ZodUnknown({
    typeName: ZodFirstPartyTypeKind.ZodUnknown,
    ...processCreateParams(params)
  });
};
var ZodNever = class extends ZodType {
  _parse(input) {
    const ctx = this._getOrReturnCtx(input);
    addIssueToContext(ctx, {
      code: ZodIssueCode.invalid_type,
      expected: ZodParsedType.never,
      received: ctx.parsedType
    });
    return INVALID;
  }
};
ZodNever.create = (params) => {
  return new ZodNever({
    typeName: ZodFirstPartyTypeKind.ZodNever,
    ...processCreateParams(params)
  });
};
var ZodVoid = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.undefined) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.void,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodVoid.create = (params) => {
  return new ZodVoid({
    typeName: ZodFirstPartyTypeKind.ZodVoid,
    ...processCreateParams(params)
  });
};
var ZodArray = class _ZodArray extends ZodType {
  _parse(input) {
    const { ctx, status } = this._processInputParams(input);
    const def = this._def;
    if (ctx.parsedType !== ZodParsedType.array) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.array,
        received: ctx.parsedType
      });
      return INVALID;
    }
    if (def.exactLength !== null) {
      const tooBig = ctx.data.length > def.exactLength.value;
      const tooSmall = ctx.data.length < def.exactLength.value;
      if (tooBig || tooSmall) {
        addIssueToContext(ctx, {
          code: tooBig ? ZodIssueCode.too_big : ZodIssueCode.too_small,
          minimum: tooSmall ? def.exactLength.value : void 0,
          maximum: tooBig ? def.exactLength.value : void 0,
          type: "array",
          inclusive: true,
          exact: true,
          message: def.exactLength.message
        });
        status.dirty();
      }
    }
    if (def.minLength !== null) {
      if (ctx.data.length < def.minLength.value) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_small,
          minimum: def.minLength.value,
          type: "array",
          inclusive: true,
          exact: false,
          message: def.minLength.message
        });
        status.dirty();
      }
    }
    if (def.maxLength !== null) {
      if (ctx.data.length > def.maxLength.value) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_big,
          maximum: def.maxLength.value,
          type: "array",
          inclusive: true,
          exact: false,
          message: def.maxLength.message
        });
        status.dirty();
      }
    }
    if (ctx.common.async) {
      return Promise.all([...ctx.data].map((item, i) => {
        return def.type._parseAsync(new ParseInputLazyPath(ctx, item, ctx.path, i));
      })).then((result2) => {
        return ParseStatus.mergeArray(status, result2);
      });
    }
    const result = [...ctx.data].map((item, i) => {
      return def.type._parseSync(new ParseInputLazyPath(ctx, item, ctx.path, i));
    });
    return ParseStatus.mergeArray(status, result);
  }
  get element() {
    return this._def.type;
  }
  min(minLength, message) {
    return new _ZodArray({
      ...this._def,
      minLength: { value: minLength, message: errorUtil.toString(message) }
    });
  }
  max(maxLength, message) {
    return new _ZodArray({
      ...this._def,
      maxLength: { value: maxLength, message: errorUtil.toString(message) }
    });
  }
  length(len, message) {
    return new _ZodArray({
      ...this._def,
      exactLength: { value: len, message: errorUtil.toString(message) }
    });
  }
  nonempty(message) {
    return this.min(1, message);
  }
};
ZodArray.create = (schema, params) => {
  return new ZodArray({
    type: schema,
    minLength: null,
    maxLength: null,
    exactLength: null,
    typeName: ZodFirstPartyTypeKind.ZodArray,
    ...processCreateParams(params)
  });
};
function deepPartialify(schema) {
  if (schema instanceof ZodObject) {
    const newShape = {};
    for (const key in schema.shape) {
      const fieldSchema = schema.shape[key];
      newShape[key] = ZodOptional.create(deepPartialify(fieldSchema));
    }
    return new ZodObject({
      ...schema._def,
      shape: () => newShape
    });
  } else if (schema instanceof ZodArray) {
    return new ZodArray({
      ...schema._def,
      type: deepPartialify(schema.element)
    });
  } else if (schema instanceof ZodOptional) {
    return ZodOptional.create(deepPartialify(schema.unwrap()));
  } else if (schema instanceof ZodNullable) {
    return ZodNullable.create(deepPartialify(schema.unwrap()));
  } else if (schema instanceof ZodTuple) {
    return ZodTuple.create(schema.items.map((item) => deepPartialify(item)));
  } else {
    return schema;
  }
}
var ZodObject = class _ZodObject extends ZodType {
  constructor() {
    super(...arguments);
    this._cached = null;
    this.nonstrict = this.passthrough;
    this.augment = this.extend;
  }
  _getCached() {
    if (this._cached !== null)
      return this._cached;
    const shape = this._def.shape();
    const keys = util.objectKeys(shape);
    this._cached = { shape, keys };
    return this._cached;
  }
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.object) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.object,
        received: ctx2.parsedType
      });
      return INVALID;
    }
    const { status, ctx } = this._processInputParams(input);
    const { shape, keys: shapeKeys } = this._getCached();
    const extraKeys = [];
    if (!(this._def.catchall instanceof ZodNever && this._def.unknownKeys === "strip")) {
      for (const key in ctx.data) {
        if (!shapeKeys.includes(key)) {
          extraKeys.push(key);
        }
      }
    }
    const pairs = [];
    for (const key of shapeKeys) {
      const keyValidator = shape[key];
      const value = ctx.data[key];
      pairs.push({
        key: { status: "valid", value: key },
        value: keyValidator._parse(new ParseInputLazyPath(ctx, value, ctx.path, key)),
        alwaysSet: key in ctx.data
      });
    }
    if (this._def.catchall instanceof ZodNever) {
      const unknownKeys = this._def.unknownKeys;
      if (unknownKeys === "passthrough") {
        for (const key of extraKeys) {
          pairs.push({
            key: { status: "valid", value: key },
            value: { status: "valid", value: ctx.data[key] }
          });
        }
      } else if (unknownKeys === "strict") {
        if (extraKeys.length > 0) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.unrecognized_keys,
            keys: extraKeys
          });
          status.dirty();
        }
      } else if (unknownKeys === "strip") {
      } else {
        throw new Error(`Internal ZodObject error: invalid unknownKeys value.`);
      }
    } else {
      const catchall = this._def.catchall;
      for (const key of extraKeys) {
        const value = ctx.data[key];
        pairs.push({
          key: { status: "valid", value: key },
          value: catchall._parse(
            new ParseInputLazyPath(ctx, value, ctx.path, key)
            //, ctx.child(key), value, getParsedType(value)
          ),
          alwaysSet: key in ctx.data
        });
      }
    }
    if (ctx.common.async) {
      return Promise.resolve().then(async () => {
        const syncPairs = [];
        for (const pair of pairs) {
          const key = await pair.key;
          const value = await pair.value;
          syncPairs.push({
            key,
            value,
            alwaysSet: pair.alwaysSet
          });
        }
        return syncPairs;
      }).then((syncPairs) => {
        return ParseStatus.mergeObjectSync(status, syncPairs);
      });
    } else {
      return ParseStatus.mergeObjectSync(status, pairs);
    }
  }
  get shape() {
    return this._def.shape();
  }
  strict(message) {
    errorUtil.errToObj;
    return new _ZodObject({
      ...this._def,
      unknownKeys: "strict",
      ...message !== void 0 ? {
        errorMap: (issue, ctx) => {
          const defaultError = this._def.errorMap?.(issue, ctx).message ?? ctx.defaultError;
          if (issue.code === "unrecognized_keys")
            return {
              message: errorUtil.errToObj(message).message ?? defaultError
            };
          return {
            message: defaultError
          };
        }
      } : {}
    });
  }
  strip() {
    return new _ZodObject({
      ...this._def,
      unknownKeys: "strip"
    });
  }
  passthrough() {
    return new _ZodObject({
      ...this._def,
      unknownKeys: "passthrough"
    });
  }
  // const AugmentFactory =
  //   <Def extends ZodObjectDef>(def: Def) =>
  //   <Augmentation extends ZodRawShape>(
  //     augmentation: Augmentation
  //   ): ZodObject<
  //     extendShape<ReturnType<Def["shape"]>, Augmentation>,
  //     Def["unknownKeys"],
  //     Def["catchall"]
  //   > => {
  //     return new ZodObject({
  //       ...def,
  //       shape: () => ({
  //         ...def.shape(),
  //         ...augmentation,
  //       }),
  //     }) as any;
  //   };
  extend(augmentation) {
    return new _ZodObject({
      ...this._def,
      shape: () => ({
        ...this._def.shape(),
        ...augmentation
      })
    });
  }
  /**
   * Prior to zod@1.0.12 there was a bug in the
   * inferred type of merged objects. Please
   * upgrade if you are experiencing issues.
   */
  merge(merging) {
    const merged = new _ZodObject({
      unknownKeys: merging._def.unknownKeys,
      catchall: merging._def.catchall,
      shape: () => ({
        ...this._def.shape(),
        ...merging._def.shape()
      }),
      typeName: ZodFirstPartyTypeKind.ZodObject
    });
    return merged;
  }
  // merge<
  //   Incoming extends AnyZodObject,
  //   Augmentation extends Incoming["shape"],
  //   NewOutput extends {
  //     [k in keyof Augmentation | keyof Output]: k extends keyof Augmentation
  //       ? Augmentation[k]["_output"]
  //       : k extends keyof Output
  //       ? Output[k]
  //       : never;
  //   },
  //   NewInput extends {
  //     [k in keyof Augmentation | keyof Input]: k extends keyof Augmentation
  //       ? Augmentation[k]["_input"]
  //       : k extends keyof Input
  //       ? Input[k]
  //       : never;
  //   }
  // >(
  //   merging: Incoming
  // ): ZodObject<
  //   extendShape<T, ReturnType<Incoming["_def"]["shape"]>>,
  //   Incoming["_def"]["unknownKeys"],
  //   Incoming["_def"]["catchall"],
  //   NewOutput,
  //   NewInput
  // > {
  //   const merged: any = new ZodObject({
  //     unknownKeys: merging._def.unknownKeys,
  //     catchall: merging._def.catchall,
  //     shape: () =>
  //       objectUtil.mergeShapes(this._def.shape(), merging._def.shape()),
  //     typeName: ZodFirstPartyTypeKind.ZodObject,
  //   }) as any;
  //   return merged;
  // }
  setKey(key, schema) {
    return this.augment({ [key]: schema });
  }
  // merge<Incoming extends AnyZodObject>(
  //   merging: Incoming
  // ): //ZodObject<T & Incoming["_shape"], UnknownKeys, Catchall> = (merging) => {
  // ZodObject<
  //   extendShape<T, ReturnType<Incoming["_def"]["shape"]>>,
  //   Incoming["_def"]["unknownKeys"],
  //   Incoming["_def"]["catchall"]
  // > {
  //   // const mergedShape = objectUtil.mergeShapes(
  //   //   this._def.shape(),
  //   //   merging._def.shape()
  //   // );
  //   const merged: any = new ZodObject({
  //     unknownKeys: merging._def.unknownKeys,
  //     catchall: merging._def.catchall,
  //     shape: () =>
  //       objectUtil.mergeShapes(this._def.shape(), merging._def.shape()),
  //     typeName: ZodFirstPartyTypeKind.ZodObject,
  //   }) as any;
  //   return merged;
  // }
  catchall(index) {
    return new _ZodObject({
      ...this._def,
      catchall: index
    });
  }
  pick(mask) {
    const shape = {};
    for (const key of util.objectKeys(mask)) {
      if (mask[key] && this.shape[key]) {
        shape[key] = this.shape[key];
      }
    }
    return new _ZodObject({
      ...this._def,
      shape: () => shape
    });
  }
  omit(mask) {
    const shape = {};
    for (const key of util.objectKeys(this.shape)) {
      if (!mask[key]) {
        shape[key] = this.shape[key];
      }
    }
    return new _ZodObject({
      ...this._def,
      shape: () => shape
    });
  }
  /**
   * @deprecated
   */
  deepPartial() {
    return deepPartialify(this);
  }
  partial(mask) {
    const newShape = {};
    for (const key of util.objectKeys(this.shape)) {
      const fieldSchema = this.shape[key];
      if (mask && !mask[key]) {
        newShape[key] = fieldSchema;
      } else {
        newShape[key] = fieldSchema.optional();
      }
    }
    return new _ZodObject({
      ...this._def,
      shape: () => newShape
    });
  }
  required(mask) {
    const newShape = {};
    for (const key of util.objectKeys(this.shape)) {
      if (mask && !mask[key]) {
        newShape[key] = this.shape[key];
      } else {
        const fieldSchema = this.shape[key];
        let newField = fieldSchema;
        while (newField instanceof ZodOptional) {
          newField = newField._def.innerType;
        }
        newShape[key] = newField;
      }
    }
    return new _ZodObject({
      ...this._def,
      shape: () => newShape
    });
  }
  keyof() {
    return createZodEnum(util.objectKeys(this.shape));
  }
};
ZodObject.create = (shape, params) => {
  return new ZodObject({
    shape: () => shape,
    unknownKeys: "strip",
    catchall: ZodNever.create(),
    typeName: ZodFirstPartyTypeKind.ZodObject,
    ...processCreateParams(params)
  });
};
ZodObject.strictCreate = (shape, params) => {
  return new ZodObject({
    shape: () => shape,
    unknownKeys: "strict",
    catchall: ZodNever.create(),
    typeName: ZodFirstPartyTypeKind.ZodObject,
    ...processCreateParams(params)
  });
};
ZodObject.lazycreate = (shape, params) => {
  return new ZodObject({
    shape,
    unknownKeys: "strip",
    catchall: ZodNever.create(),
    typeName: ZodFirstPartyTypeKind.ZodObject,
    ...processCreateParams(params)
  });
};
var ZodUnion = class extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    const options = this._def.options;
    function handleResults(results) {
      for (const result of results) {
        if (result.result.status === "valid") {
          return result.result;
        }
      }
      for (const result of results) {
        if (result.result.status === "dirty") {
          ctx.common.issues.push(...result.ctx.common.issues);
          return result.result;
        }
      }
      const unionErrors = results.map((result) => new ZodError(result.ctx.common.issues));
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_union,
        unionErrors
      });
      return INVALID;
    }
    if (ctx.common.async) {
      return Promise.all(options.map(async (option) => {
        const childCtx = {
          ...ctx,
          common: {
            ...ctx.common,
            issues: []
          },
          parent: null
        };
        return {
          result: await option._parseAsync({
            data: ctx.data,
            path: ctx.path,
            parent: childCtx
          }),
          ctx: childCtx
        };
      })).then(handleResults);
    } else {
      let dirty = void 0;
      const issues = [];
      for (const option of options) {
        const childCtx = {
          ...ctx,
          common: {
            ...ctx.common,
            issues: []
          },
          parent: null
        };
        const result = option._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: childCtx
        });
        if (result.status === "valid") {
          return result;
        } else if (result.status === "dirty" && !dirty) {
          dirty = { result, ctx: childCtx };
        }
        if (childCtx.common.issues.length) {
          issues.push(childCtx.common.issues);
        }
      }
      if (dirty) {
        ctx.common.issues.push(...dirty.ctx.common.issues);
        return dirty.result;
      }
      const unionErrors = issues.map((issues2) => new ZodError(issues2));
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_union,
        unionErrors
      });
      return INVALID;
    }
  }
  get options() {
    return this._def.options;
  }
};
ZodUnion.create = (types, params) => {
  return new ZodUnion({
    options: types,
    typeName: ZodFirstPartyTypeKind.ZodUnion,
    ...processCreateParams(params)
  });
};
var getDiscriminator = (type) => {
  if (type instanceof ZodLazy) {
    return getDiscriminator(type.schema);
  } else if (type instanceof ZodEffects) {
    return getDiscriminator(type.innerType());
  } else if (type instanceof ZodLiteral) {
    return [type.value];
  } else if (type instanceof ZodEnum) {
    return type.options;
  } else if (type instanceof ZodNativeEnum) {
    return util.objectValues(type.enum);
  } else if (type instanceof ZodDefault) {
    return getDiscriminator(type._def.innerType);
  } else if (type instanceof ZodUndefined) {
    return [void 0];
  } else if (type instanceof ZodNull) {
    return [null];
  } else if (type instanceof ZodOptional) {
    return [void 0, ...getDiscriminator(type.unwrap())];
  } else if (type instanceof ZodNullable) {
    return [null, ...getDiscriminator(type.unwrap())];
  } else if (type instanceof ZodBranded) {
    return getDiscriminator(type.unwrap());
  } else if (type instanceof ZodReadonly) {
    return getDiscriminator(type.unwrap());
  } else if (type instanceof ZodCatch) {
    return getDiscriminator(type._def.innerType);
  } else {
    return [];
  }
};
var ZodDiscriminatedUnion = class _ZodDiscriminatedUnion extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.object) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.object,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const discriminator = this.discriminator;
    const discriminatorValue = ctx.data[discriminator];
    const option = this.optionsMap.get(discriminatorValue);
    if (!option) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_union_discriminator,
        options: Array.from(this.optionsMap.keys()),
        path: [discriminator]
      });
      return INVALID;
    }
    if (ctx.common.async) {
      return option._parseAsync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      });
    } else {
      return option._parseSync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      });
    }
  }
  get discriminator() {
    return this._def.discriminator;
  }
  get options() {
    return this._def.options;
  }
  get optionsMap() {
    return this._def.optionsMap;
  }
  /**
   * The constructor of the discriminated union schema. Its behaviour is very similar to that of the normal z.union() constructor.
   * However, it only allows a union of objects, all of which need to share a discriminator property. This property must
   * have a different value for each object in the union.
   * @param discriminator the name of the discriminator property
   * @param types an array of object schemas
   * @param params
   */
  static create(discriminator, options, params) {
    const optionsMap = /* @__PURE__ */ new Map();
    for (const type of options) {
      const discriminatorValues = getDiscriminator(type.shape[discriminator]);
      if (!discriminatorValues.length) {
        throw new Error(`A discriminator value for key \`${discriminator}\` could not be extracted from all schema options`);
      }
      for (const value of discriminatorValues) {
        if (optionsMap.has(value)) {
          throw new Error(`Discriminator property ${String(discriminator)} has duplicate value ${String(value)}`);
        }
        optionsMap.set(value, type);
      }
    }
    return new _ZodDiscriminatedUnion({
      typeName: ZodFirstPartyTypeKind.ZodDiscriminatedUnion,
      discriminator,
      options,
      optionsMap,
      ...processCreateParams(params)
    });
  }
};
function mergeValues(a, b) {
  const aType = getParsedType(a);
  const bType = getParsedType(b);
  if (a === b) {
    return { valid: true, data: a };
  } else if (aType === ZodParsedType.object && bType === ZodParsedType.object) {
    const bKeys = util.objectKeys(b);
    const sharedKeys = util.objectKeys(a).filter((key) => bKeys.indexOf(key) !== -1);
    const newObj = { ...a, ...b };
    for (const key of sharedKeys) {
      const sharedValue = mergeValues(a[key], b[key]);
      if (!sharedValue.valid) {
        return { valid: false };
      }
      newObj[key] = sharedValue.data;
    }
    return { valid: true, data: newObj };
  } else if (aType === ZodParsedType.array && bType === ZodParsedType.array) {
    if (a.length !== b.length) {
      return { valid: false };
    }
    const newArray = [];
    for (let index = 0; index < a.length; index++) {
      const itemA = a[index];
      const itemB = b[index];
      const sharedValue = mergeValues(itemA, itemB);
      if (!sharedValue.valid) {
        return { valid: false };
      }
      newArray.push(sharedValue.data);
    }
    return { valid: true, data: newArray };
  } else if (aType === ZodParsedType.date && bType === ZodParsedType.date && +a === +b) {
    return { valid: true, data: a };
  } else {
    return { valid: false };
  }
}
var ZodIntersection = class extends ZodType {
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    const handleParsed = (parsedLeft, parsedRight) => {
      if (isAborted(parsedLeft) || isAborted(parsedRight)) {
        return INVALID;
      }
      const merged = mergeValues(parsedLeft.value, parsedRight.value);
      if (!merged.valid) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_intersection_types
        });
        return INVALID;
      }
      if (isDirty(parsedLeft) || isDirty(parsedRight)) {
        status.dirty();
      }
      return { status: status.value, value: merged.data };
    };
    if (ctx.common.async) {
      return Promise.all([
        this._def.left._parseAsync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        }),
        this._def.right._parseAsync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        })
      ]).then(([left, right]) => handleParsed(left, right));
    } else {
      return handleParsed(this._def.left._parseSync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      }), this._def.right._parseSync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      }));
    }
  }
};
ZodIntersection.create = (left, right, params) => {
  return new ZodIntersection({
    left,
    right,
    typeName: ZodFirstPartyTypeKind.ZodIntersection,
    ...processCreateParams(params)
  });
};
var ZodTuple = class _ZodTuple extends ZodType {
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.array) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.array,
        received: ctx.parsedType
      });
      return INVALID;
    }
    if (ctx.data.length < this._def.items.length) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.too_small,
        minimum: this._def.items.length,
        inclusive: true,
        exact: false,
        type: "array"
      });
      return INVALID;
    }
    const rest = this._def.rest;
    if (!rest && ctx.data.length > this._def.items.length) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.too_big,
        maximum: this._def.items.length,
        inclusive: true,
        exact: false,
        type: "array"
      });
      status.dirty();
    }
    const items = [...ctx.data].map((item, itemIndex) => {
      const schema = this._def.items[itemIndex] || this._def.rest;
      if (!schema)
        return null;
      return schema._parse(new ParseInputLazyPath(ctx, item, ctx.path, itemIndex));
    }).filter((x) => !!x);
    if (ctx.common.async) {
      return Promise.all(items).then((results) => {
        return ParseStatus.mergeArray(status, results);
      });
    } else {
      return ParseStatus.mergeArray(status, items);
    }
  }
  get items() {
    return this._def.items;
  }
  rest(rest) {
    return new _ZodTuple({
      ...this._def,
      rest
    });
  }
};
ZodTuple.create = (schemas, params) => {
  if (!Array.isArray(schemas)) {
    throw new Error("You must pass an array of schemas to z.tuple([ ... ])");
  }
  return new ZodTuple({
    items: schemas,
    typeName: ZodFirstPartyTypeKind.ZodTuple,
    rest: null,
    ...processCreateParams(params)
  });
};
var ZodRecord = class _ZodRecord extends ZodType {
  get keySchema() {
    return this._def.keyType;
  }
  get valueSchema() {
    return this._def.valueType;
  }
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.object) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.object,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const pairs = [];
    const keyType = this._def.keyType;
    const valueType = this._def.valueType;
    for (const key in ctx.data) {
      pairs.push({
        key: keyType._parse(new ParseInputLazyPath(ctx, key, ctx.path, key)),
        value: valueType._parse(new ParseInputLazyPath(ctx, ctx.data[key], ctx.path, key)),
        alwaysSet: key in ctx.data
      });
    }
    if (ctx.common.async) {
      return ParseStatus.mergeObjectAsync(status, pairs);
    } else {
      return ParseStatus.mergeObjectSync(status, pairs);
    }
  }
  get element() {
    return this._def.valueType;
  }
  static create(first, second, third) {
    if (second instanceof ZodType) {
      return new _ZodRecord({
        keyType: first,
        valueType: second,
        typeName: ZodFirstPartyTypeKind.ZodRecord,
        ...processCreateParams(third)
      });
    }
    return new _ZodRecord({
      keyType: ZodString.create(),
      valueType: first,
      typeName: ZodFirstPartyTypeKind.ZodRecord,
      ...processCreateParams(second)
    });
  }
};
var ZodMap = class extends ZodType {
  get keySchema() {
    return this._def.keyType;
  }
  get valueSchema() {
    return this._def.valueType;
  }
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.map) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.map,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const keyType = this._def.keyType;
    const valueType = this._def.valueType;
    const pairs = [...ctx.data.entries()].map(([key, value], index) => {
      return {
        key: keyType._parse(new ParseInputLazyPath(ctx, key, ctx.path, [index, "key"])),
        value: valueType._parse(new ParseInputLazyPath(ctx, value, ctx.path, [index, "value"]))
      };
    });
    if (ctx.common.async) {
      const finalMap = /* @__PURE__ */ new Map();
      return Promise.resolve().then(async () => {
        for (const pair of pairs) {
          const key = await pair.key;
          const value = await pair.value;
          if (key.status === "aborted" || value.status === "aborted") {
            return INVALID;
          }
          if (key.status === "dirty" || value.status === "dirty") {
            status.dirty();
          }
          finalMap.set(key.value, value.value);
        }
        return { status: status.value, value: finalMap };
      });
    } else {
      const finalMap = /* @__PURE__ */ new Map();
      for (const pair of pairs) {
        const key = pair.key;
        const value = pair.value;
        if (key.status === "aborted" || value.status === "aborted") {
          return INVALID;
        }
        if (key.status === "dirty" || value.status === "dirty") {
          status.dirty();
        }
        finalMap.set(key.value, value.value);
      }
      return { status: status.value, value: finalMap };
    }
  }
};
ZodMap.create = (keyType, valueType, params) => {
  return new ZodMap({
    valueType,
    keyType,
    typeName: ZodFirstPartyTypeKind.ZodMap,
    ...processCreateParams(params)
  });
};
var ZodSet = class _ZodSet extends ZodType {
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.set) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.set,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const def = this._def;
    if (def.minSize !== null) {
      if (ctx.data.size < def.minSize.value) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_small,
          minimum: def.minSize.value,
          type: "set",
          inclusive: true,
          exact: false,
          message: def.minSize.message
        });
        status.dirty();
      }
    }
    if (def.maxSize !== null) {
      if (ctx.data.size > def.maxSize.value) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_big,
          maximum: def.maxSize.value,
          type: "set",
          inclusive: true,
          exact: false,
          message: def.maxSize.message
        });
        status.dirty();
      }
    }
    const valueType = this._def.valueType;
    function finalizeSet(elements2) {
      const parsedSet = /* @__PURE__ */ new Set();
      for (const element of elements2) {
        if (element.status === "aborted")
          return INVALID;
        if (element.status === "dirty")
          status.dirty();
        parsedSet.add(element.value);
      }
      return { status: status.value, value: parsedSet };
    }
    const elements = [...ctx.data.values()].map((item, i) => valueType._parse(new ParseInputLazyPath(ctx, item, ctx.path, i)));
    if (ctx.common.async) {
      return Promise.all(elements).then((elements2) => finalizeSet(elements2));
    } else {
      return finalizeSet(elements);
    }
  }
  min(minSize, message) {
    return new _ZodSet({
      ...this._def,
      minSize: { value: minSize, message: errorUtil.toString(message) }
    });
  }
  max(maxSize, message) {
    return new _ZodSet({
      ...this._def,
      maxSize: { value: maxSize, message: errorUtil.toString(message) }
    });
  }
  size(size, message) {
    return this.min(size, message).max(size, message);
  }
  nonempty(message) {
    return this.min(1, message);
  }
};
ZodSet.create = (valueType, params) => {
  return new ZodSet({
    valueType,
    minSize: null,
    maxSize: null,
    typeName: ZodFirstPartyTypeKind.ZodSet,
    ...processCreateParams(params)
  });
};
var ZodFunction = class _ZodFunction extends ZodType {
  constructor() {
    super(...arguments);
    this.validate = this.implement;
  }
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.function) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.function,
        received: ctx.parsedType
      });
      return INVALID;
    }
    function makeArgsIssue(args, error) {
      return makeIssue({
        data: args,
        path: ctx.path,
        errorMaps: [ctx.common.contextualErrorMap, ctx.schemaErrorMap, getErrorMap(), en_default].filter((x) => !!x),
        issueData: {
          code: ZodIssueCode.invalid_arguments,
          argumentsError: error
        }
      });
    }
    function makeReturnsIssue(returns, error) {
      return makeIssue({
        data: returns,
        path: ctx.path,
        errorMaps: [ctx.common.contextualErrorMap, ctx.schemaErrorMap, getErrorMap(), en_default].filter((x) => !!x),
        issueData: {
          code: ZodIssueCode.invalid_return_type,
          returnTypeError: error
        }
      });
    }
    const params = { errorMap: ctx.common.contextualErrorMap };
    const fn = ctx.data;
    if (this._def.returns instanceof ZodPromise) {
      const me = this;
      return OK(async function(...args) {
        const error = new ZodError([]);
        const parsedArgs = await me._def.args.parseAsync(args, params).catch((e) => {
          error.addIssue(makeArgsIssue(args, e));
          throw error;
        });
        const result = await Reflect.apply(fn, this, parsedArgs);
        const parsedReturns = await me._def.returns._def.type.parseAsync(result, params).catch((e) => {
          error.addIssue(makeReturnsIssue(result, e));
          throw error;
        });
        return parsedReturns;
      });
    } else {
      const me = this;
      return OK(function(...args) {
        const parsedArgs = me._def.args.safeParse(args, params);
        if (!parsedArgs.success) {
          throw new ZodError([makeArgsIssue(args, parsedArgs.error)]);
        }
        const result = Reflect.apply(fn, this, parsedArgs.data);
        const parsedReturns = me._def.returns.safeParse(result, params);
        if (!parsedReturns.success) {
          throw new ZodError([makeReturnsIssue(result, parsedReturns.error)]);
        }
        return parsedReturns.data;
      });
    }
  }
  parameters() {
    return this._def.args;
  }
  returnType() {
    return this._def.returns;
  }
  args(...items) {
    return new _ZodFunction({
      ...this._def,
      args: ZodTuple.create(items).rest(ZodUnknown.create())
    });
  }
  returns(returnType) {
    return new _ZodFunction({
      ...this._def,
      returns: returnType
    });
  }
  implement(func) {
    const validatedFunc = this.parse(func);
    return validatedFunc;
  }
  strictImplement(func) {
    const validatedFunc = this.parse(func);
    return validatedFunc;
  }
  static create(args, returns, params) {
    return new _ZodFunction({
      args: args ? args : ZodTuple.create([]).rest(ZodUnknown.create()),
      returns: returns || ZodUnknown.create(),
      typeName: ZodFirstPartyTypeKind.ZodFunction,
      ...processCreateParams(params)
    });
  }
};
var ZodLazy = class extends ZodType {
  get schema() {
    return this._def.getter();
  }
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    const lazySchema = this._def.getter();
    return lazySchema._parse({ data: ctx.data, path: ctx.path, parent: ctx });
  }
};
ZodLazy.create = (getter, params) => {
  return new ZodLazy({
    getter,
    typeName: ZodFirstPartyTypeKind.ZodLazy,
    ...processCreateParams(params)
  });
};
var ZodLiteral = class extends ZodType {
  _parse(input) {
    if (input.data !== this._def.value) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        received: ctx.data,
        code: ZodIssueCode.invalid_literal,
        expected: this._def.value
      });
      return INVALID;
    }
    return { status: "valid", value: input.data };
  }
  get value() {
    return this._def.value;
  }
};
ZodLiteral.create = (value, params) => {
  return new ZodLiteral({
    value,
    typeName: ZodFirstPartyTypeKind.ZodLiteral,
    ...processCreateParams(params)
  });
};
function createZodEnum(values, params) {
  return new ZodEnum({
    values,
    typeName: ZodFirstPartyTypeKind.ZodEnum,
    ...processCreateParams(params)
  });
}
var ZodEnum = class _ZodEnum extends ZodType {
  _parse(input) {
    if (typeof input.data !== "string") {
      const ctx = this._getOrReturnCtx(input);
      const expectedValues = this._def.values;
      addIssueToContext(ctx, {
        expected: util.joinValues(expectedValues),
        received: ctx.parsedType,
        code: ZodIssueCode.invalid_type
      });
      return INVALID;
    }
    if (!this._cache) {
      this._cache = new Set(this._def.values);
    }
    if (!this._cache.has(input.data)) {
      const ctx = this._getOrReturnCtx(input);
      const expectedValues = this._def.values;
      addIssueToContext(ctx, {
        received: ctx.data,
        code: ZodIssueCode.invalid_enum_value,
        options: expectedValues
      });
      return INVALID;
    }
    return OK(input.data);
  }
  get options() {
    return this._def.values;
  }
  get enum() {
    const enumValues = {};
    for (const val of this._def.values) {
      enumValues[val] = val;
    }
    return enumValues;
  }
  get Values() {
    const enumValues = {};
    for (const val of this._def.values) {
      enumValues[val] = val;
    }
    return enumValues;
  }
  get Enum() {
    const enumValues = {};
    for (const val of this._def.values) {
      enumValues[val] = val;
    }
    return enumValues;
  }
  extract(values, newDef = this._def) {
    return _ZodEnum.create(values, {
      ...this._def,
      ...newDef
    });
  }
  exclude(values, newDef = this._def) {
    return _ZodEnum.create(this.options.filter((opt) => !values.includes(opt)), {
      ...this._def,
      ...newDef
    });
  }
};
ZodEnum.create = createZodEnum;
var ZodNativeEnum = class extends ZodType {
  _parse(input) {
    const nativeEnumValues = util.getValidEnumValues(this._def.values);
    const ctx = this._getOrReturnCtx(input);
    if (ctx.parsedType !== ZodParsedType.string && ctx.parsedType !== ZodParsedType.number) {
      const expectedValues = util.objectValues(nativeEnumValues);
      addIssueToContext(ctx, {
        expected: util.joinValues(expectedValues),
        received: ctx.parsedType,
        code: ZodIssueCode.invalid_type
      });
      return INVALID;
    }
    if (!this._cache) {
      this._cache = new Set(util.getValidEnumValues(this._def.values));
    }
    if (!this._cache.has(input.data)) {
      const expectedValues = util.objectValues(nativeEnumValues);
      addIssueToContext(ctx, {
        received: ctx.data,
        code: ZodIssueCode.invalid_enum_value,
        options: expectedValues
      });
      return INVALID;
    }
    return OK(input.data);
  }
  get enum() {
    return this._def.values;
  }
};
ZodNativeEnum.create = (values, params) => {
  return new ZodNativeEnum({
    values,
    typeName: ZodFirstPartyTypeKind.ZodNativeEnum,
    ...processCreateParams(params)
  });
};
var ZodPromise = class extends ZodType {
  unwrap() {
    return this._def.type;
  }
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.promise && ctx.common.async === false) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.promise,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const promisified = ctx.parsedType === ZodParsedType.promise ? ctx.data : Promise.resolve(ctx.data);
    return OK(promisified.then((data) => {
      return this._def.type.parseAsync(data, {
        path: ctx.path,
        errorMap: ctx.common.contextualErrorMap
      });
    }));
  }
};
ZodPromise.create = (schema, params) => {
  return new ZodPromise({
    type: schema,
    typeName: ZodFirstPartyTypeKind.ZodPromise,
    ...processCreateParams(params)
  });
};
var ZodEffects = class extends ZodType {
  innerType() {
    return this._def.schema;
  }
  sourceType() {
    return this._def.schema._def.typeName === ZodFirstPartyTypeKind.ZodEffects ? this._def.schema.sourceType() : this._def.schema;
  }
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    const effect = this._def.effect || null;
    const checkCtx = {
      addIssue: (arg) => {
        addIssueToContext(ctx, arg);
        if (arg.fatal) {
          status.abort();
        } else {
          status.dirty();
        }
      },
      get path() {
        return ctx.path;
      }
    };
    checkCtx.addIssue = checkCtx.addIssue.bind(checkCtx);
    if (effect.type === "preprocess") {
      const processed = effect.transform(ctx.data, checkCtx);
      if (ctx.common.async) {
        return Promise.resolve(processed).then(async (processed2) => {
          if (status.value === "aborted")
            return INVALID;
          const result = await this._def.schema._parseAsync({
            data: processed2,
            path: ctx.path,
            parent: ctx
          });
          if (result.status === "aborted")
            return INVALID;
          if (result.status === "dirty")
            return DIRTY(result.value);
          if (status.value === "dirty")
            return DIRTY(result.value);
          return result;
        });
      } else {
        if (status.value === "aborted")
          return INVALID;
        const result = this._def.schema._parseSync({
          data: processed,
          path: ctx.path,
          parent: ctx
        });
        if (result.status === "aborted")
          return INVALID;
        if (result.status === "dirty")
          return DIRTY(result.value);
        if (status.value === "dirty")
          return DIRTY(result.value);
        return result;
      }
    }
    if (effect.type === "refinement") {
      const executeRefinement = (acc) => {
        const result = effect.refinement(acc, checkCtx);
        if (ctx.common.async) {
          return Promise.resolve(result);
        }
        if (result instanceof Promise) {
          throw new Error("Async refinement encountered during synchronous parse operation. Use .parseAsync instead.");
        }
        return acc;
      };
      if (ctx.common.async === false) {
        const inner = this._def.schema._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
        if (inner.status === "aborted")
          return INVALID;
        if (inner.status === "dirty")
          status.dirty();
        executeRefinement(inner.value);
        return { status: status.value, value: inner.value };
      } else {
        return this._def.schema._parseAsync({ data: ctx.data, path: ctx.path, parent: ctx }).then((inner) => {
          if (inner.status === "aborted")
            return INVALID;
          if (inner.status === "dirty")
            status.dirty();
          return executeRefinement(inner.value).then(() => {
            return { status: status.value, value: inner.value };
          });
        });
      }
    }
    if (effect.type === "transform") {
      if (ctx.common.async === false) {
        const base = this._def.schema._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
        if (!isValid(base))
          return INVALID;
        const result = effect.transform(base.value, checkCtx);
        if (result instanceof Promise) {
          throw new Error(`Asynchronous transform encountered during synchronous parse operation. Use .parseAsync instead.`);
        }
        return { status: status.value, value: result };
      } else {
        return this._def.schema._parseAsync({ data: ctx.data, path: ctx.path, parent: ctx }).then((base) => {
          if (!isValid(base))
            return INVALID;
          return Promise.resolve(effect.transform(base.value, checkCtx)).then((result) => ({
            status: status.value,
            value: result
          }));
        });
      }
    }
    util.assertNever(effect);
  }
};
ZodEffects.create = (schema, effect, params) => {
  return new ZodEffects({
    schema,
    typeName: ZodFirstPartyTypeKind.ZodEffects,
    effect,
    ...processCreateParams(params)
  });
};
ZodEffects.createWithPreprocess = (preprocess, schema, params) => {
  return new ZodEffects({
    schema,
    effect: { type: "preprocess", transform: preprocess },
    typeName: ZodFirstPartyTypeKind.ZodEffects,
    ...processCreateParams(params)
  });
};
var ZodOptional = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType === ZodParsedType.undefined) {
      return OK(void 0);
    }
    return this._def.innerType._parse(input);
  }
  unwrap() {
    return this._def.innerType;
  }
};
ZodOptional.create = (type, params) => {
  return new ZodOptional({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodOptional,
    ...processCreateParams(params)
  });
};
var ZodNullable = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType === ZodParsedType.null) {
      return OK(null);
    }
    return this._def.innerType._parse(input);
  }
  unwrap() {
    return this._def.innerType;
  }
};
ZodNullable.create = (type, params) => {
  return new ZodNullable({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodNullable,
    ...processCreateParams(params)
  });
};
var ZodDefault = class extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    let data = ctx.data;
    if (ctx.parsedType === ZodParsedType.undefined) {
      data = this._def.defaultValue();
    }
    return this._def.innerType._parse({
      data,
      path: ctx.path,
      parent: ctx
    });
  }
  removeDefault() {
    return this._def.innerType;
  }
};
ZodDefault.create = (type, params) => {
  return new ZodDefault({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodDefault,
    defaultValue: typeof params.default === "function" ? params.default : () => params.default,
    ...processCreateParams(params)
  });
};
var ZodCatch = class extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    const newCtx = {
      ...ctx,
      common: {
        ...ctx.common,
        issues: []
      }
    };
    const result = this._def.innerType._parse({
      data: newCtx.data,
      path: newCtx.path,
      parent: {
        ...newCtx
      }
    });
    if (isAsync(result)) {
      return result.then((result2) => {
        return {
          status: "valid",
          value: result2.status === "valid" ? result2.value : this._def.catchValue({
            get error() {
              return new ZodError(newCtx.common.issues);
            },
            input: newCtx.data
          })
        };
      });
    } else {
      return {
        status: "valid",
        value: result.status === "valid" ? result.value : this._def.catchValue({
          get error() {
            return new ZodError(newCtx.common.issues);
          },
          input: newCtx.data
        })
      };
    }
  }
  removeCatch() {
    return this._def.innerType;
  }
};
ZodCatch.create = (type, params) => {
  return new ZodCatch({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodCatch,
    catchValue: typeof params.catch === "function" ? params.catch : () => params.catch,
    ...processCreateParams(params)
  });
};
var ZodNaN = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.nan) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.nan,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return { status: "valid", value: input.data };
  }
};
ZodNaN.create = (params) => {
  return new ZodNaN({
    typeName: ZodFirstPartyTypeKind.ZodNaN,
    ...processCreateParams(params)
  });
};
var BRAND = /* @__PURE__ */ Symbol("zod_brand");
var ZodBranded = class extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    const data = ctx.data;
    return this._def.type._parse({
      data,
      path: ctx.path,
      parent: ctx
    });
  }
  unwrap() {
    return this._def.type;
  }
};
var ZodPipeline = class _ZodPipeline extends ZodType {
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.common.async) {
      const handleAsync = async () => {
        const inResult = await this._def.in._parseAsync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
        if (inResult.status === "aborted")
          return INVALID;
        if (inResult.status === "dirty") {
          status.dirty();
          return DIRTY(inResult.value);
        } else {
          return this._def.out._parseAsync({
            data: inResult.value,
            path: ctx.path,
            parent: ctx
          });
        }
      };
      return handleAsync();
    } else {
      const inResult = this._def.in._parseSync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      });
      if (inResult.status === "aborted")
        return INVALID;
      if (inResult.status === "dirty") {
        status.dirty();
        return {
          status: "dirty",
          value: inResult.value
        };
      } else {
        return this._def.out._parseSync({
          data: inResult.value,
          path: ctx.path,
          parent: ctx
        });
      }
    }
  }
  static create(a, b) {
    return new _ZodPipeline({
      in: a,
      out: b,
      typeName: ZodFirstPartyTypeKind.ZodPipeline
    });
  }
};
var ZodReadonly = class extends ZodType {
  _parse(input) {
    const result = this._def.innerType._parse(input);
    const freeze = (data) => {
      if (isValid(data)) {
        data.value = Object.freeze(data.value);
      }
      return data;
    };
    return isAsync(result) ? result.then((data) => freeze(data)) : freeze(result);
  }
  unwrap() {
    return this._def.innerType;
  }
};
ZodReadonly.create = (type, params) => {
  return new ZodReadonly({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodReadonly,
    ...processCreateParams(params)
  });
};
function cleanParams(params, data) {
  const p = typeof params === "function" ? params(data) : typeof params === "string" ? { message: params } : params;
  const p2 = typeof p === "string" ? { message: p } : p;
  return p2;
}
function custom(check, _params = {}, fatal) {
  if (check)
    return ZodAny.create().superRefine((data, ctx) => {
      const r = check(data);
      if (r instanceof Promise) {
        return r.then((r2) => {
          if (!r2) {
            const params = cleanParams(_params, data);
            const _fatal = params.fatal ?? fatal ?? true;
            ctx.addIssue({ code: "custom", ...params, fatal: _fatal });
          }
        });
      }
      if (!r) {
        const params = cleanParams(_params, data);
        const _fatal = params.fatal ?? fatal ?? true;
        ctx.addIssue({ code: "custom", ...params, fatal: _fatal });
      }
      return;
    });
  return ZodAny.create();
}
var late = {
  object: ZodObject.lazycreate
};
var ZodFirstPartyTypeKind;
(function(ZodFirstPartyTypeKind2) {
  ZodFirstPartyTypeKind2["ZodString"] = "ZodString";
  ZodFirstPartyTypeKind2["ZodNumber"] = "ZodNumber";
  ZodFirstPartyTypeKind2["ZodNaN"] = "ZodNaN";
  ZodFirstPartyTypeKind2["ZodBigInt"] = "ZodBigInt";
  ZodFirstPartyTypeKind2["ZodBoolean"] = "ZodBoolean";
  ZodFirstPartyTypeKind2["ZodDate"] = "ZodDate";
  ZodFirstPartyTypeKind2["ZodSymbol"] = "ZodSymbol";
  ZodFirstPartyTypeKind2["ZodUndefined"] = "ZodUndefined";
  ZodFirstPartyTypeKind2["ZodNull"] = "ZodNull";
  ZodFirstPartyTypeKind2["ZodAny"] = "ZodAny";
  ZodFirstPartyTypeKind2["ZodUnknown"] = "ZodUnknown";
  ZodFirstPartyTypeKind2["ZodNever"] = "ZodNever";
  ZodFirstPartyTypeKind2["ZodVoid"] = "ZodVoid";
  ZodFirstPartyTypeKind2["ZodArray"] = "ZodArray";
  ZodFirstPartyTypeKind2["ZodObject"] = "ZodObject";
  ZodFirstPartyTypeKind2["ZodUnion"] = "ZodUnion";
  ZodFirstPartyTypeKind2["ZodDiscriminatedUnion"] = "ZodDiscriminatedUnion";
  ZodFirstPartyTypeKind2["ZodIntersection"] = "ZodIntersection";
  ZodFirstPartyTypeKind2["ZodTuple"] = "ZodTuple";
  ZodFirstPartyTypeKind2["ZodRecord"] = "ZodRecord";
  ZodFirstPartyTypeKind2["ZodMap"] = "ZodMap";
  ZodFirstPartyTypeKind2["ZodSet"] = "ZodSet";
  ZodFirstPartyTypeKind2["ZodFunction"] = "ZodFunction";
  ZodFirstPartyTypeKind2["ZodLazy"] = "ZodLazy";
  ZodFirstPartyTypeKind2["ZodLiteral"] = "ZodLiteral";
  ZodFirstPartyTypeKind2["ZodEnum"] = "ZodEnum";
  ZodFirstPartyTypeKind2["ZodEffects"] = "ZodEffects";
  ZodFirstPartyTypeKind2["ZodNativeEnum"] = "ZodNativeEnum";
  ZodFirstPartyTypeKind2["ZodOptional"] = "ZodOptional";
  ZodFirstPartyTypeKind2["ZodNullable"] = "ZodNullable";
  ZodFirstPartyTypeKind2["ZodDefault"] = "ZodDefault";
  ZodFirstPartyTypeKind2["ZodCatch"] = "ZodCatch";
  ZodFirstPartyTypeKind2["ZodPromise"] = "ZodPromise";
  ZodFirstPartyTypeKind2["ZodBranded"] = "ZodBranded";
  ZodFirstPartyTypeKind2["ZodPipeline"] = "ZodPipeline";
  ZodFirstPartyTypeKind2["ZodReadonly"] = "ZodReadonly";
})(ZodFirstPartyTypeKind || (ZodFirstPartyTypeKind = {}));
var instanceOfType = (cls, params = {
  message: `Input not instance of ${cls.name}`
}) => custom((data) => data instanceof cls, params);
var stringType = ZodString.create;
var numberType = ZodNumber.create;
var nanType = ZodNaN.create;
var bigIntType = ZodBigInt.create;
var booleanType = ZodBoolean.create;
var dateType = ZodDate.create;
var symbolType = ZodSymbol.create;
var undefinedType = ZodUndefined.create;
var nullType = ZodNull.create;
var anyType = ZodAny.create;
var unknownType = ZodUnknown.create;
var neverType = ZodNever.create;
var voidType = ZodVoid.create;
var arrayType = ZodArray.create;
var objectType = ZodObject.create;
var strictObjectType = ZodObject.strictCreate;
var unionType = ZodUnion.create;
var discriminatedUnionType = ZodDiscriminatedUnion.create;
var intersectionType = ZodIntersection.create;
var tupleType = ZodTuple.create;
var recordType = ZodRecord.create;
var mapType = ZodMap.create;
var setType = ZodSet.create;
var functionType = ZodFunction.create;
var lazyType = ZodLazy.create;
var literalType = ZodLiteral.create;
var enumType = ZodEnum.create;
var nativeEnumType = ZodNativeEnum.create;
var promiseType = ZodPromise.create;
var effectsType = ZodEffects.create;
var optionalType = ZodOptional.create;
var nullableType = ZodNullable.create;
var preprocessType = ZodEffects.createWithPreprocess;
var pipelineType = ZodPipeline.create;
var ostring = () => stringType().optional();
var onumber = () => numberType().optional();
var oboolean = () => booleanType().optional();
var coerce = {
  string: ((arg) => ZodString.create({ ...arg, coerce: true })),
  number: ((arg) => ZodNumber.create({ ...arg, coerce: true })),
  boolean: ((arg) => ZodBoolean.create({
    ...arg,
    coerce: true
  })),
  bigint: ((arg) => ZodBigInt.create({ ...arg, coerce: true })),
  date: ((arg) => ZodDate.create({ ...arg, coerce: true }))
};
var NEVER = INVALID;

// ../packages/core/src/schema/config.ts
var HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
var SLUG_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
function isSafeRelativePath(value) {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") || trimmed.startsWith("\\")) return false;
  if (/^[a-zA-Z]:/.test(trimmed)) return false;
  const segments = trimmed.split(/[\\/]+/);
  return !segments.some((seg) => seg === ".." || seg === "");
}
var hexColorSchema = external_exports.string().regex(HEX_COLOR_RE, "Must be a valid #RRGGBB hex color");
var slugIdSchema = external_exports.string().min(1).max(48).regex(SLUG_ID_RE, "Must be lowercase kebab-case alphanumeric");
var safeAssetsDirSchema = external_exports.string().refine(isSafeRelativePath, "Must be a safe relative directory path without ..");
var safeReadmePathSchema = external_exports.string().refine(
  (v) => isSafeRelativePath(v) && v.toLowerCase().endsWith(".md"),
  "Must be a safe relative .md file path"
);
var customEmblemSchema = external_exports.object({
  name: external_exports.string().min(1).max(40),
  palette: external_exports.record(external_exports.string().length(1), hexColorSchema).refine(
    (p) => Object.keys(p).length <= 6 && !("." in p),
    "Palette supports up to 6 single-character keys (dot is reserved for transparent)"
  ),
  grid: external_exports.array(external_exports.string().length(16)).length(16),
  effect: external_exports.enum(["none", "glow", "twinkle", "float"]).default("none")
}).superRefine((emblem, ctx) => {
  for (let r = 0; r < emblem.grid.length; r++) {
    const row = emblem.grid[r] ?? "";
    for (let c = 0; c < row.length; c++) {
      const ch = row[c] ?? ".";
      if (ch !== "." && !(ch in emblem.palette)) {
        ctx.addIssue({
          code: external_exports.ZodIssueCode.custom,
          path: ["grid", r],
          message: `Unknown pixel key "${ch}" at row ${r}, col ${c}`
        });
        return;
      }
    }
  }
});
var themeConfigSchema = external_exports.object({
  preset: external_exports.enum(THEME_PRESET_IDS),
  accentOverride: hexColorSchema.optional(),
  radius: external_exports.enum(["sharp", "rounded", "pill"]),
  animations: external_exports.boolean(),
  fontStyle: external_exports.enum(["mono", "sans", "mixed"])
});
var baseBlockSchema = external_exports.object({
  id: slugIdSchema,
  enabled: external_exports.boolean()
});
var ditherPortraitSchema = external_exports.object({
  size: external_exports.literal(32),
  pixels: external_exports.string().length(1024).regex(/^[0-3]+$/, "Pixels must contain 1024 digits in range 0-3"),
  algorithm: external_exports.enum(["atkinson", "bayer", "posterize"]).default("atkinson")
});
var heroBlockSchema = baseBlockSchema.extend({
  type: external_exports.literal("hero"),
  variant: external_exports.enum([
    "terminal-dev",
    "aurora-wave",
    "cyber-grid",
    "minimal-swiss",
    "bento-cover",
    "vim-split",
    "spotlight-glass"
  ]),
  greeting: external_exports.string().max(60),
  title: external_exports.string().min(1).max(48),
  subtitle: external_exports.string().max(90),
  taglines: external_exports.array(external_exports.string().max(80)).max(3),
  rolePills: external_exports.array(external_exports.string().max(28)).max(4),
  statusBadge: external_exports.string().max(32),
  location: external_exports.string().max(40),
  emblemId: external_exports.string().max(60).optional(),
  portrait: ditherPortraitSchema.optional(),
  pattern: external_exports.enum(["auto", "dots", "grid", "diagonal", "none"]).optional(),
  visualMode: external_exports.enum(["auto", "emblem", "portrait", "code-card", "none"]).optional(),
  visualPosition: external_exports.enum(["right", "left"]).optional(),
  accentOverride: hexColorSchema.optional(),
  secondaryOverride: hexColorSchema.optional(),
  showGlow: external_exports.boolean().optional(),
  showBorder: external_exports.boolean().optional(),
  windowTitle: external_exports.string().max(48).optional(),
  yamlLines: external_exports.array(
    external_exports.object({
      key: external_exports.string().min(1).max(24),
      value: external_exports.string().max(64)
    })
  ).max(10).optional()
});
var typingBannerBlockSchema = baseBlockSchema.extend({
  type: external_exports.literal("typing-banner"),
  lines: external_exports.array(external_exports.string().min(1).max(80)).min(1).max(4),
  speedSeconds: external_exports.number().min(2).max(8).default(3.2),
  prefix: external_exports.string().max(12).default(""),
  align: external_exports.enum(["center", "left"]).default("center"),
  showCursor: external_exports.boolean().default(true)
});
var radarChartSchema = external_exports.object({
  title: external_exports.string().min(1).max(40),
  axes: external_exports.array(
    external_exports.object({
      label: external_exports.string().min(1).max(24),
      value: external_exports.number().min(0).max(100)
    })
  ).min(5).max(8)
});
var skillRadarBlockSchema = baseBlockSchema.extend({
  type: external_exports.literal("skill-radar"),
  mode: external_exports.enum(["single", "dual"]).default("dual"),
  primary: radarChartSchema,
  secondary: radarChartSchema.optional(),
  caption: external_exports.string().max(90).default("")
});
var emblemBlockSchema = baseBlockSchema.extend({
  type: external_exports.literal("emblem"),
  emblemId: external_exports.string().min(1).max(60),
  caption: external_exports.string().max(80),
  subcaption: external_exports.string().max(100)
});
var neofetchBlockSchema = baseBlockSchema.extend({
  type: external_exports.literal("neofetch"),
  windowTitle: external_exports.string().max(60),
  emblemId: external_exports.string().max(60).optional(),
  prompt: external_exports.string().max(60),
  entries: external_exports.array(
    external_exports.object({
      key: external_exports.string().min(1).max(20),
      value: external_exports.string().max(72)
    })
  ).min(1).max(8)
});
var codeCardBlockSchema = baseBlockSchema.extend({
  type: external_exports.literal("code-card"),
  tabs: external_exports.array(external_exports.string().min(1).max(28)).min(1).max(3),
  language: external_exports.enum(["ts", "python", "go", "rust", "json"]),
  symbolName: external_exports.string().min(1).max(32),
  vibeLabel: external_exports.string().max(48),
  vibeValue: external_exports.string().max(60),
  entries: external_exports.array(
    external_exports.object({
      key: external_exports.string().min(1).max(24),
      value: external_exports.string().max(72)
    })
  ).min(1).max(8)
});
var questLogBlockSchema = baseBlockSchema.extend({
  type: external_exports.literal("quest-log"),
  heading: external_exports.string().max(48),
  seasonLabel: external_exports.string().max(40),
  fields: external_exports.object({
    class: external_exports.string().max(52),
    mainQuest: external_exports.string().max(64),
    sideQuest: external_exports.string().max(64),
    focus: external_exports.string().max(64)
  }),
  skills: external_exports.array(
    external_exports.object({
      label: external_exports.string().min(1).max(28),
      percent: external_exports.number().min(0).max(100)
    })
  ).min(1).max(4)
});
var featuredProjectItemSchema = external_exports.object({
  name: external_exports.string().min(1).max(40),
  description: external_exports.string().max(140),
  language: external_exports.string().max(24),
  languageColor: hexColorSchema.optional(),
  stars: external_exports.number().int().min(0).optional(),
  status: external_exports.string().max(24).optional(),
  tags: external_exports.array(external_exports.string().max(18)).max(3),
  url: external_exports.string().max(240)
});
var featuredProjectsBlockSchema = baseBlockSchema.extend({
  type: external_exports.literal("featured-projects"),
  source: external_exports.enum(["manual", "github-auto"]),
  maxItems: external_exports.number().int().min(2).max(4),
  items: external_exports.array(featuredProjectItemSchema).max(4)
});
var nowTimelineBlockSchema = baseBlockSchema.extend({
  type: external_exports.literal("now-timeline"),
  mode: external_exports.enum(["now-quote", "timeline"]),
  statusLabel: external_exports.string().max(32),
  nowText: external_exports.string().max(120),
  quote: external_exports.string().max(140),
  quoteAuthor: external_exports.string().max(48),
  milestones: external_exports.array(
    external_exports.object({
      period: external_exports.string().max(20),
      role: external_exports.string().max(44),
      org: external_exports.string().max(40),
      summary: external_exports.string().max(90)
    })
  ).max(5)
});
var dividerBlockSchema = baseBlockSchema.extend({
  type: external_exports.literal("divider"),
  variant: external_exports.enum([
    "pill-icon",
    "minimal-wave",
    "terminal-path",
    "animated-gradient",
    "cli-command"
  ]),
  label: external_exports.string().max(48),
  icon: external_exports.enum(DIVIDER_ICON_IDS)
});
var techStackBlockSchema = baseBlockSchema.extend({
  type: external_exports.literal("tech-stack"),
  style: external_exports.enum(["glow-card", "minimal-pill", "compact-tile", "yaml-tree"]),
  layout: external_exports.enum(["board", "individual"]),
  commandTitle: external_exports.string().max(48).optional(),
  statusFooter: external_exports.string().max(72).optional(),
  groups: external_exports.array(
    external_exports.object({
      title: external_exports.string().min(1).max(44),
      icons: external_exports.array(external_exports.string().min(1).max(32)).max(20)
    })
  ).min(1).max(6)
});
var githubStatsBlockSchema = baseBlockSchema.extend({
  type: external_exports.literal("github-stats"),
  heading: external_exports.string().max(48),
  showLanguages: external_exports.boolean()
});
var streakSnakeBlockSchema = baseBlockSchema.extend({
  type: external_exports.literal("streak-snake"),
  heading: external_exports.string().max(48),
  showSnake: external_exports.boolean()
});
var socialDockBlockSchema = baseBlockSchema.extend({
  type: external_exports.literal("social-dock"),
  style: external_exports.enum(["pill", "icon-box", "terminal-tag"]),
  links: external_exports.array(
    external_exports.object({
      platform: external_exports.enum(SOCIAL_PLATFORM_IDS),
      label: external_exports.string().min(1).max(28),
      url: external_exports.string().min(1).max(240)
    })
  ).max(12),
  footerNote: external_exports.string().max(140)
});
var profileBlockSchema = external_exports.discriminatedUnion("type", [
  heroBlockSchema,
  typingBannerBlockSchema,
  emblemBlockSchema,
  neofetchBlockSchema,
  codeCardBlockSchema,
  questLogBlockSchema,
  skillRadarBlockSchema,
  featuredProjectsBlockSchema,
  nowTimelineBlockSchema,
  dividerBlockSchema,
  techStackBlockSchema,
  githubStatsBlockSchema,
  streakSnakeBlockSchema,
  socialDockBlockSchema
]);
var profileMetaSchema = external_exports.object({
  username: external_exports.string().max(39),
  displayName: external_exports.string().max(60),
  assetsDir: safeAssetsDirSchema.default("assets"),
  readmePath: safeReadmePathSchema.default("README.md")
});
var profileConfigSchema = external_exports.object({
  schemaVersion: external_exports.literal(1),
  meta: profileMetaSchema,
  theme: themeConfigSchema,
  customEmblems: external_exports.record(slugIdSchema, customEmblemSchema).default({}),
  blocks: external_exports.array(profileBlockSchema)
}).superRefine((config, ctx) => {
  const seen = /* @__PURE__ */ new Set();
  for (let i = 0; i < config.blocks.length; i++) {
    const id = config.blocks[i]?.id;
    if (!id) continue;
    if (seen.has(id)) {
      ctx.addIssue({
        code: external_exports.ZodIssueCode.custom,
        path: ["blocks", i, "id"],
        message: `Duplicate block id "${id}"`
      });
    }
    seen.add(id);
  }
});
function parseProfileConfig(input) {
  return profileConfigSchema.parse(input);
}

// ../packages/core/src/templates/index.ts
var DEFAULT_PROJECTS = [
  {
    name: "octokraft",
    description: "All-in-one animated GitHub profile SVG studio with zero external API dependency.",
    language: "TypeScript",
    languageColor: "#3178C6",
    stars: 148,
    tags: ["svg", "github-action", "studio"],
    url: "https://github.com/ImSyrp/octokraft"
  },
  {
    name: "saken-uninstaller",
    description: "Fast Windows application uninstaller that cleans leftovers and registry entries safely.",
    language: "Go",
    languageColor: "#00ADD8",
    stars: 86,
    tags: ["windows", "go", "cli"],
    url: "https://github.com/ImSyrp/saken-uninstaller"
  },
  {
    name: "pos-engine",
    description: "Transactional point-of-sale platform built for real-world retail and restaurant workflows.",
    language: "PHP",
    languageColor: "#777BB4",
    stars: 52,
    tags: ["laravel", "pos", "mysql"],
    url: "https://github.com/ImSyrp/pos-engine"
  },
  {
    name: "geoseed",
    description: "Deterministic QA synthetic data engine with real geographic coherence and Docker API.",
    language: "Python",
    languageColor: "#3776AB",
    stars: 32,
    tags: ["qa", "testing", "fastapi"],
    url: "https://github.com/ImSyrp/geoseed"
  }
];
var DEFAULT_SOCIALS = [
  { platform: "github", label: "GitHub", url: "https://github.com/ImSyrp" },
  { platform: "linkedin", label: "LinkedIn", url: "https://linkedin.com/in/example" },
  { platform: "x", label: "X / Twitter", url: "https://x.com/example" },
  { platform: "website", label: "Portfolio", url: "https://example.dev" },
  { platform: "kofi", label: "Support", url: "https://ko-fi.com/example" }
];
var STARTER_TEMPLATES = [
  {
    id: "systems-backend",
    name: "Systems & Backend Engineer",
    tagline: "Emerald terminal hero, neofetch, IDE card, tech arsenal, stats & live snake",
    config: {
      schemaVersion: 1,
      meta: {
        username: "ImSyrp",
        displayName: "Dylan",
        assetsDir: "assets",
        readmePath: "README.md"
      },
      theme: {
        preset: "emerald-terminal",
        radius: "rounded",
        animations: true,
        fontStyle: "mono"
      },
      customEmblems: {},
      blocks: [
        {
          id: "hero-main",
          type: "hero",
          enabled: true,
          variant: "terminal-dev",
          greeting: "Hello world! Welcome to my profile",
          title: "I am Dylan",
          subtitle: "Systems Engineering, Backend Architecture & Open-Source Tooling",
          taglines: ["Building fast, resilient backend & desktop tools"],
          rolePills: ["Systems", "Backend", "Open Source"],
          statusBadge: "Shipping v1",
          location: "Nicaragua",
          emblemId: "globe"
        },
        {
          id: "div-top",
          type: "divider",
          enabled: true,
          variant: "minimal-wave",
          label: "",
          icon: "code"
        },
        {
          id: "neofetch-main",
          type: "neofetch",
          enabled: true,
          windowTitle: "dylan@studio: ~/neofetch",
          emblemId: "volcano",
          prompt: "dylan@studio:~$ ./ship --clean",
          entries: [
            { key: "ROLE", value: "Backend & Systems Engineer" },
            { key: "STACK", value: "Go \xB7 TypeScript \xB7 PHP \xB7 Rust \xB7 PostgreSQL" },
            { key: "FOCUS", value: "Clean Architecture, APIs & Developer Tooling" },
            { key: "DESKTOP", value: "Wails \xB7 Tauri \xB7 Windows Internals" },
            { key: "OS", value: "Windows 11 / Arch Linux (WSL2)" },
            { key: "PHILOSOPHY", value: "Simple systems outlive clever hacks." }
          ]
        },
        {
          id: "vibes-code",
          type: "code-card",
          enabled: true,
          tabs: ["vibes.config.ts", "setup.json"],
          language: "ts",
          symbolName: "developerVibes",
          vibeLabel: "NOW PLAYING",
          vibeValue: "Synthwave Radio \xB7 Deep Focus",
          entries: [
            { key: "editor", value: "VS Code + Neovim keybindings" },
            { key: "shell", value: "PowerShell / Zsh + Starship" },
            { key: "fuel", value: "Black coffee & late-night builds" },
            { key: "sideQuest", value: "Open-source developer utilities" },
            { key: "timezone", value: "UTC-6 (Central America)" }
          ]
        },
        {
          id: "div-arsenal",
          type: "divider",
          enabled: true,
          variant: "pill-icon",
          label: "TECH ARSENAL",
          icon: "layers"
        },
        {
          id: "stack-main",
          type: "tech-stack",
          enabled: true,
          style: "glow-card",
          layout: "board",
          groups: [
            {
              title: "Languages & Markup",
              icons: [
                "go",
                "typescript",
                "php",
                "python",
                "rust",
                "csharp",
                "cpp",
                "html5",
                "css3"
              ]
            },
            {
              title: "Frameworks & Runtimes",
              icons: ["laravel", "vue", "react", "wails", "tauri", "nodejs", "vite", "tailwind"]
            },
            {
              title: "Databases, Cloud & DevOps",
              icons: [
                "postgresql",
                "mysql",
                "sqlite",
                "redis",
                "docker",
                "cloudflare",
                "git",
                "github"
              ]
            },
            {
              title: "OS & Workspace",
              icons: ["linux", "arch", "ubuntu", "vscode", "neovim", "figma", "postman"]
            }
          ]
        },
        {
          id: "div-analytics",
          type: "divider",
          enabled: true,
          variant: "pill-icon",
          label: "GITHUB ANALYTICS",
          icon: "chart"
        },
        {
          id: "stats-main",
          type: "github-stats",
          enabled: true,
          heading: "GITHUB ANALYTICS",
          showLanguages: true
        },
        {
          id: "streak-main",
          type: "streak-snake",
          enabled: true,
          heading: "CONTRIBUTION STREAK & LIVE SNAKE",
          showSnake: true
        },
        {
          id: "social-main",
          type: "social-dock",
          enabled: true,
          style: "pill",
          links: DEFAULT_SOCIALS,
          footerNote: "Open to collaboration, backend architecture ideas, and clean open-source engineering."
        }
      ]
    }
  },
  {
    id: "fullstack-builder",
    name: "Full-Stack Product Builder",
    tagline: "Bento cover, featured clickable projects, compact stack, quest log & analytics",
    config: {
      schemaVersion: 1,
      meta: {
        username: "ImSyrp",
        displayName: "Alex Mercer",
        assetsDir: "assets",
        readmePath: "README.md"
      },
      theme: {
        preset: "tokyo-night",
        radius: "rounded",
        animations: true,
        fontStyle: "mixed"
      },
      customEmblems: {},
      blocks: [
        {
          id: "hero-main",
          type: "hero",
          enabled: true,
          variant: "bento-cover",
          greeting: "Hey, I am Alex",
          title: "Product Engineer",
          subtitle: "Turning complex ideas into fast, delightful web products.",
          taglines: ["TypeScript \xB7 React \xB7 Node.js \xB7 PostgreSQL"],
          rolePills: ["Full-Stack", "SaaS", "Design Systems"],
          statusBadge: "Open to collabs",
          location: "Remote",
          emblemId: "rocket"
        },
        {
          id: "div-projects",
          type: "divider",
          enabled: true,
          variant: "terminal-path",
          label: "featured-projects",
          icon: "rocket"
        },
        {
          id: "projects-main",
          type: "featured-projects",
          enabled: true,
          source: "manual",
          maxItems: 4,
          items: DEFAULT_PROJECTS
        },
        {
          id: "div-stack",
          type: "divider",
          enabled: true,
          variant: "minimal-wave",
          label: "STACK",
          icon: "layers"
        },
        {
          id: "stack-main",
          type: "tech-stack",
          enabled: true,
          style: "compact-tile",
          layout: "board",
          groups: [
            {
              title: "Frontend & UI",
              icons: ["typescript", "react", "nextjs", "vue", "tailwind", "vite", "figma"]
            },
            {
              title: "Backend & Data",
              icons: [
                "nodejs",
                "bun",
                "postgresql",
                "prisma",
                "redis",
                "supabase",
                "graphql",
                "docker"
              ]
            }
          ]
        },
        {
          id: "quest-main",
          type: "quest-log",
          enabled: true,
          heading: "DEVELOPER QUEST LOG",
          seasonLabel: "SEASON 2026 \xB7 LVL 28",
          fields: {
            class: "Full-Stack Product Builder",
            mainQuest: "Ship polished, maintainable web platforms",
            sideQuest: "Zero-backend developer tools & templates",
            focus: "DX, Performance & Accessible UI"
          },
          skills: [
            { label: "TypeScript & React", percent: 94 },
            { label: "API & Database Design", percent: 88 },
            { label: "Design Systems & CSS", percent: 82 },
            { label: "DevOps & Automation", percent: 74 }
          ]
        },
        {
          id: "stats-main",
          type: "github-stats",
          enabled: true,
          heading: "GITHUB METRICS",
          showLanguages: true
        },
        {
          id: "social-main",
          type: "social-dock",
          enabled: true,
          style: "pill",
          links: DEFAULT_SOCIALS,
          footerNote: "Let us build something thoughtful together."
        }
      ]
    }
  },
  {
    id: "creative-frontend",
    name: "Creative Frontend Engineer",
    tagline: "Aurora wave hero, now/quote card, pill stack & clickable showcase grid",
    config: {
      schemaVersion: 1,
      meta: {
        username: "ImSyrp",
        displayName: "Maya Lin",
        assetsDir: "assets",
        readmePath: "README.md"
      },
      theme: {
        preset: "sunset-synth",
        radius: "pill",
        animations: true,
        fontStyle: "sans"
      },
      customEmblems: {},
      blocks: [
        {
          id: "hero-main",
          type: "hero",
          enabled: true,
          variant: "aurora-wave",
          greeting: "Creative Engineer",
          title: "Interfaces with Soul",
          subtitle: "Crafting motion-rich web apps, interactive SVG tools & design systems.",
          taglines: ["Design \xD7 Code \xD7 Craft"],
          rolePills: ["UI Engineering", "Motion", "SVG", "Accessibility"],
          statusBadge: "Available",
          location: "Global"
        },
        {
          id: "now-main",
          type: "now-timeline",
          enabled: true,
          mode: "now-quote",
          statusLabel: "Currently Building",
          nowText: "Interactive browser tools powered by pure SVG and client-side workflows.",
          quote: "Good design is as little design as possible.",
          quoteAuthor: "Dieter Rams",
          milestones: []
        },
        {
          id: "div-work",
          type: "divider",
          enabled: true,
          variant: "animated-gradient",
          label: "SELECTED WORK",
          icon: "star"
        },
        {
          id: "projects-main",
          type: "featured-projects",
          enabled: true,
          source: "manual",
          maxItems: 4,
          items: DEFAULT_PROJECTS
        },
        {
          id: "stack-main",
          type: "tech-stack",
          enabled: true,
          style: "minimal-pill",
          layout: "board",
          groups: [
            {
              title: "UI & Craft",
              icons: ["react", "svelte", "astro", "vue", "tailwind", "sass", "vite", "figma"]
            },
            { title: "Tooling", icons: ["typescript", "bun", "cloudflare", "git", "github"] }
          ]
        },
        {
          id: "social-main",
          type: "social-dock",
          enabled: true,
          style: "icon-box",
          links: DEFAULT_SOCIALS,
          footerNote: "Pixels, typography & clean front-end architecture."
        }
      ]
    }
  },
  {
    id: "cyber-indie",
    name: "Cyber & Indie Hacker",
    tagline: "Volcano obsidian cyber grid, RPG quest log, IDE card & analytics",
    config: {
      schemaVersion: 1,
      meta: {
        username: "ImSyrp",
        displayName: "Neo",
        assetsDir: "assets",
        readmePath: "README.md"
      },
      theme: {
        preset: "volcano-obsidian",
        radius: "sharp",
        animations: true,
        fontStyle: "mono"
      },
      customEmblems: {},
      blocks: [
        {
          id: "hero-main",
          type: "hero",
          enabled: true,
          variant: "cyber-grid",
          greeting: "BOOT SEQUENCE OK",
          title: "Build. Ship. Repeat.",
          subtitle: "Indie hacker crafting high-leverage CLI, desktop & web utilities.",
          taglines: ["Shipping small tools with sharp edges"],
          rolePills: ["Indie Hacker", "Automation", "Security"],
          statusBadge: "SYSTEM ONLINE",
          location: "Grid-01",
          emblemId: "pc-rgb"
        },
        {
          id: "quest-main",
          type: "quest-log",
          enabled: true,
          heading: "ACTIVE CAMPAIGN",
          seasonLabel: "ARC: ZERO-SERVER",
          fields: {
            class: "Rogue Systems Architect",
            mainQuest: "Launch 3 open-source flagship tools",
            sideQuest: "Hardware RGB & telemetry daemon",
            focus: "Speed, Security & Zero Bloat"
          },
          skills: [
            { label: "Systems & CLI", percent: 91 },
            { label: "Security & Crypto", percent: 84 },
            { label: "Reverse Engineering", percent: 68 },
            { label: "Product Velocity", percent: 89 }
          ]
        },
        {
          id: "code-main",
          type: "code-card",
          enabled: true,
          tabs: ["stack.rs", "Cargo.toml"],
          language: "rust",
          symbolName: "rig",
          vibeLabel: "BUILD MODE",
          vibeValue: "Release LTO \xB7 Panic Abort",
          entries: [
            { key: "runtime", value: "Rust + Tauri + Go" },
            { key: "database", value: "SQLite WAL / PostgreSQL" },
            { key: "editor", value: "Neovim + tmux" },
            { key: "hosting", value: "Self-hosted & GitHub Pages" }
          ]
        },
        {
          id: "stack-main",
          type: "tech-stack",
          enabled: true,
          style: "glow-card",
          layout: "board",
          groups: [
            {
              title: "Core Arsenal",
              icons: [
                "rust",
                "go",
                "cpp",
                "python",
                "typescript",
                "tauri",
                "docker",
                "linux",
                "arch",
                "neovim"
              ]
            }
          ]
        },
        {
          id: "stats-main",
          type: "github-stats",
          enabled: true,
          heading: "TELEMETRY",
          showLanguages: true
        },
        {
          id: "social-main",
          type: "social-dock",
          enabled: true,
          style: "terminal-tag",
          links: DEFAULT_SOCIALS,
          footerNote: "Signal over noise."
        }
      ]
    }
  },
  {
    id: "minimal-editorial",
    name: "Minimal Editorial",
    tagline: "Swiss monochrome hero, career timeline, projects & compact stack",
    config: {
      schemaVersion: 1,
      meta: {
        username: "ImSyrp",
        displayName: "Jordan Vance",
        assetsDir: "assets",
        readmePath: "README.md"
      },
      theme: {
        preset: "minimal-ink",
        radius: "sharp",
        animations: true,
        fontStyle: "sans"
      },
      customEmblems: {},
      blocks: [
        {
          id: "hero-main",
          type: "hero",
          enabled: true,
          variant: "minimal-swiss",
          greeting: "Software Engineer",
          title: "Jordan Vance",
          subtitle: "Focused on readable architecture, durable tools, and calm software.",
          taglines: [],
          rolePills: [],
          statusBadge: "Open Source",
          location: "UTC-6"
        },
        {
          id: "timeline-main",
          type: "now-timeline",
          enabled: true,
          mode: "timeline",
          statusLabel: "Selected Timeline",
          nowText: "",
          quote: "",
          quoteAuthor: "",
          milestones: [
            {
              period: "2026",
              role: "Creator & Maintainer",
              org: "Open Source",
              summary: "Building developer tooling and SVG generation engines."
            },
            {
              period: "2024 \u2013 2025",
              role: "Backend Engineer",
              org: "Independent",
              summary: "Designed transactional POS and multi-tenant web platforms."
            },
            {
              period: "2022 \u2013 2024",
              role: "Full-Stack Developer",
              org: "Client Work",
              summary: "Shipped reliable PHP, TypeScript, and PostgreSQL applications."
            }
          ]
        },
        {
          id: "div-projects",
          type: "divider",
          enabled: true,
          variant: "minimal-wave",
          label: "PROJECTS",
          icon: "book"
        },
        {
          id: "projects-main",
          type: "featured-projects",
          enabled: true,
          source: "manual",
          maxItems: 4,
          items: DEFAULT_PROJECTS
        },
        {
          id: "stack-main",
          type: "tech-stack",
          enabled: true,
          style: "compact-tile",
          layout: "board",
          groups: [
            {
              title: "Daily Drivers",
              icons: [
                "typescript",
                "go",
                "php",
                "python",
                "postgresql",
                "sqlite",
                "docker",
                "git",
                "linux",
                "vscode"
              ]
            }
          ]
        },
        {
          id: "social-main",
          type: "social-dock",
          enabled: true,
          style: "pill",
          links: DEFAULT_SOCIALS.slice(0, 4),
          footerNote: "Thank you for visiting."
        }
      ]
    }
  },
  {
    id: "devops-cloud",
    name: "DevOps & Cloud Engineer",
    tagline: "City-Pop Vim Split hero, typing tagline, YAML tech tree & dual skill radars",
    config: {
      schemaVersion: 1,
      meta: {
        username: "ImSyrp",
        displayName: "Dylan",
        assetsDir: "assets",
        readmePath: "README.md"
      },
      theme: {
        preset: "city-pop",
        radius: "rounded",
        animations: true,
        fontStyle: "mono"
      },
      customEmblems: {},
      blocks: [
        {
          id: "hero-main",
          type: "hero",
          enabled: true,
          variant: "vim-split",
          greeting: "profile.yml \u2014 infrastructure, containers & coffee",
          title: "Dylan \u2014 DevOps",
          subtitle: "Cloud Native, IaC & Observability",
          taglines: ["Infrastructure as Code \xB7 CI/CD \xB7 Kubernetes"],
          rolePills: ["DevOps", "Cloud", "IaC", "SRE"],
          statusBadge: "online",
          location: "UTC-6",
          portrait: {
            size: 32,
            algorithm: "bayer",
            pixels: Array.from(
              { length: 32 },
              (_, y) => Array.from({ length: 32 }, (_2, x) => {
                const dx = x - 15.5;
                const dy = y - 13;
                const dist = Math.hypot(dx, dy);
                const bayer = ((x & 1) * 2 + (y & 1) * 3) % 4;
                if (y < 21 && dist < 8.5) {
                  return y % 3 === 1 && y > 10 ? "2" : "3";
                }
                if (y < 20) {
                  if ((x * 7 + y * 13) % 41 === 0) return "2";
                  return y + bayer > 19 ? "1" : "0";
                }
                if (y === 20) return "2";
                const wave = Math.sin(x * 0.55 + y * 0.9);
                if (y >= 21 && y <= 24) {
                  if (Math.abs(dx) < 8 - (y - 21) && (x + y) % 2 === 0) return "3";
                  return wave > 0.35 ? "2" : "1";
                }
                const colTower = x >= 1 && x <= 4 && y >= 17 || x >= 6 && x <= 9 && y >= 19 || x >= 22 && x <= 25 && y >= 18 || x >= 27 && x <= 30 && y >= 15;
                if (colTower && y >= 25) return "0";
                return (y + (x & 1)) % 3 === 0 ? "2" : "1";
              }).join("")
            ).join("")
          },
          yamlLines: [
            { key: "name", value: "Dylan (ImSyrp)" },
            { key: "role", value: "DevOps & Systems Engineer" },
            { key: "focus", value: "IaC \xB7 Containers \xB7 Observability" },
            { key: "cloud", value: "AWS \xB7 Azure \xB7 Cloudflare" },
            { key: "iac", value: "Terraform \xB7 Ansible \xB7 GitHub Actions" },
            { key: "runtime", value: "Kubernetes \xB7 Docker \xB7 Linux" },
            { key: "vibes", value: "Coffee \xB7 Retro \xB7 Synthwave \xB7 OSS" }
          ]
        },
        {
          id: "typing-main",
          type: "typing-banner",
          enabled: true,
          lines: [
            "Infrastructure as Code | CI/CD | Cloud Native",
            "Containers \u2022 Kubernetes \u2022 Observability",
            "Building reliable, zero-bloat systems"
          ],
          speedSeconds: 3.4,
          prefix: "",
          align: "center",
          showCursor: true
        },
        {
          id: "div-stack",
          type: "divider",
          enabled: true,
          variant: "cli-command",
          label: "cat tech-stack.yaml",
          icon: "terminal"
        },
        {
          id: "stack-main",
          type: "tech-stack",
          enabled: true,
          style: "yaml-tree",
          layout: "board",
          commandTitle: "imsyrp:~$ cat tech-stack.yaml",
          statusFooter: "status: ready  \xB7  environment: production",
          groups: [
            {
              title: "cloud_infrastructure",
              icons: ["aws", "azure", "cloudflare", "terraform", "ansible"]
            },
            {
              title: "containers_ci_cd",
              icons: ["kubernetes", "docker", "githubactions", "gitlab", "bitbucket", "bash"]
            },
            {
              title: "monitoring_observability",
              icons: ["prometheus", "grafana", "datadog", "sentry", "sonarqube", "trivy"]
            },
            {
              title: "languages_databases",
              icons: ["go", "python", "fastapi", "typescript", "postgresql", "dynamodb", "redis"]
            }
          ]
        },
        {
          id: "div-radar",
          type: "divider",
          enabled: true,
          variant: "cli-command",
          label: "kubectl get signals --all-namespaces",
          icon: "chart"
        },
        {
          id: "radar-main",
          type: "skill-radar",
          enabled: true,
          mode: "dual",
          primary: {
            title: "DevOps Skill Radar",
            axes: [
              { label: "CI/CD", value: 92 },
              { label: "Cloud", value: 86 },
              { label: "Kubernetes", value: 88 },
              { label: "IaC", value: 84 },
              { label: "Observability", value: 80 },
              { label: "SRE", value: 85 }
            ]
          },
          secondary: {
            title: "Language Stack Radar",
            axes: [
              { label: "Go", value: 84 },
              { label: "Python", value: 88 },
              { label: "TypeScript", value: 90 },
              { label: "Bash", value: 91 },
              { label: "SQL", value: 82 },
              { label: "YAML / HCL", value: 94 }
            ]
          },
          caption: "signals: devops_skill_radar \xB7 language_stack_radar \xB7 status: healthy"
        },
        {
          id: "div-socials",
          type: "divider",
          enabled: true,
          variant: "cli-command",
          label: "connect --socials",
          icon: "rocket"
        },
        {
          id: "social-main",
          type: "social-dock",
          enabled: true,
          style: "pill",
          links: DEFAULT_SOCIALS,
          footerNote: "Ship calmly, automate everything, monitor what matters."
        }
      ]
    }
  }
];

// src/github-client.ts
var PROFILE_GRAPHQL_QUERY = `
query ProfileStudioMetrics($login: String!) {
  user(login: $login) {
    login
    name
    followers {
      totalCount
    }
    repositories(
      first: 100
      ownerAffiliations: OWNER
      isFork: false
      privacy: PUBLIC
      orderBy: { field: STARGAZERS, direction: DESC }
    ) {
      totalCount
      nodes {
        name
        description
        stargazerCount
        url
        primaryLanguage {
          name
          color
        }
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
          edges {
            size
            node {
              name
              color
            }
          }
        }
        repositoryTopics(first: 5) {
          nodes {
            topic {
              name
            }
          }
        }
      }
    }
    pinnedItems(first: 4, types: REPOSITORY) {
      nodes {
        ... on Repository {
          name
          description
          stargazerCount
          url
          primaryLanguage {
            name
            color
          }
          repositoryTopics(first: 5) {
            nodes {
              topic {
                name
              }
            }
          }
        }
      }
    }
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
          }
        }
      }
    }
  }
}
`;
async function fetchGitHubMetrics(username, token, fetchImpl = fetch) {
  const warnings = [];
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "octokraft-action"
  };
  if (token?.trim()) {
    headers.Authorization = `Bearer ${token.trim()}`;
  }
  if (token?.trim()) {
    try {
      const gqlRes = await fetchImpl("https://api.github.com/graphql", {
        method: "POST",
        headers: {
          ...headers,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          query: PROFILE_GRAPHQL_QUERY,
          variables: { login: username }
        })
      });
      if (!gqlRes.ok) {
        throw new Error(`GraphQL HTTP ${gqlRes.status}`);
      }
      const payload = await gqlRes.json();
      if (payload.errors?.length || !payload.data?.user) {
        throw new Error(payload.errors?.[0]?.message ?? "GraphQL user data missing");
      }
      return {
        metrics: mapGraphqlToMetrics(payload.data.user),
        source: "graphql",
        calendarAvailable: true,
        warnings
      };
    } catch (err) {
      warnings.push(
        `GraphQL metrics query failed (${err instanceof Error ? err.message : String(err)}); falling back to REST.`
      );
    }
  } else {
    warnings.push("No GitHub token provided; falling back to public REST metrics.");
  }
  const userRes = await fetchImpl(`https://api.github.com/users/${encodeURIComponent(username)}`, {
    headers
  });
  if (!userRes.ok) {
    throw new Error(`GitHub REST user request failed with HTTP ${userRes.status}`);
  }
  const userJson = await userRes.json();
  const reposRes = await fetchImpl(
    `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&type=owner&sort=updated`,
    { headers }
  );
  if (!reposRes.ok) {
    throw new Error(`GitHub REST repos request failed with HTTP ${reposRes.status}`);
  }
  const reposJson = await reposRes.json();
  return {
    metrics: mapRestToMetrics(userJson, reposJson),
    source: "rest",
    calendarAvailable: false,
    warnings
  };
}

// src/writer.ts
import fs from "fs";
import path from "path";
function isDynamicBlock(block) {
  return block.type === "github-stats" || block.type === "streak-snake" || block.type === "featured-projects" && block.source === "github-auto";
}
function writeIfChanged(absPath, relLabel, content, result) {
  if (fs.existsSync(absPath)) {
    const prev = fs.readFileSync(absPath, "utf8");
    if (prev === content) {
      result.skipped.push(relLabel);
      return;
    }
  }
  fs.mkdirSync(path.dirname(absPath), { recursive: true });
  fs.writeFileSync(absPath, content, "utf8");
  result.written.push(relLabel);
}
function applyProfileUpdate(opts) {
  const result = { written: [], skipped: [], warnings: [] };
  const theme = resolveTheme(opts.config.theme);
  const assetsDirRel = opts.config.meta.assetsDir.replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
  const ctx = {
    theme,
    metrics: opts.metrics,
    customEmblems: opts.config.customEmblems,
    assetsDir: assetsDirRel,
    snakeDarkSvg: opts.snakeDarkSvg,
    snakeLightSvg: opts.snakeLightSvg
  };
  const renderedBlocks = [];
  const markerUpdates = [];
  for (const block of opts.config.blocks) {
    if (!block.enabled) continue;
    const shouldWrite = opts.regenerateAll || isDynamicBlock(block);
    const assets = renderBlockAssets(block, ctx);
    renderedBlocks.push({ block, assets });
    if (!shouldWrite) continue;
    if (block.type === "streak-snake" && !opts.calendarAvailable) {
      const darkPath = path.join(opts.rootDir, assetsDirRel, `${block.id}-dark.svg`);
      const lightPath = path.join(opts.rootDir, assetsDirRel, `${block.id}-light.svg`);
      if (fs.existsSync(darkPath) || fs.existsSync(lightPath)) {
        result.warnings.push(
          `Skipped overwriting "${block.id}" because contribution calendar data was unavailable.`
        );
        result.skipped.push(`${assetsDirRel}/${block.id}-dark.svg`);
        result.skipped.push(`${assetsDirRel}/${block.id}-light.svg`);
        continue;
      }
    }
    for (const asset of assets) {
      const darkRel = `${assetsDirRel}/${asset.filenameBase}-dark.svg`;
      const lightRel = `${assetsDirRel}/${asset.filenameBase}-light.svg`;
      writeIfChanged(path.join(opts.rootDir, darkRel), darkRel, asset.dark, result);
      writeIfChanged(path.join(opts.rootDir, lightRel), lightRel, asset.light, result);
    }
    if (block.type === "featured-projects" && block.source === "github-auto") {
      markerUpdates.push({
        blockId: block.id,
        replacement: renderFeaturedProjectsReadmeSection(block.id, assetsDirRel, assets, true)
      });
    }
  }
  const readmeRel = opts.config.meta.readmePath;
  const readmeAbs = path.join(opts.rootDir, readmeRel);
  if (opts.updateReadme) {
    const nextReadme = renderReadmeMarkdown(opts.config, renderedBlocks);
    writeIfChanged(readmeAbs, readmeRel, nextReadme, result);
    return result;
  }
  if (markerUpdates.length > 0 && fs.existsSync(readmeAbs)) {
    let readmeContent = fs.readFileSync(readmeAbs, "utf8");
    let touched = false;
    for (const update of markerUpdates) {
      const startMarker = `<!-- gps:block:${update.blockId}:start -->`;
      const endMarker = `<!-- gps:block:${update.blockId}:end -->`;
      const startIdx = readmeContent.indexOf(startMarker);
      const endIdx = readmeContent.indexOf(endMarker);
      if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
        result.warnings.push(
          `Markers for "${update.blockId}" not found in ${readmeRel}; skipped link sync.`
        );
        continue;
      }
      readmeContent = readmeContent.slice(0, startIdx) + update.replacement + readmeContent.slice(endIdx + endMarker.length);
      touched = true;
    }
    if (touched) {
      writeIfChanged(readmeAbs, readmeRel, readmeContent, result);
    }
  }
  return result;
}

// src/runner.ts
function readOptionalFile(filePath, baseDir) {
  if (!filePath?.trim()) return void 0;
  const resolved = path2.isAbsolute(filePath) ? filePath : path2.resolve(baseDir, filePath);
  if (!fs2.existsSync(resolved)) return void 0;
  return fs2.readFileSync(resolved, "utf8");
}
async function runProfileAction(opts) {
  const absConfig = path2.resolve(opts.configPath);
  if (!fs2.existsSync(absConfig)) {
    throw new Error(`Config file not found: ${absConfig}`);
  }
  const raw = JSON.parse(fs2.readFileSync(absConfig, "utf8"));
  const config = parseProfileConfig(raw);
  const username = opts.usernameOverride?.trim() || config.meta.username.trim();
  const snakeDarkSvg = readOptionalFile(opts.snakeDarkPath, opts.outDir);
  const snakeLightSvg = readOptionalFile(opts.snakeLightPath, opts.outDir);
  let metrics = {
    ...DEFAULT_SAMPLE_METRICS,
    username: username || DEFAULT_SAMPLE_METRICS.username
  };
  let calendarAvailable = false;
  const warnings = [];
  if (hasDynamicBlocks(config) && username) {
    try {
      const fetched = await fetchGitHubMetrics(username, opts.githubToken);
      metrics = fetched.metrics;
      calendarAvailable = fetched.calendarAvailable;
      warnings.push(...fetched.warnings);
      console.log(`Fetched GitHub metrics for @${username} via ${fetched.source}.`);
    } catch (err) {
      if (!opts.allowSampleMetrics) throw err;
      warnings.push(
        `GitHub fetch failed (${err instanceof Error ? err.message : String(err)}); using sample metrics.`
      );
    }
  } else if (opts.allowSampleMetrics) {
    calendarAvailable = true;
  }
  const result = applyProfileUpdate({
    config,
    rootDir: opts.outDir,
    metrics,
    calendarAvailable,
    snakeDarkSvg,
    snakeLightSvg,
    regenerateAll: opts.regenerateAll,
    updateReadme: opts.updateReadme
  });
  for (const warning of [...warnings, ...result.warnings]) {
    console.warn(`::warning::${warning}`);
  }
  console.log(
    `Octokraft complete: ${result.written.length} written, ${result.skipped.length} unchanged.`
  );
}

// src/index.ts
function parseBool(value) {
  return value?.trim().toLowerCase() === "true";
}
async function main() {
  const configPath = process.env.INPUT_CONFIG_PATH?.trim() || "profile.config.json";
  const outDir = process.cwd();
  const githubToken = process.env.INPUT_GITHUB_TOKEN || process.env.GITHUB_TOKEN;
  const usernameOverride = process.env.INPUT_USERNAME || process.env.GITHUB_REPOSITORY_OWNER;
  await runProfileAction({
    configPath,
    outDir,
    githubToken,
    usernameOverride,
    snakeDarkPath: process.env.INPUT_SNAKE_DARK_PATH,
    snakeLightPath: process.env.INPUT_SNAKE_LIGHT_PATH,
    regenerateAll: parseBool(process.env.INPUT_REGENERATE_ALL),
    updateReadme: parseBool(process.env.INPUT_UPDATE_README)
  });
}
main().catch((err) => {
  console.error(`::error::${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
