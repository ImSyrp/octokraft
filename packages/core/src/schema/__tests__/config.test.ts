import { describe, expect, it } from 'vitest'
import { parseProfileConfig } from '../config.js'

const VALID_CONFIG = {
  schemaVersion: 1 as const,
  meta: {
    username: 'ImSyrp',
    displayName: 'Dylan',
    assetsDir: 'assets',
    readmePath: 'README.md',
  },
  theme: {
    preset: 'emerald-terminal' as const,
    radius: 'rounded' as const,
    animations: true,
    fontStyle: 'mono' as const,
  },
  customEmblems: {},
  blocks: [
    {
      id: 'hero-main',
      type: 'hero' as const,
      enabled: true,
      variant: 'terminal-dev' as const,
      greeting: 'Hello world!',
      title: 'I am Dylan',
      subtitle: 'Systems & Backend Engineer',
      taglines: ['Clean Architecture', 'Open-Source Tooling'],
      rolePills: ['Backend', 'Systems'],
      statusBadge: 'Building',
      location: 'Nicaragua',
      emblemId: 'globe',
    },
  ],
}

describe('profileConfigSchema', () => {
  it('parses a valid config cleanly', () => {
    const parsed = parseProfileConfig(VALID_CONFIG)
    expect(parsed.meta.username).toBe('ImSyrp')
    expect(parsed.blocks).toHaveLength(1)
  })

  it('rejects path traversal in assetsDir and readmePath', () => {
    expect(() =>
      parseProfileConfig({
        ...VALID_CONFIG,
        meta: { ...VALID_CONFIG.meta, assetsDir: '../evil' },
      }),
    ).toThrow()

    expect(() =>
      parseProfileConfig({
        ...VALID_CONFIG,
        meta: { ...VALID_CONFIG.meta, assetsDir: '/etc/passwd' },
      }),
    ).toThrow()

    expect(() =>
      parseProfileConfig({
        ...VALID_CONFIG,
        meta: { ...VALID_CONFIG.meta, readmePath: '../README.md' },
      }),
    ).toThrow()
  })

  it('rejects duplicate or invalid block ids', () => {
    expect(() =>
      parseProfileConfig({
        ...VALID_CONFIG,
        blocks: [VALID_CONFIG.blocks[0], { ...VALID_CONFIG.blocks[0] }],
      }),
    ).toThrow(/Duplicate block id/i)

    expect(() =>
      parseProfileConfig({
        ...VALID_CONFIG,
        blocks: [{ ...VALID_CONFIG.blocks[0], id: 'Bad ID!' }],
      }),
    ).toThrow()
  })

  it('validates custom 16x16 pixel emblem palette and grid keys', () => {
    const validGrid = Array.from({ length: 16 }, (_, r) =>
      r === 0 ? 'a' + '.'.repeat(15) : '.'.repeat(16),
    )
    const parsed = parseProfileConfig({
      ...VALID_CONFIG,
      customEmblems: {
        'pixel-heart': {
          name: 'Heart',
          palette: { a: '#4ade80' },
          grid: validGrid,
          effect: 'float',
        },
      },
    })
    expect(parsed.customEmblems['pixel-heart']?.grid).toHaveLength(16)

    expect(() =>
      parseProfileConfig({
        ...VALID_CONFIG,
        customEmblems: {
          bad: {
            name: 'Bad',
            palette: { a: '#4ade80' },
            grid: Array.from({ length: 16 }, () => 'z'.repeat(16)),
            effect: 'none',
          },
        },
      }),
    ).toThrow()

    expect(() =>
      parseProfileConfig({
        ...VALID_CONFIG,
        customEmblems: {
          badColor: {
            name: 'Bad Color',
            palette: { a: 'not-hex' },
            grid: validGrid,
            effect: 'none',
          },
        },
      }),
    ).toThrow()
  })

  it('validates accentOverride hex color', () => {
    expect(() =>
      parseProfileConfig({
        ...VALID_CONFIG,
        theme: { ...VALID_CONFIG.theme, accentOverride: 'red' },
      }),
    ).toThrow()
  })

  it('validates v1.1 typing-banner, skill-radar, vim-split portrait, and yaml-tree blocks', () => {
    const parsed = parseProfileConfig({
      ...VALID_CONFIG,
      theme: { ...VALID_CONFIG.theme, preset: 'city-pop' },
      blocks: [
        {
          ...VALID_CONFIG.blocks[0],
          variant: 'vim-split',
          portrait: { size: 32, pixels: '0'.repeat(1024), algorithm: 'atkinson' },
          yamlLines: [{ key: 'role', value: 'DevOps Engineer' }],
        },
        {
          id: 'typing-main',
          type: 'typing-banner',
          enabled: true,
          lines: ['Cloud Native', 'Kubernetes & IaC'],
          speedSeconds: 3,
          prefix: '$ ',
          align: 'center',
          showCursor: true,
        },
        {
          id: 'radar-main',
          type: 'skill-radar',
          enabled: true,
          mode: 'dual',
          primary: {
            title: 'DevOps Skills',
            axes: [
              { label: 'CI/CD', value: 90 },
              { label: 'Cloud', value: 85 },
              { label: 'K8s', value: 88 },
              { label: 'IaC', value: 82 },
              { label: 'Obs', value: 78 },
            ],
          },
          secondary: {
            title: 'Languages',
            axes: [
              { label: 'Python', value: 88 },
              { label: 'Go', value: 82 },
              { label: 'TS', value: 80 },
              { label: 'Bash', value: 92 },
              { label: 'SQL', value: 75 },
            ],
          },
          caption: 'signals: healthy',
        },
        {
          id: 'div-cli',
          type: 'divider',
          enabled: true,
          variant: 'cli-command',
          label: 'kubectl get signals --all-namespaces',
          icon: 'terminal',
        },
        {
          id: 'stack-yaml',
          type: 'tech-stack',
          enabled: true,
          style: 'yaml-tree',
          layout: 'board',
          commandTitle: 'cat tech-stack.yaml',
          statusFooter: 'status: ready · environment: production',
          groups: [{ title: 'Cloud', icons: ['aws', 'terraform'] }],
        },
      ],
    })
    expect(parsed.blocks).toHaveLength(5)
  })

  it('validates creative hero customization fields and spotlight-glass variant', () => {
    const parsed = parseProfileConfig({
      ...VALID_CONFIG,
      blocks: [
        {
          ...VALID_CONFIG.blocks[0],
          variant: 'spotlight-glass',
          pattern: 'grid',
          visualMode: 'portrait',
          visualPosition: 'left',
          accentOverride: '#f97316',
          secondaryOverride: '#38bdf8',
          showGlow: true,
          showBorder: false,
          windowTitle: 'custom.yml',
          portrait: { size: 32, pixels: '1'.repeat(1024), algorithm: 'bayer' },
        },
      ],
    })
    expect(parsed.blocks).toHaveLength(1)

    expect(() =>
      parseProfileConfig({
        ...VALID_CONFIG,
        blocks: [{ ...VALID_CONFIG.blocks[0], accentOverride: 'orange' }],
      }),
    ).toThrow()

    expect(() =>
      parseProfileConfig({
        ...VALID_CONFIG,
        blocks: [{ ...VALID_CONFIG.blocks[0], secondaryOverride: '#123' }],
      }),
    ).toThrow()
  })

  it('validates HD stipple portrait resolutions, packedBits, morph logos, and 18 YAML rows', () => {
    for (const size of [8, 16, 32, 64, 128, 180, 256] as const) {
      const byteLen = Math.ceil((size * size) / 8)
      const packedBits = Buffer.alloc(byteLen, 0xaa).toString('base64')
      const parsed = parseProfileConfig({
        ...VALID_CONFIG,
        blocks: [
          {
            ...VALID_CONFIG.blocks[0],
            variant: 'vim-split',
            portrait: {
              size,
              bitDepth: '1bit',
              algorithm: 'floyd-steinberg',
              packedBits,
              morphLogos: ['linux', 'kubernetes'],
              customMorphLogo: {
                name: 'custom-tux',
                size: 128,
                packedBits: Buffer.alloc(2048, 0x55).toString('base64'),
              },
              morphShuffle: true,
              morphSeed: 42,
            },
            yamlLines: Array.from({ length: 18 }, (_, i) => ({
              key: i % 6 === 0 ? 'section' : `k${i}`,
              value: i % 6 === 0 ? '' : `value ${i}`,
            })),
          },
        ],
      })
      expect(parsed.blocks).toHaveLength(1)
    }

    expect(() =>
      parseProfileConfig({
        ...VALID_CONFIG,
        blocks: [
          {
            ...VALID_CONFIG.blocks[0],
            portrait: { size: 32, algorithm: 'floyd-steinberg' },
          },
        ],
      }),
    ).toThrow()

    expect(() =>
      parseProfileConfig({
        ...VALID_CONFIG,
        blocks: [
          {
            ...VALID_CONFIG.blocks[0],
            portrait: {
              size: 128,
              bitDepth: '1bit',
              algorithm: 'floyd-steinberg',
              packedBits: Buffer.alloc(2048, 0xff).toString('base64'),
              morphLogos: ['linux', 'kubernetes', 'docker', 'github'],
            },
          },
        ],
      }),
    ).toThrow()
  })
})
