import type { NowTimelineBlock } from '../schema/config.js'
import {
  defsId,
  escapeXml,
  reducedMotionCss,
  svgDoc,
  type ThemeMode,
  truncateText,
  wrapLines,
} from '../svg/primitives.js'
import { getModeTokens, pickFonts, type RenderContext, type RenderedAsset } from './types.js'

function renderNowQuote(block: NowTimelineBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = getModeTokens(ctx.theme, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const anim = ctx.theme.animations
  const rx = ctx.theme.radiusPx
  const idPulse = defsId(block.id, mode, 'pulse')
  const nowLines = wrapLines(block.nowText || 'Building tools that matter.', 54, 2)
  const quoteLines = wrapLines(block.quote || 'Simplicity is prerequisite for reliability.', 44, 2)

  const style = [
    anim
      ? `@keyframes ${idPulse}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }\n.${idPulse} { animation: ${idPulse}-kf 2s ease-in-out infinite; }`
      : '',
    reducedMotionCss(anim),
  ]
    .filter(Boolean)
    .join('\n')

  const body = `  <rect x="1" y="1" width="898" height="148" rx="${rx}" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
  <rect x="24" y="24" width="${Math.max(106, (block.statusLabel || 'CURRENTLY BUILDING').length * 7 + 30)}" height="24" rx="12" fill="${t.badgeBg}"/>
  <circle cx="38" cy="36" r="3.8" fill="${t.accent}"${anim ? ` class="${idPulse}"` : ''}/>
  <text x="48" y="40" font-family="${fonts.mono}" font-size="10.5" font-weight="700" letter-spacing="0.06em" fill="${t.badgeText}">${escapeXml(truncateText((block.statusLabel || 'CURRENTLY BUILDING').toUpperCase(), 24))}</text>
  ${nowLines
    .map(
      (line, i) =>
        `<text x="24" y="${78 + i * 24}" font-family="${fonts.heading}" font-size="17" font-weight="700" fill="${t.text}">${escapeXml(line)}</text>`,
    )
    .join('\n  ')}
  <line x1="510" y1="24" x2="510" y2="126" stroke="${t.border}" stroke-dasharray="3 4"/>
  <text x="536" y="44" font-family="${fonts.mono}" font-size="10.5" font-weight="700" letter-spacing="0.1em" fill="${t.accentSecondary}">NOTE</text>
  ${quoteLines
    .map(
      (line, i) =>
        `<text x="536" y="${72 + i * 21}" font-family="${fonts.body}" font-size="14" font-style="italic" fill="${t.text}">&quot;${escapeXml(line)}&quot;</text>`,
    )
    .join('\n  ')}
  <text x="536" y="122" font-family="${fonts.mono}" font-size="11.5" fill="${t.textMuted}">— ${escapeXml(truncateText(block.quoteAuthor || 'Unknown', 32))}</text>`

  return svgDoc({ width: 900, height: 150, title: block.statusLabel || 'Now', style, body })
}

function renderTimeline(block: NowTimelineBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = getModeTokens(ctx.theme, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const rx = ctx.theme.radiusPx
  const items = block.milestones.slice(0, 5)
  const count = Math.max(1, items.length)
  const height = 74 + count * 56

  const rows = items
    .map((m, i) => {
      const y = 78 + i * 56
      return `<circle cx="138" cy="${y}" r="5.5" fill="${i === 0 ? t.accent : t.surface}" stroke="${i === 0 ? t.accent : t.accentSecondary}" stroke-width="2"/>
  <text x="116" y="${y + 4}" text-anchor="end" font-family="${fonts.mono}" font-size="11.5" font-weight="700" fill="${t.textMuted}">${escapeXml(truncateText(m.period, 14))}</text>
  <text x="164" y="${y - 2}" font-family="${fonts.heading}" font-size="14.5" font-weight="700" fill="${t.text}">${escapeXml(truncateText(m.role, 34))}</text>
  <text x="868" y="${y - 2}" text-anchor="end" font-family="${fonts.mono}" font-size="11.5" font-weight="600" fill="${t.accent}">${escapeXml(truncateText(m.org, 28))}</text>
  <text x="164" y="${y + 18}" font-family="${fonts.body}" font-size="12.5" fill="${t.textMuted}">${escapeXml(truncateText(m.summary, 78))}</text>`
    })
    .join('\n  ')

  const body = `  <rect x="1" y="1" width="898" height="${height - 2}" rx="${rx}" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
  <text x="26" y="30" font-family="${fonts.mono}" font-size="11.5" font-weight="700" letter-spacing="0.1em" fill="${t.accent}">${escapeXml(truncateText((block.statusLabel || 'TIMELINE').toUpperCase(), 28))}</text>
  <line x1="26" y1="44" x2="874" y2="44" stroke="${t.border}" stroke-width="1"/>
  <line x1="138" y1="74" x2="138" y2="${78 + (count - 1) * 56}" stroke="${t.border}" stroke-width="2"/>
  ${rows}`

  return svgDoc({
    width: 900,
    height,
    title: block.statusLabel || 'Timeline',
    style: reducedMotionCss(ctx.theme.animations),
    body,
  })
}

export function renderNowTimeline(block: NowTimelineBlock, ctx: RenderContext): RenderedAsset[] {
  const height =
    block.mode === 'timeline' ? 74 + Math.max(1, block.milestones.slice(0, 5).length) * 56 : 150
  const render = (mode: ThemeMode) =>
    block.mode === 'timeline' ? renderTimeline(block, ctx, mode) : renderNowQuote(block, ctx, mode)
  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height,
      dark: render('dark'),
      light: render('light'),
      alt:
        block.statusLabel ||
        (block.mode === 'timeline' ? 'Experience Timeline' : 'Currently Building'),
    },
  ]
}
