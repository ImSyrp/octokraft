export {
  BUILTIN_EMBLEM_IDS,
  type BuiltinEmblemId,
  renderCustomPixelEmblem,
  renderEmblemGroup,
} from './emblems/index.js'
export {
  type ProfileBundleResult,
  type RenderBundleOptions,
  renderProfileBundle,
} from './export/bundle.js'
export {
  type RenderedBlockResult,
  renderFeaturedProjectsReadmeSection,
  renderReadmeMarkdown,
} from './export/readme.js'
export { hasDynamicBlocks, needsSnakeGeneration, renderWorkflowYaml } from './export/workflow.js'
export {
  type GraphqlRepoNode,
  type GraphqlUserData,
  mapGraphqlToMetrics,
  mapRestToMetrics,
  type RestGitHubRepo,
  type RestGitHubUser,
} from './github/mappers.js'
export { type ContributionDay, computeStreakFromCalendar } from './github/streak.js'
export {
  DEFAULT_SAMPLE_METRICS,
  type FeaturedRepoSnapshot,
  type GitHubMetricsSnapshot,
  getLanguageColor,
  LANGUAGE_COLORS,
  type LanguageShare,
  type StreakStats,
} from './github/types.js'
export {
  DIVIDER_ICON_IDS,
  type DividerIconId,
  getDividerIconSvg,
  getSocialIcon,
  getTechIcon,
  SOCIAL_ICON_LIST,
  SOCIAL_PLATFORM_IDS,
  type SocialIconDef,
  type SocialPlatformId,
  searchTechIcons,
  TECH_CATEGORIES,
  TECH_ICONS,
  type TechCategory,
  type TechIconDef,
} from './icons/index.js'
export {
  type RenderContext,
  type RenderedAsset,
  renderBlockAssets,
} from './renderers/index.js'
export {
  type CodeCardBlock,
  type CustomEmblem,
  codeCardBlockSchema,
  customEmblemSchema,
  type DividerBlock,
  dividerBlockSchema,
  type EmblemBlock,
  emblemBlockSchema,
  type FeaturedProjectItem,
  type FeaturedProjectsBlock,
  featuredProjectItemSchema,
  featuredProjectsBlockSchema,
  type GitHubStatsBlock,
  githubStatsBlockSchema,
  type HeroBlock,
  heroBlockSchema,
  type NeofetchBlock,
  type NowTimelineBlock,
  neofetchBlockSchema,
  nowTimelineBlockSchema,
  type ProfileBlock,
  type ProfileConfig,
  type ProfileMeta,
  parseProfileConfig,
  profileBlockSchema,
  profileConfigSchema,
  profileMetaSchema,
  type QuestLogBlock,
  questLogBlockSchema,
  type SocialDockBlock,
  type StreakSnakeBlock,
  socialDockBlockSchema,
  streakSnakeBlockSchema,
  type TechStackBlock,
  type ThemeConfig,
  techStackBlockSchema,
  themeConfigSchema,
} from './schema/config.js'
export {
  defsId,
  escapeXml,
  FONT_MONO,
  FONT_SANS,
  formatCompactNumber,
  sanitizeUrl,
  svgDoc,
  type ThemeMode,
  truncateText,
  wrapLines,
} from './svg/primitives.js'
export {
  cloneConfig,
  getStarterTemplate,
  STARTER_TEMPLATES,
  type StarterTemplate,
} from './templates/index.js'
export {
  type SyntaxTokens,
  THEME_PRESET_IDS,
  THEME_PRESETS,
  type ThemeModeTokens,
  type ThemePresetDefinition,
  type ThemePresetId,
} from './themes/presets.js'
export { type ResolvedTheme, relativeLuminance, resolveTheme } from './themes/resolve.js'
