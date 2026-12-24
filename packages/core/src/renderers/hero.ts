import { renderEmblemGroup } from '../emblems/index.js'
import type { HeroBlock } from '../schema/config.js'
import {
  defsId,
  escapeXml,
  reducedMotionCss,
  svgDoc,
  type ThemeMode,
  truncateText,
} from '../svg/primitives.js'
import type { ThemeModeTokens } from '../themes/presets.js'
import { darkenForLightSurface } from '../themes/resolve.js'
import { getModeTokens, pickFonts, type RenderContext, type RenderedAsset } from './types.js'

type EffectiveVisual = 'emblem' | 'portrait' | 'code-card' | 'none'
type PatternStyle = 'dots' | 'grid' | 'diagonal' | 'none'

function resolveHeroTokens(block: HeroBlock, ctx: RenderContext, mode: ThemeMode): ThemeModeTokens {
  const base = getModeTokens(ctx.theme, mode)
  const tokens: ThemeModeTokens = { ...base, syntax: { ...base.syntax } }
  if (block.accentOverride) {
    tokens.accent =
      mode === 'light' ? darkenForLightSurface(block.accentOverride) : block.accentOverride
  }
  if (block.secondaryOverride) {
    tokens.accentSecondary =
      mode === 'light' ? darkenForLightSurface(block.secondaryOverride) : block.secondaryOverride
  }
  return tokens
}

function resolvePattern(block: HeroBlock, variantDefault: PatternStyle): PatternStyle {
  if (!block.pattern || block.pattern === 'auto') return variantDefault
  return block.pattern
}

function resolveEffectiveVisual(
  block: HeroBlock,
  variantDefault: EffectiveVisual,
): EffectiveVisual {
  if (!block.visualMode || block.visualMode === 'auto') return variantDefault
  return block.visualMode
}

function renderBackdropPattern(
  patternId: string,
  pattern: PatternStyle,
  width: number,
  height: number,
  rx: number,
  t: ThemeModeTokens,
  mode: ThemeMode,
): { def: string; rect: string } {
  if (pattern === 'none') return { def: '', rect: '' }

  let def = ''
  if (pattern === 'dots') {
    def = `<pattern id="${patternId}" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="${t.border}" opacity="${mode === 'dark' ? '0.72' : '0.62'}"/>
    </pattern>`
  } else if (pattern === 'grid') {
    def = `<pattern id="${patternId}" width="28" height="28" patternUnits="userSpaceOnUse">
      <path d="M 28 0 L 0 0 0 28" fill="none" stroke="${t.border}" stroke-width="0.9" stroke-opacity="${mode === 'dark' ? '0.52' : '0.45'}"/>
    </pattern>`
  } else {
    def = `<pattern id="${patternId}" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="16" stroke="${t.border}" stroke-width="1" stroke-opacity="${mode === 'dark' ? '0.42' : '0.35'}"/>
    </pattern>`
  }

  return {
    def,
    rect: `<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="${rx}" fill="url(#${patternId})"/>`,
  }
}

function renderRolePills(
  pills: string[],
  xStart: number,
  y: number,
  maxRight: number,
  accent: string,
  badgeBg: string,
  badgeText: string,
  mono: string,
): string {
  let x = xStart
  const out: string[] = []
  for (const pill of pills.slice(0, 4)) {
    const label = truncateText(pill, 20)
    const width = Math.max(58, label.length * 7.2 + 22)
    if (x + width > maxRight) break
    out.push(
      `<rect x="${x}" y="${y}" width="${width}" height="24" rx="12" fill="${badgeBg}" stroke="${accent}" stroke-opacity="0.45" stroke-width="1"/>` +
        `<text x="${x + width / 2}" y="${y + 15.5}" text-anchor="middle" font-family="${mono}" font-size="10.5" font-weight="600" fill="${badgeText}">${escapeXml(label)}</text>`,
    )
    x += width + 8
  }
  return out.join('\n  ')
}

function renderDitherPortraitMarkup(
  pixels: string,
  x: number,
  y: number,
  cellSize: number,
  ramp: [string, string, string, string],
): string {
  const rects: string[] = []
  for (let row = 0; row < 32; row++) {
    let col = 0
    while (col < 32) {
      const ch = pixels[row * 32 + col] ?? '0'
      let span = 1
      while (col + span < 32 && pixels[row * 32 + col + span] === ch) {
        span += 1
      }
      const tone = Number(ch)
      const fill = ramp[tone === 1 ? 1 : tone === 2 ? 2 : tone === 3 ? 3 : 0]
      if (tone > 0) {
        rects.push(
          `<rect x="${x + col * cellSize}" y="${y + row * cellSize}" width="${span * cellSize}" height="${cellSize}" fill="${fill}"/>`,
        )
      }
      col += span
    }
  }
  return rects.join('\n      ')
}

function renderTaglineMarkup(options: {
  block: HeroBlock
  x: number
  y: number
  maxChars: number
  className: string
  prefix?: string
  showCursor?: boolean
  cursorClass?: string
  anim: boolean
  idBase: string
  textAnchor?: 'start' | 'middle' | 'end'
}): { markup: string; css: string } {
  const lines = options.block.taglines
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 3)
  const fallback = options.block.subtitle || 'Shipping clean systems & open-source tools'
  const items = lines.length > 0 ? lines : [fallback]
  const anchorAttr = options.textAnchor ? ` text-anchor="${options.textAnchor}"` : ''
  const prefix = options.prefix ?? ''
  const cursor = options.showCursor
    ? `<tspan${options.anim && options.cursorClass ? ` class="${options.cursorClass}"` : ''}>_</tspan>`
    : ''

  if (items.length <= 1 || !options.anim) {
    return {
      markup: `<text x="${options.x}" y="${options.y}"${anchorAttr} class="${options.className}">${escapeXml(`${prefix}${truncateText(items[0] ?? '', options.maxChars)}`)}${cursor}</text>`,
      css: '',
    }
  }

  const count = items.length
  const cycleSec = count * 3.6
  const holdEnd = Number(((1 / count) * 100 - 4).toFixed(1))
  const fadeOut = Number(((1 / count) * 100).toFixed(1))
  const kfName = `${options.idBase}-tag-kf`
  const css = `@keyframes ${kfName} { 0%, ${Math.max(4, holdEnd)}% { opacity: 1; } ${fadeOut}%, 100% { opacity: 0; } }
.${options.idBase}-tag { opacity: 0; animation: ${kfName} ${cycleSec.toFixed(1)}s ease-in-out infinite; }`

  const markup = items
    .map((item, idx) => {
      const delay = (idx * 3.6).toFixed(1)
      return `<text x="${options.x}" y="${options.y}"${anchorAttr} class="${options.className} ${options.idBase}-tag" style="animation-delay:${delay}s">${escapeXml(`${prefix}${truncateText(item, options.maxChars)}`)}${cursor}</text>`
    })
    .join('\n  ')

  return { markup, css }
}

