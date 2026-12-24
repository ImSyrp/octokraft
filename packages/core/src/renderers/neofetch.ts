import { renderEmblemGroup } from '../emblems/index.js'
import type { NeofetchBlock } from '../schema/config.js'
import {
  defsId,
  escapeXml,
  reducedMotionCss,
  svgDoc,
  type ThemeMode,
  truncateText,
} from '../svg/primitives.js'
import { getModeTokens, pickFonts, type RenderContext, type RenderedAsset } from './types.js'

function renderOne(block: NeofetchBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = getModeTokens(ctx.theme, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const anim = ctx.theme.animations
  const rx = ctx.theme.radiusPx
  const idBlink = defsId(block.id, mode, 'cursor')

  const entries = block.entries.slice(0, 8)
  const height = Math.max(246, 108 + entries.length * 24)
  const emblem = renderEmblemGroup(block.emblemId || 'volcano', {
    tokens: t,
    mode,
    blockId: `${block.id}-emb`,
    animations: anim,
    customEmblems: ctx.customEmblems,
    emblemStyle: block.emblemStyle,
    emblemPalette: block.emblemPalette,
    emblemVariant: block.emblemVariant,
  })

  const rows = entries
    .map((entry, idx) => {
      const y = 78 + idx * 24
      return `<text x="228" y="${y}" font-family="${fonts.mono}" font-size="13" font-weight="700" fill="${t.accent}">${escapeXml(truncateText(entry.key, 16))}</text>
  <text x="366" y="${y}" font-family="${fonts.mono}" font-size="13" fill="${t.text}">${escapeXml(truncateText(entry.value, 54))}</text>`
    })
    .join('\n  ')

  const promptY = height - 26
  const style = [
    anim
      ? `@keyframes ${idBlink}-kf { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
.${idBlink} { animation: ${idBlink}-kf 1.1s steps(1, end) infinite; }`
      : '',
    emblem.css,
    reducedMotionCss(anim),
  ]
    .filter(Boolean)
    .join('\n')

  const body = `  <rect x="1" y="1" width="898" height="${height - 2}" rx="${rx}" fill="${t.bg}" stroke="${t.border}" stroke-width="1.5"/>
  <path d="M2 ${rx + 1} A${rx} ${rx} 0 0 1 ${rx + 1} 2 H${899 - rx} A${rx} ${rx} 0 0 1 898 ${rx + 1} V36 H2 Z" fill="${t.surfaceAlt}"/>
  <line x1="2" y1="36" x2="898" y2="36" stroke="${t.border}" stroke-width="1"/>
  <circle cx="22" cy="19" r="5.5" fill="#ef4444"/>
  <circle cx="40" cy="19" r="5.5" fill="#f59e0b"/>
  <circle cx="58" cy="19" r="5.5" fill="#10b981"/>
  <text x="450" y="23" text-anchor="middle" font-family="${fonts.mono}" font-size="12" font-weight="600" fill="${t.textMuted}">${escapeXml(truncateText(block.windowTitle || 'dev@github: ~/neofetch', 52))}</text>
  <g transform="translate(36, ${Math.round((height + 36 - 148) / 2)})">${emblem.markup}</g>
  <line x1="228" y1="54" x2="862" y2="54" stroke="${t.border}" stroke-dasharray="4 4"/>
  ${rows}
  <text x="228" y="${promptY}" font-family="${fonts.mono}" font-size="13" font-weight="600" fill="${t.accent}">${escapeXml(truncateText(block.prompt || 'user@github:~$', 36))}</text>
  <rect x="${Math.min(850, 236 + Math.min(36, (block.prompt || 'user@github:~$').length) * 8)}" y="${promptY - 12}" width="8" height="14" rx="1" fill="${t.accent}"${anim ? ` class="${idBlink}"` : ''}/>`

  return svgDoc({
    width: 900,
    height,
    title: block.windowTitle || 'Terminal Neofetch',
    style,
    body,
  })
}

export function renderNeofetch(block: NeofetchBlock, ctx: RenderContext): RenderedAsset[] {
  const height = Math.max(246, 108 + Math.min(8, block.entries.length) * 24)
  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height,
      dark: renderOne(block, ctx, 'dark'),
      light: renderOne(block, ctx, 'light'),
      alt: block.windowTitle || 'Neofetch Terminal',
    },
  ]
}
