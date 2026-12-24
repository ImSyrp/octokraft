import type { AchievementItem, AchievementsBlock } from '../schema/config.js'
import {
  defsId,
  escapeXml,
  reducedMotionCss,
  svgDoc,
  type ThemeMode,
  truncateText,
} from '../svg/primitives.js'
import { pickFonts, type RenderContext, type RenderedAsset } from './types.js'

const TIER_COLORS: Record<AchievementItem['tier'], { main: string; light: string; label: string }> =
  {
    platinum: { main: '#22d3ee', light: '#a5f3fc', label: 'PLATINUM' },
    gold: { main: '#f59e0b', light: '#fde047', label: 'GOLD' },
    silver: { main: '#94a3b8', light: '#e2e8f0', label: 'SILVER' },
    bronze: { main: '#ea580c', light: '#fdba74', label: 'BRONZE' },
  }

function renderBadgeIcon(icon: AchievementItem['icon'], color: string): string {
  switch (icon) {
    case 'star':
      return `<path d="M12 2.5 L14.9 8.4 L21.4 9.3 L16.7 13.9 L17.8 20.4 L12 17.3 L6.2 20.4 L7.3 13.9 L2.6 9.3 L9.1 8.4 Z" fill="${color}"/>`
    case 'flame':
      return `<path d="M12.5 2.5 C13.5 7 18 9.2 18 14 A6 6 0 0 1 6 14 C6 10.5 8 8.2 9.8 6.5 C9.8 8.5 11 9.5 11.2 9.5 C12 7.5 12.2 5 12.5 2.5 Z" fill="${color}"/>`
    case 'shield':
      return `<path d="M12 2.5 L20 5.8 V11.8 C20 16.4 16.6 19.8 12 21.5 C7.4 19.8 4 16.4 4 11.8 V5.8 Z" fill="${color}"/>`
    case 'code':
      return `<path d="M8.5 7 L3.5 12 L8.5 17 M15.5 7 L20.5 12 L15.5 17 M13.5 5 L10.5 19" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`
    case 'crown':
      return `<path d="M3 18 L5 7 L9.5 11.5 L12 5.5 L14.5 11.5 L19 7 L21 18 Z" fill="${color}" stroke="${color}" stroke-width="1" stroke-linejoin="round"/>`
    default:
      return `<path d="M7 4 H17 V9 A5 5 0 0 1 7 9 Z M9 14 H15 V17 H9 Z M6 17 H18 V20 H6 Z M4 6 H7 V9 C5 9 4 8 4 6 Z M20 6 H17 V9 C19 9 20 8 20 6 Z" fill="${color}"/>`
  }
}