function renderPortraitFrame(options: {
  block: HeroBlock
  x: number
  y: number
  size: number
  clipId: string
  t: ThemeModeTokens
  mono: string
}): { def: string; markup: string } {
  const { block, x, y, size, clipId, t, mono } = options
  const ramp: [string, string, string, string] = [t.bg, t.border, t.accentSecondary, t.accent]
  const inner = block.portrait
    ? renderDitherPortraitMarkup(block.portrait.pixels, x, y, size / 32, ramp)
    : `<circle cx="${x + size / 2}" cy="${y + size * 0.42}" r="${size * 0.2}" fill="${t.accent}" fill-opacity="0.28" stroke="${t.accent}" stroke-width="1.5"/>
      <path d="M${x + size * 0.22} ${y + size * 0.86} C${x + size * 0.22} ${y + size * 0.64} ${x + size * 0.78} ${y + size * 0.64} ${x + size * 0.78} ${y + size * 0.86}" fill="${t.accentSecondary}" fill-opacity="0.32" stroke="${t.accentSecondary}" stroke-width="1.5"/>
      <text x="${x + size / 2}" y="${y + size * 0.94}" text-anchor="middle" font-family="${mono}" font-size="9" fill="${t.textMuted}">${escapeXml(truncateText(block.title, 16))}</text>`

  return {
    def: `<clipPath id="${clipId}"><rect x="${x}" y="${y}" width="${size}" height="${size}" rx="10"/></clipPath>`,
    markup: `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="10" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1.2"/>
    <g clip-path="url(#${clipId})">
      ${inner}
    </g>`,
  }
}

function renderCodeCardSlot(options: {
  block: HeroBlock
  x: number
  y: number
  width: number
  height: number
  t: ThemeModeTokens
  mono: string
  anim: boolean
  pulseClass: string
  floatClass?: string
}): string {
  const { block, x, y, width, height, t, mono, anim, pulseClass, floatClass } = options
  const header = truncateText(block.windowTitle || 'status.ts', 22)
  const content = `<rect x="0" y="0" width="${width}" height="${height}" rx="12" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
    <text x="16" y="28" font-family="${mono}" font-size="11" fill="${t.syntax.comment}">// ${escapeXml(header)}</text>
    <text x="16" y="54" font-family="${mono}" font-size="12" fill="${t.syntax.keyword}">const</text>
    <text x="58" y="54" font-family="${mono}" font-size="12" fill="${t.syntax.variable}">mode</text>
    <text x="95" y="54" font-family="${mono}" font-size="12" fill="${t.syntax.punctuation}">=</text>
    <text x="110" y="54" font-family="${mono}" font-size="12" fill="${t.syntax.string}">&quot;shipping&quot;</text>
    <text x="16" y="78" font-family="${mono}" font-size="12" fill="${t.syntax.keyword}">const</text>
    <text x="58" y="78" font-family="${mono}" font-size="12" fill="${t.syntax.variable}">base</text>
    <text x="95" y="78" font-family="${mono}" font-size="12" fill="${t.syntax.punctuation}">=</text>
    <text x="110" y="78" font-family="${mono}" font-size="12" fill="${t.accent}">&quot;${escapeXml(truncateText(block.location || 'earth', 11))}&quot;</text>
    <circle cx="24" cy="${height - 24}" r="4" fill="${t.accent}"${anim ? ` class="${pulseClass}"` : ''}/>
    <text x="36" y="${height - 20}" font-family="${mono}" font-size="11" fill="${t.textMuted}">${escapeXml(truncateText(block.statusBadge || 'Online', 22))}</text>`

  return floatClass && anim
    ? `<g transform="translate(${x}, ${y})"><g class="${floatClass}">${content}</g></g>`
    : `<g transform="translate(${x}, ${y})">${content}</g>`
}

function renderVisualSlot(options: {
  visual: EffectiveVisual
  block: HeroBlock
  ctx: RenderContext
  mode: ThemeMode
  t: ThemeModeTokens
  mono: string
  x: number
  y: number
  size: number
  cardWidth?: number
  cardHeight?: number
  anim: boolean
  floatClass: string
  pulseClass: string
}): { def: string; css: string; markup: string } {
  const { visual, block, ctx, mode, t, mono, x, y, size, anim, floatClass, pulseClass } = options
  if (visual === 'none') return { def: '', css: '', markup: '' }

  if (visual === 'portrait') {
    const clipId = defsId(block.id, mode, 'slot-pclip')
    const p = renderPortraitFrame({ block, x, y, size, clipId, t, mono })
    return { def: p.def, css: '', markup: p.markup }
  }

  if (visual === 'emblem') {
    const emblem = renderEmblemGroup(block.emblemId || 'volcano', {
      tokens: t,
      mode,
      blockId: `${block.id}-emb`,
      animations: anim,
      customEmblems: ctx.customEmblems,
    })
    if (!emblem) return { def: '', css: '', markup: '' }
    const scale = Number((size / 156).toFixed(3))
    return {
      def: '',
      css: emblem.css,
      markup: `<g transform="translate(${x}, ${y}) scale(${scale})"><g${anim ? ` class="${floatClass}"` : ''}>${emblem.markup}</g></g>`,
    }
  }

  return {
    def: '',
    css: '',
    markup: renderCodeCardSlot({
      block,
      x,
      y: y + Math.max(0, Math.round((size - (options.cardHeight ?? 132)) / 2)),
      width: options.cardWidth ?? 212,
      height: options.cardHeight ?? 132,
      t,
      mono,
      anim,
      pulseClass,
      floatClass,
    }),
  }
}

