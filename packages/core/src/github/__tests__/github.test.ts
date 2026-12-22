import { describe, expect, it } from 'vitest'
import { mapGraphqlToMetrics, mapRestToMetrics } from '../mappers.js'
import { computeStreakFromCalendar } from '../streak.js'

describe('computeStreakFromCalendar', () => {
  it('returns zeroes for an empty calendar', () => {
    expect(computeStreakFromCalendar([], '2026-12-21')).toEqual({
      totalContributions: 0,
      firstContribution: '',
      currentStreak: 0,
      currentStart: '',
      currentEnd: '',
      longestStreak: 0,
      longestStart: '',
      longestEnd: '',
    })
  })

  it('continues current streak using utc today grace window when today has zero commits', () => {
    const days = [
      { date: '2026-12-18', count: 2 },
      { date: '2026-12-19', count: 5 },
      { date: '2026-12-20', count: 1 },
      { date: '2026-12-21', count: 0 },
    ]
    const result = computeStreakFromCalendar(days, '2026-12-21')
    expect(result.currentStreak).toBe(3)
    expect(result.currentStart).toBe('2026-12-18')
    expect(result.currentEnd).toBe('2026-12-20')
    expect(result.longestStreak).toBe(3)
    expect(result.totalContributions).toBe(8)
  })

  it('breaks current streak when both today and yesterday are zero', () => {
    const days = [
      { date: '2024-02-27', count: 1 },
      { date: '2024-02-28', count: 3 },
      { date: '2024-02-29', count: 2 },
      { date: '2024-03-01', count: 1 },
      { date: '2026-12-20', count: 0 },
      { date: '2026-12-21', count: 0 },
    ]
    const result = computeStreakFromCalendar(days, '2026-12-21')
    expect(result.currentStreak).toBe(0)
    expect(result.longestStreak).toBe(4)
    expect(result.longestStart).toBe('2024-02-27')
    expect(result.longestEnd).toBe('2024-03-01')
  })
})

describe('github mappers', () => {
  it('maps REST user and repos weighting languages by repo count', () => {
    const metrics = mapRestToMetrics({ login: 'ImSyrp', public_repos: 12, followers: 40 }, [
      {
        name: 'alpha',
        description: 'Alpha tool',
        language: 'TypeScript',
        stargazers_count: 15,
        fork: false,
        html_url: 'https://github.com/ImSyrp/alpha',
        topics: ['cli'],
      },
      {
        name: 'beta',
        description: 'Beta app',
        language: 'TypeScript',
        stargazers_count: 10,
        fork: false,
        html_url: 'https://github.com/ImSyrp/beta',
        topics: [],
      },
      {
        name: 'gamma',
        description: 'Gamma svc',
        language: 'Go',
        stargazers_count: 5,
        fork: false,
        html_url: 'https://github.com/ImSyrp/gamma',
        topics: [],
      },
      {
        name: 'forked',
        description: 'Ignored fork',
        language: 'Rust',
        stargazers_count: 999,
        fork: true,
        html_url: 'https://github.com/ImSyrp/forked',
        topics: [],
      },
    ])
    expect(metrics.totalStars).toBe(30)
    expect(metrics.topLanguages[0]?.name).toBe('TypeScript')
    expect(metrics.topLanguages[0]?.pct).toBe(67)
    expect(metrics.languageWeightMode).toBe('repos')
    expect(metrics.featuredRepos[0]?.name).toBe('alpha')
  })

  it('maps GraphQL payload weighting languages by bytes and preferring pinned repos', () => {
    const metrics = mapGraphqlToMetrics(
      {
        login: 'ImSyrp',
        followers: { totalCount: 50 },
        repositories: {
          totalCount: 2,
          nodes: [
            {
              name: 'big-ts',
              description: 'Large TS repo',
              stargazerCount: 20,
              url: 'https://github.com/ImSyrp/big-ts',
              primaryLanguage: { name: 'TypeScript', color: '#3178C6' },
              languages: {
                edges: [
                  { size: 9000, node: { name: 'TypeScript', color: '#3178C6' } },
                  { size: 1000, node: { name: 'CSS', color: '#1572B6' } },
                ],
              },
              repositoryTopics: { nodes: [{ topic: { name: 'svg' } }] },
            },
          ],
        },
        pinnedItems: {
          nodes: [
            {
              name: 'pinned-one',
              description: 'Pinned showcase',
              stargazerCount: 8,
              url: 'https://github.com/ImSyrp/pinned-one',
              primaryLanguage: { name: 'Go', color: '#00ADD8' },
              repositoryTopics: { nodes: [{ topic: { name: 'systems' } }] },
            },
          ],
        },
        contributionsCollection: {
          contributionCalendar: {
            totalContributions: 120,
            weeks: [
              {
                contributionDays: [
                  { date: '2026-12-20', contributionCount: 4 },
                  { date: '2026-12-21', contributionCount: 2 },
                ],
              },
            ],
          },
        },
      },
      '2026-12-21',
    )
    expect(metrics.languageWeightMode).toBe('bytes')
    expect(metrics.topLanguages[0]).toMatchObject({ name: 'TypeScript', pct: 90 })
    expect(metrics.featuredRepos[0]?.name).toBe('pinned-one')
    expect(metrics.totalContributions).toBe(120)
    expect(metrics.streak.currentStreak).toBe(2)
  })
})
