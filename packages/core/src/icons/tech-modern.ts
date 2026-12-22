import type { TechIconDef } from './tech-dylan.js'

export const MODERN_TECH_ICONS: TechIconDef[] = [
  {
    id: 'react',
    name: 'React',
    category: 'frameworks',
    color: '#61DAFB',
    svg: (c) =>
      `<circle cx="12" cy="12" r="2.2" fill="${c}"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="${c}" stroke-width="1.5"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" stroke="${c}" stroke-width="1.5"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" stroke="${c}" stroke-width="1.5"/>`,
  },
  {
    id: 'nextjs',
    name: 'Next.js',
    category: 'frameworks',
    color: '#94A3B8',
    svg: (c) =>
      `<circle cx="12" cy="12" r="9" stroke="${c}" stroke-width="1.8"/><path d="M8.5 16V8l8.2 10.2" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><line x1="15.5" y1="8" x2="15.5" y2="13.5" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/>`,
  },
  {
    id: 'rust',
    name: 'Rust',
    category: 'languages',
    color: '#EA580C',
    svg: (c) =>
      `<circle cx="12" cy="12" r="8.5" stroke="${c}" stroke-width="1.8" stroke-dasharray="2.6 1.8"/><circle cx="12" cy="12" r="5.5" stroke="${c}" stroke-width="1.6"/><text x="12" y="15" text-anchor="middle" font-family="ui-monospace,monospace" font-size="8.5" font-weight="800" fill="${c}">R</text>`,
  },
  {
    id: 'svelte',
    name: 'Svelte',
    category: 'frameworks',
    color: '#FF3E00',
    svg: (c) =>
      `<path d="M16.6 5.2a4.4 4.4 0 0 0-6-1.2L6.8 6.4a4.2 4.2 0 0 0-1.5 5.4 4 4 0 0 0-.3 4.1 4.4 4.4 0 0 0 6 1.5l3.8-2.4a4.2 4.2 0 0 0 1.5-5.4 4 4 0 0 0 .3-4.4Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><path d="M10.2 13.4c-.9-.4-1.2-1.4-.6-2.2l2.6-2" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`,
  },
  {
    id: 'astro',
    name: 'Astro',
    category: 'frameworks',
    color: '#FF5D01',
    svg: (c) =>
      `<path d="M8.2 17L12 4l3.8 13-2.6-1.4-1.2-4.6-1.2 4.6L8.2 17Z" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"/><path d="M10 18.2c.6 1.8 1.8 2.8 3.2 2.8-.6-1.2-.6-2.2 0-3" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`,
  },
  {
    id: 'angular',
    name: 'Angular',
    category: 'frameworks',
    color: '#DD0031',
    svg: (c) =>
      `<path d="M12 3l8 2.9-1.2 10.6L12 21l-6.8-4.5L4 5.9 12 3Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.5 16L12 7.5 15.5 16M9.6 13.5h4.8" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: 'kotlin',
    name: 'Kotlin',
    category: 'languages',
    color: '#7F52FF',
    svg: (c) =>
      `<polygon points="4,4 20,4 12,12 20,20 4,20" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><line x1="4" y1="20" x2="20" y2="4" stroke="${c}" stroke-width="1.6"/>`,
  },
  {
    id: 'swift',
    name: 'Swift',
    category: 'languages',
    color: '#F05138',
    svg: (c) =>
      `<path d="M20 17c-2.5 2.5-6.8 3.2-10.5 1.5-2.6-1.2-4.5-3.2-5.5-5.5 2.5 1.5 5 1.8 7 1-3-2-5.2-4.8-6.4-7.8 2.2 2 5 3.6 7.8 4.4-1.2-1.8-2-3.8-2.4-5.6 2.8 2.5 5.4 5.4 7.2 8.2.8-.6 1.5-1.5 1.9-2.5.9 2.2.8 4.5.9 6.3Z" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/>`,
  },
  {
    id: 'dart',
    name: 'Dart',
    category: 'languages',
    color: '#0175C2',
    svg: (c) =>
      `<path d="M5 9l4-4h8l3 3v8l-4 4H8l-3-3V9Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><path d="M5 9l11 11M9 5l11 11" stroke="${c}" stroke-width="1.6"/>`,
  },
  {
    id: 'flutter',
    name: 'Flutter',
    category: 'frameworks',
    color: '#02569B',
    svg: (c) =>
      `<path d="M14 3L5 12l2.8 2.8L19.6 3H14Z" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"/><path d="M14 11l-4 4 4 6h5.5L14 15.5 19.5 11H14Z" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"/>`,
  },
  {
    id: 'graphql',
    name: 'GraphQL',
    category: 'databases-cloud',
    color: '#E10098',
    svg: (c) =>
      `<polygon points="12,3 19.8,7.5 19.8,16.5 12,21 4.2,16.5 4.2,7.5" stroke="${c}" stroke-width="1.6"/><polygon points="12,3.8 19,16.2 5,16.2" stroke="${c}" stroke-width="1.3"/><circle cx="12" cy="3" r="1.5" fill="${c}"/><circle cx="19.8" cy="7.5" r="1.5" fill="${c}"/><circle cx="19.8" cy="16.5" r="1.5" fill="${c}"/><circle cx="12" cy="21" r="1.5" fill="${c}"/><circle cx="4.2" cy="16.5" r="1.5" fill="${c}"/><circle cx="4.2" cy="7.5" r="1.5" fill="${c}"/>`,
  },
  {
    id: 'redis',
    name: 'Redis',
    category: 'databases-cloud',
    color: '#DC382D',
    svg: (c) =>
      `<path d="M12 4l8 3.5-8 3.5-8-3.5L12 4Z" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"/><path d="M4 11.5L12 15l8-3.5" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 15.5L12 19l8-3.5" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: 'firebase',
    name: 'Firebase',
    category: 'databases-cloud',
    color: '#FFCA28',
    svg: (c) =>
      `<path d="M6 17L9 4l4 6.5L17 7l1 10-6 4-6-4Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><path d="M6 17l7-6.5" stroke="${c}" stroke-width="1.5"/>`,
  },
  {
    id: 'supabase',
    name: 'Supabase',
    category: 'databases-cloud',
    color: '#3ECF8E',
    svg: (c) =>
      `<path d="M13 3L5.5 13H12l-1 8 7.5-10H12l1-8Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/>`,
  },
  {
    id: 'aws',
    name: 'AWS',
    category: 'databases-cloud',
    color: '#FF9900',
    svg: (c) =>
      `<text x="12" y="12.5" text-anchor="middle" font-family="ui-monospace,monospace" font-size="7.6" font-weight="800" fill="${c}">AWS</text><path d="M4.5 16c4.5 3 10.5 3 15 0" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/><path d="M17.5 15l2 1-.6 2.1" stroke="${c}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: 'gcp',
    name: 'GCP',
    category: 'databases-cloud',
    color: '#4285F4',
    svg: (c) =>
      `<path d="M7.5 18H17a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.6-1.4A3.8 3.8 0 0 0 7.5 18Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/>`,
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare',
    category: 'databases-cloud',
    color: '#F38020',
    svg: (c) =>
      `<path d="M6.5 17H19a3 3 0 0 0 .4-6 4.8 4.8 0 0 0-9.2-1.2A3.6 3.6 0 0 0 6.5 17Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><path d="M3 13h3M4 15.5h2" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`,
  },
  {
    id: 'kubernetes',
    name: 'Kubernetes',
    category: 'databases-cloud',
    color: '#326CE5',
    svg: (c) =>
      `<polygon points="12,3 19.5,6.8 21,15 15.8,20.5 8.2,20.5 3,15 4.5,6.8" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" stroke="${c}" stroke-width="1.6"/><path d="M12 5v4M12 15v4M5.8 9.2l3.4 1.8M18.2 9.2l-3.4 1.8M7 17l2.8-2.6M17 17l-2.8-2.6" stroke="${c}" stroke-width="1.4" stroke-linecap="round"/>`,
  },
  {
    id: 'nginx',
    name: 'Nginx',
    category: 'databases-cloud',
    color: '#009639',
    svg: (c) =>
      `<polygon points="12,2.5 20.2,7.2 20.2,16.8 12,21.5 3.8,16.8 3.8,7.2" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.5 16V8l7 8V8" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: 'prisma',
    name: 'Prisma',
    category: 'databases-cloud',
    color: '#5A67D8',
    svg: (c) =>
      `<path d="M11 3.5L4.5 16.5l7 4 8-3L11 3.5Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><line x1="11" y1="3.5" x2="11.5" y2="20.5" stroke="${c}" stroke-width="1.6"/>`,
  },
  {
    id: 'bun',
    name: 'Bun',
    category: 'frameworks',
    color: '#FBF0DF',
    svg: (c) =>
      `<ellipse cx="12" cy="13" rx="8.5" ry="7" stroke="${c}" stroke-width="1.8"/><path d="M10 6.5l1.5 1.8M14 6.5l-1.5 1.8" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/><circle cx="9.2" cy="13.2" r="1" fill="${c}"/><circle cx="14.8" cy="13.2" r="1" fill="${c}"/><path d="M10.5 15.8q1.5 1.2 3 0" stroke="${c}" stroke-width="1.4" stroke-linecap="round"/>`,
  },
  {
    id: 'deno',
    name: 'Deno',
    category: 'frameworks',
    color: '#70FFAF',
    svg: (c) =>
      `<circle cx="12" cy="12" r="9" stroke="${c}" stroke-width="1.8"/><path d="M8.5 19c0-5 2-8.5 5-9.5 1.8-.6 3.5-.1 4.5.8" stroke="${c}" stroke-width="1.7" stroke-linecap="round"/><circle cx="14.5" cy="11.2" r="1" fill="${c}"/>`,
  },
  {
    id: 'tauri',
    name: 'Tauri',
    category: 'frameworks',
    color: '#24C8DB',
    svg: (c) =>
      `<path d="M14.5 5a4.5 4.5 0 0 0-4.3 3.2" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/><path d="M9.5 19a4.5 4.5 0 0 0 4.3-3.2" stroke="#FFC131" stroke-width="1.8" stroke-linecap="round"/><circle cx="14.5" cy="9" r="2" fill="#FFC131"/><circle cx="9.5" cy="15" r="2" fill="${c}"/>`,
  },
  {
    id: 'electron',
    name: 'Electron',
    category: 'frameworks',
    color: '#47848F',
    svg: (c) =>
      `<circle cx="12" cy="12" r="1.8" fill="${c}"/><ellipse cx="12" cy="12" rx="9" ry="3.5" transform="rotate(30 12 12)" stroke="${c}" stroke-width="1.5"/><ellipse cx="12" cy="12" rx="9" ry="3.5" transform="rotate(-30 12 12)" stroke="${c}" stroke-width="1.5"/><circle cx="19.5" cy="12" r="1.4" fill="${c}"/>`,
  },
  {
    id: 'neovim',
    name: 'Neovim',
    category: 'tools-os',
    color: '#57A143',
    svg: (c) =>
      `<path d="M5 4l3 2v12l-3 2V4Z" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/><path d="M19 4l-3 2v12l3 2V4Z" stroke="#519ABA" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 6l8 12" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`,
  },
  {
    id: 'sass',
    name: 'Sass',
    category: 'languages',
    color: '#CC6699',
    svg: (c) =>
      `<circle cx="12" cy="12" r="9" stroke="${c}" stroke-width="1.7"/><text x="12" y="15" text-anchor="middle" font-family="ui-monospace,monospace" font-size="8.2" font-weight="800" font-style="italic" fill="${c}">Sass</text>`,
  },
]
