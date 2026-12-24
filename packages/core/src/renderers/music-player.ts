import type { MusicPlayerBlock } from '../schema/config.js'
import {
  defsId,
  escapeXml,
  reducedMotionCss,
  svgDoc,
  type ThemeMode,
  truncateText,
} from '../svg/primitives.js'
import { pickFonts, type RenderContext, type RenderedAsset } from './types.js'

function renderEqualizer(
  x: number,
  baseY: number,
  bars: number,
  maxH: number,
  color: string,
  secondary: string,
  anim: boolean,
  idPrefix: string,
): { markup: string; css: string } {
  const heights = [0.45, 0.85, 0.62, 1.0, 0.55, 0.9, 0.4, 0.78, 0.66, 0.92]
  const markup: string[] = []
  const css: string[] = []
  for (let i = 0; i < bars; i++) {
    const bx = x + i * 11
    const frac = heights[i % heights.length] ?? 0.6
    const h = Math.round(maxH * frac)
    const cls = `${idPrefix}-${i}`
    const fill = i % 3 === 0 ? secondary : color
    markup.push(
      `<rect x="${bx}" y="${baseY - h}" width="7" height="${h}" rx="2" fill="${fill}"${anim ? ` class="${cls}"` : ''}/>`,
    )
    if (anim) {
      const dur = (0.8 + (i % 4) * 0.22).toFixed(2)
      css.push(
        `@keyframes ${cls}-kf { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(0.32); } }
.${cls} { transform-origin: ${bx + 3.5}px ${baseY}px; animation: ${cls}-kf ${dur}s ease-in-out infinite; }`,
      )
    }
  }
  return { markup: markup.join('\n  '), css: css.join('\n') }
}

