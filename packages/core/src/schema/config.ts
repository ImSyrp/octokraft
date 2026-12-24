import { z } from 'zod'
import { DIVIDER_ICON_IDS } from '../icons/dividers.js'
import { SOCIAL_PLATFORM_IDS } from '../icons/social.js'
import { THEME_PRESET_IDS } from '../themes/presets.js'

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/
const SLUG_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function isSafeRelativePath(value: string): boolean {
  const trimmed = value.trim()
  if (!trimmed) return false
  if (trimmed.startsWith('/') || trimmed.startsWith('\\')) return false
  if (/^[a-zA-Z]:/.test(trimmed)) return false
  const segments = trimmed.split(/[\\/]+/)
  return !segments.some((seg) => seg === '..' || seg === '')
}

const hexColorSchema = z.string().regex(HEX_COLOR_RE, 'Must be a valid #RRGGBB hex color')
const slugIdSchema = z
  .string()
  .min(1)
  .max(48)
  .regex(SLUG_ID_RE, 'Must be lowercase kebab-case alphanumeric')

const safeAssetsDirSchema = z
  .string()
  .refine(isSafeRelativePath, 'Must be a safe relative directory path without ..')

const safeReadmePathSchema = z
  .string()
  .refine(
    (v) => isSafeRelativePath(v) && v.toLowerCase().endsWith('.md'),
    'Must be a safe relative .md file path',
  )

export const EMBLEM_STYLES = ['clean', 'pixel-8bit', 'mosaic'] as const
export const EMBLEM_PALETTE_IDS = [
  'classic',
  'theme',
  'cyber-neon',
  'sunset-fire',
  'emerald-matrix',
  'mono-ice',
] as const
export const EMBLEM_VARIANTS = ['classic', 'alt'] as const

export const customEmblemSchema = z
  .object({
    name: z.string().min(1).max(40),
    palette: z
      .record(z.string().length(1), hexColorSchema)
      .refine(
        (p) => Object.keys(p).length <= 6 && !('.' in p),
        'Palette supports up to 6 single-character keys (dot is reserved for transparent)',
      ),
    grid: z.array(z.string().length(16)).length(16),
    effect: z.enum(['none', 'glow', 'twinkle', 'float']).default('none'),
    renderStyle: z.enum(['pixel-8bit', 'mosaic', 'smooth']).optional(),
    baseBuiltin: z.string().max(32).optional(),
  })
  .superRefine((emblem, ctx) => {
    for (let r = 0; r < emblem.grid.length; r++) {
      const row = emblem.grid[r] ?? ''
      for (let c = 0; c < row.length; c++) {
        const ch = row[c] ?? '.'
        if (ch !== '.' && !(ch in emblem.palette)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['grid', r],
            message: `Unknown pixel key "${ch}" at row ${r}, col ${c}`,
          })
          return
        }
      }
    }
  })

export const themeConfigSchema = z.object({
  preset: z.enum(THEME_PRESET_IDS),
  accentOverride: hexColorSchema.optional(),
  radius: z.enum(['sharp', 'rounded', 'pill']),
  animations: z.boolean(),
  fontStyle: z.enum(['mono', 'sans', 'mixed']),
})

const baseBlockSchema = z.object({
  id: slugIdSchema,
  enabled: z.boolean(),
})

export const PORTRAIT_SIZES = [8, 16, 32, 64, 128, 180, 256] as const
export const MORPH_LOGO_IDS = [
  'linux',
  'kubernetes',
  'docker',
  'github',
  'rust',
  'terraform',
  'python',
  'react',
] as const

export const customMorphLogoSchema = z.object({
  name: z.string().min(1).max(28),
  size: z.literal(128),
  packedBits: z.string().min(16).max(3600),
})

export const ditherPortraitSchema = z
  .object({
    size: z.union([
      z.literal(8),
      z.literal(16),
      z.literal(32),
      z.literal(64),
      z.literal(128),
      z.literal(180),
      z.literal(256),
    ]),
    bitDepth: z.enum(['1bit', '2bit']).optional(),
    pixels: z
      .string()
      .regex(/^[0-3]+$/, 'Pixels must contain digits in range 0-3')
      .optional(),
    packedBits: z.string().min(4).max(24000).optional(),
    algorithm: z
      .enum(['floyd-steinberg', 'atkinson', 'bayer', 'posterize'])
      .default('floyd-steinberg'),
    morphLogos: z.array(z.enum(MORPH_LOGO_IDS)).max(3).optional(),
    customMorphLogo: customMorphLogoSchema.optional(),
    morphShuffle: z.boolean().optional(),
    morphSeed: z.number().int().min(0).max(999999).optional(),
  })
  .superRefine((portrait, ctx) => {
    if (!portrait.pixels && !portrait.packedBits) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['packedBits'],
        message: 'Portrait requires either pixels or packedBits',
      })
    }
    if (portrait.pixels && portrait.pixels.length !== portrait.size * portrait.size) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['pixels'],
        message: `Pixels length must equal ${portrait.size * portrait.size}`,
      })
    }
  })

