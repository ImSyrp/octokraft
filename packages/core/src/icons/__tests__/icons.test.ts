import { describe, expect, it } from 'vitest'
import { DIVIDER_ICON_IDS, getDividerIconSvg } from '../dividers.js'
import { getTechIcon, searchTechIcons, TECH_ICONS } from '../index.js'
import { getSocialIcon, SOCIAL_PLATFORM_IDS } from '../social.js'

describe('icons registry', () => {
  it('provides 82 unique tech vector icons across 4 categories', () => {
    expect(TECH_ICONS).toHaveLength(82)
    const ids = new Set(TECH_ICONS.map((icon) => icon.id))
    expect(ids.size).toBe(82)
    expect(getTechIcon('go')?.name).toBe('Go')
    expect(getTechIcon('rust')?.name).toBe('Rust')
    expect(getTechIcon('cloudflare')?.category).toBe('databases-cloud')
    expect(getTechIcon('terraform')?.name).toBe('Terraform')
    expect(getTechIcon('grafana')?.category).toBe('databases-cloud')
    expect(getTechIcon('trivy')?.name).toBe('Trivy')
    expect(getTechIcon('githubactions')?.name).toBe('GitHub Actions')
  })

  it('filters tech icons by query and category', () => {
    const results = searchTechIcons('script', 'languages')
    expect(results.map((r) => r.id)).toContain('typescript')
    expect(results.map((r) => r.id)).toContain('javascript')
  })

  it('provides 12 social platform icons and 10 divider icons', () => {
    expect(SOCIAL_PLATFORM_IDS).toHaveLength(12)
    expect(DIVIDER_ICON_IDS).toHaveLength(10)
    for (const platform of SOCIAL_PLATFORM_IDS) {
      expect(getSocialIcon(platform).svg('#fff').length).toBeGreaterThan(10)
    }
    for (const icon of DIVIDER_ICON_IDS) {
      expect(getDividerIconSvg(icon, '#4ade80', '#22c55e').length).toBeGreaterThan(10)
    }
  })
})
