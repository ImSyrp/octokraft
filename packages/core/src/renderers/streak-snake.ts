import type { StreakSnakeBlock } from '../schema/config.js'
import {
  escapeXml,
  formatCompactNumber,
  reducedMotionCss,
  svgDoc,
  type ThemeMode,
  truncateText,
} from '../svg/primitives.js'
import { getModeTokens, pickFonts, type RenderContext, type RenderedAsset } from './types.js'

function formatIsoShort(iso: string, includeYear = false): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return ''
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1))
  const label = date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
  return includeYear ? `${label}, ${y}` : label
}

function formatRange(startIso: string, endIso: string): string {
  const s = formatIsoShort(startIso)
  const e = formatIsoShort(endIso)
  if (s && e) return `${s} – ${e}`
  return s || e || '—'
}

function prepareEmbeddedSnake(rawSvg: string): string {
  const cleaned = rawSvg.replace(/<\?xml[^>]*\?>/gi, '').trim()
  const vbMatch = cleaned.match(/viewBox="([^"]+)"/i)
  const viewBox = vbMatch?.[1] ?? '0 0 880 192'
  return cleaned.replace(
    /<svg\b[^>]*>/i,
    `<svg x="16" y="172" width="868" height="170" viewBox="${escapeXml(viewBox)}" preserveAspectRatio="xMidYMid meet">`,
  )
}

function renderOne(block: StreakSnakeBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = getModeTokens(ctx.theme, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const rx = ctx.theme.radiusPx
  const streak = ctx.metrics.streak
  const rawSnake = mode === 'dark' ? ctx.snakeDarkSvg : ctx.snakeLightSvg
  const hasSnake = Boolean(block.showSnake && rawSnake?.trim())
  const height = hasSnake ? 356 : 168

  const totalRange = streak.firstContribution
    ? `${formatIsoShort(streak.firstContribution, true)} – Present`
    : 'Last 12 months'

  const cards = [
    {
      label: 'TOTAL CONTRIBUTIONS',
      val: formatCompactNumber(streak.totalContributions),
      sub: totalRange,
      accent: false,
    },
    {
      label: 'CURRENT STREAK',
      val: `${streak.currentStreak}d`,
      sub: formatRange(streak.currentStart, streak.currentEnd),
      accent: true,
    },
    {
      label: 'LONGEST STREAK',
      val: `${streak.longestStreak}d`,
      sub: formatRange(streak.longestStart, streak.longestEnd),
      accent: false,
    },
  ]

  const cardsMarkup = cards
    .map((c, idx) => {
      const x = 24 + idx * 290
      return `<rect x="${x}" y="52" width="272" height="96" rx="10" fill="${t.surfaceAlt}" stroke="${c.accent ? t.accent : t.border}" stroke-opacity="${c.accent ? '0.65' : '1'}" stroke-width="1.2"/>
  <text x="${x + 136}" y="76" text-anchor="middle" font-family="${fonts.mono}" font-size="10.5" font-weight="700" letter-spacing="0.08em" fill="${c.accent ? t.accent : t.textMuted}">${c.label}</text>
  <text x="${x + 136}" y="114" text-anchor="middle" font-family="${fonts.heading}" font-size="30" font-weight="800" fill="${c.accent ? t.accent : t.text}">${escapeXml(c.val)}</text>
  <text x="${x + 136}" y="135" text-anchor="middle" font-family="${fonts.mono}" font-size="10.5" fill="${t.textMuted}">${escapeXml(c.sub)}</text>`
    })
    .join('\n  ')

  const snakeSection =
    hasSnake && rawSnake
      ? `<line x1="24" y1="162" x2="876" y2="162" stroke="${t.border}" stroke-width="1"/>
  ${prepareEmbeddedSnake(rawSnake)}`
      : ''

  const body = `  <rect x="1" y="1" width="898" height="${height - 2}" rx="${rx}" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
  <rect x="24" y="17" width="10" height="10" rx="2" fill="${t.accent}"/>
  <text x="42" y="26" font-family="${fonts.mono}" font-size="12" font-weight="700" letter-spacing="0.08em" fill="${t.accent}">${escapeXml(truncateText((block.heading || 'CONTRIBUTION STREAK').toUpperCase(), 42))}</text>
  <text x="876" y="26" text-anchor="end" font-family="${fonts.mono}" font-size="11" font-weight="600" fill="${t.textMuted}">${hasSnake ? 'STREAK & LIVE SNAKE' : 'ANNUAL ACTIVITY'}</text>
  <line x1="24" y1="39" x2="876" y2="39" stroke="${t.border}" stroke-width="1"/>
  ${cardsMarkup}
  ${snakeSection}`

  return svgDoc({
    width: 900,
    height,
    title: block.heading || 'Contribution Streak',
    style: reducedMotionCss(ctx.theme.animations),
    body,
  })
}

export function renderStreakSnake(block: StreakSnakeBlock, ctx: RenderContext): RenderedAsset[] {
  const hasSnake = Boolean(block.showSnake && ctx.snakeDarkSvg?.trim() && ctx.snakeLightSvg?.trim())
  const height = hasSnake ? 356 : 168
  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height,
      dark: renderOne(block, ctx, 'dark'),
      light: renderOne(block, ctx, 'light'),
      alt: `${ctx.metrics.username} Contribution Streak`,
    },
  ]
}