function renderAchievementsMode(
  block: AchievementsBlock,
  ctx: RenderContext,
  mode: ThemeMode,
): { svg: string; height: number } {
  const t = ctx.theme[mode]
  const fonts = pickFonts(ctx.theme.fontStyle)
  const anim = ctx.theme.animations
  const rx = ctx.theme.radiusPx
  const items = block.items.slice(0, 6)
  const idShine = defsId(block.id, mode, 'ach-shine')

  const css = [
    anim
      ? `@keyframes ${idShine}-kf { 0%, 100% { opacity: 1; } 50% { opacity: 0.62; } }
.${idShine} { animation: ${idShine}-kf 2.2s ease-in-out infinite; }`
      : '',
    reducedMotionCss(anim),
  ]
    .filter(Boolean)
    .join('\n')

  if (block.style === 'medal-row') {
    const height = 166
    const gap = 12
    const padX = 24
    const innerW = 900 - padX * 2
    const cardW = (innerW - gap * (items.length - 1)) / Math.max(1, items.length)

    const cards = items
      .map((item, i) => {
        const tier = TIER_COLORS[item.tier]
        const x = padX + i * (cardW + gap)
        const cx = x + cardW / 2
        const unlocked = item.progress >= 100
        return `<rect x="${x.toFixed(1)}" y="54" width="${cardW.toFixed(1)}" height="92" rx="10" fill="${t.surfaceAlt}" stroke="${unlocked ? tier.main : t.border}" stroke-opacity="${unlocked ? '0.6' : '1'}" stroke-width="1.2"/>
  <circle cx="${cx.toFixed(1)}" cy="82" r="18" fill="${tier.main}" fill-opacity="0.18" stroke="${tier.main}" stroke-width="1.5"${unlocked && anim ? ` class="${idShine}"` : ''}/>
  <g transform="translate(${(cx - 12).toFixed(1)}, 70)">${renderBadgeIcon(item.icon, tier.light)}</g>
  <text x="${cx.toFixed(1)}" y="118" text-anchor="middle" font-family="${fonts.heading}" font-size="11.5" font-weight="700" fill="${t.text}">${escapeXml(truncateText(item.title, Math.max(10, Math.floor(cardW / 7.6))))}</text>
  <text x="${cx.toFixed(1)}" y="134" text-anchor="middle" font-family="${fonts.mono}" font-size="9" font-weight="700" fill="${tier.main}">${tier.label} · ${Math.round(item.progress)}%</text>`
      })
      .join('\n  ')

    const body = `  <rect x="1" y="1" width="898" height="${height - 2}" rx="${rx}" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
  <text x="26" y="34" font-family="${fonts.mono}" font-size="11.5" font-weight="700" letter-spacing="0.08em" fill="${t.accent}">${escapeXml(truncateText(block.heading || 'ACHIEVEMENTS', 42))}</text>
  <text x="874" y="34" text-anchor="end" font-family="${fonts.mono}" font-size="10.5" fill="${t.textMuted}">${items.filter((x) => x.progress >= 100).length}/${items.length} UNLOCKED</text>
  ${cards}`

    return {
      svg: svgDoc({ width: 900, height, title: block.heading, style: css, body }),
      height,
    }
  }

  const rows = Math.ceil(items.length / 2)
  const height = 72 + rows * 78 + (rows - 1) * 12
  const cardW = 418
  const cards = items
    .map((item, i) => {
      const col = i % 2
      const row = Math.floor(i / 2)
      const x = 26 + col * (cardW + 12)
      const y = 54 + row * 90
      const tier = TIER_COLORS[item.tier]
      const unlocked = item.progress >= 100
      const barW = 310
      const fillW = Math.round((barW * Math.max(0, Math.min(100, item.progress))) / 100)
      return `<rect x="${x}" y="${y}" width="${cardW}" height="78" rx="10" fill="${t.surfaceAlt}" stroke="${unlocked ? tier.main : t.border}" stroke-opacity="${unlocked ? '0.62' : '1'}" stroke-width="1.2"/>
  <rect x="${x + 14}" y="${y + 15}" width="48" height="48" rx="12" fill="${tier.main}" fill-opacity="0.16" stroke="${tier.main}" stroke-opacity="0.55" stroke-width="1.2"${unlocked && anim ? ` class="${idShine}"` : ''}/>
  <g transform="translate(${x + 26}, ${y + 27})">${renderBadgeIcon(item.icon, tier.light)}</g>
  <text x="${x + 76}" y="${y + 28}" font-family="${fonts.heading}" font-size="13.5" font-weight="700" fill="${t.text}">${escapeXml(truncateText(item.title, 26))}</text>
  <rect x="${x + cardW - 76}" y="${y + 14}" width="62" height="16" rx="4" fill="${tier.main}" fill-opacity="0.16"/>
  <text x="${x + cardW - 45}" y="${y + 25}" text-anchor="middle" font-family="${fonts.mono}" font-size="8.2" font-weight="800" fill="${tier.main}">${tier.label}</text>
  <text x="${x + 76}" y="${y + 45}" font-family="${fonts.body}" font-size="11" fill="${t.textMuted}">${escapeXml(truncateText(item.subtitle, 40))}</text>
  <rect x="${x + 76}" y="${y + 56}" width="${barW}" height="6" rx="3" fill="${t.bg}" stroke="${t.border}" stroke-width="0.6"/>
  <rect x="${x + 76}" y="${y + 56}" width="${fillW}" height="6" rx="3" fill="${tier.main}"/>`
    })
    .join('\n  ')

  const body = `  <rect x="1" y="1" width="898" height="${height - 2}" rx="${rx}" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
  <text x="26" y="34" font-family="${fonts.mono}" font-size="11.5" font-weight="700" letter-spacing="0.08em" fill="${t.accent}">${escapeXml(truncateText(block.heading || 'ACHIEVEMENTS', 42))}</text>
  <text x="874" y="34" text-anchor="end" font-family="${fonts.mono}" font-size="10.5" fill="${t.textMuted}">${items.filter((x) => x.progress >= 100).length}/${items.length} UNLOCKED</text>
  ${cards}`

  return {
    svg: svgDoc({ width: 900, height, title: block.heading, style: css, body }),
    height,
  }
}

export function renderAchievements(block: AchievementsBlock, ctx: RenderContext): RenderedAsset[] {
  const dark = renderAchievementsMode(block, ctx, 'dark')
  const light = renderAchievementsMode(block, ctx, 'light')
  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height: dark.height,
      dark: dark.svg,
      light: light.svg,
      alt: `${block.heading || 'Achievements'} — ${block.items.length} badges`,
    },
  ]
}
