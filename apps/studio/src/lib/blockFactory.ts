import type { ProfileBlock } from '@gps/core'

export interface BlockCatalogEntry {
  type: ProfileBlock['type']
  label: string
  category: 'Heroes & Art' | 'Identity & Story' | 'Layout & Stack' | 'Metrics & Links'
  description: string
}

export const BLOCK_CATALOG: BlockCatalogEntry[] = [
  {
    type: 'hero',
    label: 'Hero Banner',
    category: 'Heroes & Art',
    description: '9 animated styles (Terminal, Studio Split, Arcade CRT, RPG Sheet & more)',
  },
  {
    type: 'typing-banner',
    label: 'Typing Tagline',
    category: 'Heroes & Art',
    description: 'Pure-SVG rotating typewriter banner — replaces external typing APIs',
  },
  {
    type: 'emblem',
    label: 'Emblem Showcase',
    category: 'Heroes & Art',
    description: 'Standalone animated emblem or custom 16×16 pixel-art card',
  },
  {
    type: 'neofetch',
    label: 'Neofetch Terminal',
    category: 'Identity & Story',
    description: 'OS-style terminal card with animated emblem and key/value specs',
  },
  {
    type: 'code-card',
    label: 'IDE Code Card',
    category: 'Identity & Story',
    description: 'VS Code window with syntax highlighting and equalizer status bar',
  },
  {
    type: 'quest-log',
    label: 'Developer Quest Log',
    category: 'Identity & Story',
    description: 'RPG profile card with mission details and animated XP bars',
  },
  {
    type: 'skill-radar',
    label: 'Skill Radar',
    category: 'Identity & Story',
    description: 'Animated single or dual polygonal skill radar charts (5–8 axes)',
  },
  {
    type: 'featured-projects',
    label: 'Featured Projects',
    category: 'Identity & Story',
    description: '2-column clickable Bento cards synced manually or via GitHub Action',
  },
  {
    type: 'now-timeline',
    label: 'Now / Timeline',
    category: 'Identity & Story',
    description: 'Live "currently building" status + quote, or vertical career timeline',
  },
  {
    type: 'achievements',
    label: 'Achievement Shelf',
    category: 'Identity & Story',
    description: 'Platinum, gold, silver & bronze developer trophies with progress bars',
  },
  {
    type: 'music-player',
    label: 'Retro Deck',
    category: 'Identity & Story',
    description: 'Cassette, spinning vinyl, or Winamp deck with live equalizer (zero API)',
  },
  {
    type: 'divider',
    label: 'Section Divider',
    category: 'Layout & Stack',
    description: '5 divider styles including pill-icon waves, terminal paths & CLI commands',
  },
  {
    type: 'tech-stack',
    label: 'Tech Arsenal',
    category: 'Layout & Stack',
    description: '82 built-in vector icons in glow cards, pills, tiles, or YAML tree',
  },
  {
    type: 'github-stats',
    label: 'GitHub Analytics',
    category: 'Metrics & Links',
    description: '4 KPI cards plus proportional top languages bar and legend',
  },
  {
    type: 'streak-snake',
    label: 'Streak & Snake',
    category: 'Metrics & Links',
    description: 'Contribution streak metrics with optional embedded live snake SVG',
  },
  {
    type: 'social-dock',
    label: 'Social Dock',
    category: 'Metrics & Links',
    description: 'Clickable SVG buttons for 12 platforms plus optional closing note',
  },
]

export function generateUniqueBlockId(base: string, existingIds: Set<string>): string {
  const clean = base
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  const stem = clean || 'block'
  if (!existingIds.has(stem)) return stem
  let n = 2
  while (existingIds.has(`${stem}-${n}`)) n += 1
  return `${stem}-${n}`
}

