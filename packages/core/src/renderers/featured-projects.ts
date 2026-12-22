import { getLanguageColor } from '../github/types.js'
import type { FeaturedProjectItem, FeaturedProjectsBlock } from '../schema/config.js'
import {
  defsId,
  escapeXml,
  formatCompactNumber,
  reducedMotionCss,
  sanitizeUrl,
  svgDoc,
  type ThemeMode,
  truncateText,
  wrapLines,
} from '../svg/primitives.js'
import { getModeTokens, pickFonts, type RenderContext, type RenderedAsset } from './types.js'

function resolveItems(block: FeaturedProjectsBlock, ctx: RenderContext): FeaturedProjectItem[] {
  const limit = Math.max(2, Math.min(4, block.maxItems))
  if (block.source === 'github-auto' && ctx.metrics.featuredRepos.length > 0) {
    return ctx.metrics.featuredRepos.slice(0, limit).map((repo) => ({
      name: repo.name,
      description: repo.description || 'Open-source repository on GitHub.',
      language: repo.language || 'Code',
      languageColor: repo.languageColor,
      stars: repo.stars,
      tags: repo.tags.slice(0, 3),
      url: repo.url,
    }))
  }
  return block.items.slice(0, limit)
}

function renderCard(
  blockId: string,
  index: number,
  item: FeaturedProjectItem,
  ctx: RenderContext,
  mode: ThemeMode,
): string {
  const t = getModeTokens(ctx.theme, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const rx = ctx.theme.radiusPx
  const idGlow = defsId(`${blockId}-p${index + 1}`, mode, 'accent')
  const langColor = getLanguageColor(item.language, item.languageColor)
  const descLines = wrapLines(item.description || 'Open-source project.', 52, 2)
  const badgeText = item.status
    ? truncateText(item.status, 14)
    : item.stars !== undefined
      ? `★ ${formatCompactNumber(item.stars)}`
      : ''

  let tagX = 20
  const tagsMarkup = item.tags
    .slice(0, 3)
    .map((tag) => {
      const clean = truncateText(tag, 14)
      const w = Math.max(42, clean.length * 6.8 + 16)
      if (tagX + w > 420) return ''
      const out = `<rect x="${tagX}" y="94" width="${w}" height="19" rx="9.5" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
  <text x="${tagX + w / 2}" y="106.5" text-anchor="middle" font-family="${fonts.mono}" font-size="9.5" fill="${t.textMuted}">${escapeXml(clean)}</text>`
      tagX += w + 6
      return out
    })
    .join('\n  ')

  const defs = `    <linearGradient id="${idGlow}" x1="0" y1="0" x2="440" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}"/>
      <stop offset="100%" stop-color="${t.accentSecondary}"/>
    </linearGradient>`

  const body = `  <rect x="1" y="1" width="438" height="146" rx="${rx}" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
  <rect x="18" y="1" width="84" height="3" rx="1.5" fill="url(#${idGlow})"/>
  <text x="20" y="34" font-family="${fonts.heading}" font-size="16" font-weight="700" fill="${t.text}">${escapeXml(truncateText(item.name, 26))}</text>
  ${
    badgeText
      ? `<rect x="${420 - Math.max(52, badgeText.length * 7 + 16)}" y="17" width="${Math.max(52, badgeText.length * 7 + 16)}" height="22" rx="11" fill="${t.badgeBg}"/>
  <text x="${420 - Math.max(52, badgeText.length * 7 + 16) / 2}" y="31.5" text-anchor="middle" font-family="${fonts.mono}" font-size="10.5" font-weight="700" fill="${t.badgeText}">${escapeXml(badgeText)}</text>`
      : ''
  }
  ${descLines
    .map(
      (line, i) =>
        `<text x="20" y="${58 + i * 17}" font-family="${fonts.body}" font-size="12.5" fill="${t.textMuted}">${escapeXml(line)}</text>`,
    )
    .join('\n  ')}
  ${tagsMarkup}
  <circle cx="25" cy="129" r="4.5" fill="${langColor}"/>
  <text x="36" y="133" font-family="${fonts.mono}" font-size="11" font-weight="600" fill="${t.text}">${escapeXml(truncateText(item.language || 'Code', 20))}</text>
  <text x="420" y="133" text-anchor="end" font-family="${fonts.mono}" font-size="11" font-weight="600" fill="${t.accent}">View repo →</text>`

  return svgDoc({
    width: 440,
    height: 148,
    title: item.name,
    defs,
    style: reducedMotionCss(ctx.theme.animations),
    body,
  })
}

export function renderFeaturedProjects(
  block: FeaturedProjectsBlock,
  ctx: RenderContext,
): RenderedAsset[] {
  const items = resolveItems(block, ctx)
  return items.map((item, idx) => ({
    assetKey: `${block.id}-item-${idx + 1}`,
    filenameBase: `${block.id}-item-${idx + 1}`,
    width: 440,
    height: 148,
    dark: renderCard(block.id, idx, item, ctx, 'dark'),
    light: renderCard(block.id, idx, item, ctx, 'light'),
    alt: `${item.name} — ${item.description || item.language}`,
    href: sanitizeUrl(item.url) ?? undefined,
  }))
}
