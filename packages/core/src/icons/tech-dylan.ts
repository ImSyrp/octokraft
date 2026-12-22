export type TechCategory = 'languages' | 'frameworks' | 'databases-cloud' | 'tools-os'

export interface TechIconDef {
  id: string
  name: string
  category: TechCategory
  color: string
  svg: (c: string) => string
}

// Ported directly from ImSyrp/Dylan/scripts/generate-tech-stack.mjs (41 hand-crafted 24x24 glyphs).
export const DYLAN_TECH_ICONS: TechIconDef[] = [
  {
    id: 'go',
    name: 'Go',
    category: 'languages',
    color: '#00ADD8',
    svg: (c) =>
      `<rect x="2" y="6" width="20" height="12" rx="6" stroke="${c}" stroke-width="2"/><text x="12" y="15" text-anchor="middle" font-family="ui-monospace,monospace" font-size="8.5" font-weight="800" fill="${c}">GO</text>`,
  },
  {
    id: 'php',
    name: 'PHP',
    category: 'languages',
    color: '#8892BF',
    svg: (c) =>
      `<ellipse cx="12" cy="12" rx="10.5" ry="6.5" stroke="${c}" stroke-width="1.8"/><text x="12" y="14.5" text-anchor="middle" font-family="ui-monospace,monospace" font-size="7.2" font-weight="800" fill="${c}">PHP</text>`,
  },
  {
    id: 'java',
    name: 'Java',
    category: 'languages',
    color: '#F89820',
    svg: (c) =>
      `<path d="M5 10h11v4.5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V10Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><path d="M16 11h2a2 2 0 0 1 0 4h-2" stroke="${c}" stroke-width="1.8"/><path d="M8 7c0-1.5 1.5-2 1.5-3.5M12 7c0-1.5 1.5-2 1.5-3.5" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/><line x1="4" y1="21.5" x2="18" y2="21.5" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/>`,
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'languages',
    color: '#3178C6',
    svg: (c) =>
      `<rect x="3" y="3" width="18" height="18" rx="3.5" stroke="${c}" stroke-width="1.9"/><text x="13" y="16.5" text-anchor="middle" font-family="ui-monospace,monospace" font-size="9" font-weight="800" fill="${c}">TS</text>`,
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'languages',
    color: '#F7DF1E',
    svg: (c) =>
      `<rect x="3" y="3" width="18" height="18" rx="3.5" stroke="${c}" stroke-width="1.9"/><text x="13" y="16.5" text-anchor="middle" font-family="ui-monospace,monospace" font-size="9" font-weight="800" fill="${c}">JS</text>`,
  },
  {
    id: 'python',
    name: 'Python',
    category: 'languages',
    color: '#3776AB',
    svg: (c) =>
      `<path d="M12 3c-3.2 0-3 1.4-3 3v2h5.5v1H7c-2.2 0-4 1.5-4 4s1.8 4 4 4h1.5v-2.2c0-1.7 1.3-3 3-3h4c1.4 0 2.5-1.1 2.5-2.5V6c0-1.6-1.4-3-6-3Zm-1.8 2a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8Z" fill="${c}"/><path d="M12 21c3.2 0 3-1.4 3-3v-2H9.5v-1H17c2.2 0 4-1.5 4-4s-1.8-4-4-4h-1.5v2.2c0 1.7-1.3 3-3 3h-4c-1.4 0-2.5 1.1-2.5 2.5V18c0 1.6 1.4 3 6 3Zm1.8-2a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Z" fill="#FFD43B"/>`,
  },
  {
    id: 'cpp',
    name: 'C++',
    category: 'languages',
    color: '#00599C',
    svg: (c) =>
      `<polygon points="12,2.5 20.5,7.3 20.5,16.7 12,21.5 3.5,16.7 3.5,7.3" stroke="${c}" stroke-width="1.8"/><text x="12" y="14.5" text-anchor="middle" font-family="ui-monospace,monospace" font-size="7.4" font-weight="800" fill="${c}">C++</text>`,
  },
  {
    id: 'c',
    name: 'C',
    category: 'languages',
    color: '#A8B9CC',
    svg: (c) =>
      `<polygon points="12,2.5 20.5,7.3 20.5,16.7 12,21.5 3.5,16.7 3.5,7.3" stroke="${c}" stroke-width="1.8"/><text x="12" y="15.2" text-anchor="middle" font-family="ui-monospace,monospace" font-size="9.5" font-weight="800" fill="${c}">C</text>`,
  },
  {
    id: 'csharp',
    name: 'C#',
    category: 'languages',
    color: '#9B4F96',
    svg: (c) =>
      `<polygon points="12,2.5 20.5,7.3 20.5,16.7 12,21.5 3.5,16.7 3.5,7.3" stroke="${c}" stroke-width="1.8"/><text x="12" y="14.8" text-anchor="middle" font-family="ui-monospace,monospace" font-size="8.2" font-weight="800" fill="${c}">C#</text>`,
  },
  {
    id: 'html5',
    name: 'HTML5',
    category: 'languages',
    color: '#E34F26',
    svg: (c) =>
      `<path d="M4 3h16l-1.5 15.5L12 21l-6.5-2.5L4 3Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><path d="M16 7.5H8l.4 4h7.2l-.5 4.2L12 16.8l-3.1-1.1-.2-2" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: 'css3',
    name: 'CSS3',
    category: 'languages',
    color: '#264DE4',
    svg: (c) =>
      `<path d="M4 3h16l-1.5 15.5L12 21l-6.5-2.5L4 3Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><path d="M7.5 7.5h8.8l-.6 3.8H9.2m6.1 0-.4 4.2-2.9 1.1-2.9-1.1-.2-1.8" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: 'laravel',
    name: 'Laravel',
    category: 'frameworks',
    color: '#FF2D20',
    svg: (c) =>
      `<path d="M4 6l4-2 4 2v7l4-2 4 2v5l-4 2-4-2v-3l-4 2-4-2V6Z" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"/><path d="M8 4v9m4-7v7m4 2v5" stroke="${c}" stroke-width="1.4"/>`,
  },
  {
    id: 'vue',
    name: 'Vue 3',
    category: 'frameworks',
    color: '#42B883',
    svg: (c) =>
      `<polygon points="2.5,4.5 9.5,4.5 12,8.8 14.5,4.5 21.5,4.5 12,20.5" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><polyline points="6.8,4.5 12,13.5 17.2,4.5" stroke="#35495E" stroke-width="1.8" stroke-linejoin="round"/>`,
  },
  {
    id: 'wails',
    name: 'Wails',
    category: 'frameworks',
    color: '#DF2C35',
    svg: (c) =>
      `<rect x="3" y="4" width="18" height="16" rx="3" stroke="${c}" stroke-width="1.8"/><path d="M6.5 9.5l2.2 6 3.3-4.5 3.3 4.5 2.2-6" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: 'express',
    name: 'Express',
    category: 'frameworks',
    color: '#A1A1AA',
    svg: (c) =>
      `<circle cx="12" cy="12" r="9.2" stroke="${c}" stroke-width="1.6" stroke-dasharray="3 2"/><text x="12" y="15" text-anchor="middle" font-family="ui-monospace,monospace" font-size="8.5" font-weight="700" fill="${c}">ex</text>`,
  },
  {
    id: 'vite',
    name: 'Vite',
    category: 'frameworks',
    color: '#BD34FE',
    svg: (c) =>
      `<polygon points="21,4 12,21 3,4 12,7.5" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><polyline points="14,5.5 9.5,12 13,12 10.5,17" stroke="#FFEA83" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: 'nodejs',
    name: 'Node.js',
    category: 'frameworks',
    color: '#5FA04E',
    svg: (c) =>
      `<polygon points="12,2.5 20,7 20,17 12,21.5 4,17 4,7" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.5 15V9l5 6V9" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: 'tailwind',
    name: 'Tailwind',
    category: 'frameworks',
    color: '#38BDF8',
    svg: (c) =>
      `<path d="M12 6c-2.8 0-4.5 1.4-5.2 4.2 1-1.4 2.2-1.9 3.6-1.6.8.2 1.3.8 1.9 1.4 1 1 2.1 2 4.5 2 2.8 0 4.5-1.4 5.2-4.2-1 1.4-2.2 1.9-3.6 1.6-.8-.2-1.3-.8-1.9-1.4-1-1-2.1-2-4.5-2Zm-5.2 6.8C4 12.8 2.3 14.2 1.6 17c1-1.4 2.2-1.9 3.6-1.6.8.2 1.3.8 1.9 1.4 1 1 2.1 2 4.5 2 2.8 0 4.5-1.4 5.2-4.2-1 1.4-2.2 1.9-3.6 1.6-.8-.2-1.3-.8-1.9-1.4-1-1-2.1-2-4.5-2Z" fill="${c}"/>`,
  },
  {
    id: 'godot',
    name: 'Godot',
    category: 'frameworks',
    color: '#478CBF',
    svg: (c) =>
      `<path d="M4.5 9.5 7 5l2.5 2h5L17 5l2.5 4.5v5.5a6 6 0 0 1-6 5.5h-3a6 6 0 0 1-6-5.5V9.5Z" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"/><circle cx="9.2" cy="12" r="1.4" fill="${c}"/><circle cx="14.8" cy="12" r="1.4" fill="${c}"/><path d="M8.5 16h7" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`,
  },
  {
    id: 'npm',
    name: 'npm',
    category: 'frameworks',
    color: '#CB3837',
    svg: (c) =>
      `<rect x="2.5" y="7" width="19" height="10" rx="2" stroke="${c}" stroke-width="1.8"/><text x="12" y="14.5" text-anchor="middle" font-family="ui-monospace,monospace" font-size="7.8" font-weight="800" fill="${c}">npm</text>`,
  },
  {
    id: 'pnpm',
    name: 'pnpm',
    category: 'frameworks',
    color: '#F69220',
    svg: (c) =>
      `<rect x="3" y="3" width="5" height="5" rx="1" fill="${c}"/><rect x="9.5" y="3" width="5" height="5" rx="1" fill="${c}"/><rect x="16" y="3" width="5" height="5" rx="1" fill="${c}"/><rect x="9.5" y="9.5" width="5" height="5" rx="1" fill="${c}"/><rect x="16" y="9.5" width="5" height="5" rx="1" fill="#A1A1AA"/><rect x="3" y="16" width="5" height="5" rx="1" fill="#A1A1AA"/><rect x="9.5" y="16" width="5" height="5" rx="1" fill="#A1A1AA"/><rect x="16" y="16" width="5" height="5" rx="1" fill="#A1A1AA"/>`,
  },
  {
    id: 'composer',
    name: 'Composer',
    category: 'frameworks',
    color: '#C084FC',
    svg: (c) =>
      `<path d="M7 18V7.5L15 5v10.5" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="5.5" cy="18" r="2.2" fill="${c}"/><circle cx="13.5" cy="15.5" r="2.2" fill="${c}"/><path d="M18 8c1.4 1.5 1.4 4 0 5.5" stroke="${c}" stroke-width="1.7" stroke-linecap="round"/>`,
  },
  {
    id: 'mysql',
    name: 'MySQL',
    category: 'databases-cloud',
    color: '#00758F',
    svg: (c) =>
      `<ellipse cx="12" cy="6.5" rx="7.5" ry="3" stroke="${c}" stroke-width="1.8"/><path d="M4.5 6.5v11c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-11" stroke="${c}" stroke-width="1.8"/><path d="M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3" stroke="${c}" stroke-width="1.6"/>`,
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    category: 'databases-cloud',
    color: '#336791',
    svg: (c) =>
      `<path d="M12 4c-4.5 0-7.5 2.6-7.5 6.8 0 3.2 1.8 5.2 4 6v3.7l2.5-1.5 1 .2c4.5 0 7.5-2.8 7.5-8.4C19.5 6.6 16.5 4 12 4Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="9.8" cy="10" r="1" fill="${c}"/><circle cx="14.2" cy="10" r="1" fill="${c}"/><path d="M16 14c1 1.5.5 3.5-1 4.2" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`,
  },
  {
    id: 'mongodb',
    name: 'MongoDB',
    category: 'databases-cloud',
    color: '#47A248',
    svg: (c) =>
      `<path d="M12 2.5c3.8 4 5.5 7.5 5.5 11.2 0 3.2-2.2 5.4-5.5 6.8-3.3-1.4-5.5-3.6-5.5-6.8C6.5 10 8.2 6.5 12 2.5Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><line x1="12" y1="8" x2="12" y2="22" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`,
  },
  {
    id: 'sqlite',
    name: 'SQLite',
    category: 'databases-cloud',
    color: '#60A5FA',
    svg: (c) =>
      `<rect x="4" y="4" width="16" height="16" rx="3" stroke="${c}" stroke-width="1.8"/><path d="M7.5 15.5c2-4.5 5-7 9-8-1.5 3.5-4.5 6.5-9 8Z" fill="${c}"/>`,
  },
  {
    id: 'sqlserver',
    name: 'SQL Server',
    category: 'databases-cloud',
    color: '#EF4444',
    svg: (c) =>
      `<ellipse cx="11" cy="6.5" rx="6.5" ry="2.6" stroke="${c}" stroke-width="1.7"/><path d="M4.5 6.5v10.5c0 1.4 2.9 2.6 6.5 2.6s6.5-1.2 6.5-2.6V6.5" stroke="${c}" stroke-width="1.7"/><path d="M18.5 12l2.5 2.5-2.5 2.5" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: 'digitalocean',
    name: 'DigitalOcean',
    category: 'databases-cloud',
    color: '#0080FF',
    svg: (c) =>
      `<path d="M12 19a7 7 0 1 0-7-7h3.2a3.8 3.8 0 1 1 3.8 3.8V19Z" fill="${c}"/><rect x="8.2" y="15.2" width="3" height="3" fill="${c}"/><rect x="5.5" y="18.2" width="2.5" height="2.5" fill="${c}"/>`,
  },
  {
    id: 'docker',
    name: 'Docker',
    category: 'databases-cloud',
    color: '#2496ED',
    svg: (c) =>
      `<rect x="6" y="7" width="3" height="3" rx=".5" fill="${c}"/><rect x="10" y="7" width="3" height="3" rx=".5" fill="${c}"/><rect x="10" y="3.3" width="3" height="3" rx=".5" fill="${c}"/><rect x="14" y="7" width="3" height="3" rx=".5" fill="${c}"/><path d="M3 12h16.5c.8 0 1.4-.5 1.8-1.2.4.9.5 2-.1 3-1 2.7-4 5.2-9 5.2-5.3 0-8.7-2.6-9.2-7Z" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"/>`,
  },
  {
    id: 'git',
    name: 'Git',
    category: 'databases-cloud',
    color: '#F05032',
    svg: (c) =>
      `<rect x="4.5" y="4.5" width="15" height="15" rx="2.5" transform="rotate(45 12 12)" stroke="${c}" stroke-width="1.8"/><circle cx="12" cy="8.5" r="1.4" fill="${c}"/><circle cx="12" cy="15.5" r="1.4" fill="${c}"/><circle cx="15.5" cy="12" r="1.4" fill="${c}"/><path d="M12 9.8v4.4M12 11l2.5 1" stroke="${c}" stroke-width="1.6"/>`,
  },
  {
    id: 'github',
    name: 'GitHub',
    category: 'databases-cloud',
    color: '#94A3B8',
    svg: (c) =>
      `<path d="M12 3a9 9 0 0 0-2.85 17.54c.45.08.62-.2.62-.43v-1.5c-2.5.54-3.03-1.06-3.03-1.06-.41-1.04-1-1.32-1-1.32-.82-.56.06-.55.06-.55.9.06 1.38.93 1.38.93.8 1.38 2.11.98 2.62.75.08-.58.31-.98.57-1.2-2-.23-4.1-1-4.1-4.44 0-.98.35-1.78.93-2.4-.09-.23-.4-1.15.09-2.4 0 0 .76-.24 2.48.92a8.6 8.6 0 0 1 4.5 0c1.72-1.16 2.48-.92 2.48-.92.49 1.25.18 2.17.09 2.4.58.62.93 1.42.93 2.4 0 3.45-2.1 4.21-4.11 4.43.32.28.61.82.61 1.66v2.46c0 .24.16.52.62.43A9 9 0 0 0 12 3Z" fill="${c}"/>`,
  },
  {
    id: 'postman',
    name: 'Postman',
    category: 'databases-cloud',
    color: '#FF6C37',
    svg: (c) =>
      `<circle cx="12" cy="12" r="9" stroke="${c}" stroke-width="1.8"/><path d="M8.5 15.5l6.8-6.8m-2.3 0h2.3v2.3" stroke="${c}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: 'linux',
    name: 'Linux',
    category: 'tools-os',
    color: '#EAB308',
    svg: (c) =>
      `<path d="M12 3.5c-2.2 0-3.5 1.8-3.5 4.2 0 1.4-.6 2.5-1.5 3.6-1 1.2-1.5 2.5-1.5 4 0 2.5 2.8 4.2 6.5 4.2s6.5-1.7 6.5-4.2c0-1.5-.5-2.8-1.5-4-.9-1.1-1.5-2.2-1.5-3.6 0-2.4-1.3-4.2-3.5-4.2Z" stroke="${c}" stroke-width="1.7"/><path d="M10.5 9.5h3l-1.5 1.8-1.5-1.8Z" fill="${c}"/><circle cx="10" cy="7.5" r=".9" fill="${c}"/><circle cx="14" cy="7.5" r=".9" fill="${c}"/>`,
  },
  {
    id: 'ubuntu',
    name: 'Ubuntu',
    category: 'tools-os',
    color: '#E95420',
    svg: (c) =>
      `<circle cx="12" cy="12" r="5.5" stroke="${c}" stroke-width="2"/><circle cx="12" cy="4" r="2" fill="${c}"/><circle cx="5.1" cy="16" r="2" fill="${c}"/><circle cx="18.9" cy="16" r="2" fill="${c}"/>`,
  },
  {
    id: 'arch',
    name: 'Arch',
    category: 'tools-os',
    color: '#1793D1',
    svg: (c) =>
      `<path d="M12 3c-1.8 4.6-4.4 9.9-8 16.5 2.5-1.4 4.7-2.2 6.6-2.4-.2-.9-.1-2 .6-2.8.8-.8 2-.8 2.8 0 .7.8.8 1.9.6 2.8 1.9.2 4.1 1 6.6 2.4C16.4 12.9 13.8 7.6 12 3Z" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"/>`,
  },
  {
    id: 'virtualbox',
    name: 'VirtualBox',
    category: 'tools-os',
    color: '#60A5FA',
    svg: (c) =>
      `<polygon points="12,3 20.5,7.5 20.5,16.5 12,21 3.5,16.5 3.5,7.5" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><polyline points="6,11.5 8.8,11.5 10.6,16 12.4,8 14.3,14 15.8,11.5 18,11.5" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: 'cisco',
    name: 'Cisco',
    category: 'tools-os',
    color: '#1BA0D7',
    svg: (c) =>
      `<path d="M4 13v-2m3.2 4V9m3.2 6V7m3.2 8V9m3.2 6v-4m3.2 2v-2" stroke="${c}" stroke-width="2" stroke-linecap="round"/><path d="M5 17.5c4.5 2 9.5 2 14 0" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`,
  },
  {
    id: 'figma',
    name: 'Figma',
    category: 'tools-os',
    color: '#F24E1E',
    svg: () =>
      `<path d="M9 3h3v6H9a3 3 0 0 1 0-6Z" stroke="#F24E1E" stroke-width="1.6"/><path d="M12 3h3a3 3 0 0 1 0 6h-3V3Z" stroke="#FF7262" stroke-width="1.6"/><path d="M9 9h3v6H9a3 3 0 0 1 0-6Z" stroke="#A259FF" stroke-width="1.6"/><circle cx="15" cy="12" r="3" stroke="#1ABCFE" stroke-width="1.6"/><path d="M9 15h3v3a3 3 0 1 1-3-3Z" stroke="#0ACF83" stroke-width="1.6"/>`,
  },
  {
    id: 'vscode',
    name: 'VS Code',
    category: 'tools-os',
    color: '#007ACC',
    svg: (c) =>
      `<path d="M17.5 3.5 20.5 5v14l-3 1.5L7 10.5l-3.5 2.7-1.5-1V11.8l1.5-1 3.5 2.7L17.5 3.5Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><line x1="17.5" y1="4" x2="17.5" y2="20" stroke="${c}" stroke-width="1.7"/>`,
  },
  {
    id: 'visualstudio',
    name: 'Visual Studio',
    category: 'tools-os',
    color: '#A855F7',
    svg: (c) =>
      `<path d="M17.5 3.5 20.5 5v14l-3 1.5L9 13.5 5 16.5l-2-1V8.5l2-1 4 3 8.5-7Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><line x1="17.5" y1="4.5" x2="17.5" y2="19.5" stroke="${c}" stroke-width="1.7"/>`,
  },
  {
    id: 'intellij',
    name: 'IntelliJ',
    category: 'tools-os',
    color: '#FE315D',
    svg: (c) =>
      `<rect x="3.5" y="3.5" width="17" height="17" rx="3" stroke="${c}" stroke-width="1.8"/><text x="10.5" y="13.5" text-anchor="middle" font-family="ui-monospace,monospace" font-size="8.5" font-weight="800" fill="${c}">IJ</text><line x1="7" y1="16.8" x2="13.5" y2="16.8" stroke="#A855F7" stroke-width="1.8" stroke-linecap="round"/>`,
  },
]
