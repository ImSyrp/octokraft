import type { ProfileConfig } from '../schema/config.js'

export interface StarterTemplate {
  id: string
  name: string
  tagline: string
  config: ProfileConfig
}

const DEFAULT_PROJECTS = [
  {
    name: 'octokraft',
    description: 'All-in-one animated GitHub profile SVG studio with zero external API dependency.',
    language: 'TypeScript',
    languageColor: '#3178C6',
    stars: 148,
    tags: ['svg', 'github-action', 'studio'],
    url: 'https://github.com/ImSyrp/octokraft',
  },
  {
    name: 'saken-uninstaller',
    description:
      'Fast Windows application uninstaller that cleans leftovers and registry entries safely.',
    language: 'Go',
    languageColor: '#00ADD8',
    stars: 86,
    tags: ['windows', 'go', 'cli'],
    url: 'https://github.com/ImSyrp/saken-uninstaller',
  },
  {
    name: 'pos-engine',
    description:
      'Transactional point-of-sale platform built for real-world retail and restaurant workflows.',
    language: 'PHP',
    languageColor: '#777BB4',
    stars: 52,
    tags: ['laravel', 'pos', 'mysql'],
    url: 'https://github.com/ImSyrp/pos-engine',
  },
  {
    name: 'geoseed',
    description:
      'Deterministic QA synthetic data engine with real geographic coherence and Docker API.',
    language: 'Python',
    languageColor: '#3776AB',
    stars: 32,
    tags: ['qa', 'testing', 'fastapi'],
    url: 'https://github.com/ImSyrp/geoseed',
  },
]

const DEFAULT_SOCIALS = [
  { platform: 'github' as const, label: 'GitHub', url: 'https://github.com/ImSyrp' },
  { platform: 'linkedin' as const, label: 'LinkedIn', url: 'https://linkedin.com/in/example' },
  { platform: 'x' as const, label: 'X / Twitter', url: 'https://x.com/example' },
  { platform: 'website' as const, label: 'Portfolio', url: 'https://example.dev' },
  { platform: 'kofi' as const, label: 'Support', url: 'https://ko-fi.com/example' },
]

