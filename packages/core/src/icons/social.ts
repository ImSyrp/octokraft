export const SOCIAL_PLATFORM_IDS = [
  'github',
  'linkedin',
  'x',
  'youtube',
  'discord',
  'website',
  'email',
  'kofi',
  'devto',
  'twitch',
  'instagram',
  'bluesky',
] as const

export type SocialPlatformId = (typeof SOCIAL_PLATFORM_IDS)[number]

export interface SocialIconDef {
  id: SocialPlatformId
  label: string
  color: string
  svg: (c: string) => string
}

const SOCIAL_ICONS: Record<SocialPlatformId, SocialIconDef> = {
  github: {
    id: 'github',
    label: 'GitHub',
    color: '#6e7681',
    svg: (c) =>
      `<path d="M12 3a9 9 0 0 0-2.85 17.54c.45.08.62-.2.62-.43v-1.5c-2.5.54-3.03-1.06-3.03-1.06-.41-1.04-1-1.32-1-1.32-.82-.56.06-.55.06-.55.9.06 1.38.93 1.38.93.8 1.38 2.11.98 2.62.75.08-.58.31-.98.57-1.2-2-.23-4.1-1-4.1-4.44 0-.98.35-1.78.93-2.4-.09-.23-.4-1.15.09-2.4 0 0 .76-.24 2.48.92a8.6 8.6 0 0 1 4.5 0c1.72-1.16 2.48-.92 2.48-.92.49 1.25.18 2.17.09 2.4.58.62.93 1.42.93 2.4 0 3.45-2.1 4.21-4.11 4.43.32.28.61.82.61 1.66v2.46c0 .24.16.52.62.43A9 9 0 0 0 12 3Z" fill="${c}"/>`,
  },
  linkedin: {
    id: 'linkedin',
    label: 'LinkedIn',
    color: '#0A66C2',
    svg: (c) =>
      `<rect x="3" y="3" width="18" height="18" rx="3" stroke="${c}" stroke-width="1.8"/><path d="M8 10.5V16.5M8 7.5v.1M12 16.5v-6m0 2c0-1.3 1-2 2.2-2s2 .8 2 2.2v3.8" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/>`,
  },
  x: {
    id: 'x',
    label: 'X',
    color: '#71717A',
    svg: (c) =>
      `<path d="M4.5 4h3.2l4.1 5.6L16.5 4H19l-5.8 7 6.3 9h-3.2l-4.6-6.2L6.5 20H4l6.2-7.5L4.5 4Z" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/>`,
  },
  youtube: {
    id: 'youtube',
    label: 'YouTube',
    color: '#FF0000',
    svg: (c) =>
      `<rect x="3" y="5.5" width="18" height="13" rx="3.5" stroke="${c}" stroke-width="1.8"/><polygon points="10.2,9 15.6,12 10.2,15" fill="${c}"/>`,
  },
  discord: {
    id: 'discord',
    label: 'Discord',
    color: '#5865F2',
    svg: (c) =>
      `<path d="M6.5 7.5C9 6.2 15 6.2 17.5 7.5l1.8 7.5c-1.8 1.5-3.8 2.2-5.5 2.5l-.8-1.5m-2 0l-.8 1.5c-1.7-.3-3.7-1-5.5-2.5L6.5 7.5Z" stroke="${c}" stroke-width="1.7" stroke-linejoin="round"/><circle cx="9.5" cy="12" r="1.2" fill="${c}"/><circle cx="14.5" cy="12" r="1.2" fill="${c}"/>`,
  },
  website: {
    id: 'website',
    label: 'Website',
    color: '#0EA5E9',
    svg: (c) =>
      `<circle cx="12" cy="12" r="9" stroke="${c}" stroke-width="1.8"/><ellipse cx="12" cy="12" rx="4" ry="9" stroke="${c}" stroke-width="1.5"/><line x1="3" y1="12" x2="21" y2="12" stroke="${c}" stroke-width="1.5"/>`,
  },
  email: {
    id: 'email',
    label: 'Email',
    color: '#10B981',
    svg: (c) =>
      `<rect x="3" y="5.5" width="18" height="13" rx="2.5" stroke="${c}" stroke-width="1.8"/><path d="M3.8 6.8L12 13l8.2-6.2" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  kofi: {
    id: 'kofi',
    label: 'Ko-fi',
    color: '#FF5E5B',
    svg: (c) =>
      `<rect x="4" y="7" width="13" height="10" rx="3" stroke="${c}" stroke-width="1.8"/><path d="M17 9h1.5a2.5 2.5 0 0 1 0 5H17" stroke="${c}" stroke-width="1.8"/><path d="M10.5 14.3l-2-2a1.3 1.3 0 0 1 2-1.8 1.3 1.3 0 0 1 2 1.8l-2 2Z" fill="${c}"/>`,
  },
  devto: {
    id: 'devto',
    label: 'DEV.to',
    color: '#8B5CF6',
    svg: (c) =>
      `<rect x="3" y="5" width="18" height="14" rx="2.5" stroke="${c}" stroke-width="1.8"/><text x="12" y="14.6" text-anchor="middle" font-family="ui-monospace,monospace" font-size="6.8" font-weight="800" fill="${c}">DEV</text>`,
  },
  twitch: {
    id: 'twitch',
    label: 'Twitch',
    color: '#9146FF',
    svg: (c) =>
      `<path d="M5 4h14v10l-4 4h-3l-2.5 2.5V18H5V4Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><line x1="10" y1="8.5" x2="10" y2="12.5" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/><line x1="14.5" y1="8.5" x2="14.5" y2="12.5" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/>`,
  },
  instagram: {
    id: 'instagram',
    label: 'Instagram',
    color: '#E4405F',
    svg: (c) =>
      `<rect x="4" y="4" width="16" height="16" rx="4.5" stroke="${c}" stroke-width="1.8"/><circle cx="12" cy="12" r="3.6" stroke="${c}" stroke-width="1.7"/><circle cx="16.5" cy="7.5" r="1" fill="${c}"/>`,
  },
  bluesky: {
    id: 'bluesky',
    label: 'Bluesky',
    color: '#0085FF',
    svg: (c) =>
      `<path d="M12 12c-2-3.5-5.8-7.5-7.8-6.2-1.2.8-.6 4.5.3 6.2.7 1.3 2.5 2 4 2-2.2.4-3.8 1.4-3 3.2.8 1.8 3.6 2 6.5-1.2 2.9 3.2 5.7 3 6.5 1.2.8-1.8-.8-2.8-3-3.2 1.5 0 3.3-.7 4-2 .9-1.7 1.5-5.4.3-6.2-2-1.3-5.8 2.7-7.8 6.2Z" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/>`,
  },
}

export function getSocialIcon(platform: SocialPlatformId): SocialIconDef {
  return SOCIAL_ICONS[platform]
}

export const SOCIAL_ICON_LIST: SocialIconDef[] = SOCIAL_PLATFORM_IDS.map((id) => SOCIAL_ICONS[id])
