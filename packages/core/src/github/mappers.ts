import { computeStreakFromCalendar } from './streak.js'
import {
  type FeaturedRepoSnapshot,
  type GitHubMetricsSnapshot,
  getLanguageColor,
  type LanguageShare,
} from './types.js'

export interface RestGitHubUser {
  login: string
  name?: string | null
  public_repos?: number
  followers?: number
}

export interface RestGitHubRepo {
  name: string
  description?: string | null
  language?: string | null
  stargazers_count?: number
  fork?: boolean
  archived?: boolean
  html_url?: string
  topics?: string[]
}

export interface GraphqlRepoNode {
  name: string
  description?: string | null
  stargazerCount?: number
  url?: string
  primaryLanguage?: { name: string; color?: string | null } | null
  languages?: {
    edges?: Array<{
      size: number
      node: { name: string; color?: string | null }
    }>
  }
  repositoryTopics?: {
    nodes?: Array<{ topic: { name: string } }>
  }
}

export interface GraphqlUserData {
  login: string
  name?: string | null
  followers?: { totalCount: number }
  repositories?: {
    totalCount: number
    nodes?: GraphqlRepoNode[]
  }
  pinnedItems?: {
    nodes?: GraphqlRepoNode[]
  }
  contributionsCollection?: {
    contributionCalendar?: {
      totalContributions: number
      weeks?: Array<{
        contributionDays?: Array<{
          date: string
          contributionCount: number
        }>
      }>
    }
  }
}

function normalizeLanguageShares(
  weights: Map<string, { value: number; color: string }>,
): LanguageShare[] {
  const entries = [...weights.entries()]
    .filter(([, meta]) => meta.value > 0)
    .sort((a, b) => b[1].value - a[1].value)
    .slice(0, 6)

  const total = entries.reduce((sum, [, meta]) => sum + meta.value, 0)
  if (total <= 0) return []

  const shares = entries.map(([name, meta]) => ({
    name,
    color: meta.color,
    pct: Math.max(1, Math.round((meta.value / total) * 100)),
  }))

  const sumPct = shares.reduce((sum, item) => sum + item.pct, 0)
  if (shares.length > 0 && sumPct !== 100) {
    const first = shares[0]
    if (first) {
      first.pct = Math.max(1, first.pct + (100 - sumPct))
    }
  }

  return shares
}

function mapGqlRepo(node: GraphqlRepoNode): FeaturedRepoSnapshot {
  const langName = node.primaryLanguage?.name ?? ''
  return {
    name: node.name,
    description: node.description?.trim() ?? '',
    language: langName,
    languageColor: getLanguageColor(langName, node.primaryLanguage?.color),
    stars: node.stargazerCount ?? 0,
    url: node.url ?? '',
    tags: (node.repositoryTopics?.nodes ?? []).map((t) => t.topic.name).slice(0, 3),
  }
}

export function mapRestToMetrics(
  user: RestGitHubUser,
  repos: RestGitHubRepo[],
): GitHubMetricsSnapshot {
  const ownRepos = repos.filter((r) => !r.fork)
  const totalStars = ownRepos.reduce((sum, r) => sum + (r.stargazers_count ?? 0), 0)

  const langWeights = new Map<string, { value: number; color: string }>()
  for (const repo of ownRepos) {
    if (!repo.language) continue
    const prev = langWeights.get(repo.language)
    langWeights.set(repo.language, {
      value: (prev?.value ?? 0) + 1,
      color: prev?.color ?? getLanguageColor(repo.language),
    })
  }

  const featuredRepos: FeaturedRepoSnapshot[] = [...ownRepos]
    .sort((a, b) => (b.stargazers_count ?? 0) - (a.stargazers_count ?? 0))
    .slice(0, 4)
    .map((repo) => ({
      name: repo.name,
      description: repo.description?.trim() ?? '',
      language: repo.language ?? '',
      languageColor: getLanguageColor(repo.language ?? ''),
      stars: repo.stargazers_count ?? 0,
      url: repo.html_url ?? '',
      tags: (repo.topics ?? []).slice(0, 3),
    }))

  return {
    username: user.login,
    publicRepos: user.public_repos ?? ownRepos.length,
    totalStars,
    followers: user.followers ?? 0,
    totalContributions: 0,
    languageWeightMode: 'repos',
    topLanguages: normalizeLanguageShares(langWeights),
    streak: {
      totalContributions: 0,
      firstContribution: '',
      currentStreak: 0,
      currentStart: '',
      currentEnd: '',
      longestStreak: 0,
      longestStart: '',
      longestEnd: '',
    },
    featuredRepos,
  }
}

export function mapGraphqlToMetrics(
  data: GraphqlUserData,
  todayIsoUtc = new Date().toISOString().slice(0, 10),
): GitHubMetricsSnapshot {
  const repos = data.repositories?.nodes ?? []
  const totalStars = repos.reduce((sum, r) => sum + (r.stargazerCount ?? 0), 0)

  const langWeights = new Map<string, { value: number; color: string }>()
  for (const repo of repos) {
    for (const edge of repo.languages?.edges ?? []) {
      const name = edge.node.name
      if (!name || edge.size <= 0) continue
      const prev = langWeights.get(name)
      langWeights.set(name, {
        value: (prev?.value ?? 0) + edge.size,
        color: prev?.color ?? getLanguageColor(name, edge.node.color),
      })
    }
  }

  const calendarDays = (data.contributionsCollection?.contributionCalendar?.weeks ?? []).flatMap(
    (week) =>
      (week.contributionDays ?? []).map((day) => ({
        date: day.date,
        count: day.contributionCount,
      })),
  )

  const streak = computeStreakFromCalendar(calendarDays, todayIsoUtc)
  const totalContributions =
    data.contributionsCollection?.contributionCalendar?.totalContributions ??
    streak.totalContributions

  const pinned = (data.pinnedItems?.nodes ?? []).filter((n) => Boolean(n?.name))
  const featuredSource = pinned.length > 0 ? pinned : repos
  const featuredRepos = featuredSource.slice(0, 4).map(mapGqlRepo)

  return {
    username: data.login,
    publicRepos: data.repositories?.totalCount ?? repos.length,
    totalStars,
    followers: data.followers?.totalCount ?? 0,
    totalContributions,
    languageWeightMode: 'bytes',
    topLanguages: normalizeLanguageShares(langWeights),
    streak: {
      ...streak,
      totalContributions,
    },
    featuredRepos,
  }
}