export const STARTER_TEMPLATES: StarterTemplate[] = [
  {
    id: 'systems-backend',
    name: 'Systems & Backend Engineer',
    tagline: 'Emerald terminal hero, neofetch, IDE card, tech arsenal, stats & live snake',
    config: {
      schemaVersion: 1,
      meta: {
        username: 'ImSyrp',
        displayName: 'Dylan',
        assetsDir: 'assets',
        readmePath: 'README.md',
      },
      theme: {
        preset: 'emerald-terminal',
        radius: 'rounded',
        animations: true,
        fontStyle: 'mono',
      },
      customEmblems: {},
      blocks: [
        {
          id: 'hero-main',
          type: 'hero',
          enabled: true,
          variant: 'terminal-dev',
          greeting: 'Hello world! Welcome to my profile',
          title: 'I am Dylan',
          subtitle: 'Systems Engineering, Backend Architecture & Open-Source Tooling',
          taglines: ['Building fast, resilient backend & desktop tools'],
          rolePills: ['Systems', 'Backend', 'Open Source'],
          statusBadge: 'Shipping v1',
          location: 'Nicaragua',
          emblemId: 'globe',
        },
        {
          id: 'div-top',
          type: 'divider',
          enabled: true,
          variant: 'minimal-wave',
          label: '',
          icon: 'code',
        },
        {
          id: 'neofetch-main',
          type: 'neofetch',
          enabled: true,
          windowTitle: 'dylan@studio: ~/neofetch',
          emblemId: 'volcano',
          prompt: 'dylan@studio:~$ ./ship --clean',
          entries: [
            { key: 'ROLE', value: 'Backend & Systems Engineer' },
            { key: 'STACK', value: 'Go · TypeScript · PHP · Rust · PostgreSQL' },
            { key: 'FOCUS', value: 'Clean Architecture, APIs & Developer Tooling' },
            { key: 'DESKTOP', value: 'Wails · Tauri · Windows Internals' },
            { key: 'OS', value: 'Windows 11 / Arch Linux (WSL2)' },
            { key: 'PHILOSOPHY', value: 'Simple systems outlive clever hacks.' },
          ],
        },
        {
          id: 'vibes-code',
          type: 'code-card',
          enabled: true,
          tabs: ['vibes.config.ts', 'setup.json'],
          language: 'ts',
          symbolName: 'developerVibes',
          vibeLabel: 'NOW PLAYING',
          vibeValue: 'Synthwave Radio · Deep Focus',
          entries: [
            { key: 'editor', value: 'VS Code + Neovim keybindings' },
            { key: 'shell', value: 'PowerShell / Zsh + Starship' },
            { key: 'fuel', value: 'Black coffee & late-night builds' },
            { key: 'sideQuest', value: 'Open-source developer utilities' },
            { key: 'timezone', value: 'UTC-6 (Central America)' },
          ],
        },
        {
          id: 'div-arsenal',
          type: 'divider',
          enabled: true,
          variant: 'pill-icon',
          label: 'TECH ARSENAL',
          icon: 'layers',
        },
        {
          id: 'stack-main',
          type: 'tech-stack',
          enabled: true,
          style: 'glow-card',
          layout: 'board',
          groups: [
            {
              title: 'Languages & Markup',
              icons: [
                'go',
                'typescript',
                'php',
                'python',
                'rust',
                'csharp',
                'cpp',
                'html5',
                'css3',
              ],
            },
            {
              title: 'Frameworks & Runtimes',
              icons: ['laravel', 'vue', 'react', 'wails', 'tauri', 'nodejs', 'vite', 'tailwind'],
            },
            {
              title: 'Databases, Cloud & DevOps',
              icons: [
                'postgresql',
                'mysql',
                'sqlite',
                'redis',
                'docker',
                'cloudflare',
                'git',
                'github',
              ],
            },
            {
              title: 'OS & Workspace',
              icons: ['linux', 'arch', 'ubuntu', 'vscode', 'neovim', 'figma', 'postman'],
            },
          ],
        },
        {
          id: 'div-analytics',
          type: 'divider',
          enabled: true,
          variant: 'pill-icon',
          label: 'GITHUB ANALYTICS',
          icon: 'chart',
        },
        {
          id: 'stats-main',
          type: 'github-stats',
          enabled: true,
          heading: 'GITHUB ANALYTICS',
          showLanguages: true,
        },
        {
          id: 'streak-main',
          type: 'streak-snake',
          enabled: true,
          heading: 'CONTRIBUTION STREAK & LIVE SNAKE',
          showSnake: true,
        },
        {
          id: 'social-main',
          type: 'social-dock',
          enabled: true,
          style: 'pill',
          links: DEFAULT_SOCIALS,
          footerNote:
            'Open to collaboration, backend architecture ideas, and clean open-source engineering.',
        },
      ],
    },
  },
  {
    id: 'fullstack-builder',
    name: 'Full-Stack Product Builder',
    tagline: 'Bento cover, featured clickable projects, compact stack, quest log & analytics',
    config: {
      schemaVersion: 1,
      meta: {
        username: 'ImSyrp',
        displayName: 'Alex Mercer',
        assetsDir: 'assets',
        readmePath: 'README.md',
      },
      theme: {
        preset: 'tokyo-night',
        radius: 'rounded',
        animations: true,
        fontStyle: 'mixed',
      },
      customEmblems: {},
      blocks: [
        {
          id: 'hero-main',
          type: 'hero',
          enabled: true,
          variant: 'bento-cover',
          greeting: 'Hey, I am Alex',
          title: 'Product Engineer',
          subtitle: 'Turning complex ideas into fast, delightful web products.',
          taglines: ['TypeScript · React · Node.js · PostgreSQL'],
          rolePills: ['Full-Stack', 'SaaS', 'Design Systems'],
          statusBadge: 'Open to collabs',
          location: 'Remote',
          emblemId: 'rocket',
        },
        {
          id: 'div-projects',
          type: 'divider',
          enabled: true,
          variant: 'terminal-path',
          label: 'featured-projects',
          icon: 'rocket',
        },
        {
          id: 'projects-main',
          type: 'featured-projects',
          enabled: true,
          source: 'manual',
          maxItems: 4,
          items: DEFAULT_PROJECTS,
        },
        {
          id: 'div-stack',
          type: 'divider',
          enabled: true,
          variant: 'minimal-wave',
          label: 'STACK',
          icon: 'layers',
        },
        {
          id: 'stack-main',
          type: 'tech-stack',
          enabled: true,
          style: 'compact-tile',
          layout: 'board',
          groups: [
            {
              title: 'Frontend & UI',
              icons: ['typescript', 'react', 'nextjs', 'vue', 'tailwind', 'vite', 'figma'],
            },
            {
              title: 'Backend & Data',
              icons: [
                'nodejs',
                'bun',
                'postgresql',
                'prisma',
                'redis',
                'supabase',
                'graphql',
                'docker',
              ],
            },
          ],
        },
        {
          id: 'quest-main',
          type: 'quest-log',
          enabled: true,
          heading: 'DEVELOPER QUEST LOG',
          seasonLabel: 'SEASON 2026 · LVL 28',
          fields: {
            class: 'Full-Stack Product Builder',
            mainQuest: 'Ship polished, maintainable web platforms',
            sideQuest: 'Zero-backend developer tools & templates',
            focus: 'DX, Performance & Accessible UI',
          },
          skills: [
            { label: 'TypeScript & React', percent: 94 },
            { label: 'API & Database Design', percent: 88 },
            { label: 'Design Systems & CSS', percent: 82 },
            { label: 'DevOps & Automation', percent: 74 },
          ],
        },
        {
          id: 'stats-main',
          type: 'github-stats',
          enabled: true,
          heading: 'GITHUB METRICS',
          showLanguages: true,
        },
        {
          id: 'social-main',
          type: 'social-dock',
          enabled: true,
          style: 'pill',
          links: DEFAULT_SOCIALS,
          footerNote: 'Let us build something thoughtful together.',
        },
      ],
    },
  },
  {
    id: 'creative-frontend',
    name: 'Creative Frontend Engineer',
    tagline: 'Aurora wave hero, now/quote card, pill stack & clickable showcase grid',
    config: {
      schemaVersion: 1,
      meta: {
        username: 'ImSyrp',
        displayName: 'Maya Lin',
        assetsDir: 'assets',
        readmePath: 'README.md',
      },
      theme: {
        preset: 'sunset-synth',
        radius: 'pill',
        animations: true,
        fontStyle: 'sans',
      },
      customEmblems: {},
      blocks: [
        {
          id: 'hero-main',
          type: 'hero',
          enabled: true,
          variant: 'aurora-wave',
          greeting: 'Creative Engineer',
          title: 'Interfaces with Soul',
          subtitle: 'Crafting motion-rich web apps, interactive SVG tools & design systems.',
          taglines: ['Design × Code × Craft'],
          rolePills: ['UI Engineering', 'Motion', 'SVG', 'Accessibility'],
          statusBadge: 'Available',
          location: 'Global',
        },
        {
          id: 'now-main',
          type: 'now-timeline',
          enabled: true,
          mode: 'now-quote',
          statusLabel: 'Currently Building',
          nowText: 'Interactive browser tools powered by pure SVG and client-side workflows.',
          quote: 'Good design is as little design as possible.',
          quoteAuthor: 'Dieter Rams',
          milestones: [],
        },
        {
          id: 'div-work',
          type: 'divider',
          enabled: true,
          variant: 'animated-gradient',
          label: 'SELECTED WORK',
          icon: 'star',
        },
        {
          id: 'projects-main',
          type: 'featured-projects',
          enabled: true,
          source: 'manual',
          maxItems: 4,
          items: DEFAULT_PROJECTS,
        },
        {
          id: 'stack-main',
          type: 'tech-stack',
          enabled: true,
          style: 'minimal-pill',
          layout: 'board',
          groups: [
            {
              title: 'UI & Craft',
              icons: ['react', 'svelte', 'astro', 'vue', 'tailwind', 'sass', 'vite', 'figma'],
            },
            { title: 'Tooling', icons: ['typescript', 'bun', 'cloudflare', 'git', 'github'] },
          ],
        },
        {
          id: 'social-main',
          type: 'social-dock',
          enabled: true,
          style: 'icon-box',
          links: DEFAULT_SOCIALS,
          footerNote: 'Pixels, typography & clean front-end architecture.',
        },
      ],
    },
  },
  {
    id: 'cyber-indie',
    name: 'Cyber & Indie Hacker',
    tagline: 'Volcano obsidian cyber grid, RPG quest log, IDE card & analytics',
    config: {
      schemaVersion: 1,
      meta: {
        username: 'ImSyrp',
        displayName: 'Neo',
        assetsDir: 'assets',
        readmePath: 'README.md',
      },
      theme: {
        preset: 'volcano-obsidian',
        radius: 'sharp',
        animations: true,
        fontStyle: 'mono',
      },
      customEmblems: {},
      blocks: [
        {
          id: 'hero-main',
          type: 'hero',
          enabled: true,
          variant: 'cyber-grid',
          greeting: 'BOOT SEQUENCE OK',
          title: 'Build. Ship. Repeat.',
          subtitle: 'Indie hacker crafting high-leverage CLI, desktop & web utilities.',
          taglines: ['Shipping small tools with sharp edges'],
          rolePills: ['Indie Hacker', 'Automation', 'Security'],
          statusBadge: 'SYSTEM ONLINE',
          location: 'Grid-01',
          emblemId: 'pc-rgb',
        },
        {
          id: 'quest-main',
          type: 'quest-log',
          enabled: true,
          heading: 'ACTIVE CAMPAIGN',
          seasonLabel: 'ARC: ZERO-SERVER',
          fields: {
            class: 'Rogue Systems Architect',
            mainQuest: 'Launch 3 open-source flagship tools',
            sideQuest: 'Hardware RGB & telemetry daemon',
            focus: 'Speed, Security & Zero Bloat',
          },
          skills: [
            { label: 'Systems & CLI', percent: 91 },
            { label: 'Security & Crypto', percent: 84 },
            { label: 'Reverse Engineering', percent: 68 },
            { label: 'Product Velocity', percent: 89 },
          ],
        },
        {
          id: 'code-main',
          type: 'code-card',
          enabled: true,
          tabs: ['stack.rs', 'Cargo.toml'],
          language: 'rust',
          symbolName: 'rig',
          vibeLabel: 'BUILD MODE',
          vibeValue: 'Release LTO · Panic Abort',
          entries: [
            { key: 'runtime', value: 'Rust + Tauri + Go' },
            { key: 'database', value: 'SQLite WAL / PostgreSQL' },
            { key: 'editor', value: 'Neovim + tmux' },
            { key: 'hosting', value: 'Self-hosted & GitHub Pages' },
          ],
        },
        {
          id: 'stack-main',
          type: 'tech-stack',
          enabled: true,
          style: 'glow-card',
          layout: 'board',
          groups: [
            {
              title: 'Core Arsenal',
              icons: [
                'rust',
                'go',
                'cpp',
                'python',
                'typescript',
                'tauri',
                'docker',
                'linux',
                'arch',
                'neovim',
              ],
            },
          ],
        },
        {
          id: 'stats-main',
          type: 'github-stats',
          enabled: true,
          heading: 'TELEMETRY',
          showLanguages: true,
        },
        {
          id: 'social-main',
          type: 'social-dock',
          enabled: true,
          style: 'terminal-tag',
          links: DEFAULT_SOCIALS,
          footerNote: 'Signal over noise.',
        },
      ],
    },
  },
  {
    id: 'minimal-editorial',
    name: 'Minimal Editorial',
    tagline: 'Swiss monochrome hero, career timeline, projects & compact stack',
    config: {
      schemaVersion: 1,
      meta: {
        username: 'ImSyrp',
        displayName: 'Jordan Vance',
        assetsDir: 'assets',
        readmePath: 'README.md',
      },
      theme: {
        preset: 'minimal-ink',
        radius: 'sharp',
        animations: true,
        fontStyle: 'sans',
      },
      customEmblems: {},
      blocks: [
        {
          id: 'hero-main',
          type: 'hero',
          enabled: true,
          variant: 'minimal-swiss',
          greeting: 'Software Engineer',
          title: 'Jordan Vance',
          subtitle: 'Focused on readable architecture, durable tools, and calm software.',
          taglines: [],
          rolePills: [],
          statusBadge: 'Open Source',
          location: 'UTC-6',
        },
        {
          id: 'timeline-main',
          type: 'now-timeline',
          enabled: true,
          mode: 'timeline',
          statusLabel: 'Selected Timeline',
          nowText: '',
          quote: '',
          quoteAuthor: '',
          milestones: [
            {
              period: '2026',
              role: 'Creator & Maintainer',
              org: 'Open Source',
              summary: 'Building developer tooling and SVG generation engines.',
            },
            {
              period: '2024 – 2025',
              role: 'Backend Engineer',
              org: 'Independent',
              summary: 'Designed transactional POS and multi-tenant web platforms.',
            },
            {
              period: '2022 – 2024',
              role: 'Full-Stack Developer',
              org: 'Client Work',
              summary: 'Shipped reliable PHP, TypeScript, and PostgreSQL applications.',
            },
          ],
        },
        {
          id: 'div-projects',
          type: 'divider',
          enabled: true,
          variant: 'minimal-wave',
          label: 'PROJECTS',
          icon: 'book',
        },
        {
          id: 'projects-main',
          type: 'featured-projects',
          enabled: true,
          source: 'manual',
          maxItems: 4,
          items: DEFAULT_PROJECTS,
        },
        {
          id: 'stack-main',
          type: 'tech-stack',
          enabled: true,
          style: 'compact-tile',
          layout: 'board',
          groups: [
            {
              title: 'Daily Drivers',
              icons: [
                'typescript',
                'go',
                'php',
                'python',
                'postgresql',
                'sqlite',
                'docker',
                'git',
                'linux',
                'vscode',
              ],
            },
          ],
        },
        {
          id: 'social-main',
          type: 'social-dock',
          enabled: true,
          style: 'pill',
          links: DEFAULT_SOCIALS.slice(0, 4),
          footerNote: 'Thank you for visiting.',
        },
      ],
    },
  },
  {
    id: 'devops-cloud',
    name: 'DevOps & Cloud Engineer',
    tagline: 'City-Pop Vim Split hero, typing tagline, YAML tech tree & dual skill radars',
    config: {
      schemaVersion: 1,
      meta: {
        username: 'ImSyrp',
        displayName: 'Dylan',
        assetsDir: 'assets',
        readmePath: 'README.md',
      },
      theme: {
        preset: 'city-pop',
        radius: 'rounded',
        animations: true,
        fontStyle: 'mono',
      },
      customEmblems: {},
      blocks: [
        {
          id: 'hero-main',
          type: 'hero',
          enabled: true,
          variant: 'vim-split',
          greeting: 'profile.yml — infrastructure, containers & coffee',
          title: 'Dylan — DevOps',
          subtitle: 'Cloud Native, IaC & Observability',
          taglines: ['Infrastructure as Code · CI/CD · Kubernetes'],
          rolePills: ['DevOps', 'Cloud', 'IaC', 'SRE'],
          statusBadge: 'online',
          location: 'UTC-6',
          portrait: {
            size: 32,
            algorithm: 'bayer',
            pixels: Array.from({ length: 32 }, (_, y) =>
              Array.from({ length: 32 }, (_, x) => {
                const dx = x - 15.5
                const dy = y - 13
                const dist = Math.hypot(dx, dy)
                const bayer = ((x & 1) * 2 + (y & 1) * 3) % 4
                if (y < 21 && dist < 8.5) {
                  return y % 3 === 1 && y > 10 ? '2' : '3'
                }
                if (y < 20) {
                  if ((x * 7 + y * 13) % 41 === 0) return '2'
                  return y + bayer > 19 ? '1' : '0'
                }
                if (y === 20) return '2'
                const wave = Math.sin(x * 0.55 + y * 0.9)
                if (y >= 21 && y <= 24) {
                  if (Math.abs(dx) < 8 - (y - 21) && (x + y) % 2 === 0) return '3'
                  return wave > 0.35 ? '2' : '1'
                }
                const colTower =
                  (x >= 1 && x <= 4 && y >= 17) ||
                  (x >= 6 && x <= 9 && y >= 19) ||
                  (x >= 22 && x <= 25 && y >= 18) ||
                  (x >= 27 && x <= 30 && y >= 15)
                if (colTower && y >= 25) return '0'
                return (y + (x & 1)) % 3 === 0 ? '2' : '1'
              }).join(''),
            ).join(''),
          },
          yamlLines: [
            { key: 'name', value: 'Dylan (ImSyrp)' },
            { key: 'role', value: 'DevOps & Systems Engineer' },
            { key: 'focus', value: 'IaC · Containers · Observability' },
            { key: 'cloud', value: 'AWS · Azure · Cloudflare' },
            { key: 'iac', value: 'Terraform · Ansible · GitHub Actions' },
            { key: 'runtime', value: 'Kubernetes · Docker · Linux' },
            { key: 'vibes', value: 'Coffee · Retro · Synthwave · OSS' },
          ],
        },
        {
          id: 'typing-main',
          type: 'typing-banner',
          enabled: true,
          lines: [
            'Infrastructure as Code | CI/CD | Cloud Native',
            'Containers • Kubernetes • Observability',
            'Building reliable, zero-bloat systems',
          ],
          speedSeconds: 3.4,
          prefix: '',
          align: 'center',
          showCursor: true,
        },
        {
          id: 'div-stack',
          type: 'divider',
          enabled: true,
          variant: 'cli-command',
          label: 'cat tech-stack.yaml',
          icon: 'terminal',
        },
        {
          id: 'stack-main',
          type: 'tech-stack',
          enabled: true,
          style: 'yaml-tree',
          layout: 'board',
          commandTitle: 'imsyrp:~$ cat tech-stack.yaml',
          statusFooter: 'status: ready  ·  environment: production',
          groups: [
            {
              title: 'cloud_infrastructure',
              icons: ['aws', 'azure', 'cloudflare', 'terraform', 'ansible'],
            },
            {
              title: 'containers_ci_cd',
              icons: ['kubernetes', 'docker', 'githubactions', 'gitlab', 'bitbucket', 'bash'],
            },
            {
              title: 'monitoring_observability',
              icons: ['prometheus', 'grafana', 'datadog', 'sentry', 'sonarqube', 'trivy'],
            },
            {
              title: 'languages_databases',
              icons: ['go', 'python', 'fastapi', 'typescript', 'postgresql', 'dynamodb', 'redis'],
            },
          ],
        },
        {
          id: 'div-radar',
          type: 'divider',
          enabled: true,
          variant: 'cli-command',
          label: 'kubectl get signals --all-namespaces',
          icon: 'chart',
        },
        {
          id: 'radar-main',
          type: 'skill-radar',
          enabled: true,
          mode: 'dual',
          primary: {
            title: 'DevOps Skill Radar',
            axes: [
              { label: 'CI/CD', value: 92 },
              { label: 'Cloud', value: 86 },
              { label: 'Kubernetes', value: 88 },
              { label: 'IaC', value: 84 },
              { label: 'Observability', value: 80 },
              { label: 'SRE', value: 85 },
            ],
          },
          secondary: {
            title: 'Language Stack Radar',
            axes: [
              { label: 'Go', value: 84 },
              { label: 'Python', value: 88 },
              { label: 'TypeScript', value: 90 },
              { label: 'Bash', value: 91 },
              { label: 'SQL', value: 82 },
              { label: 'YAML / HCL', value: 94 },
            ],
          },
          caption: 'signals: devops_skill_radar · language_stack_radar · status: healthy',
        },
        {
          id: 'div-socials',
          type: 'divider',
          enabled: true,
          variant: 'cli-command',
          label: 'connect --socials',
          icon: 'rocket',
        },
        {
          id: 'social-main',
          type: 'social-dock',
          enabled: true,
          style: 'pill',
          links: DEFAULT_SOCIALS,
          footerNote: 'Ship calmly, automate everything, monitor what matters.',
        },
      ],
    },
  },
]

export function getStarterTemplate(id: string): StarterTemplate {
  return STARTER_TEMPLATES.find((t) => t.id === id) ?? STARTER_TEMPLATES[0]!
}

export function cloneConfig<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}
