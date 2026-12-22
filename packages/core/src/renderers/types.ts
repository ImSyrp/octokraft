import type { GitHubMetricsSnapshot } from '../github/types.js'
import type { CustomEmblem } from '../schema/config.js'
import { FONT_MONO, FONT_SANS, type ThemeMode } from '../svg/primitives.js'
import type { ThemeModeTokens } from '../themes/presets.js'
import type { ResolvedTheme } from '../themes/resolve.js'

export interface RenderContext {
  theme: ResolvedTheme
  metrics: GitHubMetricsSnapshot
  customEmblems: Record<string, CustomEmblem>
  assetsDir: string
  snakeDarkSvg?: string
  snakeLightSvg?: string
}

export interface RenderedAsset {
  assetKey: string
  filenameBase: string
  width: number
  height: number
  dark: string
  light: string
  alt: string
  href?: string
}

export function pickFonts(fontStyle: ResolvedTheme['fontStyle']): {
  heading: string
  body: string
  mono: string
} {
  if (fontStyle === 'sans') {
    return { heading: FONT_SANS, body: FONT_SANS, mono: FONT_MONO }
  }
  if (fontStyle === 'mixed') {
    return { heading: FONT_SANS, body: FONT_SANS, mono: FONT_MONO }
  }
  return { heading: FONT_MONO, body: FONT_MONO, mono: FONT_MONO }
}

export function getModeTokens(theme: ResolvedTheme, mode: ThemeMode): ThemeModeTokens {
  return mode === 'dark' ? theme.dark : theme.light
}