export function createDefaultBlock(
  type: ProfileBlock['type'],
  existingIds: Set<string>,
): ProfileBlock {
  const id = generateUniqueBlockId(type, existingIds)
  switch (type) {
    case 'hero':
      return {
        id,
        type: 'hero',
        enabled: true,
        variant: 'terminal-dev',
        greeting: 'Hello world!',
        title: 'Your Name',
        subtitle: 'Building clean software and open-source tools',
        taglines: ['Shipping reliable systems'],
        rolePills: ['Backend', 'Systems', 'Open Source'],
        statusBadge: 'Building',
        location: 'Earth',
        emblemId: 'globe',
      }
    case 'typing-banner':
      return {
        id,
        type: 'typing-banner',
        enabled: true,
        lines: [
          'Infrastructure as Code | CI/CD | Cloud Native',
          'Building reliable, zero-bloat systems',
          'Coffee · Retro · Open Source',
        ],
        speedSeconds: 3.4,
        prefix: '',
        align: 'center',
        showCursor: true,
      }
    case 'emblem':
      return {
        id,
        type: 'emblem',
        enabled: true,
        emblemId: 'volcano',
        caption: 'Pixel Craft',
        subcaption: 'Animated pure-SVG pixel emblem rendered natively on GitHub',
      }
    case 'neofetch':
      return {
        id,
        type: 'neofetch',
        enabled: true,
        windowTitle: 'dev@github: ~/neofetch',
        emblemId: 'volcano',
        prompt: 'dev@github:~$ ./build --release',
        entries: [
          { key: 'ROLE', value: 'Software Engineer' },
          { key: 'STACK', value: 'TypeScript · Go · PostgreSQL' },
          { key: 'FOCUS', value: 'Clean Architecture & Developer Tools' },
          { key: 'OS', value: 'Linux / Windows' },
        ],
      }
    case 'code-card':
      return {
        id,
        type: 'code-card',
        enabled: true,
        tabs: ['about.config.ts'],
        language: 'ts',
        symbolName: 'developer',
        vibeLabel: 'NOW PLAYING',
        vibeValue: 'Lo-fi beats to code to',
        entries: [
          { key: 'editor', value: 'VS Code' },
          { key: 'languages', value: 'TypeScript, Go, Python' },
          { key: 'interests', value: 'APIs, Systems, Open Source' },
          { key: 'coffee', value: 'Always hot' },
        ],
      }
    case 'quest-log':
      return {
        id,
        type: 'quest-log',
        enabled: true,
        heading: 'DEVELOPER QUEST LOG',
        seasonLabel: 'SEASON 2026',
        fields: {
          class: 'Full-Stack Engineer',
          mainQuest: 'Ship high-impact open-source tools',
          sideQuest: 'Learn something new every sprint',
          focus: 'Performance & Maintainability',
        },
        skills: [
          { label: 'Backend Systems', percent: 88 },
          { label: 'Frontend Craft', percent: 80 },
          { label: 'DevOps & Tooling', percent: 72 },
        ],
      }
    case 'skill-radar':
      return {
        id,
        type: 'skill-radar',
        enabled: true,
        mode: 'dual',
        primary: {
          title: 'DevOps Skill Radar',
          axes: [
            { label: 'CI/CD', value: 90 },
            { label: 'Cloud', value: 84 },
            { label: 'Kubernetes', value: 86 },
            { label: 'IaC', value: 82 },
            { label: 'Observability', value: 78 },
            { label: 'SRE', value: 80 },
          ],
        },
        secondary: {
          title: 'Language Stack',
          axes: [
            { label: 'Go', value: 84 },
            { label: 'Python', value: 88 },
            { label: 'TypeScript', value: 90 },
            { label: 'Bash', value: 86 },
            { label: 'SQL', value: 80 },
            { label: 'YAML / HCL', value: 92 },
          ],
        },
        caption: 'signals: skill_radar · status: healthy',
      }
    case 'featured-projects':
      return {
        id,
        type: 'featured-projects',
        enabled: true,
        source: 'manual',
        maxItems: 2,
        items: [
          {
            name: 'awesome-project',
            description: 'A short, punchy description of what this project solves.',
            language: 'TypeScript',
            languageColor: '#3178C6',
            stars: 42,
            tags: ['open-source', 'cli'],
            url: 'https://github.com/example/awesome-project',
          },
          {
            name: 'fast-api-kit',
            description: 'Minimal toolkit for resilient backend services and tests.',
            language: 'Go',
            languageColor: '#00ADD8',
            stars: 19,
            tags: ['go', 'backend'],
            url: 'https://github.com/example/fast-api-kit',
          },
        ],
      }
    case 'now-timeline':
      return {
        id,
        type: 'now-timeline',
        enabled: true,
        mode: 'now-quote',
        statusLabel: 'Currently Building',
        nowText: 'An open-source developer tool with zero external APIs.',
        quote: 'Simplicity is prerequisite for reliability.',
        quoteAuthor: 'Edsger W. Dijkstra',
        milestones: [
          {
            period: '2026',
            role: 'Software Engineer',
            org: 'Open Source',
            summary: 'Building tools for developers.',
          },
        ],
      }
    case 'achievements':
      return {
        id,
        type: 'achievements',
        enabled: true,
        heading: 'TROPHY SHELF',
        style: 'trophy-grid',
        items: [
          {
            title: 'Open Source Author',
            subtitle: 'Published tools used by developers worldwide',
            tier: 'platinum',
            icon: 'crown',
            progress: 100,
          },
          {
            title: 'Clean Architect',
            subtitle: 'Zero-bloat systems with strong test coverage',
            tier: 'gold',
            icon: 'shield',
            progress: 100,
          },
          {
            title: 'Consistency Streak',
            subtitle: 'Shipping steadily week after week',
            tier: 'silver',
            icon: 'flame',
            progress: 72,
          },
          {
            title: 'Polyglot Builder',
            subtitle: 'Comfortable across backend, web & CLI stacks',
            tier: 'bronze',
            icon: 'code',
            progress: 85,
          },
        ],
      }
    case 'music-player':
      return {
        id,
        type: 'music-player',
        enabled: true,
        deckStyle: 'cassette',
        trackTitle: 'Late Night Compile',
        artist: 'Octokraft FM',
        album: 'Zero-API Sessions',
        bpmLabel: '118 BPM · STEREO',
        duration: '03:42',
        elapsedPercent: 64,
      }
    case 'divider':
      return {
        id,
        type: 'divider',
        enabled: true,
        variant: 'pill-icon',
        label: 'SECTION',
        icon: 'code',
      }
    case 'tech-stack':
      return {
        id,
        type: 'tech-stack',
        enabled: true,
        style: 'glow-card',
        layout: 'board',
        groups: [
          {
            title: 'Core Stack',
            icons: ['typescript', 'react', 'nodejs', 'go', 'postgresql', 'docker', 'git'],
          },
        ],
      }
    case 'github-stats':
      return {
        id,
        type: 'github-stats',
        enabled: true,
        heading: 'GITHUB ANALYTICS',
        showLanguages: true,
      }
    case 'streak-snake':
      return {
        id,
        type: 'streak-snake',
        enabled: true,
        heading: 'CONTRIBUTION STREAK',
        showSnake: true,
      }
    case 'social-dock':
      return {
        id,
        type: 'social-dock',
        enabled: true,
        style: 'pill',
        links: [
          { platform: 'github', label: 'GitHub', url: 'https://github.com/example' },
          { platform: 'linkedin', label: 'LinkedIn', url: 'https://linkedin.com/in/example' },
        ],
        footerNote: 'Thanks for stopping by.',
      }
  }
}
