import type { ProfileConfig } from '../schema/config.js'

export function hasDynamicBlocks(config: ProfileConfig): boolean {
  return config.blocks.some(
    (b) =>
      b.enabled &&
      (b.type === 'github-stats' ||
        b.type === 'streak-snake' ||
        (b.type === 'featured-projects' && b.source === 'github-auto')),
  )
}

export function needsSnakeGeneration(config: ProfileConfig): boolean {
  return config.blocks.some((b) => b.enabled && b.type === 'streak-snake' && b.showSnake)
}

export function renderWorkflowYaml(config: ProfileConfig): string | null {
  if (!hasDynamicBlocks(config)) return null

  const assetsDir = config.meta.assetsDir.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '')
  const includeSnake = needsSnakeGeneration(config)
  const username = config.meta.username.trim() || '${{ github.repository_owner }}'

  const snakeStep = includeSnake
    ? `
      - name: Generate Contribution Snake (Dark & Light)
        uses: Platane/snk/svg-only@v3
        with:
          github_user_name: ${username}
          outputs: |
            ${assetsDir}/snake-light.svg?palette=github-light&color_snake=%2315803d&color_dots=%23ebedf0,%23dcfce7,%2386efac,%2322c55e,%2315803d
            ${assetsDir}/snake-dark.svg?palette=github-dark&color_snake=%234ade80&color_dots=%23161b22,%2314532d,%23166534,%2322c55e,%234ade80
`
    : ''

  const snakeInputs = includeSnake
    ? `          snake_dark_path: ${assetsDir}/snake-dark.svg
          snake_light_path: ${assetsDir}/snake-light.svg
`
    : ''

  return `name: Update GitHub Profile

on:
  schedule:
    - cron: "0 6 * * *"
  workflow_dispatch:

permissions:
  contents: write

jobs:
  update-profile:
    name: Refresh Dynamic Profile SVGs
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4
${snakeStep}
      - name: Refresh GitHub Profile Studio SVGs
        uses: ImSyrp/github-profile-studio@v1
        with:
          config_path: profile.config.json
          github_token: \${{ secrets.GITHUB_TOKEN }}
${snakeInputs}
      - name: Commit & push updated assets
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add ${assetsDir}/ ${config.meta.readmePath}
          if git diff --cached --quiet; then
            echo "No profile updates to commit."
          else
            git commit -m "chore(profile): refresh dynamic SVGs [skip ci]"
            git push
          fi
`
}
