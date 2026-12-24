import {
  BUILTIN_EMBLEM_IDS,
  DIVIDER_ICON_IDS,
  type DividerBlock,
  EMBLEM_PALETTE_IDS,
  EMBLEM_STYLES,
  EMBLEM_VARIANTS,
  type EmblemStyle,
  type HeroBlock,
  MORPH_LOGO_IDS,
  type ProfileBlock,
  type ProfileConfig,
  type RadarChartConfig,
  THEME_PRESET_IDS,
  type ThemeConfig,
} from '@gps/core'
import { PRESET_PORTRAITS } from './dither.js'

export const HERO_VARIANT_IDS: ReadonlyArray<HeroBlock['variant']> = [
  'spotlight-glass',
  'terminal-dev',
  'vim-split',
  'arcade-crt',
  'rpg-card',
  'aurora-wave',
  'cyber-grid',
  'bento-cover',
  'minimal-swiss',
]

export const HERO_ACCENT_SWATCHES = [
  '#4ade80',
  '#ff6b35',
  '#38bdf8',
  '#c084fc',
  '#f43f5e',
  '#facc15',
] as const

const HERO_PATTERNS = ['dots', 'grid', 'diagonal', 'none'] as const
const DIVIDER_VARIANTS: ReadonlyArray<DividerBlock['variant']> = [
  'pill-icon',
  'minimal-wave',
  'terminal-path',
  'animated-gradient',
  'cli-command',
]

const TAGLINE_POOL = [
  'Building resilient, zero-bloat systems',
  'Cloud Native · Automation · Open Source',
  'Crafting crisp interfaces & fast CLIs',
  'Code cleanly, ship calmly, iterate daily',
  'Infrastructure as Code · Containers · SRE',
] as const

const STATUS_POOL = ['online', 'shipping v2', 'open source', 'building', 'available'] as const

const SEASON_LABELS = [
  'LVL 99 · 2026',
  'SEASON IV · ACTIVE',
  'BUILD LOG · S26',
  'RANK S · SHIPPING',
  'QUESTLINE · 2026',
] as const

const TYPING_PREFIXES = ['', '$ ', '> ', '~ '] as const
const TYPING_SPEEDS = [2.6, 3.2, 4.0, 4.8] as const

const CODE_LANGUAGES = ['ts', 'python', 'go', 'rust', 'json'] as const
const CODE_EXT: Record<(typeof CODE_LANGUAGES)[number], string> = {
  ts: 'ts',
  python: 'py',
  go: 'go',
  rust: 'rs',
  json: 'json',
}

const DEFAULT_SECONDARY_RADAR: RadarChartConfig = {
  title: 'Language Stack',
  axes: [
    { label: 'Go', value: 82 },
    { label: 'Python', value: 86 },
    { label: 'TypeScript', value: 90 },
    { label: 'Bash', value: 84 },
    { label: 'SQL', value: 78 },
  ],
}

const DEFAULT_MILESTONES = [
  {
    period: '2026',
    role: 'Staff Systems Engineer',
    org: 'Open Source',
    summary: 'Building fast, zero-bloat developer tooling.',
  },
  {
    period: '2024',
    role: 'Platform Engineer',
    org: 'Cloud Core',
    summary: 'Scaled multi-region CI/CD and observability.',
  },
]

export function pickRandom<T>(arr: readonly T[], exclude?: T, rng: () => number = Math.random): T {
  const first = arr[0]
  if (first === undefined) {
    throw new Error('pickRandom requires a non-empty array')
  }
  const pool = exclude !== undefined && arr.length > 1 ? arr.filter((x) => x !== exclude) : arr
  return pool[Math.floor(rng() * pool.length)] ?? first
}

function rotateArray<T>(arr: readonly T[]): T[] {
  if (arr.length <= 1) return [...arr]
  return [...arr.slice(1), arr[0] as T]
}

function resolveShownVisual(block: HeroBlock): 'portrait' | 'emblem' | 'code-card' | 'none' {
  if (block.visualMode && block.visualMode !== 'auto') return block.visualMode
  if (block.variant === 'vim-split') {
    return block.portrait ? 'portrait' : block.emblemId ? 'emblem' : 'none'
  }
  if (block.variant === 'spotlight-glass') {
    return block.portrait ? 'portrait' : block.emblemId ? 'emblem' : 'code-card'
  }
  if (block.variant === 'terminal-dev' || block.variant === 'bento-cover') {
    return block.emblemId ? 'emblem' : block.variant === 'terminal-dev' ? 'code-card' : 'none'
  }
  return 'none'
}

