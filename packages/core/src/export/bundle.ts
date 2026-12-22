import { DEFAULT_SAMPLE_METRICS, type GitHubMetricsSnapshot } from '../github/types.js'
import { renderBlockAssets } from '../renderers/index.js'
import type { ProfileConfig } from '../schema/config.js'
import { resolveTheme } from '../themes/resolve.js'
import { type RenderedBlockResult, renderReadmeMarkdown } from './readme.js'
import { renderWorkflowYaml } from './workflow.js'

export interface RenderBundleOptions {
  metrics?: GitHubMetricsSnapshot
  snakeDarkSvg?: string
  snakeLightSvg?: string
}

export interface ProfileBundleResult {
  files: Record<string, string>
  readme: string
  workflow: string | null
  blocks: RenderedBlockResult[]
}

export function renderProfileBundle(
  config: ProfileConfig,
  options: RenderBundleOptions = {},
): ProfileBundleResult {
  const theme = resolveTheme(config.theme)
  const metrics = options.metrics ?? {
    ...DEFAULT_SAMPLE_METRICS,
    username: config.meta.username || DEFAULT_SAMPLE_METRICS.username,
  }
  const assetsDir = config.meta.assetsDir.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '')

  const ctx = {
    theme,
    metrics,
    customEmblems: config.customEmblems,
    assetsDir,
    snakeDarkSvg: options.snakeDarkSvg,
    snakeLightSvg: options.snakeLightSvg,
  }

  const blocks: RenderedBlockResult[] = []
  const files: Record<string, string> = {}

  for (const block of config.blocks) {
    if (!block.enabled) continue
    const assets = renderBlockAssets(block, ctx)
    blocks.push({ block, assets })
    for (const asset of assets) {
      files[`${assetsDir}/${asset.filenameBase}-dark.svg`] = asset.dark
      files[`${assetsDir}/${asset.filenameBase}-light.svg`] = asset.light
    }
  }

  const readme = renderReadmeMarkdown(config, blocks)
  const workflow = renderWorkflowYaml(config)

  files[config.meta.readmePath] = readme
  files['profile.config.json'] = `${JSON.stringify(config, null, 2)}\n`
  if (workflow) {
    files['.github/workflows/update-profile.yml'] = workflow
  }

  return { files, readme, workflow, blocks }
}
