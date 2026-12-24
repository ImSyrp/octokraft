import { DEVOPS_TECH_ICONS } from './tech-devops.js'
import { DYLAN_TECH_ICONS, type TechCategory, type TechIconDef } from './tech-dylan.js'
import { MODERN_TECH_ICONS } from './tech-modern.js'

export { DIVIDER_ICON_IDS, type DividerIconId, getDividerIconSvg } from './dividers.js'
export {
  getSocialIcon,
  SOCIAL_ICON_LIST,
  SOCIAL_PLATFORM_IDS,
  type SocialIconDef,
  type SocialPlatformId,
} from './social.js'
export type { TechCategory, TechIconDef }

export const TECH_CATEGORIES: { id: TechCategory; label: string }[] = [
  { id: 'languages', label: 'Languages & Markup' },
  { id: 'frameworks', label: 'Frameworks & Runtimes' },
  { id: 'databases-cloud', label: 'Databases, Cloud & DevOps' },
  { id: 'tools-os', label: 'OS, Lab & Tools' },
]

export const TECH_ICONS: TechIconDef[] = [
  ...DYLAN_TECH_ICONS,
  ...MODERN_TECH_ICONS,
  ...DEVOPS_TECH_ICONS,
]

const TECH_ICON_MAP = new Map<string, TechIconDef>(TECH_ICONS.map((icon) => [icon.id, icon]))

export function getTechIcon(id: string): TechIconDef | undefined {
  return TECH_ICON_MAP.get(id.toLowerCase())
}

export function searchTechIcons(query: string, category?: TechCategory | 'all'): TechIconDef[] {
  const q = query.trim().toLowerCase()
  return TECH_ICONS.filter((icon) => {
    if (category && category !== 'all' && icon.category !== category) return false
    if (!q) return true
    return icon.id.includes(q) || icon.name.toLowerCase().includes(q)
  })
}
