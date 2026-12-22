import {
  type GitHubMetricsSnapshot,
  type GraphqlUserData,
  mapGraphqlToMetrics,
  mapRestToMetrics,
  type RestGitHubRepo,
  type RestGitHubUser,
} from '@gps/core'

const PROFILE_GRAPHQL_QUERY = `
query ProfileStudioMetrics($login: String!) {
  user(login: $login) {
    login
    name
    followers {
      totalCount
    }
    repositories(
      first: 100
      ownerAffiliations: OWNER
      isFork: false
      privacy: PUBLIC
      orderBy: { field: STARGAZERS, direction: DESC }
    ) {
      totalCount
      nodes {
        name
        description
        stargazerCount
        url
        primaryLanguage {
          name
          color
        }
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
          edges {
            size
            node {
              name
              color
            }
          }
        }
        repositoryTopics(first: 5) {
          nodes {
            topic {
              name
            }
          }
        }
      }
    }
    pinnedItems(first: 4, types: REPOSITORY) {
      nodes {
        ... on Repository {
          name
          description
          stargazerCount
          url
          primaryLanguage {
            name
            color
          }
          repositoryTopics(first: 5) {
            nodes {
              topic {
                name
              }
            }
          }
        }
      }
    }
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
          }
        }
      }
    }
  }
}
`

export interface FetchMetricsResult {
  metrics: GitHubMetricsSnapshot
  source: 'graphql' | 'rest'
  calendarAvailable: boolean
  warnings: string[]
}

export async function fetchGitHubMetrics(
  username: string,
  token: string | undefined,
  fetchImpl: typeof fetch = fetch,
): Promise<FetchMetricsResult> {
  const warnings: string[] = []
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'github-profile-studio-action',
  }
  if (token?.trim()) {
    headers.Authorization = `Bearer ${token.trim()}`
  }

  if (token?.trim()) {
    try {
      const gqlRes = await fetchImpl('https://api.github.com/graphql', {
        method: 'POST',
        headers: {
          ...headers,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: PROFILE_GRAPHQL_QUERY,
          variables: { login: username },
        }),
      })
      if (!gqlRes.ok) {
        throw new Error(`GraphQL HTTP ${gqlRes.status}`)
      }
      const payload = (await gqlRes.json()) as {
        data?: { user?: GraphqlUserData | null }
        errors?: Array<{ message: string }>
      }
      if (payload.errors?.length || !payload.data?.user) {
        throw new Error(payload.errors?.[0]?.message ?? 'GraphQL user data missing')
      }
      return {
        metrics: mapGraphqlToMetrics(payload.data.user),
        source: 'graphql',
        calendarAvailable: true,
        warnings,
      }
    } catch (err) {
      warnings.push(
        `GraphQL metrics query failed (${err instanceof Error ? err.message : String(err)}); falling back to REST.`,
      )
    }
  } else {
    warnings.push('No GitHub token provided; falling back to public REST metrics.')
  }

  const userRes = await fetchImpl(`https://api.github.com/users/${encodeURIComponent(username)}`, {
    headers,
  })
  if (!userRes.ok) {
    throw new Error(`GitHub REST user request failed with HTTP ${userRes.status}`)
  }
  const userJson = (await userRes.json()) as RestGitHubUser

  const reposRes = await fetchImpl(
    `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&type=owner&sort=updated`,
    { headers },
  )
  if (!reposRes.ok) {
    throw new Error(`GitHub REST repos request failed with HTTP ${reposRes.status}`)
  }
  const reposJson = (await reposRes.json()) as RestGitHubRepo[]

  return {
    metrics: mapRestToMetrics(userJson, reposJson),
    source: 'rest',
    calendarAvailable: false,
    warnings,
  }
}
