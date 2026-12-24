import { DEFAULT_SAMPLE_METRICS, STARTER_TEMPLATES } from '@gps/core'
import { strFromU8, unzipSync } from 'fflate'
import { beforeEach, describe, expect, it } from 'vitest'
import { buildProfileZip, svgToDataUri } from '../lib/zipExport.js'
import { STORAGE_KEY, useStudioStore } from '../store/studioStore.js'

beforeEach(() => {
  localStorage.clear()
  useStudioStore.getState().resetToDefault()
})

describe('studioStore', () => {
  it('loads starter templates and supports undo/redo history', () => {
    const store = useStudioStore.getState()
    expect(store.config.theme.preset).toBe('emerald-terminal')

    store.loadTemplate('fullstack-builder')
    expect(useStudioStore.getState().config.theme.preset).toBe('tokyo-night')

    store.undo()
    expect(useStudioStore.getState().config.theme.preset).toBe('emerald-terminal')

    store.redo()
    expect(useStudioStore.getState().config.theme.preset).toBe('tokyo-night')
  })

  it('adds, toggles, reorders, duplicates, and deletes blocks', () => {
    const store = useStudioStore.getState()
    const initialCount = store.config.blocks.length

    store.addBlock('divider')
    const afterAdd = useStudioStore.getState().config.blocks
    expect(afterAdd).toHaveLength(initialCount + 1)
    const addedId = afterAdd[afterAdd.length - 1]?.id ?? ''
    expect(addedId).toBeTruthy()

    store.toggleBlock(addedId)
    expect(useStudioStore.getState().config.blocks.find((b) => b.id === addedId)?.enabled).toBe(
      false,
    )

    store.moveBlock(addedId, -1)
    expect(useStudioStore.getState().config.blocks[initialCount - 1]?.id).toBe(addedId)

    store.duplicateBlock(addedId)
    expect(useStudioStore.getState().config.blocks).toHaveLength(initialCount + 2)

    store.removeBlock(addedId)
    expect(useStudioStore.getState().config.blocks).toHaveLength(initialCount + 1)
  })

  it('copies blocks across template switches and supports pasting with unique ids', () => {
    const store = useStudioStore.getState()
    store.loadTemplate('devops-cloud')
    const devopsRadar = useStudioStore
      .getState()
      .config.blocks.find((b) => b.type === 'skill-radar')
    expect(devopsRadar).toBeDefined()
    if (!devopsRadar) return

    useStudioStore.getState().copyBlock(devopsRadar.id)
    useStudioStore.getState().loadTemplate('systems-backend')
    const beforeCount = useStudioStore.getState().config.blocks.length
    expect(useStudioStore.getState().copiedBlock?.id).toBe(devopsRadar.id)

    useStudioStore.getState().pasteBlock()
    const afterBlocks = useStudioStore.getState().config.blocks
    expect(afterBlocks).toHaveLength(beforeCount + 1)
    expect(afterBlocks[afterBlocks.length - 1]?.type).toBe('skill-radar')

    useStudioStore.getState().undo()
    expect(useStudioStore.getState().config.blocks).toHaveLength(beforeCount)
  })

  it('inserts preset blocks from another template and swaps existing hero in-place', () => {
    const devopsHero = STARTER_TEMPLATES.find((t) => t.id === 'devops-cloud')?.config.blocks[0]
    expect(devopsHero?.type).toBe('hero')
    if (devopsHero?.type !== 'hero') return

    const initialLen = useStudioStore.getState().config.blocks.length
    const originalHeroId = useStudioStore.getState().config.blocks[0]?.id

    useStudioStore.getState().insertPresetBlock(devopsHero, { replaceHero: true })
    const afterSwap = useStudioStore.getState().config.blocks
    expect(afterSwap).toHaveLength(initialLen)
    expect(afterSwap[0]?.id).toBe(originalHeroId)
    expect(afterSwap[0]?.type === 'hero' && afterSwap[0].variant).toBe('vim-split')

    useStudioStore.getState().undo()
    const reverted = useStudioStore.getState().config.blocks[0]
    expect(reverted?.type === 'hero' && reverted.variant).not.toBe('vim-split')

    useStudioStore.getState().insertPresetBlock(devopsHero)
    expect(useStudioStore.getState().config.blocks).toHaveLength(initialLen + 1)
  })

  it('upserts and deletes custom 16x16 emblems', () => {
    const grid = Array.from({ length: 16 }, () => '.'.repeat(16))
    useStudioStore.getState().upsertCustomEmblem('spark', {
      name: 'Spark',
      palette: { a: '#4ade80' },
      grid,
      effect: 'twinkle',
    })
    expect(useStudioStore.getState().config.customEmblems.spark?.name).toBe('Spark')

    useStudioStore.getState().deleteCustomEmblem('spark')
    expect(useStudioStore.getState().config.customEmblems.spark).toBeUndefined()
  })

  it('recovers safely and flags banner when localStorage contains corrupt JSON', () => {
    localStorage.setItem(STORAGE_KEY, '{not valid json')
    const recovered = useStudioStore.getState().hydrateFromStorage()
    expect(recovered).toBe(false)
    expect(useStudioStore.getState().recoveryWarning).toBeTruthy()
    expect(useStudioStore.getState().config.blocks.length).toBeGreaterThan(0)
  })
})

describe('zipExport', () => {
  it('builds a valid zip containing README, config, workflow, and dark/light SVGs', () => {
    const config = STARTER_TEMPLATES[0]?.config
    expect(config).toBeDefined()
    if (!config) return

    const bytes = buildProfileZip(config, DEFAULT_SAMPLE_METRICS)
    const files = unzipSync(bytes)
    const names = Object.keys(files)

    expect(names).toContain('README.md')
    expect(names).toContain('profile.config.json')
    expect(names).toContain('.github/workflows/update-profile.yml')
    expect(names.some((n) => n.startsWith('assets/') && n.endsWith('-dark.svg'))).toBe(true)
    expect(names.some((n) => n.startsWith('assets/') && n.endsWith('-light.svg'))).toBe(true)

    const readme = strFromU8(files['README.md']!)
    expect(readme).toContain('<picture>')
  })

  it('encodes SVGs into safe utf-8 data URIs', () => {
    const uri = svgToDataUri('<svg xmlns="http://www.w3.org/2000/svg"></svg>')
    expect(uri.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true)
    expect(uri).toContain('%3Csvg')
  })
})
