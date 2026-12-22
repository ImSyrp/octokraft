import fs from 'node:fs'
import path from 'node:path'
import {
  type GitHubMetricsSnapshot,
  type ProfileBlock,
  type ProfileConfig,
  renderBlockAssets,
  renderFeaturedProjectsReadmeSection,
  renderReadmeMarkdown,
  resolveTheme,
} from '@gps/core'

export interface ApplyUpdateOptions {
  config: ProfileConfig
  rootDir: string
  metrics: GitHubMetricsSnapshot
  calendarAvailable: boolean
  snakeDarkSvg?: string
  snakeLightSvg?: string
  regenerateAll: boolean
  updateReadme: boolean
}

export interface ApplyUpdateResult {
  written: string[]
  skipped: string[]
  warnings: string[]
}

function isDynamicBlock(block: ProfileBlock): boolean {
  return (
    block.type === 'github-stats' ||
    block.type === 'streak-snake' ||
    (block.type === 'featured-projects' && block.source === 'github-auto')
  )
}

function writeIfChanged(
  absPath: string,
  relLabel: string,
  content: string,
  result: ApplyUpdateResult,
): void {
  if (fs.existsSync(absPath)) {
    const prev = fs.readFileSync(absPath, 'utf8')
    if (prev === content) {
      result.skipped.push(relLabel)
      return
    }
  }
  fs.mkdirSync(path.dirname(absPath), { recursive: true })
  fs.writeFileSync(absPath, content, 'utf8')
  result.written.push(relLabel)
}

export function applyProfileUpdate(opts: ApplyUpdateOptions): ApplyUpdateResult {
  const result: ApplyUpdateResult = { written: [], skipped: [], warnings: [] }
  const theme = resolveTheme(opts.config.theme)
  const assetsDirRel = opts.config.meta.assetsDir.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '')
  const ctx = {
    theme,
    metrics: opts.metrics,
    customEmblems: opts.config.customEmblems,
    assetsDir: assetsDirRel,
    snakeDarkSvg: opts.snakeDarkSvg,
    snakeLightSvg: opts.snakeLightSvg,
  }

  const renderedBlocks = []
  const markerUpdates: Array<{ blockId: string; replacement: string }> = []

  for (const block of opts.config.blocks) {
    if (!block.enabled) continue
    const shouldWrite = opts.regenerateAll || isDynamicBlock(block)
    const assets = renderBlockAssets(block, ctx)
    renderedBlocks.push({ block, assets })

    if (!shouldWrite) continue

    if (block.type === 'streak-snake' && !opts.calendarAvailable) {
      const darkPath = path.join(opts.rootDir, assetsDirRel, `${block.id}-dark.svg`)
      const lightPath = path.join(opts.rootDir, assetsDirRel, `${block.id}-light.svg`)
      if (fs.existsSync(darkPath) || fs.existsSync(lightPath)) {
        // Keep the last valid streak SVG instead of overwriting with zeroes after API failure.
        result.warnings.push(
          `Skipped overwriting "${block.id}" because contribution calendar data was unavailable.`,
        )
        result.skipped.push(`${assetsDirRel}/${block.id}-dark.svg`)
        result.skipped.push(`${assetsDirRel}/${block.id}-light.svg`)
        continue
      }
    }

    for (const asset of assets) {
      const darkRel = `${assetsDirRel}/${asset.filenameBase}-dark.svg`
      const lightRel = `${assetsDirRel}/${asset.filenameBase}-light.svg`
      writeIfChanged(path.join(opts.rootDir, darkRel), darkRel, asset.dark, result)
      writeIfChanged(path.join(opts.rootDir, lightRel), lightRel, asset.light, result)
    }

    if (block.type === 'featured-projects' && block.source === 'github-auto') {
      markerUpdates.push({
        blockId: block.id,
        replacement: renderFeaturedProjectsReadmeSection(block.id, assetsDirRel, assets, true),
      })
    }
  }

  const readmeRel = opts.config.meta.readmePath
  const readmeAbs = path.join(opts.rootDir, readmeRel)
  if (opts.updateReadme) {
    const nextReadme = renderReadmeMarkdown(opts.config, renderedBlocks)
    writeIfChanged(readmeAbs, readmeRel, nextReadme, result)
    return result
  }

  if (markerUpdates.length > 0 && fs.existsSync(readmeAbs)) {
    let readmeContent = fs.readFileSync(readmeAbs, 'utf8')
    let touched = false
    for (const update of markerUpdates) {
      const startMarker = `<!-- gps:block:${update.blockId}:start -->`
      const endMarker = `<!-- gps:block:${update.blockId}:end -->`
      const startIdx = readmeContent.indexOf(startMarker)
      const endIdx = readmeContent.indexOf(endMarker)
      if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
        result.warnings.push(
          `Markers for "${update.blockId}" not found in ${readmeRel}; skipped link sync.`,
        )
        continue
      }
      readmeContent =
        readmeContent.slice(0, startIdx) +
        update.replacement +
        readmeContent.slice(endIdx + endMarker.length)
      touched = true
    }
    if (touched) {
      writeIfChanged(readmeAbs, readmeRel, readmeContent, result)
    }
  }

  return result
}