function renderTerminalDev(block: HeroBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = resolveHeroTokens(block, ctx, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const anim = ctx.theme.animations
  const rx = ctx.theme.radiusPx
  const showGlow = block.showGlow !== false
  const showBorder = block.showBorder !== false
  const visual = resolveEffectiveVisual(block, block.emblemId ? 'emblem' : 'code-card')
  const isLeft = block.visualPosition === 'left' && visual !== 'none'
  const textX = isLeft ? (visual === 'code-card' ? 276 : 232) : 36
  const maxPillRight = isLeft ? 868 : visual === 'code-card' ? 634 : visual === 'none' ? 868 : 684

  const idBg = defsId(block.id, mode, 'bg')
  const idGlow = defsId(block.id, mode, 'glow')
  const idGrid = defsId(block.id, mode, 'grid')
  const idFloat = defsId(block.id, mode, 'float')
  const idPulse = defsId(block.id, mode, 'pulse')
  const idBlink = defsId(block.id, mode, 'blink')

  const pat = renderBackdropPattern(idGrid, resolvePattern(block, 'dots'), 900, 210, rx, t, mode)

  const slot = renderVisualSlot({
    visual,
    block,
    ctx,
    mode,
    t,
    mono: fonts.mono,
    x: isLeft ? 34 : visual === 'code-card' ? 654 : 706,
    y: 30,
    size: 150,
    cardWidth: 212,
    cardHeight: 132,
    anim,
    floatClass: idFloat,
    pulseClass: idPulse,
  })

  const tagline = renderTaglineMarkup({
    block,
    x: textX,
    y: 138,
    maxChars: visual === 'none' ? 76 : 56,
    className: 'prompt',
    prefix: '> ',
    showCursor: true,
    cursorClass: idBlink,
    anim,
    idBase: defsId(block.id, mode, 't'),
  })

  const pills = renderRolePills(
    block.rolePills,
    textX,
    152,
    maxPillRight,
    t.accent,
    t.badgeBg,
    t.badgeText,
    fonts.mono,
  )

  const style = [
    `.greet { font: 600 13.5px ${fonts.mono}; fill: ${t.textMuted}; }`,
    `.title { font: 800 42px ${fonts.heading}; fill: ${t.text}; letter-spacing: -0.025em; }`,
    `.prompt { font: 700 13.5px ${fonts.mono}; fill: ${t.accent}; }`,
    anim
      ? `@keyframes ${idFloat}-kf { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-6px); } }
@keyframes ${idPulse}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
@keyframes ${idBlink}-kf { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
.${idFloat} { animation: ${idFloat}-kf 4s ease-in-out infinite; }
.${idPulse} { animation: ${idPulse}-kf 2.2s ease-in-out infinite; }
.${idBlink} { animation: ${idBlink}-kf 1.1s steps(1, end) infinite; }`
      : '',
    tagline.css,
    reducedMotionCss(anim),
    slot.css,
  ]
    .filter(Boolean)
    .join('\n')

  const defs = [
    `<linearGradient id="${idBg}" x1="0" y1="0" x2="900" y2="210" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg}"/>
      <stop offset="60%" stop-color="${t.surface}"/>
      <stop offset="100%" stop-color="${t.bgAlt}"/>
    </linearGradient>`,
    showGlow
      ? `<radialGradient id="${idGlow}" cx="${isLeft ? '140' : '770'}" cy="40" r="340" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="${mode === 'dark' ? '0.24' : '0.16'}"/>
      <stop offset="60%" stop-color="${t.accentSecondary}" stop-opacity="${mode === 'dark' ? '0.08' : '0.05'}"/>
      <stop offset="100%" stop-color="${t.bg}" stop-opacity="0"/>
    </radialGradient>`
      : '',
    pat.def,
    slot.def,
  ]
    .filter(Boolean)
    .join('\n    ')

  const statusPill = block.statusBadge
    ? `<g transform="translate(${textX}, 22)">
    <rect x="0" y="0" width="${Math.max(88, block.statusBadge.length * 7 + 34)}" height="24" rx="12" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
    <circle cx="13" cy="12" r="3.6" fill="${t.accent}"${anim ? ` class="${idPulse}"` : ''}/>
    <text x="24" y="15.5" font-family="${fonts.mono}" font-size="10.5" font-weight="600" fill="${t.text}">${escapeXml(truncateText(block.statusBadge, 24))}</text>
  </g>`
    : ''

  const body = `  <rect x="1" y="1" width="898" height="208" rx="${rx}" fill="url(#${idBg})"${showBorder ? ` stroke="${t.border}" stroke-width="1.5"` : ''}/>
  ${pat.rect}
  ${showGlow ? `<rect x="1" y="1" width="898" height="208" rx="${rx}" fill="url(#${idGlow})"/>` : ''}
  ${statusPill}
  <text x="${textX}" y="72" class="greet">${escapeXml(truncateText(block.greeting || 'Hello world!', 50))}</text>
  <text x="${textX}" y="114" class="title">${escapeXml(truncateText(block.title, visual === 'none' ? 30 : 24))}</text>
  ${tagline.markup}
  ${pills}
  ${slot.markup}`

  return svgDoc({ width: 900, height: 210, title: block.title, defs, style, body })
}

function renderSpotlightGlass(block: HeroBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = resolveHeroTokens(block, ctx, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const anim = ctx.theme.animations
  const rx = ctx.theme.radiusPx
  const showGlow = block.showGlow !== false
  const showBorder = block.showBorder !== false
  const visual = resolveEffectiveVisual(
    block,
    block.portrait ? 'portrait' : block.emblemId ? 'emblem' : 'code-card',
  )
  const isLeft = block.visualPosition === 'left' && visual !== 'none'
  const textX = isLeft ? (visual === 'code-card' ? 286 : 242) : 44
  const maxPillRight = isLeft ? 856 : visual === 'code-card' ? 626 : visual === 'none' ? 856 : 670

  const idBg = defsId(block.id, mode, 'bg')
  const idBar = defsId(block.id, mode, 'bar')
  const idPat = defsId(block.id, mode, 'pat')
  const idGlow1 = defsId(block.id, mode, 'g1')
  const idGlow2 = defsId(block.id, mode, 'g2')
  const idFloat = defsId(block.id, mode, 'float')
  const idPulse = defsId(block.id, mode, 'pulse')
  const idBlink = defsId(block.id, mode, 'blink')

  const pat = renderBackdropPattern(idPat, resolvePattern(block, 'grid'), 900, 240, rx, t, mode)

  const slot = renderVisualSlot({
    visual,
    block,
    ctx,
    mode,
    t,
    mono: fonts.mono,
    x: isLeft ? 44 : visual === 'code-card' ? 644 : 690,
    y: 44,
    size: 152,
    cardWidth: 212,
    cardHeight: 132,
    anim,
    floatClass: idFloat,
    pulseClass: idPulse,
  })

  const tagline = renderTaglineMarkup({
    block,
    x: textX,
    y: 162,
    maxChars: visual === 'none' ? 74 : 52,
    className: 'prompt',
    prefix: '$ ',
    showCursor: true,
    cursorClass: idBlink,
    anim,
    idBase: defsId(block.id, mode, 't'),
  })

  const pills = renderRolePills(
    block.rolePills,
    textX,
    182,
    maxPillRight,
    t.accent,
    t.badgeBg,
    t.badgeText,
    fonts.mono,
  )

  const defs = [
    `<linearGradient id="${idBg}" x1="0" y1="0" x2="900" y2="240" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg}"/>
      <stop offset="100%" stop-color="${t.bgAlt}"/>
    </linearGradient>`,
    `<linearGradient id="${idBar}" x1="0" y1="0" x2="180" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}"/>
      <stop offset="100%" stop-color="${t.accentSecondary}"/>
    </linearGradient>`,
    showGlow
      ? `<radialGradient id="${idGlow1}" cx="${isLeft ? '180' : '740'}" cy="48" r="290" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="${mode === 'dark' ? '0.32' : '0.2'}"/>
      <stop offset="100%" stop-color="${t.bg}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${idGlow2}" cx="${isLeft ? '760' : '160'}" cy="208" r="250" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accentSecondary}" stop-opacity="${mode === 'dark' ? '0.24' : '0.16'}"/>
      <stop offset="100%" stop-color="${t.bg}" stop-opacity="0"/>
    </radialGradient>`
      : '',
    pat.def,
    slot.def,
  ]
    .filter(Boolean)
    .join('\n    ')

  const style = [
    `.title { font: 800 40px ${fonts.heading}; fill: ${t.text}; letter-spacing: -0.025em; }`,
    `.sub { font: 500 14px ${fonts.body}; fill: ${t.textMuted}; }`,
    `.prompt { font: 600 12.5px ${fonts.mono}; fill: ${t.accent}; }`,
    anim
      ? `@keyframes ${idFloat}-kf { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-5px); } }
@keyframes ${idPulse}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
@keyframes ${idBlink}-kf { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
.${idFloat} { animation: ${idFloat}-kf 4.2s ease-in-out infinite; }
.${idPulse} { animation: ${idPulse}-kf 2.2s ease-in-out infinite; }
.${idBlink} { animation: ${idBlink}-kf 1.1s steps(1, end) infinite; }`
      : '',
    tagline.css,
    reducedMotionCss(anim),
    slot.css,
  ]
    .filter(Boolean)
    .join('\n')

  const statusW = Math.max(88, (block.statusBadge || 'Online').length * 7 + 34)
  const locText = truncateText(block.location || '', 22)
  const locChip = locText
    ? `<rect x="${textX + statusW + 8}" y="38" width="${Math.max(66, locText.length * 6.8 + 20)}" height="22" rx="11" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
  <text x="${textX + statusW + 8 + Math.max(66, locText.length * 6.8 + 20) / 2}" y="52.5" text-anchor="middle" font-family="${fonts.mono}" font-size="10" font-weight="600" fill="${t.textMuted}">${escapeXml(locText)}</text>`
    : ''

  const body = `  <rect x="1" y="1" width="898" height="238" rx="${rx}" fill="url(#${idBg})"${showBorder ? ` stroke="${t.border}" stroke-width="1.5"` : ''}/>
  ${pat.rect}
  ${showGlow ? `<rect x="1" y="1" width="898" height="238" rx="${rx}" fill="url(#${idGlow1})"/>\n  <rect x="1" y="1" width="898" height="238" rx="${rx}" fill="url(#${idGlow2})"/>` : ''}
  <rect x="18" y="18" width="864" height="204" rx="${Math.max(8, rx - 2)}" fill="${t.surface}" fill-opacity="${mode === 'dark' ? '0.78' : '0.86'}" stroke="${t.border}" stroke-opacity="0.85" stroke-width="1"/>
  <rect x="${textX}" y="38" width="${statusW}" height="22" rx="11" fill="${t.surfaceAlt}" stroke="${t.accent}" stroke-opacity="0.45" stroke-width="1"/>
  <circle cx="${textX + 12}" cy="49" r="3.5" fill="${t.accent}"${anim ? ` class="${idPulse}"` : ''}/>
  <text x="${textX + 22}" y="52.5" font-family="${fonts.mono}" font-size="10" font-weight="700" fill="${t.text}">${escapeXml(truncateText(block.statusBadge || 'Online', 22))}</text>
  ${locChip}
  <text x="${textX}" y="106" class="title">${escapeXml(truncateText(block.title, visual === 'none' ? 30 : 24))}</text>
  <rect x="${textX}" y="116" width="132" height="3.5" rx="2" fill="url(#${idBar})"/>
  <text x="${textX}" y="139" class="sub">${escapeXml(truncateText(block.subtitle || block.greeting || '', visual === 'none' ? 76 : 54))}</text>
  ${tagline.markup}
  ${pills}
  ${slot.markup}`

  return svgDoc({ width: 900, height: 240, title: block.title, defs, style, body })
}

function renderAuroraWave(block: HeroBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = resolveHeroTokens(block, ctx, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const anim = ctx.theme.animations
  const rx = ctx.theme.radiusPx
  const showGlow = block.showGlow !== false
  const showBorder = block.showBorder !== false
  const visual = resolveEffectiveVisual(block, 'none')
  const isLeft = block.visualPosition === 'left' && visual !== 'none'
  const hasVisual = visual !== 'none'
  const textX = isLeft ? (visual === 'code-card' ? 286 : 238) : hasVisual ? 42 : 450
  const anchor: 'start' | 'middle' = hasVisual ? 'start' : 'middle'

  const idBg = defsId(block.id, mode, 'bg')
  const idWave1 = defsId(block.id, mode, 'wave1')
  const idWave2 = defsId(block.id, mode, 'wave2')
  const idClip = defsId(block.id, mode, 'clip')
  const idPat = defsId(block.id, mode, 'pat')
  const idDrift = defsId(block.id, mode, 'drift')
  const idFloat = defsId(block.id, mode, 'float')
  const idPulse = defsId(block.id, mode, 'pulse')

  const pat = renderBackdropPattern(idPat, resolvePattern(block, 'none'), 900, 230, rx, t, mode)

  const slot = renderVisualSlot({
    visual,
    block,
    ctx,
    mode,
    t,
    mono: fonts.mono,
    x: isLeft ? 40 : visual === 'code-card' ? 648 : 700,
    y: 40,
    size: 150,
    cardWidth: 212,
    cardHeight: 132,
    anim,
    floatClass: idFloat,
    pulseClass: idPulse,
  })

  const tagline = renderTaglineMarkup({
    block,
    x: textX,
    y: 136,
    maxChars: hasVisual ? 54 : 72,
    className: 'sub',
    anim,
    idBase: defsId(block.id, mode, 't'),
    textAnchor: anchor,
  })

  const defs = [
    `<linearGradient id="${idBg}" x1="0" y1="0" x2="900" y2="230" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg}"/>
      <stop offset="50%" stop-color="${t.bgAlt}"/>
      <stop offset="100%" stop-color="${t.surface}"/>
    </linearGradient>
    <linearGradient id="${idWave1}" x1="0" y1="120" x2="900" y2="220" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="${mode === 'dark' ? '0.32' : '0.2'}"/>
      <stop offset="100%" stop-color="${t.accentSecondary}" stop-opacity="${mode === 'dark' ? '0.18' : '0.12'}"/>
    </linearGradient>
    <linearGradient id="${idWave2}" x1="900" y1="110" x2="0" y2="230" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accentSecondary}" stop-opacity="${mode === 'dark' ? '0.26' : '0.16'}"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="${mode === 'dark' ? '0.1' : '0.07'}"/>
    </linearGradient>
    <clipPath id="${idClip}"><rect x="1" y="1" width="898" height="228" rx="${rx}"/></clipPath>`,
    pat.def,
    slot.def,
  ]
    .filter(Boolean)
    .join('\n    ')

  const style = [
    `.sub { font: 500 15px ${fonts.body}; fill: ${t.textMuted}; }`,
    anim
      ? `@keyframes ${idDrift}-kf { 0%, 100% { transform: translateX(0px); } 50% { transform: translateX(-28px); } }
@keyframes ${idFloat}-kf { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-5px); } }
@keyframes ${idPulse}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
.${idDrift} { animation: ${idDrift}-kf 9s ease-in-out infinite; }
.${idDrift}-b { animation: ${idDrift}-kf 12s ease-in-out infinite reverse; }
.${idFloat} { animation: ${idFloat}-kf 4.2s ease-in-out infinite; }
.${idPulse} { animation: ${idPulse}-kf 2.2s ease-in-out infinite; }`
      : '',
    tagline.css,
    reducedMotionCss(anim),
    slot.css,
  ]
    .filter(Boolean)
    .join('\n')

  const pillStartX = hasVisual ? textX : 0
  const pillMaxRight = isLeft ? 856 : visual === 'code-card' ? 626 : hasVisual ? 676 : 820
  const pills = renderRolePills(
    block.rolePills,
    pillStartX,
    hasVisual ? 162 : 0,
    pillMaxRight,
    t.accent,
    t.badgeBg,
    t.badgeText,
    fonts.mono,
  )
  const pillCountWidth = block.rolePills
    .slice(0, 4)
    .reduce((acc, p) => acc + Math.max(58, truncateText(p, 20).length * 7.2 + 22) + 8, -8)

  const body = `  <rect x="1" y="1" width="898" height="228" rx="${rx}" fill="url(#${idBg})"${showBorder ? ` stroke="${t.border}" stroke-width="1.5"` : ''}/>
  ${pat.rect}
  <g clip-path="url(#${idClip})">
    <path${anim ? ` class="${idDrift}"` : ''} d="M-40 165 C140 115, 320 205, 520 150 C700 102, 820 185, 960 140 L960 240 L-40 240 Z" fill="url(#${idWave1})"/>
    <path${anim ? ` class="${idDrift}-b"` : ''} d="M-40 182 C160 132, 340 215, 560 168 C730 130, 840 198, 960 164 L960 240 L-40 240 Z" fill="url(#${idWave2})"/>
    ${showGlow ? `<circle cx="150" cy="48" r="120" fill="${t.accent}" fill-opacity="${mode === 'dark' ? '0.09' : '0.06'}"/>\n    <circle cx="760" cy="60" r="150" fill="${t.accentSecondary}" fill-opacity="${mode === 'dark' ? '0.1' : '0.06'}"/>` : ''}
  </g>
  <text x="${textX}" y="54" text-anchor="${anchor}" font-family="${fonts.mono}" font-size="11.5" font-weight="700" letter-spacing="0.16em" fill="${t.accent}">${escapeXml(truncateText((block.greeting || 'WELCOME').toUpperCase(), 38))}</text>
  <text x="${textX}" y="106" text-anchor="${anchor}" font-family="${fonts.heading}" font-size="${hasVisual ? '40' : '44'}" font-weight="800" letter-spacing="-0.03em" fill="${t.text}">${escapeXml(truncateText(block.title, hasVisual ? 24 : 28))}</text>
  ${tagline.markup}
  ${hasVisual ? pills : pillCountWidth > 0 ? `<g transform="translate(${Math.max(24, Math.round(450 - Math.min(pillCountWidth, 820) / 2))}, 162)">${pills}</g>` : ''}
  ${slot.markup}
  ${showBorder ? `<rect x="1" y="1" width="898" height="228" rx="${rx}" stroke="${t.border}" stroke-width="1.5"/>` : ''}`

  return svgDoc({ width: 900, height: 230, title: block.title, defs, style, body })
}

function renderCyberGrid(block: HeroBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = resolveHeroTokens(block, ctx, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const anim = ctx.theme.animations
  const rx = ctx.theme.radiusPx
  const showGlow = block.showGlow !== false
  const showBorder = block.showBorder !== false
  const visual = resolveEffectiveVisual(block, 'none')
  const isLeft = block.visualPosition === 'left' && visual !== 'none'
  const textX = isLeft ? (visual === 'code-card' ? 286 : 238) : 44
  const maxPillRight = isLeft ? 856 : visual === 'code-card' ? 626 : visual === 'none' ? 856 : 676

  const idBg = defsId(block.id, mode, 'bg')
  const idClip = defsId(block.id, mode, 'clip')
  const idPat = defsId(block.id, mode, 'pat')
  const idScan = defsId(block.id, mode, 'scan')
  const idFloat = defsId(block.id, mode, 'float')
  const idPulse = defsId(block.id, mode, 'pulse')

  const pat = renderBackdropPattern(idPat, resolvePattern(block, 'none'), 900, 220, rx, t, mode)

  const slot = renderVisualSlot({
    visual,
    block,
    ctx,
    mode,
    t,
    mono: fonts.mono,
    x: isLeft ? 40 : visual === 'code-card' ? 648 : 700,
    y: 36,
    size: 148,
    cardWidth: 212,
    cardHeight: 132,
    anim,
    floatClass: idFloat,
    pulseClass: idPulse,
  })

  const tagline = renderTaglineMarkup({
    block,
    x: textX,
    y: 122,
    maxChars: visual === 'none' ? 62 : 48,
    className: 'sub',
    anim,
    idBase: defsId(block.id, mode, 't'),
  })

  const defs = [
    `<linearGradient id="${idBg}" x1="0" y1="0" x2="0" y2="220" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg}"/>
      <stop offset="100%" stop-color="${t.bgAlt}"/>
    </linearGradient>
    <clipPath id="${idClip}"><rect x="1" y="1" width="898" height="218" rx="${rx}"/></clipPath>`,
    pat.def,
    slot.def,
  ]
    .filter(Boolean)
    .join('\n    ')

  const gridLines: string[] = []
  for (let i = 0; i <= 12; i++) {
    const xBottom = -120 + i * 95
    gridLines.push(
      `<line x1="${450 + (i - 6) * 28}" y1="126" x2="${xBottom}" y2="220" stroke="${t.accent}" stroke-opacity="${mode === 'dark' ? '0.26' : '0.18'}" stroke-width="1"/>`,
    )
  }
  for (let y = 136; y <= 216; y += 16) {
    gridLines.push(
      `<line x1="0" y1="${y}" x2="900" y2="${y}" stroke="${t.accentSecondary}" stroke-opacity="${mode === 'dark' ? '0.22' : '0.16'}" stroke-width="1"/>`,
    )
  }

  const style = [
    `.sub { font: 600 13.5px ${fonts.mono}; fill: ${t.accent}; }`,
    anim
      ? `@keyframes ${idScan}-kf { 0% { transform: translateY(-20px); opacity: 0; } 20% { opacity: 0.45; } 80% { opacity: 0.45; } 100% { transform: translateY(240px); opacity: 0; } }
@keyframes ${idFloat}-kf { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-5px); } }
@keyframes ${idPulse}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
.${idScan} { animation: ${idScan}-kf 4.8s linear infinite; }
.${idFloat} { animation: ${idFloat}-kf 4s ease-in-out infinite; }
.${idPulse} { animation: ${idPulse}-kf 2.2s ease-in-out infinite; }`
      : '',
    tagline.css,
    reducedMotionCss(anim),
    slot.css,
  ]
    .filter(Boolean)
    .join('\n')

  const pills = renderRolePills(
    block.rolePills,
    textX,
    158,
    maxPillRight,
    t.accent,
    t.surfaceAlt,
    t.accent,
    fonts.mono,
  )

  const body = `  <rect x="1" y="1" width="898" height="218" rx="${rx}" fill="url(#${idBg})"${showBorder ? ` stroke="${t.border}" stroke-width="1.5"` : ''}/>
  ${pat.rect}
  <g clip-path="url(#${idClip})">
    <line x1="0" y1="126" x2="900" y2="126" stroke="${t.accent}" stroke-opacity="0.55" stroke-width="1.5"/>
    ${gridLines.join('\n    ')}
    ${showGlow && visual === 'none' ? `<circle cx="745" cy="96" r="56" fill="${t.accentSecondary}" fill-opacity="${mode === 'dark' ? '0.2' : '0.14'}"/>\n    <circle cx="745" cy="96" r="40" fill="${t.accent}" fill-opacity="${mode === 'dark' ? '0.22' : '0.14'}"/>` : ''}
    ${anim ? `<rect x="0" y="0" width="900" height="3" fill="${t.accent}" class="${idScan}"/>` : ''}
  </g>
  <rect x="${textX}" y="28" width="${Math.max(108, (block.statusBadge || 'SYSTEM READY').length * 7.2 + 24)}" height="22" rx="4" fill="${t.badgeBg}" stroke="${t.accent}" stroke-width="1"/>
  <text x="${textX + 12}" y="42.5" font-family="${fonts.mono}" font-size="10.5" font-weight="700" letter-spacing="0.08em" fill="${t.badgeText}">${escapeXml(truncateText((block.statusBadge || 'SYSTEM READY').toUpperCase(), 24))}</text>
  <text x="${textX}" y="96" font-family="${fonts.mono}" font-size="${visual === 'none' ? '40' : '36'}" font-weight="800" letter-spacing="0.01em" fill="${t.text}">${escapeXml(truncateText(block.title, visual === 'none' ? 26 : 22))}</text>
  ${tagline.markup}
  ${pills}
  ${slot.markup}
  ${showBorder ? `<rect x="1" y="1" width="898" height="218" rx="${rx}" stroke="${t.accent}" stroke-opacity="0.35" stroke-width="1.5"/>` : ''}`

  return svgDoc({ width: 900, height: 220, title: block.title, defs, style, body })
}

function renderMinimalSwiss(block: HeroBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = resolveHeroTokens(block, ctx, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const anim = ctx.theme.animations
  const rx = ctx.theme.radiusPx
  const showBorder = block.showBorder !== false
  const visual = resolveEffectiveVisual(block, 'none')
  const isLeft = block.visualPosition === 'left' && visual !== 'none'
  const hasVisual = visual !== 'none'
  const textX = isLeft ? (visual === 'code-card' ? 286 : 224) : 62
  const ruleRight = hasVisual && !isLeft ? (visual === 'code-card' ? 630 : 690) : 860

  const idDraw = defsId(block.id, mode, 'draw')
  const idPat = defsId(block.id, mode, 'pat')
  const idFloat = defsId(block.id, mode, 'float')
  const idPulse = defsId(block.id, mode, 'pulse')

  const pat = renderBackdropPattern(idPat, resolvePattern(block, 'none'), 900, 200, rx, t, mode)

  const slot = renderVisualSlot({
    visual,
    block,
    ctx,
    mode,
    t,
    mono: fonts.mono,
    x: isLeft ? 54 : visual === 'code-card' ? 652 : 714,
    y: 28,
    size: 144,
    cardWidth: 212,
    cardHeight: 132,
    anim,
    floatClass: idFloat,
    pulseClass: idPulse,
  })

  const tagline = renderTaglineMarkup({
    block,
    x: textX,
    y: 152,
    maxChars: hasVisual ? 52 : 72,
    className: 'sub',
    anim,
    idBase: defsId(block.id, mode, 't'),
  })

  const style = [
    `.sub { font: 500 14.5px ${fonts.body}; fill: ${t.textMuted}; }`,
    anim
      ? `@keyframes ${idDraw}-kf { from { stroke-dashoffset: 820; } to { stroke-dashoffset: 0; } }
@keyframes ${idFloat}-kf { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-4px); } }
@keyframes ${idPulse}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
.${idDraw} { stroke-dasharray: 820; animation: ${idDraw}-kf 1.3s ease-out forwards; }
.${idFloat} { animation: ${idFloat}-kf 4.2s ease-in-out infinite; }
.${idPulse} { animation: ${idPulse}-kf 2.2s ease-in-out infinite; }`
      : '',
    tagline.css,
    reducedMotionCss(anim),
    slot.css,
  ]
    .filter(Boolean)
    .join('\n')

  const defs = [pat.def, slot.def].filter(Boolean).join('\n    ')

  const body = `  <rect x="1" y="1" width="898" height="198" rx="${rx}" fill="${t.bg}"${showBorder ? ` stroke="${t.border}" stroke-width="1.5"` : ''}/>
  ${pat.rect}
  <rect x="36" y="34" width="6" height="132" fill="${t.accent}"/>
  <text x="${textX}" y="50" font-family="${fonts.mono}" font-size="11" font-weight="700" letter-spacing="0.18em" fill="${t.textMuted}">${escapeXml(truncateText((block.greeting || 'PROFILE').toUpperCase(), 32))}</text>
  <text x="${textX}" y="102" font-family="${fonts.heading}" font-size="${hasVisual ? '40' : '44'}" font-weight="800" letter-spacing="-0.03em" fill="${t.text}">${escapeXml(truncateText(block.title, hasVisual ? 22 : 26))}</text>
  <line x1="${textX}" y1="122" x2="${ruleRight}" y2="122" stroke="${t.border}" stroke-width="1"/>
  <line x1="${textX}" y1="122" x2="${Math.min(ruleRight, textX + 298)}" y2="122" stroke="${t.accent}" stroke-width="2"${anim ? ` class="${idDraw}"` : ''}/>
  ${tagline.markup}
  <text x="${ruleRight}" y="50" text-anchor="end" font-family="${fonts.mono}" font-size="11" font-weight="600" fill="${t.accent}">${escapeXml(truncateText(block.location || '', 26))}</text>
  ${!hasVisual ? `<text x="860" y="152" text-anchor="end" font-family="${fonts.mono}" font-size="11" font-weight="600" fill="${t.textMuted}">${escapeXml(truncateText(block.statusBadge || '', 24))}</text>` : ''}
  ${slot.markup}`

  return svgDoc({ width: 900, height: 200, title: block.title, defs, style, body })
}

function renderBentoCover(block: HeroBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = resolveHeroTokens(block, ctx, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const anim = ctx.theme.animations
  const rx = ctx.theme.radiusPx
  const showBorder = block.showBorder !== false
  const visual = resolveEffectiveVisual(block, block.emblemId ? 'emblem' : 'none')
  const isLeft = block.visualPosition === 'left'
  const mainX = isLeft ? 296 : 20
  const sideX = isLeft ? 20 : 618
  const cardRx = Math.max(8, rx - 2)

  const idPulse = defsId(block.id, mode, 'pulse')
  const idPat = defsId(block.id, mode, 'pat')
  const idFloat = defsId(block.id, mode, 'float')

  const pat = renderBackdropPattern(idPat, resolvePattern(block, 'none'), 900, 240, rx, t, mode)

  const tallVisual = visual === 'portrait' || visual === 'code-card'
  const slot =
    visual === 'portrait'
      ? renderVisualSlot({
          visual: 'portrait',
          block,
          ctx,
          mode,
          t,
          mono: fonts.mono,
          x: sideX + 42,
          y: 30,
          size: 178,
          anim,
          floatClass: idFloat,
          pulseClass: idPulse,
        })
      : visual === 'code-card'
        ? renderVisualSlot({
            visual: 'code-card',
            block,
            ctx,
            mode,
            t,
            mono: fonts.mono,
            x: sideX + 25,
            y: 54,
            size: 132,
            cardWidth: 212,
            cardHeight: 132,
            anim,
            floatClass: idFloat,
            pulseClass: idPulse,
          })
        : visual === 'emblem'
          ? renderVisualSlot({
              visual: 'emblem',
              block,
              ctx,
              mode,
              t,
              mono: fonts.mono,
              x: sideX + 150,
              y: 134,
              size: 80,
              anim,
              floatClass: idFloat,
              pulseClass: idPulse,
            })
          : { def: '', css: '', markup: '' }

  const tagline = renderTaglineMarkup({
    block,
    x: mainX + 20,
    y: 160,
    maxChars: 56,
    className: 'tag',
    anim,
    idBase: defsId(block.id, mode, 't'),
  })

  const style = [
    `.tag { font: 500 12px ${fonts.mono}; fill: ${t.accentSecondary}; }`,
    anim
      ? `@keyframes ${idPulse}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
@keyframes ${idFloat}-kf { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-4px); } }
.${idPulse} { animation: ${idPulse}-kf 2s ease-in-out infinite; }
.${idFloat} { animation: ${idFloat}-kf 4s ease-in-out infinite; }`
      : '',
    tagline.css,
    reducedMotionCss(anim),
    slot.css,
  ]
    .filter(Boolean)
    .join('\n')

  const defs = [pat.def, slot.def].filter(Boolean).join('\n    ')

  const pills = renderRolePills(
    block.rolePills,
    mainX + 20,
    178,
    mainX + 564,
    t.accent,
    t.badgeBg,
    t.badgeText,
    fonts.mono,
  )

  const sideColumn = tallVisual
    ? `<rect x="${sideX}" y="20" width="262" height="198" rx="${cardRx}" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
  ${slot.markup}`
    : `<rect x="${sideX}" y="20" width="262" height="92" rx="${cardRx}" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
  <text x="${sideX + 20}" y="46" font-family="${fonts.mono}" font-size="10.5" font-weight="700" letter-spacing="0.1em" fill="${t.textMuted}">STATUS</text>
  <circle cx="${sideX + 27}" cy="74" r="4.5" fill="${t.accent}"${anim ? ` class="${idPulse}"` : ''}/>
  <text x="${sideX + 40}" y="79" font-family="${fonts.heading}" font-size="17" font-weight="700" fill="${t.text}">${escapeXml(truncateText(block.statusBadge || 'Available', 20))}</text>
  <rect x="${sideX}" y="126" width="262" height="92" rx="${cardRx}" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
  ${
    visual === 'emblem' && slot.markup
      ? `${slot.markup}
  <text x="${sideX + 20}" y="152" font-family="${fonts.mono}" font-size="10.5" font-weight="700" letter-spacing="0.1em" fill="${t.textMuted}">BASE</text>
  <text x="${sideX + 20}" y="184" font-family="${fonts.heading}" font-size="16" font-weight="700" fill="${t.text}">${escapeXml(truncateText(block.location || 'Remote', 13))}</text>`
      : `<text x="${sideX + 20}" y="152" font-family="${fonts.mono}" font-size="10.5" font-weight="700" letter-spacing="0.1em" fill="${t.textMuted}">LOCATION</text>
  <text x="${sideX + 20}" y="185" font-family="${fonts.heading}" font-size="18" font-weight="700" fill="${t.text}">${escapeXml(truncateText(block.location || 'Remote', 20))}</text>`
  }`

  const body = `  <rect x="1" y="1" width="898" height="238" rx="${rx}" fill="${t.bg}"${showBorder ? ` stroke="${t.border}" stroke-width="1.5"` : ''}/>
  ${pat.rect}
  <rect x="${mainX}" y="20" width="584" height="198" rx="${cardRx}" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
  <text x="${mainX + 20}" y="56" font-family="${fonts.mono}" font-size="12" font-weight="600" fill="${t.accent}">${escapeXml(truncateText(block.greeting || 'Hi there,', 42))}</text>
  <text x="${mainX + 20}" y="106" font-family="${fonts.heading}" font-size="40" font-weight="800" letter-spacing="-0.025em" fill="${t.text}">${escapeXml(truncateText(block.title, 22))}</text>
  <text x="${mainX + 20}" y="138" font-family="${fonts.body}" font-size="14.5" fill="${t.textMuted}">${escapeXml(truncateText(block.subtitle || '', 56))}</text>
  ${tagline.markup}
  ${pills}
  ${sideColumn}`

  return svgDoc({ width: 900, height: 240, title: block.title, defs, style, body })
}

function renderVimSplit(block: HeroBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = resolveHeroTokens(block, ctx, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const anim = ctx.theme.animations
  const rx = ctx.theme.radiusPx
  const showBorder = block.showBorder !== false
  const winTitle = truncateText(block.windowTitle || 'vim profile.yml', 36)
  const fileName = truncateText(
    block.windowTitle ? block.windowTitle.replace(/^vim\s+/i, '') : 'profile.yml',
    28,
  )
  const visualDefault: EffectiveVisual = block.portrait
    ? 'portrait'
    : block.emblemId
      ? 'emblem'
      : 'none'
  const visual = resolveEffectiveVisual(block, visualDefault)
  const hideLeftPane = block.visualMode === 'none'
  const flipRight = block.visualPosition === 'right' && !hideLeftPane

  const visualPaneX = flipRight ? 606 : 22
  const yamlPaneX = hideLeftPane ? 22 : flipRight ? 22 : 312
  const yamlPaneW = hideLeftPane ? 856 : 566

  const idBlink = defsId(block.id, mode, 'vimcur')
  const idPat = defsId(block.id, mode, 'pat')
  const idFloat = defsId(block.id, mode, 'float')
  const idPulse = defsId(block.id, mode, 'pulse')

  const pat = renderBackdropPattern(idPat, resolvePattern(block, 'none'), 900, 360, rx, t, mode)

  const defaultYamlLines = [
    { key: 'name', value: block.title },
    { key: 'role', value: block.subtitle || 'Software Engineer' },
    { key: 'status', value: block.statusBadge || 'online' },
    { key: 'location', value: block.location || 'Remote' },
    { key: 'focus', value: block.rolePills.join(' · ') || 'Systems & Tooling' },
    { key: 'tagline', value: block.taglines[0] || block.greeting || 'Building cleanly.' },
  ]
  const yamlRows = (
    block.yamlLines && block.yamlLines.length > 0 ? block.yamlLines : defaultYamlLines
  ).slice(0, 9)

  const slot =
    visual === 'portrait'
      ? renderVisualSlot({
          visual: 'portrait',
          block,
          ctx,
          mode,
          t,
          mono: fonts.mono,
          x: visualPaneX + 24,
          y: 106,
          size: 224,
          anim,
          floatClass: idFloat,
          pulseClass: idPulse,
        })
      : visual === 'emblem'
        ? renderVisualSlot({
            visual: 'emblem',
            block,
            ctx,
            mode,
            t,
            mono: fonts.mono,
            x: visualPaneX + 46,
            y: 128,
            size: 175,
            anim,
            floatClass: idFloat,
            pulseClass: idPulse,
          })
        : visual === 'code-card'
          ? renderVisualSlot({
              visual: 'code-card',
              block,
              ctx,
              mode,
              t,
              mono: fonts.mono,
              x: visualPaneX + 30,
              y: 146,
              size: 132,
              cardWidth: 212,
              cardHeight: 132,
              anim,
              floatClass: idFloat,
              pulseClass: idPulse,
            })
          : {
              def: '',
              css: '',
              markup: `<rect x="${visualPaneX + 24}" y="106" width="224" height="224" rx="8" fill="${t.bg}" stroke="${t.border}" stroke-width="1"/>
    <circle cx="${visualPaneX + 136}" cy="196" r="46" fill="${t.accent}" fill-opacity="0.22" stroke="${t.accent}" stroke-width="2"/>
    <circle cx="${visualPaneX + 136}" cy="196" r="24" fill="${t.accentSecondary}" fill-opacity="0.35"/>
    <text x="${visualPaneX + 136}" y="286" text-anchor="middle" font-family="${fonts.mono}" font-size="11" font-weight="600" fill="${t.textMuted}">${escapeXml(truncateText(block.title, 22))}</text>`,
            }

  const lineValMax = hideLeftPane ? 76 : 46
  const lineMarkup = yamlRows
    .map((row, idx) => {
      const y = 122 + idx * 21
      const lineNum = String(idx + 1).padStart(2, ' ')
      return `<text x="${yamlPaneX + 52}" y="${y}" text-anchor="end" font-family="${fonts.mono}" font-size="12" fill="${t.textMuted}" opacity="0.6">${lineNum}</text>
  <text x="${yamlPaneX + 70}" y="${y}" font-family="${fonts.mono}" font-size="12.5"><tspan fill="${t.syntax.property}" font-weight="600">${escapeXml(truncateText(row.key, 18))}:</tspan> <tspan fill="${t.syntax.string}">${escapeXml(truncateText(row.value, lineValMax))}</tspan></text>`
    })
    .join('\n  ')

  const curY = 122 + yamlRows.length * 21
  const defs = [pat.def, slot.def].filter(Boolean).join('\n    ')

  const style = [
    anim
      ? `@keyframes ${idBlink}-kf { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
@keyframes ${idFloat}-kf { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-4px); } }
@keyframes ${idPulse}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
.${idBlink} { animation: ${idBlink}-kf 1.1s steps(1, end) infinite; }
.${idFloat} { animation: ${idFloat}-kf 4.2s ease-in-out infinite; }
.${idPulse} { animation: ${idPulse}-kf 2.2s ease-in-out infinite; }`
      : '',
    slot.css,
    reducedMotionCss(anim),
  ]
    .filter(Boolean)
    .join('\n')

  const paneHeader =
    visual === 'portrait'
      ? `dither://${block.portrait?.algorithm ?? 'atkinson'}-32px`
      : visual === 'code-card'
        ? 'status://snippet'
        : 'emblem://preview'

  const visualPane = hideLeftPane
    ? ''
    : `<rect x="${visualPaneX}" y="54" width="272" height="288" rx="8" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
  <line x1="${visualPaneX}" y1="84" x2="${visualPaneX + 272}" y2="84" stroke="${t.border}" stroke-width="1"/>
  <text x="${visualPaneX + 14}" y="73" font-family="${fonts.mono}" font-size="11" font-weight="700" fill="${t.accent}">${paneHeader}</text>
  ${slot.markup}`

  const statusRight = yamlPaneX + yamlPaneW
  const body = `  <rect x="1" y="1" width="898" height="358" rx="${rx}" fill="${t.bg}"${showBorder ? ` stroke="${t.border}" stroke-width="1.5"` : ''}/>
  ${pat.rect}
  <path d="M2 ${rx + 1} A${rx} ${rx} 0 0 1 ${rx + 1} 2 H${899 - rx} A${rx} ${rx} 0 0 1 898 ${rx + 1} V38 H2 Z" fill="${t.surfaceAlt}"/>
  <line x1="2" y1="38" x2="898" y2="38" stroke="${t.border}" stroke-width="1"/>
  <circle cx="24" cy="20" r="5.5" fill="#ff5f57"/>
  <circle cx="42" cy="20" r="5.5" fill="#febc2e"/>
  <circle cx="60" cy="20" r="5.5" fill="#28c840"/>
  <text x="450" y="24" text-anchor="middle" font-family="${fonts.mono}" font-size="12" font-weight="600" fill="${t.textMuted}">${escapeXml(winTitle)}</text>

  ${visualPane}

  <rect x="${yamlPaneX}" y="54" width="${yamlPaneW}" height="288" rx="8" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
  <line x1="${yamlPaneX}" y1="84" x2="${statusRight}" y2="84" stroke="${t.border}" stroke-width="1"/>
  <text x="${yamlPaneX + 16}" y="73" font-family="${fonts.mono}" font-size="11" font-weight="700" fill="${t.syntax.keyword}">${escapeXml(fileName)}</text>
  <text x="${statusRight - 14}" y="73" text-anchor="end" font-family="${fonts.mono}" font-size="10.5" fill="${t.textMuted}">yaml · readonly</text>
  <text x="${yamlPaneX + 70}" y="102" font-family="${fonts.mono}" font-size="11.5" font-style="italic" fill="${t.syntax.comment}"># ${escapeXml(truncateText(block.greeting || 'Welcome to my GitHub profile', hideLeftPane ? 76 : 52))}</text>
  ${lineMarkup}
  <text x="${yamlPaneX + 52}" y="${curY}" text-anchor="end" font-family="${fonts.mono}" font-size="12" fill="${t.textMuted}" opacity="0.5">${String(yamlRows.length + 1).padStart(2, ' ')}</text>
  <rect x="${yamlPaneX + 70}" y="${curY - 11}" width="8" height="14" rx="1" fill="${t.accent}"${anim ? ` class="${idBlink}"` : ''}/>

  <line x1="${yamlPaneX}" y1="308" x2="${statusRight}" y2="308" stroke="${t.border}" stroke-width="1"/>
  <path d="M${yamlPaneX + 1} 309 H${statusRight - 1} V334 A7 7 0 0 1 ${statusRight - 8} 341 H${yamlPaneX + 8} A7 7 0 0 1 ${yamlPaneX + 1} 334 Z" fill="${t.surfaceAlt}"/>
  <rect x="${yamlPaneX + 12}" y="315" width="66" height="20" rx="4" fill="${t.accent}"/>
  <text x="${yamlPaneX + 45}" y="329" text-anchor="middle" font-family="${fonts.mono}" font-size="10.5" font-weight="800" fill="${t.bg}">NORMAL</text>
  <text x="${yamlPaneX + 92}" y="329" font-family="${fonts.mono}" font-size="11.5" font-weight="600" fill="${t.text}">${escapeXml(fileName)}</text>
  <text x="${statusRight - 16}" y="329" text-anchor="end" font-family="${fonts.mono}" font-size="11" fill="${t.textMuted}">${yamlRows.length}L · ${escapeXml(truncateText(block.statusBadge || 'online', 18))}</text>`

  return svgDoc({ width: 900, height: 360, title: block.title, defs, style, body })
}

export function renderHero(block: HeroBlock, ctx: RenderContext): RenderedAsset[] {
  const pick = (mode: ThemeMode): string => {
    switch (block.variant) {
      case 'aurora-wave':
        return renderAuroraWave(block, ctx, mode)
      case 'cyber-grid':
        return renderCyberGrid(block, ctx, mode)
      case 'minimal-swiss':
        return renderMinimalSwiss(block, ctx, mode)
      case 'bento-cover':
        return renderBentoCover(block, ctx, mode)
      case 'vim-split':
        return renderVimSplit(block, ctx, mode)
      case 'spotlight-glass':
        return renderSpotlightGlass(block, ctx, mode)
      default:
        return renderTerminalDev(block, ctx, mode)
    }
  }
  const height =
    block.variant === 'vim-split'
      ? 360
      : block.variant === 'bento-cover' || block.variant === 'spotlight-glass'
        ? 240
        : block.variant === 'aurora-wave'
          ? 230
          : block.variant === 'cyber-grid'
            ? 220
            : block.variant === 'minimal-swiss'
              ? 200
              : 210

  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height,
      dark: pick('dark'),
      light: pick('light'),
      alt: `${block.title} — ${block.subtitle}`.trim(),
    },
  ]
}
