import type { QuestLogBlock } from '../schema/config.js'
import {
  defsId,
  escapeXml,
  reducedMotionCss,
  svgDoc,
  type ThemeMode,
  truncateText,
} from '../svg/primitives.js'
import { getModeTokens, pickFonts, type RenderContext, type RenderedAsset } from './types.js'

function renderOne(block: QuestLogBlock, ctx: RenderContext, mode: ThemeMode): string {
  const t = getModeTokens(ctx.theme, mode)
  const fonts = pickFonts(ctx.theme.fontStyle)
  const anim = ctx.theme.animations
  const rx = ctx.theme.radiusPx
  const skills = block.skills.slice(0, 4)
  const height = Math.max(194, 78 + Math.max(4, skills.length) * 32)
  const barFull = 358

  const animRules: string[] = []
  const bars = skills
    .map((skill, idx) => {
      const y = 66 + idx * 32
      const pct = Math.max(0, Math.min(100, Math.round(skill.percent)))
      const targetW = Math.round((pct / 100) * barFull)
      const barId = defsId(block.id, mode, `bar-${idx}`)
      if (anim) {
        animRules.push(
          `@keyframes ${barId}-kf { from { width: 0px; } to { width: ${targetW}px; } }\n.${barId} { animation: ${barId}-kf ${(1 + idx * 0.12).toFixed(2)}s ease-out forwards; }`,
        )
      }
      const fill = idx % 2 === 0 ? t.accent : t.accentSecondary
      return `<text x="514" y="${y}" font-family="${fonts.body}" font-size="12" font-weight="600" fill="${t.text}">${escapeXml(truncateText(skill.label, 24))}</text>
  <text x="872" y="${y}" text-anchor="end" font-family="${fonts.mono}" font-size="11" font-weight="600" fill="${t.textMuted}">${pct}%</text>
  <rect x="514" y="${y + 7}" width="${barFull}" height="8" rx="4" fill="${t.surfaceAlt}"/>
  <rect x="514" y="${y + 7}" width="${targetW}" height="8" rx="4" fill="${fill}"${anim ? ` class="${barId}"` : ''}/>`
    })
    .join('\n  ')

  const fieldPairs: Array<[string, string]> = [
    ['CLASS', block.fields.class],
    ['MAIN QUEST', block.fields.mainQuest],
    ['SIDE QUEST', block.fields.sideQuest],
    ['FOCUS', block.fields.focus],
  ]

  const fieldsMarkup = fieldPairs
    .map(([k, v], i) => {
      const y = 74 + i * 28
      return `<text x="26" y="${y}" font-family="${fonts.mono}" font-size="11" font-weight="700" fill="${t.textMuted}">${k}</text>
  <text x="128" y="${y}" font-family="${fonts.body}" font-size="13" font-weight="600" fill="${t.text}">${escapeXml(truncateText(v, 42))}</text>`
    })
    .join('\n  ')

  const style = [...animRules, reducedMotionCss(anim)].filter(Boolean).join('\n')

  const body = `  <rect x="1" y="1" width="898" height="${height - 2}" rx="${rx}" fill="${t.surface}" stroke="${t.border}" stroke-width="1.5"/>
  <rect x="24" y="17" width="10" height="10" rx="2" fill="${t.accent}"/>
  <text x="42" y="26" font-family="${fonts.mono}" font-size="12" font-weight="700" letter-spacing="0.08em" fill="${t.accent}">${escapeXml(truncateText((block.heading || 'DEVELOPER QUEST LOG').toUpperCase(), 38))}</text>
  <text x="872" y="26" text-anchor="end" font-family="${fonts.mono}" font-size="11" font-weight="600" fill="${t.textMuted}">${escapeXml(truncateText(block.seasonLabel || 'SEASON: OPEN SOURCE', 32))}</text>
  <line x1="24" y1="40" x2="876" y2="40" stroke="${t.border}" stroke-width="1"/>
  <line x1="490" y1="52" x2="490" y2="${height - 18}" stroke="${t.border}" stroke-dasharray="3 4"/>
  ${fieldsMarkup}
  ${bars}`

  return svgDoc({ width: 900, height, title: block.heading || 'Quest Log', style, body })
}

export function renderQuestLog(block: QuestLogBlock, ctx: RenderContext): RenderedAsset[] {
  const height = Math.max(194, 78 + Math.max(4, Math.min(4, block.skills.length)) * 32)
  return [
    {
      assetKey: block.id,
      filenameBase: block.id,
      width: 900,
      height,
      dark: renderOne(block, ctx, 'dark'),
      light: renderOne(block, ctx, 'light'),
      alt: block.heading || 'Developer Quest Log',
    },
  ]
}
