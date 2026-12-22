import type { CustomEmblem } from '../schema/config.js'
import { defsId, type ThemeMode } from '../svg/primitives.js'
import type { ThemeModeTokens } from '../themes/presets.js'

export const BUILTIN_EMBLEM_IDS = [
  'volcano',
  'pc-rgb',
  'rocket',
  'coffee',
  'terminal-cat',
  'globe',
] as const

export type BuiltinEmblemId = (typeof BUILTIN_EMBLEM_IDS)[number]

export interface EmblemRenderContext {
  tokens: ThemeModeTokens
  mode: ThemeMode
  blockId: string
  animations: boolean
  customEmblems: Record<string, CustomEmblem>
}

export interface RenderedEmblem {
  markup: string
  css: string
}

const VOLCANO_GRID = [
  '................',
  '................',
  '.......L........',
  '......LlL.......',
  '.....MlLLlM.....',
  '....MMmllmMM....',
  '...MMmmMlmmMM...',
  '...MMmMMlMmMM...',
  '..MMmmMMlMMmMM..',
  '..MMMmMMllMmMMM.',
  '.MMmmMMMMlMMmMM.',
  '.MMMMmMMMMlMMMM.',
  'MMMMMMMMMMMMMMMM',
  'gggggggggggggggg',
]

