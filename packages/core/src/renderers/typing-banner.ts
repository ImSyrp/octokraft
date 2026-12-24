import type { TypingBannerBlock } from '../schema/config.js'
import {
  defsId,
  escapeXml,
  reducedMotionCss,
  svgDoc,
  type ThemeMode,
  truncateText,
} from '../svg/primitives.js'
import { getModeTokens, pickFonts, type RenderContext, type RenderedAsset } from './types.js'

function renderOne(block: TypingBannerBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = getModeTokens(ctx.theme, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const anim = ctx.theme.animations
  const lines = block.lines.slice(0, 4).map((l) => truncateText(l, 64))
  const firstLine = lines[0] ?? 'Hello world!'
  const count = Math.max(1, lines.length)
  const speed = Math.max(2, Math.min(8, block.speedSeconds || 3.2))
  const totalDur = count * speed
  const isLeft = block.align === 'left'
  const textX = isLeft ? 28 : 450
  const anchor = isLeft ? 'start' : 'middle'
  const prefix = block.prefix ? escapeXml(block.prefix) : ''

  const idCursor = defsId(block.id, mode, 'cur')
  const idTypeBase = defsId(block.id, mode, 'ln')

  const animRules: string[] = []
  let textMarkup = ''

  if (!anim || count === 1) {
    const cursorSpan = block.showCursor
      ? `<tspan fill="${t.accentSecondary}"${anim ? ` class="${idCursor}"` : ''}>_</tspan>`
      : ''
    if (anim && block.showCursor) {
      animRules.push(
        `@keyframes ${idCursor}-kf { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }`,
        `.${idCursor} { animation: ${idCursor}-kf 1s steps(1, end) infinite; }`,
      )
    }
    textMarkup = `<text x="${textX}" y="38" text-anchor="${anchor}" font-family="${fonts.mono}" font-size="22" font-weight="700" fill="${t.accent}">${prefix}${escapeXml(firstLine)}${cursorSpan}</text>`
  } else {
    const segPct = 100 / count
    const revealPct = segPct * 0.42
    const holdPct = segPct * 0.86
    const fadePct = segPct * 0.96

    if (block.showCursor) {
      animRules.push(
        `@keyframes ${idCursor}-kf { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }`,
        `.${idCursor} { animation: ${idCursor}-kf 0.9s steps(1, end) infinite; }`,
      )
    }

    const nodes = lines.map((line, idx) => {
      const cls = `${idTypeBase}-${idx}`
      const delay = (idx * speed).toFixed(2)
      const chars = Math.max(8, (block.prefix.length + line.length) * 1)
      animRules.push(
        `@keyframes ${cls}-kf {` +
          ` 0% { opacity: 0; clip-path: inset(0 100% 0 0); }` +
          ` 1% { opacity: 1; clip-path: inset(0 100% 0 0); }` +
          ` ${revealPct.toFixed(1)}% { opacity: 1; clip-path: inset(0 0% 0 0); }` +
          ` ${holdPct.toFixed(1)}% { opacity: 1; clip-path: inset(0 0% 0 0); }` +
          ` ${fadePct.toFixed(1)}% { opacity: 0; clip-path: inset(0 0% 0 0); }` +
          ` 100% { opacity: 0; clip-path: inset(0 0% 0 0); } }`,
        `.${cls} { opacity: ${idx === 0 ? '1' : '0'}; animation: ${cls}-kf ${totalDur.toFixed(1)}s steps(${chars}, end) ${delay}s infinite; }`,
      )
      const cursorSpan = block.showCursor
        ? `<tspan fill="${t.accentSecondary}" class="${idCursor}">_</tspan>`
        : ''
      return `<text x="${textX}" y="38" text-anchor="${anchor}" font-family="${fonts.mono}" font-size="22" font-weight="700" fill="${t.accent}" class="${cls}">${prefix}${escapeXml(line)}${cursorSpan}</text>`
    })
    textMarkup = nodes.join('\n  ')
  }

  const reducedFallback =
    anim && count > 1
      ? `@media (prefers-reduced-motion: reduce) { .${idTypeBase}-0 { opacity: 1 !important; clip-path: none !important; } ${lines
          .slice(1)
          .map((_, idx) => `.${idTypeBase}-${idx + 1} { display: none !important; }`)
          .join(' ')} }`
      : ''

  const style = [...animRules, reducedMotionCss(anim), reducedFallback].filter(Boolean).join('\n')
  const body = `  <rect x="1" y="1" width="898" height="60" rx="${Math.min(14, ctx.theme.radiusPx)}" fill="${t.surface}" fill-opacity="${mode === 'dark' ? '0.65' : '0.85'}" stroke="${t.border}" stroke-width="1"/>
  ${textMarkup}`

  return svgDoc({
    width: 900,
    height: 62,
    title: firstLine,
    style,
    body,
  })
}

export function renderTypingBanner(block: TypingBannerBlock, ctx: RenderContext): RenderedAsset[] {
  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height: 62,
      dark: renderOne(block, ctx, 'dark'),
      light: renderOne(block, ctx, 'light'),
      alt: block.lines[0] ?? 'Animated tagline',
    },
  ]
}
