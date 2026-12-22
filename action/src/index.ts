import { runProfileAction } from './runner.js'

function parseBool(value: string | undefined): boolean {
  return value?.trim().toLowerCase() === 'true'
}

async function main(): Promise<void> {
  const configPath = process.env.INPUT_CONFIG_PATH?.trim() || 'profile.config.json'
  const outDir = process.cwd()
  const githubToken = process.env.INPUT_GITHUB_TOKEN || process.env.GITHUB_TOKEN
  const usernameOverride = process.env.INPUT_USERNAME || process.env.GITHUB_REPOSITORY_OWNER

  await runProfileAction({
    configPath,
    outDir,
    githubToken,
    usernameOverride,
    snakeDarkPath: process.env.INPUT_SNAKE_DARK_PATH,
    snakeLightPath: process.env.INPUT_SNAKE_LIGHT_PATH,
    regenerateAll: parseBool(process.env.INPUT_REGENERATE_ALL),
    updateReadme: parseBool(process.env.INPUT_UPDATE_README),
  })
}

main().catch((err) => {
  console.error(`::error::${err instanceof Error ? err.message : String(err)}`)
  process.exit(1)
})