export function shuffleTheme(theme: ThemeConfig, rng: () => number = Math.random): ThemeConfig {
  return {
    ...theme,
    preset: pickRandom(THEME_PRESET_IDS, theme.preset, rng),
    radius: pickRandom(['sharp', 'rounded', 'pill'] as const, theme.radius, rng),
    fontStyle: pickRandom(['mono', 'sans', 'mixed'] as const, theme.fontStyle, rng),
    accentOverride: undefined,
  }
}

export function shuffleHeroStyle(
  block: HeroBlock,
  options?: { clearColors?: boolean; rng?: () => number },
): Partial<HeroBlock> {
  const rng = options?.rng ?? Math.random
  const base: Partial<HeroBlock> = {
    variant: pickRandom(HERO_VARIANT_IDS, block.variant, rng),
    pattern: pickRandom(HERO_PATTERNS, block.pattern, rng),
    showGlow: rng() > 0.25,
  }
  if (options?.clearColors) {
    base.accentOverride = undefined
    base.secondaryOverride = undefined
  } else {
    base.accentOverride = pickRandom(HERO_ACCENT_SWATCHES, block.accentOverride, rng)
  }
  return base
}

export function shuffleHeroVisual(
  block: HeroBlock,
  rng: () => number = Math.random,
): Partial<HeroBlock> {
  const shown = resolveShownVisual(block)
  const nextPos = pickRandom(['left', 'right'] as const, block.visualPosition, rng)
  if (shown === 'portrait') {
    const primary = pickRandom(PRESET_PORTRAITS, undefined, rng)
    const others = MORPH_LOGO_IDS.filter((id) => id !== primary.id)
    const m1 = pickRandom(others, undefined, rng)
    const m2 = pickRandom(
      others.filter((id) => id !== m1),
      undefined,
      rng,
    )
    return {
      visualPosition: nextPos,
      portrait: {
        ...primary.build(
          block.portrait?.size ?? 256,
          block.portrait?.algorithm ?? 'floyd-steinberg',
        ),
        morphLogos: [m1, m2],
        morphSeed: Math.floor(rng() * 999999),
      },
    }
  }
  const nextEmblem = pickRandom(
    BUILTIN_EMBLEM_IDS,
    block.emblemId as (typeof BUILTIN_EMBLEM_IDS)[number],
    rng,
  )
  const nextStyle: EmblemStyle = pickRandom(EMBLEM_STYLES, block.emblemStyle, rng)
  return {
    visualPosition: nextPos,
    visualMode: 'emblem',
    emblemId: nextEmblem,
    emblemStyle: nextStyle,
    emblemVariant: pickRandom(EMBLEM_VARIANTS, block.emblemVariant, rng),
    emblemPalette: pickRandom(EMBLEM_PALETTE_IDS, block.emblemPalette, rng),
  }
}

export function shuffleHeroContent(
  block: HeroBlock,
  rng: () => number = Math.random,
): Partial<HeroBlock> {
  return {
    taglines: [pickRandom(TAGLINE_POOL, block.taglines[0], rng)],
    statusBadge: pickRandom(STATUS_POOL, block.statusBadge, rng),
  }
}

function updateTabExtension(tab: string, lang: (typeof CODE_LANGUAGES)[number]): string {
  const dot = tab.lastIndexOf('.')
  const stem = dot > 0 ? tab.slice(0, dot) : tab
  return `${stem}.${CODE_EXT[lang]}`
}

export interface ShuffleBlockOptions {
  rng?: () => number
  clearHeroColors?: boolean
  dividerVariantOverride?: DividerBlock['variant']
}

