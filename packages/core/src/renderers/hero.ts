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
import { getModeTokens, pickFonts, type RenderContext, type RenderedAsset } from './types.js'

function renderRolePills(
  pills: string[],
  xStart: number,
  y: number,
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
    if (x + width > 868) break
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

function renderTerminalDev(block: HeroBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = getModeTokens(ctx.theme, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const anim = ctx.theme.animations
  const rx = ctx.theme.radiusPx
  const idBg = defsId(block.id, mode, 'bg')
  const idGlow = defsId(block.id, mode, 'glow')
  const idGrid = defsId(block.id, mode, 'grid')
  const idFloat = defsId(block.id, mode, 'float')
  const idPulse = defsId(block.id, mode, 'pulse')
  const idBlink = defsId(block.id, mode, 'blink')

  const emblem = block.emblemId
    ? renderEmblemGroup(block.emblemId, {
        tokens: t,
        mode,
        blockId: `${block.id}-emb`,
        animations: anim,
        customEmblems: ctx.customEmblems,
      })
    : null

  const tagline =
    block.taglines[0] || block.subtitle || 'Shipping clean systems & open-source tools'
  const pills = renderRolePills(
    block.rolePills,
    36,
    152,
    t.accent,
    t.badgeBg,
    t.badgeText,
    fonts.mono,
  )

  const style = [
    `.greet { font: 600 13.5px ${fonts.mono}; fill: ${t.textMuted}; }`,
    `.title { font: 800 42px ${fonts.heading}; fill: ${t.text}; letter-spacing: -0.025em; }`,
    `.prompt { font: 700 13.5px ${fonts.mono}; fill: ${t.accent}; }`,
    `.sub { font: 500 13px ${fonts.body}; fill: ${t.textMuted}; }`,
    anim
      ? `@keyframes ${idFloat}-kf { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-6px); } }
@keyframes ${idPulse}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
@keyframes ${idBlink}-kf { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
.${idFloat} { animation: ${idFloat}-kf 4s ease-in-out infinite; }
.${idPulse} { animation: ${idPulse}-kf 2.2s ease-in-out infinite; }
.${idBlink} { animation: ${idBlink}-kf 1.1s steps(1, end) infinite; }`
      : '',
    reducedMotionCss(anim),
    emblem?.css ?? '',
  ].join('\n')

  const defs = `    <linearGradient id="${idBg}" x1="0" y1="0" x2="900" y2="210" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg}"/>
      <stop offset="60%" stop-color="${t.surface}"/>
      <stop offset="100%" stop-color="${t.bgAlt}"/>
    </linearGradient>
    <radialGradient id="${idGlow}" cx="770" cy="40" r="340" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="${mode === 'dark' ? '0.24' : '0.16'}"/>
      <stop offset="60%" stop-color="${t.accentSecondary}" stop-opacity="${mode === 'dark' ? '0.08' : '0.05'}"/>
      <stop offset="100%" stop-color="${t.bg}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="${idGrid}" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="${t.border}" opacity="${mode === 'dark' ? '0.7' : '0.6'}"/>
    </pattern>`

  const emblemMarkup = emblem
    ? `<g transform="translate(708, 30)"><g${anim ? ` class="${idFloat}"` : ''}>${emblem.markup}</g></g>`
    : `<g transform="translate(656, 36)"><g${anim ? ` class="${idFloat}"` : ''}>
    <rect x="0" y="0" width="212" height="132" rx="12" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
    <text x="16" y="28" font-family="${fonts.mono}" font-size="11" fill="${t.syntax.comment}">// status.ts</text>
    <text x="16" y="54" font-family="${fonts.mono}" font-size="12" fill="${t.syntax.keyword}">const</text>
    <text x="58" y="54" font-family="${fonts.mono}" font-size="12" fill="${t.syntax.variable}">mode</text>
    <text x="95" y="54" font-family="${fonts.mono}" font-size="12" fill="${t.syntax.punctuation}">=</text>
    <text x="110" y="54" font-family="${fonts.mono}" font-size="12" fill="${t.syntax.string}">&quot;shipping&quot;</text>
    <text x="16" y="78" font-family="${fonts.mono}" font-size="12" fill="${t.syntax.keyword}">const</text>
    <text x="58" y="78" font-family="${fonts.mono}" font-size="12" fill="${t.syntax.variable}">base</text>
    <text x="95" y="78" font-family="${fonts.mono}" font-size="12" fill="${t.syntax.punctuation}">=</text>
    <text x="110" y="78" font-family="${fonts.mono}" font-size="12" fill="${t.accent}">&quot;${escapeXml(truncateText(block.location || 'earth', 11))}&quot;</text>
    <circle cx="24" cy="108" r="4" fill="${t.accent}"${anim ? ` class="${idPulse}"` : ''}/>
    <text x="36" y="112" font-family="${fonts.mono}" font-size="11" fill="${t.textMuted}">${escapeXml(truncateText(block.statusBadge || 'Online', 22))}</text>
  </g></g>`

  const statusPill = block.statusBadge
    ? `<g transform="translate(36, 22)">
    <rect x="0" y="0" width="${Math.max(88, block.statusBadge.length * 7 + 34)}" height="24" rx="12" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
    <circle cx="13" cy="12" r="3.6" fill="${t.accent}"${anim ? ` class="${idPulse}"` : ''}/>
    <text x="24" y="15.5" font-family="${fonts.mono}" font-size="10.5" font-weight="600" fill="${t.text}">${escapeXml(truncateText(block.statusBadge, 24))}</text>
  </g>`
    : ''

  const body = `  <rect x="1" y="1" width="898" height="208" rx="${rx}" fill="url(#${idBg})" stroke="${t.border}" stroke-width="1.5"/>
  <rect x="1" y="1" width="898" height="208" rx="${rx}" fill="url(#${idGrid})"/>
  <rect x="1" y="1" width="898" height="208" rx="${rx}" fill="url(#${idGlow})"/>
  ${statusPill}
  <text x="36" y="72" class="greet">${escapeXml(truncateText(block.greeting || 'Hello world!', 50))}</text>
  <text x="36" y="114" class="title">${escapeXml(truncateText(block.title, 26))}</text>
  <text x="36" y="138" class="prompt">&gt; ${escapeXml(truncateText(tagline, 62))}<tspan${anim ? ` class="${idBlink}"` : ''}>_</tspan></text>
  ${pills}
  ${emblemMarkup}`

  return svgDoc({ width: 900, height: 210, title: block.title, defs, style, body })
}

function renderAuroraWave(block: HeroBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = getModeTokens(ctx.theme, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const anim = ctx.theme.animations
  const rx = ctx.theme.radiusPx
  const idBg = defsId(block.id, mode, 'bg')
  const idWave1 = defsId(block.id, mode, 'wave1')
  const idWave2 = defsId(block.id, mode, 'wave2')
  const idClip = defsId(block.id, mode, 'clip')
  const idDrift = defsId(block.id, mode, 'drift')

  const defs = `    <linearGradient id="${idBg}" x1="0" y1="0" x2="900" y2="230" gradientUnits="userSpaceOnUse">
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
    <clipPath id="${idClip}"><rect x="1" y="1" width="898" height="228" rx="${rx}"/></clipPath>`

  const style = [
    anim
      ? `@keyframes ${idDrift}-kf { 0%, 100% { transform: translateX(0px); } 50% { transform: translateX(-28px); } }
.${idDrift} { animation: ${idDrift}-kf 9s ease-in-out infinite; }
.${idDrift}-b { animation: ${idDrift}-kf 12s ease-in-out infinite reverse; }`
      : '',
    reducedMotionCss(anim),
  ].join('\n')

  const pills = renderRolePills(block.rolePills, 0, 0, t.accent, t.badgeBg, t.badgeText, fonts.mono)
  const pillCountWidth = block.rolePills
    .slice(0, 4)
    .reduce((acc, p) => acc + Math.max(58, truncateText(p, 20).length * 7.2 + 22) + 8, -8)

  const body = `  <rect x="1" y="1" width="898" height="228" rx="${rx}" fill="url(#${idBg})" stroke="${t.border}" stroke-width="1.5"/>
  <g clip-path="url(#${idClip})">
    <path${anim ? ` class="${idDrift}"` : ''} d="M-40 165 C140 115, 320 205, 520 150 C700 102, 820 185, 960 140 L960 240 L-40 240 Z" fill="url(#${idWave1})"/>
    <path${anim ? ` class="${idDrift}-b"` : ''} d="M-40 182 C160 132, 340 215, 560 168 C730 130, 840 198, 960 164 L960 240 L-40 240 Z" fill="url(#${idWave2})"/>
    <circle cx="150" cy="48" r="120" fill="${t.accent}" fill-opacity="${mode === 'dark' ? '0.07' : '0.05'}"/>
    <circle cx="760" cy="60" r="150" fill="${t.accentSecondary}" fill-opacity="${mode === 'dark' ? '0.08' : '0.05'}"/>
  </g>
  <text x="450" y="54" text-anchor="middle" font-family="${fonts.mono}" font-size="11.5" font-weight="700" letter-spacing="0.16em" fill="${t.accent}">${escapeXml(truncateText((block.greeting || 'WELCOME').toUpperCase(), 38))}</text>
  <text x="450" y="106" text-anchor="middle" font-family="${fonts.heading}" font-size="44" font-weight="800" letter-spacing="-0.03em" fill="${t.text}">${escapeXml(truncateText(block.title, 28))}</text>
  <text x="450" y="136" text-anchor="middle" font-family="${fonts.body}" font-size="15" font-weight="500" fill="${t.textMuted}">${escapeXml(truncateText(block.subtitle || block.taglines[0] || '', 72))}</text>
  ${pillCountWidth > 0 ? `<g transform="translate(${Math.max(24, Math.round(450 - Math.min(pillCountWidth, 820) / 2))}, 162)">${pills}</g>` : ''}
  <rect x="1" y="1" width="898" height="228" rx="${rx}" stroke="${t.border}" stroke-width="1.5"/>`

  return svgDoc({ width: 900, height: 230, title: block.title, defs, style, body })
}

function renderCyberGrid(block: HeroBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = getModeTokens(ctx.theme, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const anim = ctx.theme.animations
  const rx = ctx.theme.radiusPx
  const idBg = defsId(block.id, mode, 'bg')
  const idClip = defsId(block.id, mode, 'clip')
  const idScan = defsId(block.id, mode, 'scan')

  const defs = `    <linearGradient id="${idBg}" x1="0" y1="0" x2="0" y2="220" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg}"/>
      <stop offset="100%" stop-color="${t.bgAlt}"/>
    </linearGradient>
    <clipPath id="${idClip}"><rect x="1" y="1" width="898" height="218" rx="${rx}"/></clipPath>`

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
    anim
      ? `@keyframes ${idScan}-kf { 0% { transform: translateY(-20px); opacity: 0; } 20% { opacity: 0.45; } 80% { opacity: 0.45; } 100% { transform: translateY(240px); opacity: 0; } }
.${idScan} { animation: ${idScan}-kf 4.8s linear infinite; }`
      : '',
    reducedMotionCss(anim),
  ].join('\n')

  const pills = renderRolePills(
    block.rolePills,
    44,
    158,
    t.accent,
    t.surfaceAlt,
    t.accent,
    fonts.mono,
  )

  const body = `  <rect x="1" y="1" width="898" height="218" rx="${rx}" fill="url(#${idBg})" stroke="${t.border}" stroke-width="1.5"/>
  <g clip-path="url(#${idClip})">
    <line x1="0" y1="126" x2="900" y2="126" stroke="${t.accent}" stroke-opacity="0.55" stroke-width="1.5"/>
    ${gridLines.join('\n    ')}
    <circle cx="745" cy="96" r="56" fill="${t.accentSecondary}" fill-opacity="${mode === 'dark' ? '0.2' : '0.14'}"/>
    <circle cx="745" cy="96" r="40" fill="${t.accent}" fill-opacity="${mode === 'dark' ? '0.22' : '0.14'}"/>
    ${anim ? `<rect x="0" y="0" width="900" height="3" fill="${t.accent}" class="${idScan}"/>` : ''}
  </g>
  <rect x="44" y="28" width="${Math.max(108, (block.statusBadge || 'SYSTEM READY').length * 7.2 + 24)}" height="22" rx="4" fill="${t.badgeBg}" stroke="${t.accent}" stroke-width="1"/>
  <text x="56" y="42.5" font-family="${fonts.mono}" font-size="10.5" font-weight="700" letter-spacing="0.08em" fill="${t.badgeText}">${escapeXml(truncateText((block.statusBadge || 'SYSTEM READY').toUpperCase(), 24))}</text>
  <text x="44" y="96" font-family="${fonts.mono}" font-size="40" font-weight="800" letter-spacing="0.01em" fill="${t.text}">${escapeXml(truncateText(block.title, 26))}</text>
  <text x="44" y="122" font-family="${fonts.mono}" font-size="13.5" font-weight="600" fill="${t.accent}">${escapeXml(truncateText(block.subtitle || block.taglines[0] || '', 62))}</text>
  ${pills}
  <rect x="1" y="1" width="898" height="218" rx="${rx}" stroke="${t.accent}" stroke-opacity="0.35" stroke-width="1.5"/>`

  return svgDoc({ width: 900, height: 220, title: block.title, defs, style, body })
}

function renderMinimalSwiss(block: HeroBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = getModeTokens(ctx.theme, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const anim = ctx.theme.animations
  const rx = ctx.theme.radiusPx
  const idDraw = defsId(block.id, mode, 'draw')

  const style = [
    anim
      ? `@keyframes ${idDraw}-kf { from { stroke-dashoffset: 820; } to { stroke-dashoffset: 0; } }
.${idDraw} { stroke-dasharray: 820; animation: ${idDraw}-kf 1.3s ease-out forwards; }`
      : '',
    reducedMotionCss(anim),
  ].join('\n')

  const body = `  <rect x="1" y="1" width="898" height="198" rx="${rx}" fill="${t.bg}" stroke="${t.border}" stroke-width="1.5"/>
  <rect x="36" y="34" width="6" height="132" fill="${t.accent}"/>
  <text x="62" y="50" font-family="${fonts.mono}" font-size="11" font-weight="700" letter-spacing="0.18em" fill="${t.textMuted}">${escapeXml(truncateText((block.greeting || 'PROFILE').toUpperCase(), 32))}</text>
  <text x="62" y="102" font-family="${fonts.heading}" font-size="44" font-weight="800" letter-spacing="-0.03em" fill="${t.text}">${escapeXml(truncateText(block.title, 26))}</text>
  <line x1="62" y1="122" x2="860" y2="122" stroke="${t.border}" stroke-width="1"/>
  <line x1="62" y1="122" x2="360" y2="122" stroke="${t.accent}" stroke-width="2"${anim ? ` class="${idDraw}"` : ''}/>
  <text x="62" y="152" font-family="${fonts.body}" font-size="14.5" font-weight="500" fill="${t.textMuted}">${escapeXml(truncateText(block.subtitle || block.taglines[0] || '', 72))}</text>
  <text x="860" y="50" text-anchor="end" font-family="${fonts.mono}" font-size="11" font-weight="600" fill="${t.accent}">${escapeXml(truncateText(block.location || '', 26))}</text>
  <text x="860" y="152" text-anchor="end" font-family="${fonts.mono}" font-size="11" font-weight="600" fill="${t.textMuted}">${escapeXml(truncateText(block.statusBadge || '', 24))}</text>`

  return svgDoc({ width: 900, height: 200, title: block.title, style, body })
}

function renderBentoCover(block: HeroBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = getModeTokens(ctx.theme, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const anim = ctx.theme.animations
  const rx = ctx.theme.radiusPx
  const idPulse = defsId(block.id, mode, 'pulse')
  const emblem = block.emblemId
    ? renderEmblemGroup(block.emblemId, {
        tokens: t,
        mode,
        blockId: `${block.id}-emb`,
        animations: anim,
        customEmblems: ctx.customEmblems,
      })
    : null

  const style = [
    anim
      ? `@keyframes ${idPulse}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
.${idPulse} { animation: ${idPulse}-kf 2s ease-in-out infinite; }`
      : '',
    reducedMotionCss(anim),
    emblem?.css ?? '',
  ].join('\n')

  const pills = renderRolePills(
    block.rolePills,
    40,
    178,
    t.accent,
    t.badgeBg,
    t.badgeText,
    fonts.mono,
  )

  const body = `  <rect x="1" y="1" width="898" height="238" rx="${rx}" fill="${t.bg}" stroke="${t.border}" stroke-width="1.5"/>
  <rect x="20" y="20" width="584" height="198" rx="${Math.max(8, rx - 2)}" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
  <text x="40" y="56" font-family="${fonts.mono}" font-size="12" font-weight="600" fill="${t.accent}">${escapeXml(truncateText(block.greeting || 'Hi there,', 42))}</text>
  <text x="40" y="106" font-family="${fonts.heading}" font-size="40" font-weight="800" letter-spacing="-0.025em" fill="${t.text}">${escapeXml(truncateText(block.title, 22))}</text>
  <text x="40" y="138" font-family="${fonts.body}" font-size="14.5" fill="${t.textMuted}">${escapeXml(truncateText(block.subtitle || '', 56))}</text>
  <text x="40" y="160" font-family="${fonts.mono}" font-size="12" fill="${t.accentSecondary}">${escapeXml(truncateText(block.taglines[0] || '', 56))}</text>
  ${pills}
  <rect x="618" y="20" width="262" height="92" rx="${Math.max(8, rx - 2)}" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
  <text x="638" y="46" font-family="${fonts.mono}" font-size="10.5" font-weight="700" letter-spacing="0.1em" fill="${t.textMuted}">STATUS</text>
  <circle cx="645" cy="74" r="4.5" fill="${t.accent}"${anim ? ` class="${idPulse}"` : ''}/>
  <text x="658" y="79" font-family="${fonts.heading}" font-size="17" font-weight="700" fill="${t.text}">${escapeXml(truncateText(block.statusBadge || 'Available', 20))}</text>
  <rect x="618" y="126" width="262" height="92" rx="${Math.max(8, rx - 2)}" fill="${t.surfaceAlt}" stroke="${t.border}" stroke-width="1"/>
  ${
    emblem
      ? `<g transform="translate(768, 134) scale(0.51)">${emblem.markup}</g>
  <text x="638" y="152" font-family="${fonts.mono}" font-size="10.5" font-weight="700" letter-spacing="0.1em" fill="${t.textMuted}">BASE</text>
  <text x="638" y="184" font-family="${fonts.heading}" font-size="16" font-weight="700" fill="${t.text}">${escapeXml(truncateText(block.location || 'Remote', 13))}</text>`
      : `<text x="638" y="152" font-family="${fonts.mono}" font-size="10.5" font-weight="700" letter-spacing="0.1em" fill="${t.textMuted}">LOCATION</text>
  <text x="638" y="185" font-family="${fonts.heading}" font-size="18" font-weight="700" fill="${t.text}">${escapeXml(truncateText(block.location || 'Remote', 20))}</text>`
  }`

  return svgDoc({ width: 900, height: 240, title: block.title, style, body })
}

function renderVimSplit(block: HeroBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = getModeTokens(ctx.theme, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const anim = ctx.theme.animations
  const rx = ctx.theme.radiusPx
  const idBlink = defsId(block.id, mode, 'vimcur')
  const idClip = defsId(block.id, mode, 'pclip')

  const emblem =
    !block.portrait && block.emblemId
      ? renderEmblemGroup(block.emblemId, {
          tokens: t,
          mode,
          blockId: `${block.id}-emb`,
          animations: anim,
          customEmblems: ctx.customEmblems,
        })
      : null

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

  const portraitRamp: [string, string, string, string] =
    mode === 'dark'
      ? [t.bg, t.border, t.accentSecondary, t.accent]
      : [t.bg, t.border, t.accentSecondary, t.accent]

  const leftPaneContent = block.portrait
    ? `<rect x="46" y="106" width="224" height="224" rx="6" fill="${t.bg}" stroke="${t.border}" stroke-width="1"/>
    <g clip-path="url(#${idClip})">
      ${renderDitherPortraitMarkup(block.portrait.pixels, 46, 106, 7, portraitRamp)}
    </g>`
    : emblem
      ? `<g transform="translate(68, 128) scale(1.12)">${emblem.markup}</g>`
      : `<rect x="46" y="106" width="224" height="224" rx="8" fill="${t.bg}" stroke="${t.border}" stroke-width="1"/>
    <circle cx="158" cy="196" r="46" fill="${t.accent}" fill-opacity="0.22" stroke="${t.accent}" stroke-width="2"/>
    <circle cx="158" cy="196" r="24" fill="${t.accentSecondary}" fill-opacity="0.35"/>
    <text x="158" y="286" text-anchor="middle" font-family="${fonts.mono}" font-size="11" font-weight="600" fill="${t.textMuted}">${escapeXml(truncateText(block.title, 22))}</text>`

  const lineMarkup = yamlRows
    .map((row, idx) => {
      const y = 122 + idx * 21
      const lineNum = String(idx + 1).padStart(2, ' ')
      return `<text x="364" y="${y}" text-anchor="end" font-family="${fonts.mono}" font-size="12" fill="${t.textMuted}" opacity="0.6">${lineNum}</text>
  <text x="382" y="${y}" font-family="${fonts.mono}" font-size="12.5"><tspan fill="${t.syntax.property}" font-weight="600">${escapeXml(truncateText(row.key, 18))}:</tspan> <tspan fill="${t.syntax.string}">${escapeXml(truncateText(row.value, 46))}</tspan></text>`
    })
    .join('\n  ')

  const curY = 122 + yamlRows.length * 21
  const defs = block.portrait
    ? `    <clipPath id="${idClip}"><rect x="46" y="106" width="224" height="224" rx="6"/></clipPath>`
    : ''

  const style = [
    anim
      ? `@keyframes ${idBlink}-kf { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
.${idBlink} { animation: ${idBlink}-kf 1.1s steps(1, end) infinite; }`
      : '',
    emblem?.css ?? '',
    reducedMotionCss(anim),
  ]
    .filter(Boolean)
    .join('\n')

  const body = `  <rect x="1" y="1" width="898" height="358" rx="${rx}" fill="${t.bg}" stroke="${t.border}" stroke-width="1.5"/>
  <path d="M2 ${rx + 1} A${rx} ${rx} 0 0 1 ${rx + 1} 2 H${899 - rx} A${rx} ${rx} 0 0 1 898 ${rx + 1} V38 H2 Z" fill="${t.surfaceAlt}"/>
  <line x1="2" y1="38" x2="898" y2="38" stroke="${t.border}" stroke-width="1"/>
  <circle cx="24" cy="20" r="5.5" fill="#ff5f57"/>
  <circle cx="42" cy="20" r="5.5" fill="#febc2e"/>
  <circle cx="60" cy="20" r="5.5" fill="#28c840"/>
  <text x="450" y="24" text-anchor="middle" font-family="${fonts.mono}" font-size="12" font-weight="600" fill="${t.textMuted}">vim profile.yml</text>

  <rect x="22" y="54" width="272" height="288" rx="8" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
  <line x1="22" y1="84" x2="294" y2="84" stroke="${t.border}" stroke-width="1"/>
  <text x="36" y="73" font-family="${fonts.mono}" font-size="11" font-weight="700" fill="${t.accent}">${block.portrait ? `dither://${block.portrait.algorithm}-32px` : 'emblem://preview'}</text>
  ${leftPaneContent}

  <rect x="312" y="54" width="566" height="288" rx="8" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
  <line x1="312" y1="84" x2="878" y2="84" stroke="${t.border}" stroke-width="1"/>
  <text x="328" y="73" font-family="${fonts.mono}" font-size="11" font-weight="700" fill="${t.syntax.keyword}">profile.yml</text>
  <text x="864" y="73" text-anchor="end" font-family="${fonts.mono}" font-size="10.5" fill="${t.textMuted}">yaml · readonly</text>
  <text x="382" y="102" font-family="${fonts.mono}" font-size="11.5" font-style="italic" fill="${t.syntax.comment}"># ${escapeXml(truncateText(block.greeting || 'Welcome to my GitHub profile', 52))}</text>
  ${lineMarkup}
  <text x="364" y="${curY}" text-anchor="end" font-family="${fonts.mono}" font-size="12" fill="${t.textMuted}" opacity="0.5">${String(yamlRows.length + 1).padStart(2, ' ')}</text>
  <rect x="382" y="${curY - 11}" width="8" height="14" rx="1" fill="${t.accent}"${anim ? ` class="${idBlink}"` : ''}/>

  <line x1="312" y1="308" x2="878" y2="308" stroke="${t.border}" stroke-width="1"/>
  <path d="M313 309 H877 V334 A7 7 0 0 1 870 341 H320 A7 7 0 0 1 313 334 Z" fill="${t.surfaceAlt}"/>
  <rect x="324" y="315" width="66" height="20" rx="4" fill="${t.accent}"/>
  <text x="357" y="329" text-anchor="middle" font-family="${fonts.mono}" font-size="10.5" font-weight="800" fill="${t.bg}">NORMAL</text>
  <text x="404" y="329" font-family="${fonts.mono}" font-size="11.5" font-weight="600" fill="${t.text}">profile.yml</text>
  <text x="512" y="329" font-family="${fonts.mono}" font-size="11" fill="${t.textMuted}">[utf-8]</text>
  <text x="862" y="329" text-anchor="end" font-family="${fonts.mono}" font-size="11" fill="${t.textMuted}">${yamlRows.length}L · ${escapeXml(truncateText(block.statusBadge || 'online', 18))}</text>`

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
      default:
        return renderTerminalDev(block, ctx, mode)
    }
  }
  const height =
    block.variant === 'vim-split'
      ? 360
      : block.variant === 'bento-cover'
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
