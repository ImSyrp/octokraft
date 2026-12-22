import { getTechIcon, type TechIconDef } from '../icons/index.js'
import type { TechStackBlock } from '../schema/config.js'
import {
  escapeXml,
  reducedMotionCss,
  svgDoc,
  type ThemeMode,
  truncateText,
} from '../svg/primitives.js'
import { getModeTokens, pickFonts, type RenderContext, type RenderedAsset } from './types.js'

function renderSingleIconFile(
  icon: TechIconDef,
  style: TechStackBlock['style'],
  ctx: RenderContext,
  mode: ThemeMode,
): { svg: string; width: number; height: number } {
  const t = getModeTokens(ctx.theme, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const strokeColor = icon.id === 'github' || icon.id === 'nextjs' ? t.text : icon.color

  if (style === 'minimal-pill') {
    const label = truncateText(icon.name, 14)
    const width = Math.max(88, label.length * 7.2 + 44)
    const svg = svgDoc({
      width,
      height: 36,
      title: icon.name,
      body: `  <rect x="1" y="1" width="${width - 2}" height="34" rx="17" fill="${t.surface}" stroke="${t.border}" stroke-width="1.25"/>
  <g transform="translate(11, 7) scale(0.9)">${icon.svg(strokeColor)}</g>
  <text x="38" y="22" font-family="${fonts.mono}" font-size="11.5" font-weight="600" fill="${t.text}">${escapeXml(label)}</text>`,
    })
    return { svg, width, height: 36 }
  }

  if (style === 'compact-tile') {
    const svg = svgDoc({
      width: 56,
      height: 56,
      title: icon.name,
      body: `  <rect x="1" y="1" width="54" height="54" rx="10" fill="${t.surface}" stroke="${t.border}" stroke-width="1.25"/>
  <g transform="translate(15, 15) scale(1.08)">${icon.svg(strokeColor)}</g>`,
    })
    return { svg, width: 56, height: 56 }
  }

  const lblSize = icon.name.length > 10 ? 8 : 9.4
  const svg = svgDoc({
    width: 72,
    height: 68,
    title: icon.name,
    body: `  <rect x="1" y="1" width="70" height="66" rx="12" fill="${t.surface}" stroke="${t.border}" stroke-width="1.25"/>
  <g transform="translate(23, 12) scale(1.08)">${icon.svg(strokeColor)}</g>
  <text x="36" y="55" text-anchor="middle" font-family="${fonts.mono}" font-size="${lblSize}" font-weight="600" fill="${t.text}">${escapeXml(truncateText(icon.name, 12))}</text>`,
  })
  return { svg, width: 72, height: 68 }
}

function renderBoard(
  block: TechStackBlock,
  ctx: RenderContext,
  mode: ThemeMode,
): { svg: string; height: number } {
  const t = getModeTokens(ctx.theme, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const rx = ctx.theme.radiusPx

  const cardW = block.style === 'minimal-pill' ? 126 : block.style === 'compact-tile' ? 56 : 74
  const cardH = block.style === 'minimal-pill' ? 36 : block.style === 'compact-tile' ? 56 : 68
  const gapX = 10
  const gapY = 10
  const innerW = 848
  const cols = Math.max(1, Math.floor((innerW + gapX) / (cardW + gapX)))

  let y = 24
  const sections: string[] = []

  for (const group of block.groups) {
    const resolved = group.icons
      .map((id) => getTechIcon(id))
      .filter((i): i is TechIconDef => Boolean(i))
    if (resolved.length === 0) continue

    sections.push(
      `<text x="26" y="${y + 12}" font-family="${fonts.mono}" font-size="10.5" font-weight="700" letter-spacing="0.12em" fill="${t.accent}">${escapeXml(truncateText(group.title.toUpperCase(), 38))}</text>`,
    )
    y += 24

    for (let i = 0; i < resolved.length; i++) {
      const icon = resolved[i]!
      const col = i % cols
      const row = Math.floor(i / cols)
      const x = 26 + col * (cardW + gapX)
      const cy = y + row * (cardH + gapY)
      const strokeColor = icon.id === 'github' || icon.id === 'nextjs' ? t.text : icon.color

      if (block.style === 'minimal-pill') {
        sections.push(
          `<g transform="translate(${x}, ${cy})">
    <rect x="0" y="0" width="${cardW}" height="${cardH}" rx="18" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
    <g transform="translate(10, 7) scale(0.9)">${icon.svg(strokeColor)}</g>
    <text x="36" y="22" font-family="${fonts.mono}" font-size="10.5" font-weight="600" fill="${t.text}">${escapeXml(truncateText(icon.name, 11))}</text>
  </g>`,
        )
      } else if (block.style === 'compact-tile') {
        sections.push(
          `<g transform="translate(${x}, ${cy})">
    <title>${escapeXml(icon.name)}</title>
    <rect x="0" y="0" width="${cardW}" height="${cardH}" rx="10" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
    <g transform="translate(15, 15) scale(1.08)">${icon.svg(strokeColor)}</g>
  </g>`,
        )
      } else {
        const lblSize = icon.name.length > 10 ? 7.8 : 9.2
        sections.push(
          `<g transform="translate(${x}, ${cy})">
    <rect x="0" y="0" width="${cardW}" height="${cardH}" rx="11" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
    <line x1="18" y1="0.5" x2="${cardW - 18}" y2="0.5" stroke="${strokeColor}" stroke-opacity="0.7" stroke-width="1.5"/>
    <g transform="translate(24, 12) scale(1.08)">${icon.svg(strokeColor)}</g>
    <text x="37" y="55" text-anchor="middle" font-family="${fonts.mono}" font-size="${lblSize}" font-weight="600" fill="${t.text}">${escapeXml(truncateText(icon.name, 12))}</text>
  </g>`,
        )
      }
    }

    const rows = Math.ceil(resolved.length / cols)
    y += rows * cardH + Math.max(0, rows - 1) * gapY + 22
  }

  const height = Math.max(120, y + 4)
  const body = `  <rect x="1" y="1" width="898" height="${height - 2}" rx="${rx}" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
  ${sections.join('\n  ')}`

  return {
    svg: svgDoc({
      width: 900,
      height,
      title: 'Tech Stack',
      style: reducedMotionCss(ctx.theme.animations),
      body,
    }),
    height,
  }
}

export function renderTechStack(block: TechStackBlock, ctx: RenderContext): RenderedAsset[] {
  if (block.layout === 'individual') {
    const seen = new Set<string>()
    const out: RenderedAsset[] = []
    for (const group of block.groups) {
      for (const id of group.icons) {
        if (seen.has(id)) continue
        const icon = getTechIcon(id)
        if (!icon) continue
        seen.add(id)
        const dark = renderSingleIconFile(icon, block.style, ctx, 'dark')
        const light = renderSingleIconFile(icon, block.style, ctx, 'light')
        out.push({
          assetKey: `${block.id}-icon-${icon.id}`,
          filenameBase: `icons/${icon.id}`,
          width: dark.width,
          height: dark.height,
          dark: dark.svg,
          light: light.svg,
          alt: icon.name,
        })
      }
    }
    return out
  }

  const dark = renderBoard(block, ctx, 'dark')
  const light = renderBoard(block, ctx, 'light')
  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height: dark.height,
      dark: dark.svg,
      light: light.svg,
      alt: 'Tech Stack',
    },
  ]
}
