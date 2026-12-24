import type { ThemeConfig } from '../schema/config.js'
import { THEME_PRESETS, type ThemeModeTokens } from './presets.js'

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  const r = Number.parseInt(clean.slice(0, 2), 16)
  const g = Number.parseInt(clean.slice(2, 4), 16)
  const b = Number.parseInt(clean.slice(4, 6), 16)
  return [r, g, b]
}

function toHexRgb(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)))
  return `#${clamp(r).toString(16).padStart(2, '0')}${clamp(g).toString(16).padStart(2, '0')}${clamp(b).toString(16).padStart(2, '0')}`
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHexRgb(hex)
  const linear = (c: number) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}

export function darkenForLightSurface(hex: string, maxLuminance = 0.3): string {
  if (relativeLuminance(hex) <= maxLuminance) return hex
  let [r, g, b] = parseHexRgb(hex)
  for (let i = 0; i < 16; i++) {
    r *= 0.85
    g *= 0.85
    b *= 0.85
    const candidate = toHexRgb(r, g, b)
    if (relativeLuminance(candidate) <= maxLuminance) return candidate
  }
  return toHexRgb(r, g, b)
}

export interface ResolvedTheme {
  presetId: ThemeConfig['preset']
  dark: ThemeModeTokens
  light: ThemeModeTokens
  radiusPx: number
  animations: boolean
  fontStyle: ThemeConfig['fontStyle']
}

const RADIUS_MAP: Record<ThemeConfig['radius'], number> = {
  sharp: 4,
  rounded: 14,
  pill: 20,
}

export function resolveTheme(theme: ThemeConfig): ResolvedTheme {
  const preset = THEME_PRESETS[theme.preset]
  const dark: ThemeModeTokens = {
    ...preset.dark,
    syntax: { ...preset.dark.syntax },
  }
  const light: ThemeModeTokens = {
    ...preset.light,
    syntax: { ...preset.light.syntax },
  }

  if (theme.accentOverride) {
    dark.accent = theme.accentOverride
    // Keep accent text legible on GitHub light-mode surfaces.
    light.accent = darkenForLightSurface(theme.accentOverride)
  }

  return {
    presetId: preset.id,
    dark,
    light,
    radiusPx: RADIUS_MAP[theme.radius],
    animations: theme.animations,
    fontStyle: theme.fontStyle,
  }
}
