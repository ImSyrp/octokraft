import type { RadarChartConfig, SkillRadarBlock } from '../schema/config.js'
import {
  defsId,
  escapeXml,
  reducedMotionCss,
  svgDoc,
  type ThemeMode,
  truncateText,
} from '../svg/primitives.js'
import { getModeTokens, pickFonts, type RenderContext, type RenderedAsset } from './types.js'

function polarPoint(radius: number, idx: number, total: number): [number, number] {
  const angle = -Math.PI / 2 + (idx * Math.PI * 2) / total
  return [Math.cos(angle) * radius, Math.sin(angle) * radius]
}

function fmt(n: number): string {
  return n.toFixed(1)
}

function renderChartGroup(
  chart: RadarChartConfig,
  cx: number,
  cy: number,
  maxRadius: number,
  accent: string,
  text: string,
  textMuted: string,
  border: string,
  fontHeading: string,
  fontBody: string,
  animClass: string,
): string {
  const axes = chart.axes.slice(0, 8)
  const total = Math.max(5, axes.length)
  const ringLevels = [1, 0.75, 0.5, 0.25]

  const rings = ringLevels
    .map((level, rIdx) => {
      const pts = Array.from({ length: total }, (_, i) => {
        const [x, y] = polarPoint(maxRadius * level, i, total)
        return `${fmt(x)},${fmt(y)}`
      }).join(' ')
      const opacity = (0.9 - rIdx * 0.16).toFixed(2)
      return `<polygon points="${pts}" fill="none" stroke="${border}" stroke-width="1" stroke-opacity="${opacity}"/>`
    })
    .join('\n    ')

  const spokes = Array.from({ length: total }, (_, i) => {
    const [x, y] = polarPoint(maxRadius, i, total)
    return `<line x1="0" y1="0" x2="${fmt(x)}" y2="${fmt(y)}" stroke="${border}" stroke-width="1" stroke-opacity="0.7"/>`
  }).join('\n    ')

  const dataCoords = axes.map((axis, i) => {
    const pct = Math.max(0, Math.min(100, axis.value)) / 100
    return polarPoint(maxRadius * pct, i, total)
  })
  const dataPoints = dataCoords.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join(' ')
  const dots = dataCoords
    .map(([x, y]) => `<circle cx="${fmt(x)}" cy="${fmt(y)}" r="3.4" fill="${accent}"/>`)
    .join('\n      ')

  const labels = axes
    .map((axis, i) => {
      const [lx, ly] = polarPoint(maxRadius + 20, i, total)
      const anchor = Math.abs(lx) < 10 ? 'middle' : lx > 0 ? 'start' : 'end'
      const label = truncateText(axis.label, 18)
      return `<text x="${fmt(lx)}" y="${fmt(ly + 3)}" text-anchor="${anchor}" font-family="${fontBody}" font-size="11.5" font-weight="600" fill="${textMuted}">${escapeXml(label)}</text>`
    })
    .join('\n    ')

  const titleY = -maxRadius - 38
  return `<g transform="translate(${cx}, ${cy})">
    <text x="0" y="${titleY}" text-anchor="middle" font-family="${fontHeading}" font-size="14" font-weight="700" fill="${text}">${escapeXml(truncateText(chart.title, 30))}</text>
    ${rings}
    ${spokes}
    <g${animClass ? ` class="${animClass}"` : ''}>
      <polygon points="${dataPoints}" fill="${accent}" fill-opacity="0.24" stroke="${accent}" stroke-width="2.2" stroke-linejoin="round"/>
      ${dots}
    </g>
    ${labels}
  </g>`
}

function renderOne(block: SkillRadarBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = getModeTokens(ctx.theme, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const anim = ctx.theme.animations
  const rx = ctx.theme.radiusPx
  const hasSecondary = block.mode === 'dual' && Boolean(block.secondary)
  const height = block.caption.trim() ? 356 : 332

  const idScale = defsId(block.id, mode, 'grow')
  const style = [
    anim
      ? `@keyframes ${idScale}-kf { from { transform: scale(0.08); opacity: 0.2; } to { transform: scale(1); opacity: 1; } }
.${idScale} { transform-origin: 0px 0px; animation: ${idScale}-kf 0.95s cubic-bezier(0.22, 1, 0.36, 1) forwards; }`
      : '',
    reducedMotionCss(anim),
  ]
    .filter(Boolean)
    .join('\n')

  const chartsMarkup =
    hasSecondary && block.secondary
      ? `${renderChartGroup(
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
          anim ? idScale : '',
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
    anim ? idScale : '',
  )}`
      : renderChartGroup(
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
          anim ? idScale : '',
        )

  const captionMarkup = block.caption.trim()
    ? `<text x="450" y="${height - 16}" text-anchor="middle" font-family="${fonts.mono}" font-size="11" fill="${t.textMuted}">${escapeXml(truncateText(block.caption, 86))}</text>`
    : ''

  const body = `  <rect x="1" y="1" width="898" height="${height - 2}" rx="${rx}" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
  ${chartsMarkup}
  ${captionMarkup}`

  return svgDoc({
    width: 900,
    height,
    title: block.primary.title || 'Skill Radar',
    style,
    body,
  })
}

export function renderSkillRadar(block: SkillRadarBlock, ctx: RenderContext): RenderedAsset[] {
  const height = block.caption.trim() ? 356 : 332
  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height,
      dark: renderOne(block, ctx, 'dark'),
      light: renderOne(block, ctx, 'light'),
      alt: `${block.primary.title}${block.mode === 'dual' && block.secondary ? ` & ${block.secondary.title}` : ''}`,
    },
  ]
}