export const heroBlockSchema = baseBlockSchema.extend({
  type: z.literal('hero'),
  variant: z.enum([
    'terminal-dev',
    'aurora-wave',
    'cyber-grid',
    'minimal-swiss',
    'bento-cover',
    'vim-split',
    'spotlight-glass',
    'arcade-crt',
    'rpg-card',
  ]),
  greeting: z.string().max(60),
  title: z.string().min(1).max(48),
  subtitle: z.string().max(90),
  taglines: z.array(z.string().max(80)).max(3),
  rolePills: z.array(z.string().max(28)).max(4),
  statusBadge: z.string().max(32),
  location: z.string().max(40),
  emblemId: z.string().max(60).optional(),
  emblemStyle: z.enum(EMBLEM_STYLES).optional(),
  emblemPalette: z.enum(EMBLEM_PALETTE_IDS).optional(),
  emblemVariant: z.enum(EMBLEM_VARIANTS).optional(),
  portrait: ditherPortraitSchema.optional(),
  pattern: z.enum(['auto', 'dots', 'grid', 'diagonal', 'none']).optional(),
  visualMode: z.enum(['auto', 'emblem', 'portrait', 'code-card', 'none']).optional(),
  visualPosition: z.enum(['right', 'left']).optional(),
  accentOverride: hexColorSchema.optional(),
  secondaryOverride: hexColorSchema.optional(),
  showGlow: z.boolean().optional(),
  showBorder: z.boolean().optional(),
  showAccentBar: z.boolean().optional(),
  windowTitle: z.string().max(48).optional(),
  yamlLines: z
    .array(
      z.object({
        key: z.string().min(1).max(24),
        value: z.string().max(64),
      }),
    )
    .max(18)
    .optional(),
})

export const typingBannerBlockSchema = baseBlockSchema.extend({
  type: z.literal('typing-banner'),
  lines: z.array(z.string().min(1).max(80)).min(1).max(4),
  speedSeconds: z.number().min(2).max(8).default(3.2),
  prefix: z.string().max(12).default(''),
  align: z.enum(['center', 'left']).default('center'),
  showCursor: z.boolean().default(true),
})

export const radarChartSchema = z.object({
  title: z.string().min(1).max(40),
  axes: z
    .array(
      z.object({
        label: z.string().min(1).max(24),
        value: z.number().min(0).max(100),
      }),
    )
    .min(5)
    .max(8),
})

export const skillRadarBlockSchema = baseBlockSchema.extend({
  type: z.literal('skill-radar'),
  mode: z.enum(['single', 'dual']).default('dual'),
  primary: radarChartSchema,
  secondary: radarChartSchema.optional(),
  caption: z.string().max(90).default(''),
})

export const emblemBlockSchema = baseBlockSchema.extend({
  type: z.literal('emblem'),
  emblemId: z.string().min(1).max(60),
  emblemStyle: z.enum(EMBLEM_STYLES).optional(),
  emblemPalette: z.enum(EMBLEM_PALETTE_IDS).optional(),
  emblemVariant: z.enum(EMBLEM_VARIANTS).optional(),
  caption: z.string().max(80),
  subcaption: z.string().max(100),
})

export const neofetchBlockSchema = baseBlockSchema.extend({
  type: z.literal('neofetch'),
  windowTitle: z.string().max(60),
  emblemId: z.string().max(60).optional(),
  emblemStyle: z.enum(EMBLEM_STYLES).optional(),
  emblemPalette: z.enum(EMBLEM_PALETTE_IDS).optional(),
  emblemVariant: z.enum(EMBLEM_VARIANTS).optional(),
  prompt: z.string().max(60),
  entries: z
    .array(
      z.object({
        key: z.string().min(1).max(20),
        value: z.string().max(72),
      }),
    )
    .min(1)
    .max(8),
})

