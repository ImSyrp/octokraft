import {
  type GitHubMetricsSnapshot,
  mapRestToMetrics,
  type RestGitHubRepo,
  type RestGitHubUser,
} from '@gps/core'

const CACHE_TTL_MS = 15 * 60 * 1000

interface CachedGitHubImport {
  fetchedAt: number
  displayName: string
  metrics: GitHubMetricsSnapshot
}

export interface GitHubImportResult {
  displayName: string
  metrics: GitHubMetricsSnapshot
  fromCache: boolean
}

function cacheKey(username: string): string {
  return `gps:gh-cache:${username.toLowerCase()}`
}

export async function importGitHubProfile(rawUsername: string): Promise<GitHubImportResult> {
  const username = rawUsername.trim().replace(/^@/, '')
  if (!username || !/^[a-zA-Z0-9-]+$/.test(username)) {
    throw new Error('Enter a valid GitHub username (letters, numbers, or hyphens).')
  }

  try {
    const raw = sessionStorage.getItem(cacheKey(username))
    if (raw) {
      const parsed = JSON.parse(raw) as CachedGitHubImport
      if (Date.now() - parsed.fetchedAt < CACHE_TTL_MS && parsed.metrics?.username) {
        return { displayName: parsed.displayName, metrics: parsed.metrics, fromCache: true }
      }
    }
  } catch {
    // Ignore storage read errors in restricted browsing contexts.
  }

  const headers = { Accept: 'application/vnd.github+json' }
  const [userRes, reposRes] = await Promise.all([
    fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers }),
    fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&type=owner&sort=updated`,
      { headers },
    ),
  ])

  if (userRes.status === 404) {
    throw new Error(`GitHub user "@${username}" was not found.`)
  }
  if (userRes.status === 403 || reposRes.status === 403) {
    throw new Error(
      'GitHub public API rate limit reached (60 req/hr). Wait a bit or keep editing with sample data.',
    )
  }
  if (!userRes.ok || !reposRes.ok) {
    throw new Error(`GitHub API error (HTTP ${!userRes.ok ? userRes.status : reposRes.status}).`)
  }

  const user = (await userRes.json()) as RestGitHubUser
  const repos = (await reposRes.json()) as RestGitHubRepo[]
  const metrics = mapRestToMetrics(user, repos)
  const displayName = user.name?.trim() || user.login

  try {
    const payload: CachedGitHubImport = { fetchedAt: Date.now(), displayName, metrics }
    sessionStorage.setItem(cacheKey(username), JSON.stringify(payload))
  } catch {
    // Cache is optional.
  }

  return { displayName, metrics, fromCache: false }
}
