import { runProfileAction } from './runner.js'

function readFlag(args: string[], flag: string): string | undefined {
  const idx = args.indexOf(flag)
  if (idx === -1) return undefined
  return args[idx + 1]
}

async function main(): Promise<void> {
  const args = process.argv.slice(2)
  const configPath = readFlag(args, '--config') || 'profile.config.json'
  const outDir = readFlag(args, '--out') || process.cwd()
  const usernameOverride = readFlag(args, '--username')
  const snakeDarkPath = readFlag(args, '--snake-dark')
  const snakeLightPath = readFlag(args, '--snake-light')
  const regenerateAll = args.includes('--regenerate-all')
  const updateReadme = args.includes('--update-readme')

  await runProfileAction({
    configPath,
    outDir,
    githubToken: process.env.GITHUB_TOKEN,
    usernameOverride,
    snakeDarkPath,
    snakeLightPath,
    regenerateAll,
    updateReadme,
    allowSampleMetrics: true,
  })
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err))
  process.exit(1)
})
