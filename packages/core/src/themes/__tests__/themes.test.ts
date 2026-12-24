import { describe, expect, it } from 'vitest'
import { THEME_PRESET_IDS, THEME_PRESETS } from '../presets.js'
import { relativeLuminance, resolveTheme } from '../resolve.js'

describe('themes', () => {
  it('defines all 14 dual-mode presets with dark and light tokens', () => {
    expect(THEME_PRESET_IDS).toHaveLength(14)
    expect(THEME_PRESET_IDS).toContain('city-pop')
    expect(THEME_PRESET_IDS).toContain('gameboy-dmg')
    expect(THEME_PRESET_IDS).toContain('arcade-neon')
    expect(THEME_PRESET_IDS).toContain('cyberpunk-gold')
    expect(THEME_PRESET_IDS).toContain('gruvbox-retro')
    expect(THEME_PRESET_IDS).toContain('sakura-zen')
    for (const id of THEME_PRESET_IDS) {
      const preset = THEME_PRESETS[id]
      expect(preset.dark.bg).toMatch(/^#[0-9a-f]{6}$/i)
      expect(preset.light.bg).toMatch(/^#[0-9a-f]{6}$/i)
      expect(relativeLuminance(preset.dark.bg)).toBeLessThan(0.15)
      expect(relativeLuminance(preset.light.bg)).toBeGreaterThan(0.75)
    }
  })

  it('darkens overly bright accentOverride on light mode for readability', () => {
    const resolved = resolveTheme({
      preset: 'emerald-terminal',
      accentOverride: '#4ade80',
      radius: 'rounded',
      animations: true,
      fontStyle: 'mono',
    })
    expect(resolved.dark.accent).toBe('#4ade80')
    expect(relativeLuminance(resolved.light.accent)).toBeLessThanOrEqual(0.35)
    expect(resolved.radiusPx).toBe(14)
  })

  it('maps radius presets accurately', () => {
    expect(
      resolveTheme({
        preset: 'minimal-ink',
        radius: 'sharp',
        animations: false,
        fontStyle: 'sans',
      }).radiusPx,
    ).toBe(4)
    expect(
      resolveTheme({
        preset: 'minimal-ink',
        radius: 'pill',
        animations: false,
        fontStyle: 'sans',
      }).radiusPx,
    ).toBe(20)
  })
})
