export interface LanguageShare {
  name: string
  color: string
  pct: number
}

export interface StreakStats {
  totalContributions: number
  firstContribution: string
  currentStreak: number
  currentStart: string
  currentEnd: string
  longestStreak: number
  longestStart: string
  longestEnd: string
}

export interface FeaturedRepoSnapshot {
  name: string
  description: string
  language: string
  languageColor: string
  stars: number
  url: string
  tags: string[]
}

export interface GitHubMetricsSnapshot {
  username: string
  publicRepos: number
  totalStars: number
  followers: number
  totalContributions: number
  topLanguages: LanguageShare[]
  languageWeightMode: 'bytes' | 'repos'
  streak: StreakStats
  featuredRepos: FeaturedRepoSnapshot[]
}

export const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178C6',
  JavaScript: '#F7DF1E',
  Go: '#00ADD8',
  Rust: '#EA580C',
  Python: '#3776AB',
  PHP: '#777BB4',
  Java: '#E76F00',
  Vue: '#42B883',
  Svelte: '#FF3E00',
  HTML: '#E34F26',
  CSS: '#1572B6',
  SCSS: '#CC6699',
  'C#': '#512BD4',
  'C++': '#00599C',
  C: '#A8B9CC',
  Kotlin: '#7F52FF',
  Swift: '#F05138',
  Dart: '#0175C2',
  Ruby: '#CC342D',
  Shell: '#89E051',
  PowerShell: '#5391FE',
  SQL: '#336791',
  Astro: '#FF5D01',
}

export function getLanguageColor(name: string, fallback?: string | null): string {
  if (fallback && /^#[0-9a-fA-F]{6}$/.test(fallback)) return fallback
  return LANGUAGE_COLORS[name] ?? '#64748b'
}

export const DEFAULT_SAMPLE_METRICS: GitHubMetricsSnapshot = {
  username: 'ImSyrp',
  publicRepos: 42,
  totalStars: 318,
  followers: 124,
  totalContributions: 1284,
  languageWeightMode: 'bytes',
  topLanguages: [
    { name: 'TypeScript', color: '#3178C6', pct: 34 },
    { name: 'Go', color: '#00ADD8', pct: 22 },
    { name: 'PHP', color: '#777BB4', pct: 18 },
    { name: 'Python', color: '#3776AB', pct: 12 },
    { name: 'Rust', color: '#EA580C', pct: 8 },
    { name: 'CSS', color: '#1572B6', pct: 6 },
  ],
  streak: {
    totalContributions: 1284,
    firstContribution: '2023-03-14',
    currentStreak: 19,
    currentStart: '2026-12-03',
    currentEnd: '2026-12-21',
    longestStreak: 47,
    longestStart: '2026-08-04',
    longestEnd: '2026-09-19',
  },
  featuredRepos: [
    {
      name: 'github-profile-studio',
      description:
        'All-in-one animated GitHub profile SVG studio with zero external API dependency.',
      language: 'TypeScript',
      languageColor: '#3178C6',
      stars: 148,
      url: 'https://github.com/ImSyrp/github-profile-studio',
      tags: ['svg', 'github-action', 'studio'],
    },
    {
      name: 'saken-uninstaller',
      description:
        'Fast Windows application uninstaller that cleans leftovers and registry entries safely.',
      language: 'Go',
      languageColor: '#00ADD8',
      stars: 86,
      url: 'https://github.com/ImSyrp/saken-uninstaller',
      tags: ['windows', 'go', 'cli'],
    },
    {
      name: 'pos-engine',
      description:
        'Transactional point-of-sale platform built for real-world retail and restaurant workflows.',
      language: 'PHP',
      languageColor: '#777BB4',
      stars: 52,
      url: 'https://github.com/ImSyrp/pos-engine',
      tags: ['laravel', 'pos', 'mysql'],
    },
    {
      name: 'geoseed',
      description:
        'Deterministic QA synthetic data engine with real geographic coherence and Docker API.',
      language: 'Python',
      languageColor: '#3776AB',
      stars: 32,
      url: 'https://github.com/ImSyrp/geoseed',
      tags: ['qa', 'testing', 'fastapi'],
    },
  ],
}