export const codeCardBlockSchema = baseBlockSchema.extend({
  type: z.literal('code-card'),
  tabs: z.array(z.string().min(1).max(28)).min(1).max(3),
  language: z.enum(['ts', 'python', 'go', 'rust', 'json']),
  symbolName: z.string().min(1).max(32),
  vibeLabel: z.string().max(48),
  vibeValue: z.string().max(60),
  entries: z
    .array(
      z.object({
        key: z.string().min(1).max(24),
        value: z.string().max(72),
      }),
    )
    .min(1)
    .max(8),
})

export const questLogBlockSchema = baseBlockSchema.extend({
  type: z.literal('quest-log'),
  heading: z.string().max(48),
  seasonLabel: z.string().max(40),
  fields: z.object({
    class: z.string().max(52),
    mainQuest: z.string().max(64),
    sideQuest: z.string().max(64),
    focus: z.string().max(64),
  }),
  skills: z
    .array(
      z.object({
        label: z.string().min(1).max(28),
        percent: z.number().min(0).max(100),
      }),
    )
    .min(1)
    .max(4),
})

export const featuredProjectItemSchema = z.object({
  name: z.string().min(1).max(40),
  description: z.string().max(140),
  language: z.string().max(24),
  languageColor: hexColorSchema.optional(),
  stars: z.number().int().min(0).optional(),
  status: z.string().max(24).optional(),
  tags: z.array(z.string().max(18)).max(3),
  url: z.string().max(240),
})

export const featuredProjectsBlockSchema = baseBlockSchema.extend({
  type: z.literal('featured-projects'),
  source: z.enum(['manual', 'github-auto']),
  maxItems: z.number().int().min(2).max(4),
  items: z.array(featuredProjectItemSchema).max(4),
})

export const nowTimelineBlockSchema = baseBlockSchema.extend({
  type: z.literal('now-timeline'),
  mode: z.enum(['now-quote', 'timeline']),
  statusLabel: z.string().max(32),
  nowText: z.string().max(120),
  quote: z.string().max(140),
  quoteAuthor: z.string().max(48),
  milestones: z
    .array(
      z.object({
        period: z.string().max(20),
        role: z.string().max(44),
        org: z.string().max(40),
        summary: z.string().max(90),
      }),
    )
    .max(5),
})

export const dividerBlockSchema = baseBlockSchema.extend({
  type: z.literal('divider'),
  variant: z.enum([
    'pill-icon',
    'minimal-wave',
    'terminal-path',
    'animated-gradient',
    'cli-command',
  ]),
  label: z.string().max(48),
  icon: z.enum(DIVIDER_ICON_IDS),
})

export const techStackBlockSchema = baseBlockSchema.extend({
  type: z.literal('tech-stack'),
  style: z.enum(['glow-card', 'minimal-pill', 'compact-tile', 'yaml-tree']),
  layout: z.enum(['board', 'individual']),
  commandTitle: z.string().max(48).optional(),
  statusFooter: z.string().max(72).optional(),
  groups: z
    .array(
      z.object({
        title: z.string().min(1).max(44),
        icons: z.array(z.string().min(1).max(32)).max(20),
      }),
    )
    .min(1)
    .max(6),
})

export const githubStatsBlockSchema = baseBlockSchema.extend({
  type: z.literal('github-stats'),
  heading: z.string().max(48),
  showLanguages: z.boolean(),
})

export const streakSnakeBlockSchema = baseBlockSchema.extend({
  type: z.literal('streak-snake'),
  heading: z.string().max(48),
  showSnake: z.boolean(),
})

export const socialDockBlockSchema = baseBlockSchema.extend({
  type: z.literal('social-dock'),
  style: z.enum(['pill', 'icon-box', 'terminal-tag']),
  links: z
    .array(
      z.object({
        platform: z.enum(SOCIAL_PLATFORM_IDS),
        label: z.string().min(1).max(28),
        url: z.string().min(1).max(240),
      }),
    )
    .max(12),
  footerNote: z.string().max(140),
})

export const achievementItemSchema = z.object({
  title: z.string().min(1).max(32),
  subtitle: z.string().max(44),
  tier: z.enum(['platinum', 'gold', 'silver', 'bronze']),
  icon: z.enum(['trophy', 'star', 'flame', 'shield', 'code', 'crown']),
  progress: z.number().min(0).max(100),
})

export const achievementsBlockSchema = baseBlockSchema.extend({
  type: z.literal('achievements'),
  heading: z.string().max(48),
  style: z.enum(['trophy-grid', 'medal-row']).default('trophy-grid'),
  items: z.array(achievementItemSchema).min(2).max(6),
})

