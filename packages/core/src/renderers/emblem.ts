import { renderEmblemGroup } from '../emblems/index.js'
import type { EmblemBlock } from '../schema/config.js'
import {
  escapeXml,
  reducedMotionCss,
  svgDoc,
  type ThemeMode,
  truncateText,
} from '../svg/primitives.js'
import { getModeTokens, pickFonts, type RenderContext, type RenderedAsset } from './types.js'

function renderOne(block: EmblemBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = getModeTokens(ctx.theme, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const anim = ctx.theme.animations
  const emblem = renderEmblemGroup(block.emblemId, {
    tokens: t,
    mode,
    blockId: block.id,
    animations: anim,
    customEmblems: ctx.customEmblems,
    emblemStyle: block.emblemStyle,
    emblemPalette: block.emblemPalette,
    emblemVariant: block.emblemVariant,
  })
  const style = [emblem.css, reducedMotionCss(anim)].filter(Boolean).join('\n')
  const body = `  <rect x="1" y="1" width="898" height="178" rx="${ctx.theme.radiusPx}" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
  <g transform="translate(32, 16)">${emblem.markup}</g>
  <text x="224" y="80" font-family="${fonts.heading}" font-size="26" font-weight="800" fill="${t.text}">${escapeXml(truncateText(block.caption || 'Custom Emblem', 36))}</text>
  <text x="224" y="110" font-family="${fonts.body}" font-size="14" fill="${t.textMuted}">${escapeXml(truncateText(block.subcaption || 'Pure vector pixel-art rendered directly in SVG', 64))}</text>`
  return svgDoc({ width: 900, height: 180, title: block.caption || 'Emblem', style, body })
}

export function renderEmblemBlock(block: EmblemBlock, ctx: RenderContext): RenderedAsset[] {
  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height: 180,
      dark: renderOne(block, ctx, 'dark'),
      light: renderOne(block, ctx, 'light'),
      alt: block.caption || 'Custom Emblem',
    },
  ]
}