function renderVolcano(ctx: EmblemRenderContext): RenderedEmblem {
  const { tokens, mode, blockId, animations } = ctx
  const px = 8
  const ox = 16
  const oy = 18
  const p: Record<string, string> =
    mode === 'dark'
      ? {
          box: '#111015',
          stars: '#fef08a',
          M: '#3f3632',
          m: '#5c4b43',
          L: '#fbbf24',
          l: '#f97316',
          g: '#166534',
          smoke: '#a8a29e',
        }
      : {
          box: '#f8fafc',
          stars: '#f59e0b',
          M: '#57534e',
          m: '#78716c',
          L: '#f59e0b',
          l: '#ea580c',
          g: '#15803d',
          smoke: '#94a3b8',
        }

  const cls = (name: string) => (animations ? ` class="${defsId(blockId, mode, name)}"` : '')
  const cells: string[] = []
  VOLCANO_GRID.forEach((line, row) => {
    for (let col = 0; col < line.length; col++) {
      const key = line[col] ?? '.'
      if (key === '.') continue
      const color = p[key] ?? '#71717a'
      const attr = key === 'L' || key === 'l' ? cls('lava') : ''
      cells.push(
        `<rect x="${ox + col * px}" y="${oy + row * px}" width="${px}" height="${px}" fill="${color}"${attr}/>`,
      )
    }
  })

  const stars = [
    [1, 1],
    [13, 0],
    [3, 3],
    [14, 4],
  ]
    .map(
      ([c, r]) =>
        `<rect x="${ox + (c ?? 0) * px + 2}" y="${oy + (r ?? 0) * px + 2}" width="4" height="4" fill="${p.stars}"${cls('star')}/>`,
    )
    .join('\n    ')

  const smoke = [
    [7, 1, 'smokeA'],
    [8, 0, 'smokeB'],
    [6, 0, 'smokeC'],
  ]
    .map(
      ([c, r, name]) =>
        `<rect x="${ox + Number(c) * px}" y="${oy + Number(r) * px}" width="${px}" height="${px}" fill="${p.smoke}"${cls(String(name))}/>`,
    )
    .join('\n    ')

  const idLava = defsId(blockId, mode, 'lava')
  const idSmokeA = defsId(blockId, mode, 'smokeA')
  const idSmokeB = defsId(blockId, mode, 'smokeB')
  const idSmokeC = defsId(blockId, mode, 'smokeC')
  const idStar = defsId(blockId, mode, 'star')

  const css = animations
    ? `@keyframes ${idLava}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.58; } }
@keyframes ${idSmokeA}-kf { 0% { transform: translateY(8px); opacity: 0; } 30% { opacity: 0.78; } 100% { transform: translateY(-10px); opacity: 0; } }
@keyframes ${idStar}-kf { 0%, 100% { opacity: 0.25; } 50% { opacity: 1; } }
.${idLava} { animation: ${idLava}-kf 1.6s steps(2, end) infinite; }
.${idSmokeA} { animation: ${idSmokeA}-kf 2.6s steps(5, end) infinite; }
.${idSmokeB} { animation: ${idSmokeA}-kf 2.6s steps(5, end) infinite 0.9s; }
.${idSmokeC} { animation: ${idSmokeA}-kf 2.6s steps(5, end) infinite 1.7s; }
.${idStar} { animation: ${idStar}-kf 2.2s steps(2, end) infinite; }`
    : ''

  return {
    markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${p.box}" stroke="${tokens.border}" stroke-width="1"/>
    ${stars}
    ${cells.join('\n    ')}
    ${smoke}`,
    css,
  }
}

function renderPcRgb(ctx: EmblemRenderContext): RenderedEmblem {
  const { tokens, mode, blockId, animations } = ctx
  const idSpin = defsId(blockId, mode, 'fan-spin')
  const idPulse = defsId(blockId, mode, 'rgb-pulse')
  const clsSpin = animations ? ` class="${idSpin}"` : ''
  const clsPulse = animations ? ` class="${idPulse}"` : ''
  const css = animations
    ? `@keyframes ${idSpin}-kf { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
@keyframes ${idPulse}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
.${idSpin} { transform-origin: 80px 76px; animation: ${idSpin}-kf 3.2s linear infinite; }
.${idPulse} { animation: ${idPulse}-kf 2s ease-in-out infinite; }`
    : ''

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
    css,
  }
}

function renderRocket(ctx: EmblemRenderContext): RenderedEmblem {
  const { tokens, mode, blockId, animations } = ctx
  const idHover = defsId(blockId, mode, 'rocket-hover')
  const idFlame = defsId(blockId, mode, 'rocket-flame')
  const clsHover = animations ? ` class="${idHover}"` : ''
  const clsFlame = animations ? ` class="${idFlame}"` : ''
  const css = animations
    ? `@keyframes ${idHover}-kf { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-6px); } }
@keyframes ${idFlame}-kf { 0%, 100% { transform: scaleY(1); opacity: 0.95; } 50% { transform: scaleY(0.7); opacity: 0.65; } }
.${idHover} { animation: ${idHover}-kf 2.6s ease-in-out infinite; }
.${idFlame} { transform-origin: 80px 104px; animation: ${idFlame}-kf 0.6s ease-in-out infinite; }`
    : ''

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
    css,
  }
}

function renderCoffee(ctx: EmblemRenderContext): RenderedEmblem {
  const { tokens, mode, blockId, animations } = ctx
  const idSteam = defsId(blockId, mode, 'coffee-steam')
  const clsSteam = animations ? ` class="${idSteam}"` : ''
  const clsSteam2 = animations ? ` class="${idSteam}-2"` : ''
  const css = animations
    ? `@keyframes ${idSteam}-kf { 0% { transform: translateY(4px); opacity: 0; } 40% { opacity: 0.8; } 100% { transform: translateY(-12px); opacity: 0; } }
.${idSteam} { animation: ${idSteam}-kf 2.4s ease-in-out infinite; }
.${idSteam}-2 { animation: ${idSteam}-kf 2.4s ease-in-out infinite 1s; }`
    : ''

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
    css,
  }
}

function renderTerminalCat(ctx: EmblemRenderContext): RenderedEmblem {
  const { tokens, mode, blockId, animations } = ctx
  const idBlink = defsId(blockId, mode, 'cat-blink')
  const idCursor = defsId(blockId, mode, 'cat-cursor')
  const clsBlink = animations ? ` class="${idBlink}"` : ''
  const clsCursor = animations ? ` class="${idCursor}"` : ''
  const css = animations
    ? `@keyframes ${idBlink}-kf { 0%, 88%, 100% { transform: scaleY(1); } 94% { transform: scaleY(0.1); } }
@keyframes ${idCursor}-kf { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
.${idBlink} { transform-origin: 80px 76px; animation: ${idBlink}-kf 3.6s ease-in-out infinite; }
.${idCursor} { animation: ${idCursor}-kf 1.1s steps(1, end) infinite; }`
    : ''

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
    css,
  }
}

function renderGlobe(ctx: EmblemRenderContext): RenderedEmblem {
  const { tokens, mode, blockId, animations } = ctx
  const idOrbit = defsId(blockId, mode, 'globe-orbit')
  const idClip = defsId(blockId, mode, 'globe-clip')
  const clsOrbit = animations ? ` class="${idOrbit}"` : ''
  const css = animations
    ? `@keyframes ${idOrbit}-kf { from { transform: translateX(0px); } to { transform: translateX(-44px); } }
.${idOrbit} { animation: ${idOrbit}-kf 6s linear infinite; }`
    : ''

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
    css,
  }
}

export function renderCustomPixelEmblem(
  emblem: CustomEmblem,
  ctx: Omit<EmblemRenderContext, 'customEmblems'>,
): RenderedEmblem {
  const { tokens, mode, blockId, animations } = ctx
  const px = 8
  const ox = 16
  const oy = 10
  const cells: string[] = []

  for (let row = 0; row < emblem.grid.length; row++) {
    const line = emblem.grid[row] ?? ''
    for (let col = 0; col < line.length; col++) {
      const key = line[col] ?? '.'
      if (key === '.') continue
      const color = emblem.palette[key]
      if (!color) continue
      cells.push(
        `<rect x="${ox + col * px}" y="${oy + row * px}" width="${px}" height="${px}" fill="${color}"/>`,
      )
    }
  }

  const effectId = defsId(blockId, mode, `custom-${emblem.effect}`)
  let css = ''
  let groupAttr = ''
  if (animations && emblem.effect !== 'none') {
    groupAttr = ` class="${effectId}"`
    if (emblem.effect === 'glow') {
      css = `@keyframes ${effectId}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.7; } }\n.${effectId} { animation: ${effectId}-kf 2s ease-in-out infinite; }`
    } else if (emblem.effect === 'twinkle') {
      css = `@keyframes ${effectId}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }\n.${effectId} { animation: ${effectId}-kf 1.4s steps(2, end) infinite; }`
    } else if (emblem.effect === 'float') {
      css = `@keyframes ${effectId}-kf { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-5px); } }\n.${effectId} { animation: ${effectId}-kf 2.6s ease-in-out infinite; }`
    }
  }

  return {
    markup: `<rect x="0" y="0" width="160" height="148" rx="14" fill="${tokens.surfaceAlt}" stroke="${tokens.border}" stroke-width="1"/>
    <g${groupAttr}>
      ${cells.join('\n      ')}
    </g>`,
    css,
  }
}

export function renderEmblemGroup(
  emblemId: string | undefined,
  ctx: EmblemRenderContext,
): RenderedEmblem {
  if (!emblemId) return { markup: '', css: '' }

  if (emblemId.startsWith('custom:')) {
    const key = emblemId.slice('custom:'.length)
    const custom = ctx.customEmblems[key]
    if (custom) {
      return renderCustomPixelEmblem(custom, ctx)
    }
    return renderVolcano(ctx)
  }

  switch (emblemId) {
    case 'pc-rgb':
      return renderPcRgb(ctx)
    case 'rocket':
      return renderRocket(ctx)
    case 'coffee':
      return renderCoffee(ctx)
    case 'terminal-cat':
      return renderTerminalCat(ctx)
    case 'globe':
      return renderGlobe(ctx)
    default:
      return renderVolcano(ctx)
  }
}
