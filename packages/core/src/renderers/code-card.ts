import type { CodeCardBlock } from '../schema/config.js'
import {
  defsId,
  escapeXml,
  reducedMotionCss,
  svgDoc,
  type ThemeMode,
  truncateText,
} from '../svg/primitives.js'
import { getModeTokens, pickFonts, type RenderContext, type RenderedAsset } from './types.js'

const LANG_BADGE: Record<CodeCardBlock['language'], { label: string; color: string }> = {
  ts: { label: 'TS', color: '#3178C6' },
  python: { label: 'PY', color: '#3776AB' },
  go: { label: 'GO', color: '#00ADD8' },
  rust: { label: 'RS', color: '#EA580C' },
  json: { label: '{}', color: '#F59E0B' },
}

function buildCodeLines(block: CodeCardBlock): Array<Array<{ cls: string; text: string }>> {
  const name = truncateText(block.symbolName || 'profile', 24)
  const entries = block.entries.slice(0, 8)
  const lines: Array<Array<{ cls: string; text: string }>> = []

  if (block.language === 'json') {
    lines.push([{ cls: 'punc', text: '{' }])
    entries.forEach((e, i) => {
      const comma = i < entries.length - 1 ? ',' : ''
      lines.push([
        { cls: 'prop', text: `  "${escapeXml(truncateText(e.key, 20))}"` },
        { cls: 'punc', text: ': ' },
        { cls: 'str', text: `"${escapeXml(truncateText(e.value, 54))}"` },
        { cls: 'punc', text: comma },
      ])
    })
    lines.push([{ cls: 'punc', text: '}' }])
    return lines
  }

  if (block.language === 'python') {
    lines.push([
      { cls: 'var', text: escapeXml(name) },
      { cls: 'punc', text: ' = {' },
    ])
    for (const e of entries) {
      lines.push([
        { cls: 'str', text: `    "${escapeXml(truncateText(e.key, 20))}"` },
        { cls: 'punc', text: ': ' },
        { cls: 'str', text: `"${escapeXml(truncateText(e.value, 52))}"` },
        { cls: 'punc', text: ',' },
      ])
    }
    lines.push([{ cls: 'punc', text: '}' }])
    return lines
  }

  if (block.language === 'go') {
    lines.push([
      { cls: 'kw', text: 'var ' },
      { cls: 'var', text: escapeXml(name) },
      { cls: 'punc', text: ' = ' },
      { cls: 'kw2', text: 'map[string]string' },
      { cls: 'punc', text: '{' },
    ])
    for (const e of entries) {
      lines.push([
        { cls: 'str', text: `  "${escapeXml(truncateText(e.key, 20))}"` },
        { cls: 'punc', text: ': ' },
        { cls: 'str', text: `"${escapeXml(truncateText(e.value, 52))}"` },
        { cls: 'punc', text: ',' },
      ])
    }
    lines.push([{ cls: 'punc', text: '}' }])
    return lines
  }

  if (block.language === 'rust') {
    lines.push([
      { cls: 'kw', text: 'let ' },
      { cls: 'var', text: escapeXml(name) },
      { cls: 'punc', text: ' = ' },
      { cls: 'kw2', text: 'Profile' },
      { cls: 'punc', text: ' {' },
    ])
    for (const e of entries) {
      lines.push([
        { cls: 'prop', text: `  ${escapeXml(truncateText(e.key, 20))}` },
        { cls: 'punc', text: ': ' },
        { cls: 'str', text: `"${escapeXml(truncateText(e.value, 52))}"` },
        { cls: 'punc', text: ',' },
      ])
    }
    lines.push([{ cls: 'punc', text: '};' }])
    return lines
  }

  lines.push([
    { cls: 'kw', text: 'export const ' },
    { cls: 'var', text: escapeXml(name) },
    { cls: 'punc', text: ' = {' },
  ])
  for (const e of entries) {
    lines.push([
      { cls: 'prop', text: `  ${escapeXml(truncateText(e.key, 20))}` },
      { cls: 'punc', text: ': ' },
      { cls: 'str', text: `"${escapeXml(truncateText(e.value, 52))}"` },
      { cls: 'punc', text: ',' },
    ])
  }
  lines.push([
    { cls: 'punc', text: '} ' },
    { cls: 'kw2', text: 'as const' },
    { cls: 'punc', text: ';' },
  ])
  return lines
}

