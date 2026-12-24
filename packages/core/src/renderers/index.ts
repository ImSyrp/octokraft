import type { ProfileBlock } from '../schema/config.js'
import { renderAchievements } from './achievements.js'
import { renderCodeCard } from './code-card.js'
import { renderDivider } from './divider.js'
import { renderEmblemBlock } from './emblem.js'
import { renderFeaturedProjects } from './featured-projects.js'
import { renderGitHubStats } from './github-stats.js'
import { renderHero } from './hero.js'
import { renderMusicPlayer } from './music-player.js'
import { renderNeofetch } from './neofetch.js'
import { renderNowTimeline } from './now-timeline.js'
import { renderQuestLog } from './quest-log.js'
import { renderSkillRadar } from './skill-radar.js'
import { renderSocialDock } from './social-dock.js'
import { renderStreakSnake } from './streak-snake.js'
import { renderTechStack } from './tech-stack.js'
import type { RenderContext, RenderedAsset } from './types.js'
import { renderTypingBanner } from './typing-banner.js'

export type { RenderContext, RenderedAsset }

export function renderBlockAssets(block: ProfileBlock, ctx: RenderContext): RenderedAsset[] {
  switch (block.type) {
    case 'hero':
      return renderHero(block, ctx)
    case 'typing-banner':
      return renderTypingBanner(block, ctx)
    case 'emblem':
      return renderEmblemBlock(block, ctx)
    case 'neofetch':
      return renderNeofetch(block, ctx)
    case 'code-card':
      return renderCodeCard(block, ctx)
    case 'quest-log':
      return renderQuestLog(block, ctx)
    case 'skill-radar':
      return renderSkillRadar(block, ctx)
    case 'featured-projects':
      return renderFeaturedProjects(block, ctx)
    case 'now-timeline':
      return renderNowTimeline(block, ctx)
    case 'achievements':
      return renderAchievements(block, ctx)
    case 'music-player':
      return renderMusicPlayer(block, ctx)
    case 'divider':
      return renderDivider(block, ctx)
    case 'tech-stack':
      return renderTechStack(block, ctx)
    case 'github-stats':
      return renderGitHubStats(block, ctx)
    case 'streak-snake':
      return renderStreakSnake(block, ctx)
    case 'social-dock':
      return renderSocialDock(block, ctx)
  }
}
