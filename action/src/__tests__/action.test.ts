import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { DEFAULT_SAMPLE_METRICS, type ProfileConfig, STARTER_TEMPLATES } from '@gps/core'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchGitHubMetrics } from '../github-client.js'
import { applyProfileUpdate } from '../writer.js'

const tempDirs: string[] = []

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gps-action-test-'))
  tempDirs.push(dir)
  return dir
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()
    if (dir) fs.rmSync(dir, { recursive: true, force: true })
  }
})

describe('fetchGitHubMetrics', () => {
  it('uses GraphQL single query when token succeeds', async () => {
    const mockFetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: {
          user: {
            login: 'ImSyrp',
            followers: { totalCount: 42 },
            repositories: {
              totalCount: 3,
              nodes: [
                {
                  name: 'studio',
                  description: 'SVG Studio',
                  stargazerCount: 100,
                  url: 'https://github.com/ImSyrp/studio',
                  primaryLanguage: { name: 'TypeScript', color: '#3178C6' },
                  languages: {
                    edges: [{ size: 5000, node: { name: 'TypeScript', color: '#3178C6' } }],
                  },
                  repositoryTopics: { nodes: [{ topic: { name: 'svg' } }] },
                },
              ],
            },
            pinnedItems: { nodes: [] },
            contributionsCollection: {
              contributionCalendar: {
                totalContributions: 88,
                weeks: [
                  {
                    contributionDays: [{ date: '2026-12-21', contributionCount: 4 }],
                  },
                ],
              },
            },
          },
        },
      }),
    })

    const res = await fetchGitHubMetrics('ImSyrp', 'tok_123', mockFetch as unknown as typeof fetch)
    expect(res.source).toBe('graphql')
    expect(res.calendarAvailable).toBe(true)
    expect(res.metrics.totalContributions).toBe(88)
    expect(mockFetch).toHaveBeenCalledTimes(1)
  })

  it('falls back gracefully to REST when GraphQL fails', async () => {
    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 500, text: async () => 'boom' })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ login: 'ImSyrp', public_repos: 10, followers: 12 }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [
          {
            name: 'demo',
            description: 'Demo',
            language: 'Go',
            stargazers_count: 5,
            fork: false,
            html_url: 'https://github.com/ImSyrp/demo',
            topics: [],
          },
        ],
      })

    const res = await fetchGitHubMetrics('ImSyrp', 'tok_123', mockFetch as unknown as typeof fetch)
    expect(res.source).toBe('rest')
    expect(res.calendarAvailable).toBe(false)
    expect(res.metrics.totalStars).toBe(5)
  })
})

describe('applyProfileUpdate', () => {
  it('writes only dynamic blocks when regenerateAll is false and preserves existing streak on calendar failure', () => {
    const dir = makeTempDir()
    const assetsDir = path.join(dir, 'assets')
    fs.mkdirSync(assetsDir, { recursive: true })
    const existingStreak = path.join(assetsDir, 'streak-main-dark.svg')
    fs.writeFileSync(existingStreak, '<svg>KEEP-ME</svg>', 'utf8')

    const config: ProfileConfig = STARTER_TEMPLATES[0]!.config
    const result = applyProfileUpdate({
      config,
      rootDir: dir,
      metrics: DEFAULT_SAMPLE_METRICS,
      calendarAvailable: false,
      regenerateAll: false,
      updateReadme: false,
    })

    expect(fs.existsSync(path.join(assetsDir, 'stats-main-dark.svg'))).toBe(true)
    expect(fs.existsSync(path.join(assetsDir, 'hero-main-dark.svg'))).toBe(false)
    expect(fs.readFileSync(existingStreak, 'utf8')).toBe('<svg>KEEP-ME</svg>')
    expect(result.warnings.some((w) => w.includes('streak-main'))).toBe(true)
  })

  it('updates only marker-scoped github-auto README block when updateReadme is false', () => {
    const dir = makeTempDir()
    const base = STARTER_TEMPLATES[1]!.config
    const config: ProfileConfig = {
      ...base,
      blocks: base.blocks.map((b) =>
        b.type === 'featured-projects' ? { ...b, source: 'github-auto' as const } : b,
      ),
    }
    const readmePath = path.join(dir, 'README.md')
    fs.writeFileSync(
      readmePath,
      '# My Custom Intro\n\n<!-- gps:block:projects-main:start -->\nOLD\n<!-- gps:block:projects-main:end -->\n\n# Footer\n',
      'utf8',
    )

    applyProfileUpdate({
      config,
      rootDir: dir,
      metrics: DEFAULT_SAMPLE_METRICS,
      calendarAvailable: true,
      regenerateAll: false,
      updateReadme: false,
    })

    const next = fs.readFileSync(readmePath, 'utf8')
    expect(next).toContain('# My Custom Intro')
    expect(next).toContain('# Footer')
    expect(next).not.toContain('\nOLD\n')
    expect(next).toContain('github-profile-studio')
  })

  it('is byte-identical idempotent on repeated runs', () => {
    const dir = makeTempDir()
    const config: ProfileConfig = STARTER_TEMPLATES[0]!.config
    const first = applyProfileUpdate({
      config,
      rootDir: dir,
      metrics: DEFAULT_SAMPLE_METRICS,
      calendarAvailable: true,
      regenerateAll: true,
      updateReadme: true,
    })
    expect(first.written.length).toBeGreaterThan(0)

    const second = applyProfileUpdate({
      config,
      rootDir: dir,
      metrics: DEFAULT_SAMPLE_METRICS,
      calendarAvailable: true,
      regenerateAll: true,
      updateReadme: true,
    })
    expect(second.written).toHaveLength(0)
    expect(second.skipped.length).toBeGreaterThan(0)
  })
})