function renderOne(block: CodeCardBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = getModeTokens(ctx.theme, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const anim = ctx.theme.animations
  const rx = ctx.theme.radiusPx
  const idEqA = defsId(block.id, mode, 'eqA')
  const idEqB = defsId(block.id, mode, 'eqB')
  const idAccent = defsId(block.id, mode, 'tab')
  const badge = LANG_BADGE[block.language]
  const codeLines = buildCodeLines(block)
  const height = 112 + codeLines.length * 24

  const tabsMarkup = block.tabs
    .slice(0, 3)
    .map((tab, idx) => {
      const x = 82 + idx * 156
      const active = idx === 0
      return `<rect x="${x}" y="0" width="154" height="36" fill="${active ? t.bg : t.surfaceAlt}"/>
  ${active ? `<rect x="${x}" y="0" width="154" height="2" fill="url(#${idAccent})"/>` : ''}
  <rect x="${x + 12}" y="11" width="18" height="14" rx="3" fill="${active ? badge.color : t.border}"/>
  <text x="${x + 21}" y="21" text-anchor="middle" font-family="${fonts.mono}" font-size="8" font-weight="800" fill="#ffffff">${badge.label}</text>
  <text x="${x + 36}" y="22" font-family="${fonts.mono}" font-size="11.5" font-weight="${active ? '600' : '500'}" fill="${active ? t.text : t.textMuted}">${escapeXml(truncateText(tab, 15))}</text>`
    })
    .join('\n  ')

  const lineMarkup = codeLines
    .map((tokens, i) => {
      const y = 68 + i * 24
      const spans = tokens.map((tok) => `<tspan class="${tok.cls}">${tok.text}</tspan>`).join('')
      return `<text x="42" y="${y}" text-anchor="end" font-family="${fonts.mono}" font-size="12" fill="${t.textMuted}">${i + 1}</text>
  <text x="64" y="${y}" font-family="${fonts.mono}" font-size="13">${spans}</text>`
    })
    .join('\n  ')

  const statusY = height - 34
  const eqMarkup = [0, 1, 2, 3]
    .map((i) => {
      const h = i % 2 === 0 ? 12 : 9
      const cls = anim ? ` class="${i % 2 === 0 ? idEqA : idEqB}"` : ''
      return `<rect x="${30 + i * 5}" y="${statusY + 11}" width="3" height="${h}" rx="1.2" fill="${t.accent}" style="transform-origin: ${31.5 + i * 5}px ${statusY + 23}px;"${cls}/>`
    })
    .join('\n  ')

  const defs = `    <linearGradient id="${idAccent}" x1="0" y1="0" x2="154" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}"/>
      <stop offset="100%" stop-color="${t.accentSecondary}"/>
    </linearGradient>`

  const style = [
    `.kw { fill: ${t.syntax.keyword}; }`,
    `.kw2 { fill: ${t.syntax.keywordAlt}; }`,
    `.var { fill: ${t.syntax.variable}; }`,
    `.prop { fill: ${t.syntax.property}; }`,
    `.str { fill: ${t.syntax.string}; }`,
    `.punc { fill: ${t.syntax.punctuation}; }`,
    anim
      ? `@keyframes ${idEqA}-kf { 0%, 100% { transform: scaleY(0.35); } 50% { transform: scaleY(1); } }
@keyframes ${idEqB}-kf { 0%, 100% { transform: scaleY(0.95); } 50% { transform: scaleY(0.3); } }
.${idEqA} { animation: ${idEqA}-kf 1.05s ease-in-out infinite; }
.${idEqB} { animation: ${idEqB}-kf 0.9s ease-in-out infinite; }`
      : '',
    reducedMotionCss(anim),
  ]
    .filter(Boolean)
    .join('\n')

  const body = `  <rect x="1" y="1" width="898" height="${height - 2}" rx="${rx}" fill="${t.bg}" stroke="${t.border}" stroke-width="1.5"/>
  <path d="M2 ${rx + 1} A${rx} ${rx} 0 0 1 ${rx + 1} 2 H${899 - rx} A${rx} ${rx} 0 0 1 898 ${rx + 1} V36 H2 Z" fill="${t.surfaceAlt}"/>
  <circle cx="24" cy="18" r="5.5" fill="#ef4444"/>
  <circle cx="42" cy="18" r="5.5" fill="#f59e0b"/>
  <circle cx="60" cy="18" r="5.5" fill="#10b981"/>
  ${tabsMarkup}
  <line x1="2" y1="36" x2="898" y2="36" stroke="${t.border}" stroke-width="1"/>
  ${lineMarkup}
  <line x1="2" y1="${statusY}" x2="898" y2="${statusY}" stroke="${t.border}" stroke-width="1"/>
  <rect x="2" y="${statusY + 1}" width="896" height="31" rx="${Math.max(4, rx - 4)}" fill="${t.surfaceAlt}"/>
  ${eqMarkup}
  <text x="58" y="${statusY + 21}" font-family="${fonts.mono}" font-size="11.5" font-weight="600" fill="${t.accent}">${escapeXml(truncateText(block.vibeLabel || 'NOW PLAYING', 24))}</text>
  <text x="200" y="${statusY + 21}" font-family="${fonts.mono}" font-size="11.5" fill="${t.textMuted}">${escapeXml(truncateText(block.vibeValue || 'Lo-fi beats to ship to', 52))}</text>
  <text x="876" y="${statusY + 21}" text-anchor="end" font-family="${fonts.mono}" font-size="11" fill="${t.textMuted}">${block.language.toUpperCase()} · UTF-8</text>`

  return svgDoc({ width: 900, height, title: block.tabs[0] || 'Code Card', defs, style, body })
}

export function renderCodeCard(block: CodeCardBlock, ctx: RenderContext): RenderedAsset[] {
  const height = 112 + (Math.min(8, block.entries.length) + 2) * 24
  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height,
      dark: renderOne(block, ctx, 'dark'),
      light: renderOne(block, ctx, 'light'),
      alt: block.tabs[0] || 'Code Card',
    },
  ]
}
