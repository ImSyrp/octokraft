import fs from 'node:fs'
import path from 'node:path'
import { DEFAULT_SAMPLE_METRICS, hasDynamicBlocks, parseProfileConfig } from '@gps/core'
import { fetchGitHubMetrics } from './github-client.js'
import { applyProfileUpdate } from './writer.js'

export interface RunnerOptions {
  configPath: string
  outDir: string
  githubToken?: string
  usernameOverride?: string
  snakeDarkPath?: string
  snakeLightPath?: string
  regenerateAll: boolean
  updateReadme: boolean
  allowSampleMetrics?: boolean
}

function readOptionalFile(filePath: string | undefined, baseDir: string): string | undefined {
  if (!filePath?.trim()) return undefined
  const resolved = path.isAbsolute(filePath) ? filePath : path.resolve(baseDir, filePath)
  if (!fs.existsSync(resolved)) return undefined
  return fs.readFileSync(resolved, 'utf8')
}

export async function runProfileAction(opts: RunnerOptions): Promise<void> {
  const absConfig = path.resolve(opts.configPath)
  if (!fs.existsSync(absConfig)) {
    throw new Error(`Config file not found: ${absConfig}`)
  }

  const raw = JSON.parse(fs.readFileSync(absConfig, 'utf8')) as unknown
  const config = parseProfileConfig(raw)
  const username = opts.usernameOverride?.trim() || config.meta.username.trim()

  const snakeDarkSvg = readOptionalFile(opts.snakeDarkPath, opts.outDir)
  const snakeLightSvg = readOptionalFile(opts.snakeLightPath, opts.outDir)

  let metrics = {
    ...DEFAULT_SAMPLE_METRICS,
    username: username || DEFAULT_SAMPLE_METRICS.username,
  }
  let calendarAvailable = false
  const warnings: string[] = []

  if (hasDynamicBlocks(config) && username) {
    try {
      const fetched = await fetchGitHubMetrics(username, opts.githubToken)
      metrics = fetched.metrics
      calendarAvailable = fetched.calendarAvailable
      warnings.push(...fetched.warnings)
      console.log(`Fetched GitHub metrics for @${username} via ${fetched.source}.`)
    } catch (err) {
      if (!opts.allowSampleMetrics) throw err
      warnings.push(
        `GitHub fetch failed (${err instanceof Error ? err.message : String(err)}); using sample metrics.`,
      )
    }
  } else if (opts.allowSampleMetrics) {
    calendarAvailable = true
  }

  const result = applyProfileUpdate({
    config,
    rootDir: opts.outDir,
    metrics,
    calendarAvailable,
    snakeDarkSvg,
    snakeLightSvg,
    regenerateAll: opts.regenerateAll,
    updateReadme: opts.updateReadme,
  })

  for (const warning of [...warnings, ...result.warnings]) {
    console.warn(`::warning::${warning}`)
  }

  console.log(
    `GitHub Profile Studio complete: ${result.written.length} written, ${result.skipped.length} unchanged.`,
  )
}
