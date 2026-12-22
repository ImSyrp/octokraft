import { getSocialIcon } from '../icons/social.js'
import type { SocialDockBlock } from '../schema/config.js'
import { escapeXml, sanitizeUrl, svgDoc, type ThemeMode, truncateText } from '../svg/primitives.js'
import { getModeTokens, pickFonts, type RenderContext, type RenderedAsset } from './types.js'

function renderBadge(
  platform: SocialDockBlock['links'][number]['platform'],
  label: string,
  style: SocialDockBlock['style'],
  ctx: RenderContext,
  mode: ThemeMode,
): { svg: string; width: number; height: number } {
  const t = getModeTokens(ctx.theme, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const icon = getSocialIcon(platform)
  const iconColor = platform === 'github' || platform === 'x' ? t.text : icon.color
  const cleanLabel = truncateText(label || icon.label, 20)

  if (style === 'icon-box') {
    const svg = svgDoc({
      width: 44,
      height: 44,
      title: cleanLabel,
      body: `  <rect x="1" y="1" width="42" height="42" rx="10" fill="${t.surface}" stroke="${t.border}" stroke-width="1.25"/>
  <g transform="translate(10, 10)">${icon.svg(iconColor)}</g>`,
    })
    return { svg, width: 44, height: 44 }
  }

  if (style === 'terminal-tag') {
    const width = Math.max(92, cleanLabel.length * 7.4 + 44)
    const svg = svgDoc({
      width,
      height: 34,
      title: cleanLabel,
      body: `  <rect x="1" y="1" width="${width - 2}" height="32" rx="6" fill="${t.bg}" stroke="${t.border}" stroke-width="1.25"/>
  <text x="12" y="21" font-family="${fonts.mono}" font-size="11.5" font-weight="700" fill="${t.accent}">[</text>
  <g transform="translate(21, 8) scale(0.75)">${icon.svg(iconColor)}</g>
  <text x="44" y="21" font-family="${fonts.mono}" font-size="11.5" font-weight="600" fill="${t.text}">${escapeXml(cleanLabel)}</text>
  <text x="${width - 14}" y="21" font-family="${fonts.mono}" font-size="11.5" font-weight="700" fill="${t.accent}">]</text>`,
    })
    return { svg, width, height: 34 }
  }

  const width = Math.max(92, cleanLabel.length * 7.4 + 48)
  const svg = svgDoc({
    width,
    height: 36,
    title: cleanLabel,
    body: `  <rect x="1" y="1" width="${width - 2}" height="34" rx="17" fill="${t.surface}" stroke="${t.border}" stroke-width="1.25"/>
  <g transform="translate(12, 8) scale(0.84)">${icon.svg(iconColor)}</g>
  <text x="40" y="22" font-family="${fonts.mono}" font-size="11.5" font-weight="600" fill="${t.text}">${escapeXml(cleanLabel)}</text>`,
  })
  return { svg, width, height: 36 }
}

export function renderSocialDock(block: SocialDockBlock, ctx: RenderContext): RenderedAsset[] {
  return block.links.slice(0, 12).map((link, idx) => {
    const dark = renderBadge(link.platform, link.label, block.style, ctx, 'dark')
    const light = renderBadge(link.platform, link.label, block.style, ctx, 'light')
    return {
      assetKey: `${block.id}-${link.platform}-${idx + 1}`,
      filenameBase: `${block.id}-${link.platform}-${idx + 1}`,
      width: dark.width,
      height: dark.height,
      dark: dark.svg,
      light: light.svg,
      alt: link.label,
      href: sanitizeUrl(link.url) ?? undefined,
    }
  })
}
