import {
  getStarterTemplate,
  profileBlockSchema,
  profileConfigSchema,
  renderProfileBundle,
  themeConfigSchema,
} from '@gps/core'
import { beforeEach, describe, expect, it } from 'vitest'
import { BLOCK_CATALOG, createDefaultBlock } from '../lib/blockFactory.js'
import { shuffleBlock, shuffleProfile, shuffleTheme } from '../lib/shuffle.js'
import { useStudioStore } from '../store/studioStore.js'

function seededRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 0x100000000
  }
}

describe('shuffle engine', () => {
  beforeEach(() => {
    useStudioStore.getState().resetToDefault()
  })

  it('shuffles all 16 block types into schema-valid configs while preserving user content', () => {
    const rng = seededRng(42)
    expect(BLOCK_CATALOG).toHaveLength(16)

    for (const entry of BLOCK_CATALOG) {
      const original = createDefaultBlock(entry.type, new Set())
      const shuffled = shuffleBlock(original, { rng })
      const parsed = profileBlockSchema.parse(shuffled)

      expect(parsed.id).toBe(original.id)
      expect(parsed.type).toBe(original.type)
      expect(parsed.enabled).toBe(original.enabled)

      if (original.type === 'hero' && parsed.type === 'hero') {
        expect(parsed.title).toBe(original.title)
        expect(parsed.subtitle).toBe(original.subtitle)
        expect(parsed.variant).not.toBe(original.variant)
      }
      if (original.type === 'code-card' && parsed.type === 'code-card') {
        expect(parsed.symbolName).toBe(original.symbolName)
        expect(parsed.entries).toEqual(original.entries)
        expect(parsed.language).not.toBe(original.language)
      }
      if (original.type === 'tech-stack' && parsed.type === 'tech-stack') {
        expect(parsed.groups).toEqual(original.groups)
        expect(parsed.style).not.toBe(original.style)
      }
      if (original.type === 'social-dock' && parsed.type === 'social-dock') {
        expect(parsed.links).toEqual(original.links)
        expect(parsed.footerNote).toBe(original.footerNote)
        expect(parsed.style).not.toBe(original.style)
      }
      if (original.type === 'github-stats' && parsed.type === 'github-stats') {
        expect(parsed.showLanguages).toBe(!original.showLanguages)
      }
      if (original.type === 'streak-snake' && parsed.type === 'streak-snake') {
        expect(parsed.showSnake).toBe(!original.showSnake)
      }
    }
  })

  it('shuffles theme into a valid preset and clears accentOverride', () => {
    const rng = seededRng(7)
    const base = {
      preset: 'emerald-terminal' as const,
      accentOverride: '#ff6b35',
      radius: 'rounded' as const,
      animations: true,
      fontStyle: 'mono' as const,
    }
    const next = themeConfigSchema.parse(shuffleTheme(base, rng))
    expect(next.preset).not.toBe(base.preset)
    expect(next.accentOverride).toBeUndefined()
    expect(next.animations).toBe(base.animations)
  })

  it('shuffles starter profiles coherently, keeps disabled blocks untouched, and renders valid SVGs', () => {
    const rng = seededRng(99)
    for (const templateId of ['systems-backend', 'devops-cloud', 'retro-gamer']) {
      const base = getStarterTemplate(templateId).config
      const disabledTarget = base.blocks[base.blocks.length - 1]
      const prepared = {
        ...base,
        blocks: base.blocks.map((b, i) =>
          i === base.blocks.length - 1 ? { ...b, enabled: false } : b,
        ),
      }
      const next = profileConfigSchema.parse(shuffleProfile(prepared, rng))
      expect(next.theme.preset).not.toBe(prepared.theme.preset)

      const enabledDividers = next.blocks.filter((b) => b.type === 'divider' && b.enabled)
      if (enabledDividers.length > 1) {
        const variants = new Set(
          enabledDividers.map((d) => (d.type === 'divider' ? d.variant : '')),
        )
        expect(variants.size).toBe(1)
      }

      const lastBlock = next.blocks[next.blocks.length - 1]
      expect(lastBlock).toEqual(disabledTarget ? { ...disabledTarget, enabled: false } : lastBlock)

      const bundle = renderProfileBundle(next)
      expect(bundle.blocks.length).toBeGreaterThan(0)
      for (const entry of bundle.blocks) {
        for (const asset of entry.assets) {
          expect(asset.dark).toContain('<svg')
          expect(asset.light).toContain('<svg')
        }
      }
    }
  })

  it('exposes undoable shuffleAllModules, shuffleBlock, and shuffleTheme actions in studioStore', () => {
    const store = useStudioStore.getState()
    const initialTheme = store.config.theme.preset
    store.shuffleTheme()
    expect(useStudioStore.getState().config.theme.preset).not.toBe(initialTheme)
    useStudioStore.getState().undo()
    expect(useStudioStore.getState().config.theme.preset).toBe(initialTheme)

    const targetBlock = useStudioStore.getState().config.blocks.find((b) => b.type === 'tech-stack')
    expect(targetBlock).toBeDefined()
    if (targetBlock && targetBlock.type === 'tech-stack') {
      const prevStyle = targetBlock.style
      useStudioStore.getState().shuffleBlock(targetBlock.id)
      const after = useStudioStore.getState().config.blocks.find((b) => b.id === targetBlock.id)
      expect(after?.type === 'tech-stack' && after.style).not.toBe(prevStyle)
      useStudioStore.getState().undo()
      const reverted = useStudioStore.getState().config.blocks.find((b) => b.id === targetBlock.id)
      expect(reverted?.type === 'tech-stack' && reverted.style).toBe(prevStyle)
    }

    const beforeGlobal = structuredClone(useStudioStore.getState().config)
    useStudioStore.getState().shuffleAllModules()
    expect(useStudioStore.getState().config.theme.preset).not.toBe(beforeGlobal.theme.preset)
    useStudioStore.getState().undo()
    expect(useStudioStore.getState().config.theme.preset).toBe(beforeGlobal.theme.preset)
  })
})
