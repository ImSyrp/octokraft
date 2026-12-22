import type { GitHubStatsBlock } from '../schema/config.js'
import {
  defsId,
  escapeXml,
  formatCompactNumber,
  reducedMotionCss,
  svgDoc,
  type ThemeMode,
  truncateText,
} from '../svg/primitives.js'
import { getModeTokens, pickFonts, type RenderContext, type RenderedAsset } from './types.js'

function renderOne(block: GitHubStatsBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = getModeTokens(ctx.theme, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const anim = ctx.theme.animations
  const rx = ctx.theme.radiusPx
  const m = ctx.metrics
  const height = block.showLanguages ? 205 : 132

  const kpis = [
    { label: 'PUBLIC REPOS', val: formatCompactNumber(m.publicRepos), accent: false },
    { label: 'TOTAL STARS', val: formatCompactNumber(m.totalStars), accent: true },
    { label: 'FOLLOWERS', val: formatCompactNumber(m.followers), accent: false },
    {
      label: 'CONTRIBUTIONS',
      val: m.totalContributions > 0 ? formatCompactNumber(m.totalContributions) : '—',
      accent: true,
    },
  ]

  const kpiSvg = kpis
    .map((item, idx) => {
      const x = 24 + idx * 218
      return `<rect x="${x}" y="52" width="200" height="58" rx="9" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
  <text x="${x + 14}" y="72" font-family="${fonts.mono}" font-size="10.5" font-weight="700" letter-spacing="0.08em" fill="${t.textMuted}">${item.label}</text>
  ${item.accent ? `<circle cx="${x + 184}" cy="67" r="3" fill="${t.accent}"/>` : ''}
  <text x="${x + 14}" y="99" font-family="${fonts.heading}" font-size="22" font-weight="800" fill="${item.accent ? t.accent : t.text}">${escapeXml(item.val)}</text>`
    })
    .join('\n  ')

  let langMarkup = ''
  const idBarClip = defsId(block.id, mode, 'lang-clip')
  let defs = ''
  if (block.showLanguages) {
    const langs = m.topLanguages.slice(0, 6)
    const barW = 852
    let barX = 24
    const segs = langs.map((lang, i) => {
      const w =
        i === langs.length - 1
          ? Math.max(0, 876 - barX)
          : Math.max(6, Math.round((lang.pct / 100) * barW))
      const seg = `<rect x="${barX}" y="140" width="${w}" height="12" fill="${lang.color}"/>`
      barX += w
      return seg
    })
    const legend = langs
      .map((lang, i) => {
        const lx = 24 + i * 144
        return `<circle cx="${lx + 5}" cy="176" r="4.5" fill="${lang.color}"/>
  <text x="${lx + 15}" y="180" font-family="${fonts.mono}" font-size="11" font-weight="600" fill="${t.textMuted}">${escapeXml(truncateText(lang.name, 11))} ${lang.pct}%</text>`
      })
      .join('\n  ')

    defs = `    <clipPath id="${idBarClip}"><rect x="24" y="140" width="${barW}" height="12" rx="6"/></clipPath>`
    langMarkup = `<text x="24" y="132" font-family="${fonts.mono}" font-size="10.5" font-weight="700" letter-spacing="0.08em" fill="${t.textMuted}">TOP LANGUAGES</text>
  <rect x="24" y="140" width="${barW}" height="12" rx="6" fill="${t.surfaceAlt}"/>
  ${langs.length > 0 ? `<g clip-path="url(#${idBarClip})">${segs.join('')}</g>` : ''}
  ${legend}`
  }

  const body = `  <rect x="1" y="1" width="898" height="${height - 2}" rx="${rx}" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
  <rect x="24" y="17" width="10" height="10" rx="2" fill="${t.accent}"/>
  <text x="42" y="26" font-family="${fonts.mono}" font-size="12" font-weight="700" letter-spacing="0.08em" fill="${t.accent}">${escapeXml(truncateText((block.heading || 'GITHUB ANALYTICS').toUpperCase(), 38))}</text>
  <text x="876" y="26" text-anchor="end" font-family="${fonts.mono}" font-size="11" font-weight="600" fill="${t.textMuted}">@${escapeXml(truncateText(m.username || 'developer', 24))}</text>
  <line x1="24" y1="39" x2="876" y2="39" stroke="${t.border}" stroke-width="1"/>
  ${kpiSvg}
  ${langMarkup}`

  return svgDoc({
    width: 900,
    height,
    title: block.heading || 'GitHub Analytics',
    defs,
    style: reducedMotionCss(anim),
    body,
  })
}

export function renderGitHubStats(block: GitHubStatsBlock, ctx: RenderContext): RenderedAsset[] {
  const height = block.showLanguages ? 205 : 132
  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height,
      dark: renderOne(block, ctx, 'dark'),
      light: renderOne(block, ctx, 'light'),
      alt: `${ctx.metrics.username} GitHub Analytics`,
    },
  ]
}
