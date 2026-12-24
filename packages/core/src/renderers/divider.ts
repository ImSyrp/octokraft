import { getDividerIconSvg } from '../icons/dividers.js'
import type { DividerBlock } from '../schema/config.js'
import {
  defsId,
  escapeXml,
  reducedMotionCss,
  svgDoc,
  type ThemeMode,
  truncateText,
} from '../svg/primitives.js'
import { getModeTokens, pickFonts, type RenderContext, type RenderedAsset } from './types.js'

function renderPillIcon(block: DividerBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = getModeTokens(ctx.theme, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const anim = ctx.theme.animations
  const label = truncateText((block.label || 'SECTION').toUpperCase(), 26)
  const w = Math.max(176, Math.min(340, label.length * 10 + 78))
  const pillLeft = 450 - w / 2
  const pillRight = 450 + w / 2
  const leftEnd = pillLeft - 14
  const rightStart = pillRight + 14
  const span = leftEnd - 16
  const idL1 = defsId(block.id, mode, 'wl1')
  const idL2 = defsId(block.id, mode, 'wl2')
  const idR1 = defsId(block.id, mode, 'wr1')
  const idR2 = defsId(block.id, mode, 'wr2')
  const idStroke = defsId(block.id, mode, 'ps')
  const idPulse = defsId(block.id, mode, 'np')

  const defs = `    <linearGradient id="${idL1}" x1="16" y1="0" x2="${leftEnd}" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0"/>
      <stop offset="55%" stop-color="${t.accent}" stop-opacity="0.62"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0.95"/>
    </linearGradient>
    <linearGradient id="${idL2}" x1="16" y1="0" x2="${leftEnd}" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accentSecondary}" stop-opacity="0"/>
      <stop offset="65%" stop-color="${t.accentSecondary}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${t.accentSecondary}" stop-opacity="0.6"/>
    </linearGradient>
    <linearGradient id="${idR1}" x1="${rightStart}" y1="0" x2="884" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0.95"/>
      <stop offset="45%" stop-color="${t.accent}" stop-opacity="0.62"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${idR2}" x1="${rightStart}" y1="0" x2="884" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accentSecondary}" stop-opacity="0.6"/>
      <stop offset="40%" stop-color="${t.accentSecondary}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${t.accentSecondary}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${idStroke}" x1="${pillLeft}" y1="7" x2="${pillRight}" y2="37" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}"/>
      <stop offset="50%" stop-color="${t.accentSecondary}"/>
      <stop offset="100%" stop-color="${t.accent}"/>
    </linearGradient>`

  const style = [
    anim
      ? `@keyframes ${idPulse}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }\n.${idPulse} { animation: ${idPulse}-kf 2.4s ease-in-out infinite; }`
      : '',
    reducedMotionCss(anim),
  ]
    .filter(Boolean)
    .join('\n')

  const body = `  <path d="M 16 22 Q ${16 + span / 4} 11, ${16 + span / 2} 22 T ${leftEnd} 22" stroke="url(#${idL1})" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M 16 22 Q ${16 + span / 4} 33, ${16 + span / 2} 22 T ${leftEnd} 22" stroke="url(#${idL2})" stroke-width="1.05" stroke-linecap="round"/>
  <line x1="${leftEnd + 4}" y1="22" x2="${pillLeft}" y2="22" stroke="${t.accent}" stroke-opacity="0.55" stroke-width="1.15" stroke-linecap="round"/>
  <circle cx="${leftEnd}" cy="22" r="2.6" fill="${t.accent}"${anim ? ` class="${idPulse}"` : ''}/>
  <rect x="${pillLeft}" y="7" width="${w}" height="30" rx="15" fill="${t.surface}" stroke="url(#${idStroke})" stroke-opacity="0.7" stroke-width="1.2"/>
  <g transform="translate(${pillLeft + 16}, 15)">${getDividerIconSvg(block.icon, t.accent, t.accentSecondary)}</g>
  <text x="454" y="26" text-anchor="middle" font-family="${fonts.mono}" font-size="11.5" font-weight="700" letter-spacing="0.14em" fill="${t.text}">${escapeXml(label)}</text>
  <circle cx="${pillRight - 18}" cy="22" r="2.2" fill="${t.accentSecondary}"/>
  <line x1="${pillRight}" y1="22" x2="${rightStart - 4}" y2="22" stroke="${t.accent}" stroke-opacity="0.55" stroke-width="1.15" stroke-linecap="round"/>
  <circle cx="${rightStart}" cy="22" r="2.6" fill="${t.accent}"${anim ? ` class="${idPulse}"` : ''}/>
  <path d="M ${rightStart} 22 Q ${rightStart + span / 4} 33, ${rightStart + span / 2} 22 T 884 22" stroke="url(#${idR1})" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M ${rightStart} 22 Q ${rightStart + span / 4} 11, ${rightStart + span / 2} 22 T 884 22" stroke="url(#${idR2})" stroke-width="1.05" stroke-linecap="round"/>`

  return svgDoc({ width: 900, height: 44, title: block.label || 'Divider', defs, style, body })
}

function renderMinimalWave(block: DividerBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = getModeTokens(ctx.theme, mode)
  const idGrad = defsId(block.id, mode, 'mw')
  const defs = `    <linearGradient id="${idGrad}" x1="20" y1="0" x2="880" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0"/>
      <stop offset="30%" stop-color="${t.accent}" stop-opacity="0.7"/>
      <stop offset="50%" stop-color="${t.accentSecondary}" stop-opacity="0.9"/>
      <stop offset="70%" stop-color="${t.accent}" stop-opacity="0.7"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0"/>
    </linearGradient>`
  const body = `  <path d="M20 22 Q160 8, 300 22 T580 22 T880 22" stroke="url(#${idGrad})" stroke-width="2" stroke-linecap="round"/>
  <circle cx="450" cy="22" r="3.5" fill="${t.accent}"/>`
  return svgDoc({ width: 900, height: 44, defs, body })
}

function renderTerminalPath(block: DividerBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = getModeTokens(ctx.theme, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const raw = truncateText(block.label || 'section', 28)
    .toLowerCase()
    .replace(/\s+/g, '-')
  const body = `  <line x1="16" y1="22" x2="884" y2="22" stroke="${t.border}" stroke-dasharray="4 4"/>
  <rect x="28" y="9" width="${Math.max(120, raw.length * 8 + 46)}" height="26" rx="6" fill="${t.surface}" stroke="${t.border}"/>
  <text x="44" y="26" font-family="${fonts.mono}" font-size="12" font-weight="700" fill="${t.accent}">~/</text>
  <text x="61" y="26" font-family="${fonts.mono}" font-size="12" font-weight="600" fill="${t.text}">${escapeXml(raw)}</text>`
  return svgDoc({ width: 900, height: 44, title: raw, body })
}

function renderAnimatedGradient(block: DividerBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = getModeTokens(ctx.theme, mode)
  const anim = ctx.theme.animations
  const idGrad = defsId(block.id, mode, 'ag')
  const idMove = defsId(block.id, mode, 'mv')
  const idClip = defsId(block.id, mode, 'cp')

  const defs = `    <linearGradient id="${idGrad}" x1="0" y1="0" x2="900" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0.1"/>
      <stop offset="35%" stop-color="${t.accent}"/>
      <stop offset="65%" stop-color="${t.accentSecondary}"/>
      <stop offset="100%" stop-color="${t.accentSecondary}" stop-opacity="0.1"/>
    </linearGradient>
    <clipPath id="${idClip}"><rect x="16" y="20" width="868" height="4" rx="2"/></clipPath>`

  const style = [
    anim
      ? `@keyframes ${idMove}-kf { 0% { transform: translateX(-220px); } 50% { transform: translateX(220px); } 100% { transform: translateX(-220px); } }\n.${idMove} { animation: ${idMove}-kf 5s ease-in-out infinite; }`
      : '',
    reducedMotionCss(anim),
  ]
    .filter(Boolean)
    .join('\n')

  const body = `  <rect x="16" y="20" width="868" height="4" rx="2" fill="${t.border}" fill-opacity="0.5"/>
  <g clip-path="url(#${idClip})">
    <rect x="-200" y="20" width="1300" height="4" fill="url(#${idGrad})"${anim ? ` class="${idMove}"` : ''}/>
  </g>`
  return svgDoc({ width: 900, height: 44, defs, style, body })
}

function renderCliCommand(block: DividerBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = getModeTokens(ctx.theme, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const raw = truncateText((block.label || 'whoami').replace(/^\$\s*/, ''), 48)
  const parts = raw.split(/\s+/)
  const spans = parts
    .map((tok, i) => {
      const fill = tok.startsWith('-') ? t.accentSecondary : i === 0 ? t.text : t.textMuted
      const weight = i === 0 ? '700' : '600'
      return `<tspan fill="${fill}" font-weight="${weight}">${escapeXml(tok)}</tspan>`
    })
    .join(' ')
  const pillW = Math.min(860, Math.max(170, raw.length * 8.4 + 54))
  const body = `  <line x1="16" y1="22" x2="884" y2="22" stroke="${t.border}" stroke-opacity="0.8" stroke-width="1"/>
  <rect x="16" y="7" width="${pillW}" height="30" rx="8" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
  <text x="30" y="26" font-family="${fonts.mono}" font-size="13" font-weight="800" fill="${t.accent}">$</text>
  <text x="48" y="26" font-family="${fonts.mono}" font-size="13">${spans}</text>`
  return svgDoc({ width: 900, height: 44, title: raw, body })
}

export function renderDivider(block: DividerBlock, ctx: RenderContext): RenderedAsset[] {
  const render = (mode: ThemeMode) => {
    switch (block.variant) {
      case 'minimal-wave':
        return renderMinimalWave(block, ctx, mode)
      case 'terminal-path':
        return renderTerminalPath(block, ctx, mode)
      case 'animated-gradient':
        return renderAnimatedGradient(block, ctx, mode)
      case 'cli-command':
        return renderCliCommand(block, ctx, mode)
      default:
        return renderPillIcon(block, ctx, mode)
    }
  }
  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height: 44,
      dark: render('dark'),
      light: render('light'),
      alt: block.label || '',
    },
  ]
}
