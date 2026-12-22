export const DIVIDER_ICON_IDS = [
  'code',
  'layers',
  'chart',
  'gamepad',
  'rocket',
  'terminal',
  'star',
  'book',
  'heart',
  'bolt',
] as const

export type DividerIconId = (typeof DIVIDER_ICON_IDS)[number]

const DIVIDER_ICONS: Record<DividerIconId, (primary: string, secondary: string) => string> = {
  code: (p, s) =>
    `<path d="M5 3.5L1.5 7 5 10.5M9 3.5L12.5 7 9 10.5" stroke="${p}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/><line x1="7.8" y1="2.5" x2="6.2" y2="11.5" stroke="${s}" stroke-width="1.25" stroke-linecap="round"/>`,
  layers: (p, s) =>
    `<path d="M7 1.6 L12.6 4.5 L7 7.4 L1.4 4.5 Z" stroke="${p}" stroke-width="1.35" stroke-linejoin="round"/><path d="M1.4 7.4 L7 10.3 L12.6 7.4" stroke="${s}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M1.4 10.1 L7 13 L12.6 10.1" stroke="${p}" stroke-opacity="0.75" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`,
  chart: (p, s) =>
    `<rect x="1.5" y="7.8" width="2.6" height="4.8" rx="1" fill="${s}" fill-opacity="0.85"/><rect x="5.7" y="4.8" width="2.6" height="7.8" rx="1" fill="${p}"/><rect x="9.9" y="1.8" width="2.6" height="10.8" rx="1" fill="${s}"/>`,
  gamepad: (p, s) =>
    `<rect x="0.8" y="3" width="12.4" height="8" rx="4" stroke="${p}" stroke-width="1.35"/><path d="M4.2 5.4 V8.6 M2.6 7 H5.8" stroke="${s}" stroke-width="1.3" stroke-linecap="round"/><circle cx="9.2" cy="6" r="0.9" fill="${p}"/><circle cx="10.8" cy="7.8" r="0.9" fill="${s}"/>`,
  rocket: (p, s) =>
    `<path d="M7 1.4C9.2 3.2 9.8 6.4 9.2 9.6H4.8C4.2 6.4 4.8 3.2 7 1.4Z" stroke="${p}" stroke-width="1.3" stroke-linejoin="round"/><circle cx="7" cy="5.5" r="1.2" fill="${s}"/><path d="M5.2 9.8L7 12.8L8.8 9.8" stroke="${s}" stroke-width="1.25" stroke-linecap="round"/>`,
  terminal: (p, s) =>
    `<rect x="1" y="2" width="12" height="10" rx="2" stroke="${p}" stroke-width="1.3"/><path d="M3.5 5.2L5.5 7 3.5 8.8" stroke="${s}" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/><line x1="7" y1="8.8" x2="10.2" y2="8.8" stroke="${p}" stroke-width="1.25" stroke-linecap="round"/>`,
  star: (p, s) =>
    `<polygon points="7,1.4 8.7,5 12.6,5.5 9.8,8.2 10.5,12.1 7,10.2 3.5,12.1 4.2,8.2 1.4,5.5 5.3,5" stroke="${p}" stroke-width="1.25" stroke-linejoin="round" fill="${s}" fill-opacity="0.25"/>`,
  book: (p, s) =>
    `<path d="M7 3.2C5.2 2.2 2.8 2.4 1.5 3.4V11.2C2.8 10.2 5.2 10 7 11C8.8 10 11.2 10.2 12.5 11.2V3.4C11.2 2.4 8.8 2.2 7 3.2Z" stroke="${p}" stroke-width="1.25" stroke-linejoin="round"/><line x1="7" y1="3.2" x2="7" y2="11" stroke="${s}" stroke-width="1.2"/>`,
  heart: (p, s) =>
    `<path d="M7 12L2.2 7.2A2.9 2.9 0 0 1 6.3 3.1L7 3.8L7.7 3.1A2.9 2.9 0 0 1 11.8 7.2L7 12Z" stroke="${p}" stroke-width="1.3" stroke-linejoin="round" fill="${s}" fill-opacity="0.3"/>`,
  bolt: (p, s) =>
    `<polygon points="8,1.2 2.6,7.8 6.8,7.8 6,12.8 11.4,6.2 7.2,6.2" stroke="${p}" stroke-width="1.25" stroke-linejoin="round" fill="${s}" fill-opacity="0.35"/>`,
}

export function getDividerIconSvg(id: DividerIconId, primary: string, secondary: string): string {
  return DIVIDER_ICONS[id](primary, secondary)
}