function renderMusicPlayerMode(
  block: MusicPlayerBlock,
  ctx: RenderContext,
  mode: ThemeMode,
): string {
  const t = ctx.theme[mode]
  const fonts = pickFonts(ctx.theme.fontStyle)
  const anim = ctx.theme.animations
  const rx = ctx.theme.radiusPx
  const pct = Math.max(0, Math.min(100, block.elapsedPercent))
  const eq = renderEqualizer(
    756,
    102,
    9,
    46,
    t.accent,
    t.accentSecondary,
    anim,
    defsId(block.id, mode, 'eq'),
  )
  const idSpin1 = defsId(block.id, mode, 'sp1')
  const idSpin2 = defsId(block.id, mode, 'sp2')
  const idDisc = defsId(block.id, mode, 'disc')

  const spinCss = !anim
    ? ''
    : block.deckStyle === 'vinyl'
      ? `@keyframes ${idDisc}-kf { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.${idDisc} { transform-origin: 90px 82px; animation: ${idDisc}-kf 6s linear infinite; }`
      : block.deckStyle === 'cassette'
        ? `@keyframes ${idSpin1}-kf { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.${idSpin1} { transform-origin: 64px 86px; animation: ${idSpin1}-kf 3.2s linear infinite; }
.${idSpin2} { transform-origin: 122px 86px; animation: ${idSpin1}-kf 3.2s linear infinite; }`
        : ''

  const css = [eq.css, spinCss, reducedMotionCss(anim)].filter(Boolean).join('\n')

  if (block.deckStyle === 'winamp') {
    const winEq = renderEqualizer(
      34,
      128,
      10,
      54,
      t.accent,
      t.accentSecondary,
      anim,
      defsId(block.id, mode, 'wa'),
    )
    const waBarW = 590
    const waFill = Math.round((waBarW * pct) / 100)
    const body = `  <rect x="1" y="1" width="898" height="162" rx="${rx}" fill="${t.bg}" stroke="${t.accent}" stroke-opacity="0.55" stroke-width="1.5"/>
  <path d="M2 ${rx + 1} A${rx} ${rx} 0 0 1 ${rx + 1} 2 H${899 - rx} A${rx} ${rx} 0 0 1 898 ${rx + 1} V32 H2 Z" fill="${t.surfaceAlt}"/>
  <line x1="2" y1="32" x2="898" y2="32" stroke="${t.border}" stroke-width="1"/>
  <text x="20" y="21" font-family="${fonts.mono}" font-size="10.5" font-weight="800" letter-spacing="0.08em" fill="${t.accent}">OCTOKRAFT DECK // WINAMP MODE</text>
  <text x="878" y="21" text-anchor="end" font-family="${fonts.mono}" font-size="10" fill="${t.textMuted}">${escapeXml(truncateText(block.bpmLabel || '128 BPM · STEREO', 28))}</text>
  <rect x="22" y="48" width="136" height="94" rx="8" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
  ${winEq.markup}
  <rect x="176" y="48" width="702" height="44" rx="8" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
  <text x="196" y="75" font-family="${fonts.mono}" font-size="17" font-weight="700" fill="${t.text}">${escapeXml(truncateText(block.trackTitle, 42))}</text>
  <text x="862" y="75" text-anchor="end" font-family="${fonts.mono}" font-size="12" font-weight="700" fill="${t.accentSecondary}">${escapeXml(truncateText(block.duration || '03:42', 12))}</text>
  <text x="180" y="114" font-family="${fonts.mono}" font-size="11.5" fill="${t.textMuted}">${escapeXml(truncateText(`${block.artist || 'Unknown'} — ${block.album || 'Studio Session'}`, 58))}</text>
  <rect x="180" y="128" width="${waBarW}" height="9" rx="4.5" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="0.8"/>
  <rect x="180" y="128" width="${waFill}" height="9" rx="4.5" fill="${t.accent}"/>
  <circle cx="${180 + waFill}" cy="132.5" r="6" fill="${t.accentSecondary}"/>
  <text x="876" y="136" text-anchor="end" font-family="${fonts.mono}" font-size="10.5" font-weight="700" fill="${t.accent}">▶ PLAY</text>`
    return svgDoc({
      width: 900,
      height: 164,
      title: block.trackTitle,
      style: [winEq.css, reducedMotionCss(anim)].filter(Boolean).join('\n'),
      body,
    })
  }

  const leftDeck =
    block.deckStyle === 'vinyl'
      ? `<g${anim ? ` class="${idDisc}"` : ''}>
    <circle cx="90" cy="82" r="56" fill="#18181b" stroke="${t.border}" stroke-width="2"/>
    <circle cx="90" cy="82" r="44" fill="none" stroke="#52525b" stroke-opacity="0.45" stroke-width="1"/>
    <circle cx="90" cy="82" r="34" fill="none" stroke="#52525b" stroke-opacity="0.45" stroke-width="1"/>
    <circle cx="90" cy="82" r="22" fill="${t.accent}"/>
    <rect x="76" y="71" width="28" height="4" rx="2" fill="${t.accentSecondary}"/>
    <circle cx="90" cy="82" r="6" fill="${t.surface}"/>
  </g>
  <circle cx="144" cy="36" r="7" fill="${t.textMuted}"/>
  <path d="M144 36 L128 106 L118 112" fill="none" stroke="${t.text}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<rect x="26" y="34" width="134" height="96" rx="10" fill="${t.bg}" stroke="${t.border}" stroke-width="2"/>
  <rect x="34" y="42" width="118" height="18" rx="4" fill="${t.accent}"/>
  <rect x="34" y="60" width="118" height="6" fill="${t.accentSecondary}"/>
  <rect x="40" y="70" width="106" height="32" rx="5" fill="${t.surfaceAlt}"/>
  <g${anim ? ` class="${idSpin1}"` : ''}>
    <circle cx="64" cy="86" r="10.5" fill="${t.text}"/>
    <line x1="64" y1="78" x2="64" y2="94" stroke="${t.bg}" stroke-width="2.6"/>
    <line x1="56" y1="86" x2="72" y2="86" stroke="${t.bg}" stroke-width="2.6"/>
  </g>
  <g${anim ? ` class="${idSpin2}"` : ''}>
    <circle cx="122" cy="86" r="10.5" fill="${t.text}"/>
    <line x1="122" y1="78" x2="122" y2="94" stroke="${t.bg}" stroke-width="2.6"/>
    <line x1="114" y1="86" x2="130" y2="86" stroke="${t.bg}" stroke-width="2.6"/>
  </g>
  <path d="M46 130 L54 112 H132 L140 130 Z" fill="${t.surfaceAlt}"/>`

  const barW = 500
  const fillW = Math.round((barW * pct) / 100)
  const body = `  <rect x="1" y="1" width="898" height="162" rx="${rx}" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
  ${leftDeck}
  <text x="188" y="46" font-family="${fonts.mono}" font-size="10" font-weight="700" letter-spacing="0.1em" fill="${t.accent}">● NOW PLAYING · ${block.deckStyle.toUpperCase()} DECK</text>
  <text x="188" y="76" font-family="${fonts.heading}" font-size="23" font-weight="800" fill="${t.text}">${escapeXml(truncateText(block.trackTitle, 32))}</text>
  <text x="188" y="99" font-family="${fonts.body}" font-size="13" fill="${t.textMuted}">${escapeXml(truncateText(`${block.artist || 'Unknown'} · ${block.album || 'Studio'}`, 46))}</text>
  <rect x="188" y="118" width="${barW}" height="7" rx="3.5" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="0.6"/>
  <rect x="188" y="118" width="${fillW}" height="7" rx="3.5" fill="${t.accent}"/>
  <text x="188" y="140" font-family="${fonts.mono}" font-size="9.5" fill="${t.textMuted}">${escapeXml(truncateText(block.bpmLabel || '128 BPM', 24))}</text>
  <text x="${188 + barW}" y="140" text-anchor="end" font-family="${fonts.mono}" font-size="9.5" font-weight="700" fill="${t.accentSecondary}">${escapeXml(truncateText(block.duration || '03:42', 12))}</text>
  ${eq.markup}`

  return svgDoc({ width: 900, height: 164, title: block.trackTitle, style: css, body })
}

export function renderMusicPlayer(block: MusicPlayerBlock, ctx: RenderContext): RenderedAsset[] {
  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height: 164,
      dark: renderMusicPlayerMode(block, ctx, 'dark'),
      light: renderMusicPlayerMode(block, ctx, 'light'),
      alt: `${block.trackTitle} — ${block.artist}`.trim(),
    },
  ]
}