export function shuffleBlock(block: ProfileBlock, options?: ShuffleBlockOptions): ProfileBlock {
  const rng = options?.rng ?? Math.random
  switch (block.type) {
    case 'hero':
      return {
        ...block,
        ...shuffleHeroStyle(block, { clearColors: options?.clearHeroColors, rng }),
        ...shuffleHeroVisual(block, rng),
      }
    case 'typing-banner':
      return {
        ...block,
        align: pickRandom(['center', 'left'] as const, block.align, rng),
        prefix: pickRandom(TYPING_PREFIXES, block.prefix, rng),
        speedSeconds: pickRandom(TYPING_SPEEDS, block.speedSeconds, rng),
        showCursor: rng() > 0.2,
      }
    case 'emblem':
      return {
        ...block,
        emblemId: pickRandom(
          BUILTIN_EMBLEM_IDS,
          block.emblemId as (typeof BUILTIN_EMBLEM_IDS)[number],
          rng,
        ),
        emblemStyle: pickRandom(EMBLEM_STYLES, block.emblemStyle, rng),
        emblemVariant: pickRandom(EMBLEM_VARIANTS, block.emblemVariant, rng),
        emblemPalette: pickRandom(EMBLEM_PALETTE_IDS, block.emblemPalette, rng),
      }
    case 'neofetch':
      return {
        ...block,
        emblemId: pickRandom(
          BUILTIN_EMBLEM_IDS,
          block.emblemId as (typeof BUILTIN_EMBLEM_IDS)[number],
          rng,
        ),
        emblemStyle: pickRandom(EMBLEM_STYLES, block.emblemStyle, rng),
        emblemVariant: pickRandom(EMBLEM_VARIANTS, block.emblemVariant, rng),
        emblemPalette: pickRandom(EMBLEM_PALETTE_IDS, block.emblemPalette, rng),
      }
    case 'code-card': {
      const language = pickRandom(CODE_LANGUAGES, block.language, rng)
      const [firstTab, ...restTabs] = block.tabs
      const nextTabs = firstTab ? [updateTabExtension(firstTab, language), ...restTabs] : block.tabs
      return {
        ...block,
        language,
        tabs: nextTabs,
      }
    }
    case 'quest-log':
      return {
        ...block,
        seasonLabel: pickRandom(SEASON_LABELS, block.seasonLabel, rng),
        skills: rotateArray(block.skills),
      }
    case 'skill-radar': {
      const nextMode = block.mode === 'dual' ? 'single' : 'dual'
      return {
        ...block,
        mode: nextMode,
        primary: {
          ...block.primary,
          axes: rotateArray(block.primary.axes),
        },
        secondary:
          nextMode === 'dual' && !block.secondary
            ? { ...DEFAULT_SECONDARY_RADAR }
            : block.secondary,
      }
    }
    case 'featured-projects': {
      if (block.source === 'manual' && block.items.length > 1) {
        const cap = Math.min(4, Math.max(2, block.items.length))
        const candidates = [2, 3, 4].filter((n) => n <= cap)
        return {
          ...block,
          items: rotateArray(block.items),
          maxItems: pickRandom(candidates, block.maxItems, rng),
        }
      }
      return {
        ...block,
        maxItems: pickRandom([2, 3, 4] as const, block.maxItems, rng),
      }
    }
    case 'now-timeline': {
      const nextMode = block.mode === 'now-quote' ? 'timeline' : 'now-quote'
      return {
        ...block,
        mode: nextMode,
        milestones:
          nextMode === 'timeline' && block.milestones.length === 0
            ? DEFAULT_MILESTONES
            : block.milestones,
      }
    }
    case 'achievements':
      return {
        ...block,
        style: block.style === 'trophy-grid' ? 'medal-row' : 'trophy-grid',
        items: rotateArray(block.items),
      }
    case 'music-player':
      return {
        ...block,
        deckStyle: pickRandom(['cassette', 'vinyl', 'winamp'] as const, block.deckStyle, rng),
        elapsedPercent: pickRandom([28, 46, 64, 78, 86] as const, block.elapsedPercent, rng),
      }
    case 'divider':
      return {
        ...block,
        variant:
          options?.dividerVariantOverride ?? pickRandom(DIVIDER_VARIANTS, block.variant, rng),
        icon: pickRandom(DIVIDER_ICON_IDS, block.icon, rng),
      }
    case 'tech-stack':
      return {
        ...block,
        style: pickRandom(
          ['glow-card', 'minimal-pill', 'compact-tile', 'yaml-tree'] as const,
          block.style,
          rng,
        ),
      }
    case 'github-stats':
      return {
        ...block,
        showLanguages: !block.showLanguages,
      }
    case 'streak-snake':
      return {
        ...block,
        showSnake: !block.showSnake,
      }
    case 'social-dock':
      return {
        ...block,
        style: pickRandom(['pill', 'icon-box', 'terminal-tag'] as const, block.style, rng),
      }
  }
}

export function shuffleProfile(
  config: ProfileConfig,
  rng: () => number = Math.random,
): ProfileConfig {
  const firstEnabledDivider = config.blocks.find(
    (b): b is DividerBlock => b.type === 'divider' && b.enabled,
  )
  const sharedDividerVariant = pickRandom(DIVIDER_VARIANTS, firstEnabledDivider?.variant, rng)

  return {
    ...config,
    theme: shuffleTheme(config.theme, rng),
    blocks: config.blocks.map((block) =>
      block.enabled
        ? shuffleBlock(block, {
            rng,
            clearHeroColors: true,
            dividerVariantOverride: sharedDividerVariant,
          })
        : block,
    ),
  }
}
