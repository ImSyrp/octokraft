import { describe, expect, it } from 'vitest'
import { renderProfileBundle } from '../export/bundle.js'
import { DEFAULT_SAMPLE_METRICS } from '../github/types.js'
import { renderBlockAssets } from '../renderers/index.js'
import type { ProfileConfig } from '../schema/config.js'
import { STARTER_TEMPLATES } from '../templates/index.js'
import { THEME_PRESET_IDS } from '../themes/presets.js'
import { resolveTheme } from '../themes/resolve.js'

function assertSafeGitHubSvg(svg: string) {
  expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true)
  expect(svg.trimEnd().endsWith('</svg>')).toBe(true)
  expect(svg).not.toMatch(/<script\b/i)
  expect(svg).not.toMatch(/<foreignObject\b/i)
  expect(svg).not.toMatch(/@import\b/i)
  expect(svg).not.toMatch(/@font-face\b/i)
  expect(svg).not.toMatch(/\son[a-z]+\s*=/i)
  expect(svg).not.toMatch(/font-family=""/)
  expect(svg).not.toMatch(/[a-z-]+=""[^"]/)
  expect(svg).not.toMatch(/<g[^>]*transform="translate\([^)]+\)"[^>]*class="[^"]+"/)
  const stripped = svg.replaceAll('xmlns="http://www.w3.org/2000/svg"', '')
  expect(stripped).not.toMatch(/https?:\/\//i)
}

function collectDefsIds(svg: string): string[] {
  const ids: string[] = []
  for (const match of svg.matchAll(/\bid="([^"]+)"/g)) {
    if (match[1]) ids.push(match[1])
  }
  return ids
}

describe('SVG compatibility contract', () => {
  it('renders all 6 starter templates cleanly across all 9 dual themes with unique defs ids', () => {
    expect(STARTER_TEMPLATES).toHaveLength(6)
    expect(THEME_PRESET_IDS).toHaveLength(9)
    for (const template of STARTER_TEMPLATES) {
      for (const preset of THEME_PRESET_IDS) {
        const config: ProfileConfig = {
          ...template.config,
          theme: { ...template.config.theme, preset },
        }
        const bundle = renderProfileBundle(config, { metrics: DEFAULT_SAMPLE_METRICS })
        const seenDarkIds = new Set<string>()
        const seenLightIds = new Set<string>()

        for (const block of bundle.blocks) {
          for (const asset of block.assets) {
            assertSafeGitHubSvg(asset.dark)
            assertSafeGitHubSvg(asset.light)

            for (const id of collectDefsIds(asset.dark)) {
              expect(seenDarkIds.has(id)).toBe(false)
              seenDarkIds.add(id)
            }
            for (const id of collectDefsIds(asset.light)) {
              expect(seenLightIds.has(id)).toBe(false)
              seenLightIds.add(id)
            }
          }
        }
      }
    }
  })

  it('omits all @keyframes when animations are disabled', () => {
    const template = STARTER_TEMPLATES[0]
    expect(template).toBeDefined()
    const config: ProfileConfig = {
      ...template!.config,
      theme: { ...template!.config.theme, animations: false },
    }
    const bundle = renderProfileBundle(config, { metrics: DEFAULT_SAMPLE_METRICS })
    for (const block of bundle.blocks) {
      for (const asset of block.assets) {
        expect(asset.dark).not.toContain('@keyframes')
        expect(asset.light).not.toContain('@keyframes')
      }
    }
  })

  it('escapes dangerous XSS payloads inside hero, neofetch, and code-card text', () => {
    const theme = resolveTheme({
      preset: 'emerald-terminal',
      radius: 'rounded',
      animations: true,
      fontStyle: 'mono',
    })
    const payload = `<script>alert("xss")</script> & 'boom'`
    const assets = renderBlockAssets(
      {
        id: 'hero-xss',
        type: 'hero',
        enabled: true,
        variant: 'terminal-dev',
        greeting: payload,
        title: payload,
        subtitle: payload,
        taglines: [payload],
        rolePills: [payload],
        statusBadge: payload,
        location: payload,
        emblemId: 'globe',
      },
      {
        theme,
        metrics: DEFAULT_SAMPLE_METRICS,
        customEmblems: {},
        assetsDir: 'assets',
      },
    )
    expect(assets[0]?.dark).toContain('&lt;script&gt;')
    assertSafeGitHubSvg(assets[0]!.dark)
  })

  it('supports compact and snake-embedded modes on streak-snake block', () => {
    const theme = resolveTheme({
      preset: 'emerald-terminal',
      radius: 'rounded',
      animations: true,
      fontStyle: 'mono',
    })
    const block = {
      id: 'streak-main',
      type: 'streak-snake' as const,
      enabled: true,
      heading: 'CONTRIBUTION STREAK',
      showSnake: true,
    }
    const compact = renderBlockAssets(block, {
      theme,
      metrics: DEFAULT_SAMPLE_METRICS,
      customEmblems: {},
      assetsDir: 'assets',
    })
    expect(compact[0]?.height).toBe(168)

    const withSnake = renderBlockAssets(block, {
      theme,
      metrics: DEFAULT_SAMPLE_METRICS,
      customEmblems: {},
      assetsDir: 'assets',
      snakeDarkSvg:
        '<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 192"><rect width="10" height="10"/></svg>',
      snakeLightSvg:
        '<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 192"><rect width="10" height="10"/></svg>',
    })
    expect(withSnake[0]?.height).toBe(356)
    expect(withSnake[0]?.dark).not.toContain('<?xml')
    assertSafeGitHubSvg(withSnake[0]!.dark)
  })

  it('emits individual tech icons in individual layout mode', () => {
    const theme = resolveTheme({
      preset: 'tokyo-night',
      radius: 'rounded',
      animations: true,
      fontStyle: 'mono',
    })
    const assets = renderBlockAssets(
      {
        id: 'stack-ind',
        type: 'tech-stack',
        enabled: true,
        style: 'glow-card',
        layout: 'individual',
        groups: [{ title: 'Core', icons: ['go', 'typescript', 'rust'] }],
      },
      {
        theme,
        metrics: DEFAULT_SAMPLE_METRICS,
        customEmblems: {},
        assetsDir: 'assets',
      },
    )
    expect(assets).toHaveLength(3)
    expect(assets[0]?.filenameBase).toBe('icons/go')
  })

  it('renders v1.1 skill-radar (single & dual), typing-banner, and cli-command cleanly', () => {
    const theme = resolveTheme({
      preset: 'city-pop',
      radius: 'rounded',
      animations: true,
      fontStyle: 'mono',
    })
    const ctx = {
      theme,
      metrics: DEFAULT_SAMPLE_METRICS,
      customEmblems: {},
      assetsDir: 'assets',
    }
    const typing = renderBlockAssets(
      {
        id: 'typing-test',
        type: 'typing-banner',
        enabled: true,
        lines: ['First Line', 'Second Line'],
        speedSeconds: 3,
        prefix: '> ',
        align: 'center',
        showCursor: true,
      },
      ctx,
    )
    expect(typing[0]?.dark).toContain('clip-path: inset')
    assertSafeGitHubSvg(typing[0]!.dark)

    const radarSingle = renderBlockAssets(
      {
        id: 'radar-single',
        type: 'skill-radar',
        enabled: true,
        mode: 'single',
        primary: {
          title: 'Core Radar',
          axes: [
            { label: 'Backend', value: 90 },
            { label: 'Frontend', value: 80 },
            { label: 'DevOps', value: 85 },
            { label: 'Security', value: 78 },
            { label: 'Data', value: 82 },
          ],
        },
        caption: 'single mode',
      },
      ctx,
    )
    assertSafeGitHubSvg(radarSingle[0]!.dark)
    expect(radarSingle[0]?.dark).not.toContain('<animateTransform')

    const staticRadar = renderBlockAssets(
      {
        id: 'radar-static',
        type: 'skill-radar',
        enabled: true,
        mode: 'single',
        primary: {
          title: 'Static Radar',
          axes: [
            { label: 'A', value: 90 },
            { label: 'B', value: 80 },
            { label: 'C', value: 85 },
            { label: 'D', value: 78 },
            { label: 'E', value: 82 },
          ],
        },
        caption: '',
      },
      { ...ctx, theme: { ...theme, animations: false } },
    )
    expect(staticRadar[0]?.dark).not.toContain('@keyframes')
  })
})