export const musicPlayerBlockSchema = baseBlockSchema.extend({
  type: z.literal('music-player'),
  deckStyle: z.enum(['cassette', 'vinyl', 'winamp']).default('cassette'),
  trackTitle: z.string().min(1).max(48),
  artist: z.string().max(44),
  album: z.string().max(44),
  bpmLabel: z.string().max(28),
  duration: z.string().max(12),
  elapsedPercent: z.number().min(0).max(100).default(64),
})

export const profileBlockSchema = z.discriminatedUnion('type', [
  heroBlockSchema,
  typingBannerBlockSchema,
  emblemBlockSchema,
  neofetchBlockSchema,
  codeCardBlockSchema,
  questLogBlockSchema,
  skillRadarBlockSchema,
  featuredProjectsBlockSchema,
  nowTimelineBlockSchema,
  achievementsBlockSchema,
  musicPlayerBlockSchema,
  dividerBlockSchema,
  techStackBlockSchema,
  githubStatsBlockSchema,
  streakSnakeBlockSchema,
  socialDockBlockSchema,
])

export const profileMetaSchema = z.object({
  username: z.string().max(39),
  displayName: z.string().max(60),
  assetsDir: safeAssetsDirSchema.default('assets'),
  readmePath: safeReadmePathSchema.default('README.md'),
})

export const profileConfigSchema = z
  .object({
    schemaVersion: z.literal(1),
    meta: profileMetaSchema,
    theme: themeConfigSchema,
    customEmblems: z.record(slugIdSchema, customEmblemSchema).default({}),
    blocks: z.array(profileBlockSchema),
  })
  .superRefine((config, ctx) => {
    const seen = new Set<string>()
    for (let i = 0; i < config.blocks.length; i++) {
      const id = config.blocks[i]?.id
      if (!id) continue
      if (seen.has(id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['blocks', i, 'id'],
          message: `Duplicate block id "${id}"`,
        })
      }
      seen.add(id)
    }
  })

export type EmblemStyle = (typeof EMBLEM_STYLES)[number]
export type EmblemPaletteId = (typeof EMBLEM_PALETTE_IDS)[number]
export type EmblemVariant = (typeof EMBLEM_VARIANTS)[number]
export type PortraitSize = (typeof PORTRAIT_SIZES)[number]
export type MorphLogoId = (typeof MORPH_LOGO_IDS)[number]
export type CustomMorphLogo = z.infer<typeof customMorphLogoSchema>
export type CustomEmblem = z.infer<typeof customEmblemSchema>
export type DitherPortrait = z.infer<typeof ditherPortraitSchema>
export type ThemeConfig = z.infer<typeof themeConfigSchema>
export type HeroBlock = z.infer<typeof heroBlockSchema>
export type TypingBannerBlock = z.infer<typeof typingBannerBlockSchema>
export type RadarChartConfig = z.infer<typeof radarChartSchema>
export type SkillRadarBlock = z.infer<typeof skillRadarBlockSchema>
export type EmblemBlock = z.infer<typeof emblemBlockSchema>
export type NeofetchBlock = z.infer<typeof neofetchBlockSchema>
export type CodeCardBlock = z.infer<typeof codeCardBlockSchema>
export type QuestLogBlock = z.infer<typeof questLogBlockSchema>
export type FeaturedProjectItem = z.infer<typeof featuredProjectItemSchema>
export type FeaturedProjectsBlock = z.infer<typeof featuredProjectsBlockSchema>
export type NowTimelineBlock = z.infer<typeof nowTimelineBlockSchema>
export type DividerBlock = z.infer<typeof dividerBlockSchema>
export type TechStackBlock = z.infer<typeof techStackBlockSchema>
export type GitHubStatsBlock = z.infer<typeof githubStatsBlockSchema>
export type StreakSnakeBlock = z.infer<typeof streakSnakeBlockSchema>
export type SocialDockBlock = z.infer<typeof socialDockBlockSchema>
export type AchievementItem = z.infer<typeof achievementItemSchema>
export type AchievementsBlock = z.infer<typeof achievementsBlockSchema>
export type MusicPlayerBlock = z.infer<typeof musicPlayerBlockSchema>
export type ProfileBlock = z.infer<typeof profileBlockSchema>
export type ProfileMeta = z.infer<typeof profileMetaSchema>
export type ProfileConfig = z.infer<typeof profileConfigSchema>

export function parseProfileConfig(input: unknown): ProfileConfig {
  return profileConfigSchema.parse(input)
}
