import {
  type CustomEmblem,
  cloneConfig,
  DEFAULT_SAMPLE_METRICS,
  type GitHubMetricsSnapshot,
  getStarterTemplate,
  type ProfileBlock,
  type ProfileConfig,
  type ProfileMeta,
  parseProfileConfig,
  type ThemeConfig,
} from '@gps/core'
import { create } from 'zustand'
import { createDefaultBlock, generateUniqueBlockId } from '../lib/blockFactory.js'
import {
  shuffleBlock as shuffleBlockConfig,
  shuffleProfile,
  shuffleTheme as shuffleThemeConfig,
} from '../lib/shuffle.js'

export const STORAGE_KEY = 'gps:state:v1'
const MAX_HISTORY = 50

export type PreviewMode = 'dark' | 'light'
export type ViewTab = 'full' | 'single' | 'markdown'

interface PersistedState {
  config: ProfileConfig
}

function getInitialConfig(): ProfileConfig {
  return cloneConfig(getStarterTemplate('systems-backend').config)
}

let persistTimer: ReturnType<typeof setTimeout> | undefined

function schedulePersist(config: ProfileConfig): void {
  if (typeof localStorage === 'undefined') return
  if (persistTimer) clearTimeout(persistTimer)
  persistTimer = setTimeout(() => {
    try {
      const payload: PersistedState = { config }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    } catch {
      // Ignore quota or privacy mode errors.
    }
  }, 220)
}

function pushHistory(past: ProfileConfig[], snapshot: ProfileConfig): ProfileConfig[] {
  const next = [...past, cloneConfig(snapshot)]
  return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next
}

export interface StudioState {
  config: ProfileConfig
  selectedBlockId: string | null
  copiedBlock: ProfileBlock | null
  previewMode: PreviewMode
  viewTab: ViewTab
  metrics: GitHubMetricsSnapshot
  metricsSource: 'sample' | 'github-rest'
  past: ProfileConfig[]
  future: ProfileConfig[]
  recoveryWarning: string | null

  hydrateFromStorage: () => boolean
  dismissRecoveryWarning: () => void
  resetToDefault: () => void
  loadTemplate: (templateId: string) => void
  loadSharedConfig: (config: ProfileConfig) => void
  importConfigJson: (rawJson: string) => void
  setTheme: (patch: Partial<ThemeConfig>) => void
  setMeta: (patch: Partial<ProfileMeta>) => void
  selectBlock: (blockId: string | null) => void
  setPreviewMode: (mode: PreviewMode) => void
  setViewTab: (tab: ViewTab) => void
  setMetrics: (metrics: GitHubMetricsSnapshot, source: 'sample' | 'github-rest') => void

  addBlock: (type: ProfileBlock['type']) => void
  insertPresetBlock: (block: ProfileBlock, options?: { replaceHero?: boolean }) => void
  copyBlock: (blockId: string) => void
  pasteBlock: () => void
  removeBlock: (blockId: string) => void
  duplicateBlock: (blockId: string) => void
  toggleBlock: (blockId: string) => void
  moveBlock: (blockId: string, delta: -1 | 1) => void
  reorderBlocks: (fromId: string, toId: string) => void
  updateBlock: (blockId: string, updater: (block: ProfileBlock) => ProfileBlock) => void

  upsertCustomEmblem: (id: string, emblem: CustomEmblem) => void
  deleteCustomEmblem: (id: string) => void

  shuffleBlock: (blockId: string) => void
  shuffleTheme: () => void
  shuffleAllModules: () => void

  undo: () => void
  redo: () => void
}

const initialConfig = getInitialConfig()

export const useStudioStore = create<StudioState>((set, get) => {
  const commitConfig = (next: ProfileConfig, nextSelectedId?: string | null) => {
    const state = get()
    schedulePersist(next)
    set({
      config: next,
      selectedBlockId: nextSelectedId !== undefined ? nextSelectedId : state.selectedBlockId,
      past: pushHistory(state.past, state.config),
      future: [],
    })
  }

  return {
    config: initialConfig,
    selectedBlockId: initialConfig.blocks[0]?.id ?? null,
    copiedBlock: null,
    previewMode: 'dark',
    viewTab: 'full',
    metrics: cloneConfig(DEFAULT_SAMPLE_METRICS),
    metricsSource: 'sample',
    past: [],
    future: [],
    recoveryWarning: null,

    hydrateFromStorage: () => {
      if (typeof localStorage === 'undefined') return true
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return true
      try {
        const parsed = JSON.parse(raw) as Partial<PersistedState>
        const valid = parseProfileConfig(parsed.config ?? parsed)
        set({
          config: valid,
          selectedBlockId: valid.blocks[0]?.id ?? null,
          past: [],
          future: [],
          recoveryWarning: null,
        })
        return true
      } catch {
        localStorage.removeItem(STORAGE_KEY)
        const fallback = getInitialConfig()
        set({
          config: fallback,
          selectedBlockId: fallback.blocks[0]?.id ?? null,
          past: [],
          future: [],
          recoveryWarning:
            'Saved browser state was corrupted or outdated. Restored the default template safely.',
        })
        return false
      }
    },

    dismissRecoveryWarning: () => set({ recoveryWarning: null }),

    resetToDefault: () => {
      const fresh = getInitialConfig()
      set({
        config: fresh,
        selectedBlockId: fresh.blocks[0]?.id ?? null,
        previewMode: 'dark',
        viewTab: 'full',
        metrics: cloneConfig(DEFAULT_SAMPLE_METRICS),
        metricsSource: 'sample',
        past: [],
        future: [],
        recoveryWarning: null,
      })
    },

    loadTemplate: (templateId) => {
      const next = cloneConfig(getStarterTemplate(templateId).config)
      commitConfig(next, next.blocks[0]?.id ?? null)
    },

    loadSharedConfig: (shared) => {
      const next = cloneConfig(shared)
      schedulePersist(next)
      set({
        config: next,
        selectedBlockId: next.blocks[0]?.id ?? null,
        past: [],
        future: [],
        recoveryWarning: null,
      })
    },

    importConfigJson: (rawJson) => {
      const parsed = parseProfileConfig(JSON.parse(rawJson))
      commitConfig(parsed, parsed.blocks[0]?.id ?? null)
    },

    setTheme: (patch) => {
      const { config } = get()
      const nextTheme: ThemeConfig = { ...config.theme, ...patch }
      if (patch.accentOverride === undefined && 'accentOverride' in patch) {
        nextTheme.accentOverride = undefined
      }
      commitConfig({ ...config, theme: nextTheme })
    },

    setMeta: (patch) => {
      const { config } = get()
      commitConfig({ ...config, meta: { ...config.meta, ...patch } })
    },

    selectBlock: (blockId) => set({ selectedBlockId: blockId }),
    setPreviewMode: (previewMode) => set({ previewMode }),
    setViewTab: (viewTab) => set({ viewTab }),
    setMetrics: (metrics, metricsSource) => set({ metrics, metricsSource }),

    addBlock: (type) => {
      const { config } = get()
      const existing = new Set(config.blocks.map((b) => b.id))
      const created = createDefaultBlock(type, existing)
      commitConfig({ ...config, blocks: [...config.blocks, created] }, created.id)
    },

    insertPresetBlock: (block, options) => {
      const { config } = get()
      const cloned = cloneConfig(block)
      cloned.enabled = true

      if (options?.replaceHero && cloned.type === 'hero') {
        const heroIdx = config.blocks.findIndex((b) => b.type === 'hero')
        if (heroIdx !== -1) {
          const existingHero = config.blocks[heroIdx]
          if (existingHero) {
            cloned.id = existingHero.id
            const nextBlocks = [...config.blocks]
            nextBlocks[heroIdx] = cloned
            commitConfig({ ...config, blocks: nextBlocks }, cloned.id)
            return
          }
        }
      }

      const existing = new Set(config.blocks.map((b) => b.id))
      cloned.id = generateUniqueBlockId(cloned.id, existing)
      const nextBlocks =
        cloned.type === 'hero' && !config.blocks.some((b) => b.type === 'hero')
          ? [cloned, ...config.blocks]
          : [...config.blocks, cloned]
      commitConfig({ ...config, blocks: nextBlocks }, cloned.id)
    },

    copyBlock: (blockId) => {
      const found = get().config.blocks.find((b) => b.id === blockId)
      if (!found) return
      set({ copiedBlock: cloneConfig(found) })
    },

    pasteBlock: () => {
      const { copiedBlock, config } = get()
      if (!copiedBlock) return
      const existing = new Set(config.blocks.map((b) => b.id))
      const pasted = cloneConfig(copiedBlock)
      pasted.enabled = true
      pasted.id = generateUniqueBlockId(copiedBlock.id, existing)
      commitConfig({ ...config, blocks: [...config.blocks, pasted] }, pasted.id)
    },

    removeBlock: (blockId) => {
      const { config, selectedBlockId } = get()
      const nextBlocks = config.blocks.filter((b) => b.id !== blockId)
      const nextSelected =
        selectedBlockId === blockId ? (nextBlocks[0]?.id ?? null) : selectedBlockId
      commitConfig({ ...config, blocks: nextBlocks }, nextSelected)
    },

    duplicateBlock: (blockId) => {
      const { config } = get()
      const idx = config.blocks.findIndex((b) => b.id === blockId)
      if (idx === -1) return
      const original = config.blocks[idx]
      if (!original) return
      const existing = new Set(config.blocks.map((b) => b.id))
      const copy = cloneConfig(original)
      copy.id = generateUniqueBlockId(original.id, existing)
      const nextBlocks = [...config.blocks]
      nextBlocks.splice(idx + 1, 0, copy)
      commitConfig({ ...config, blocks: nextBlocks }, copy.id)
    },

    toggleBlock: (blockId) => {
      const { config } = get()
      const nextBlocks = config.blocks.map((b) =>
        b.id === blockId ? { ...b, enabled: !b.enabled } : b,
      )
      commitConfig({ ...config, blocks: nextBlocks })
    },

    moveBlock: (blockId, delta) => {
      const { config } = get()
      const idx = config.blocks.findIndex((b) => b.id === blockId)
      const target = idx + delta
      if (idx === -1 || target < 0 || target >= config.blocks.length) return
      const nextBlocks = [...config.blocks]
      const [item] = nextBlocks.splice(idx, 1)
      if (!item) return
      nextBlocks.splice(target, 0, item)
      commitConfig({ ...config, blocks: nextBlocks })
    },

    reorderBlocks: (fromId, toId) => {
      if (fromId === toId) return
      const { config } = get()
      const fromIdx = config.blocks.findIndex((b) => b.id === fromId)
      const toIdx = config.blocks.findIndex((b) => b.id === toId)
      if (fromIdx === -1 || toIdx === -1) return
      const nextBlocks = [...config.blocks]
      const [item] = nextBlocks.splice(fromIdx, 1)
      if (!item) return
      nextBlocks.splice(toIdx, 0, item)
      commitConfig({ ...config, blocks: nextBlocks })
    },

    updateBlock: (blockId, updater) => {
      const { config } = get()
      const nextBlocks = config.blocks.map((b) => (b.id === blockId ? updater(b) : b))
      commitConfig({ ...config, blocks: nextBlocks })
    },

    upsertCustomEmblem: (id, emblem) => {
      const { config } = get()
      commitConfig({
        ...config,
        customEmblems: {
          ...config.customEmblems,
          [id]: cloneConfig(emblem),
        },
      })
    },

    deleteCustomEmblem: (id) => {
      const { config } = get()
      const nextEmblems = { ...config.customEmblems }
      delete nextEmblems[id]
      commitConfig({ ...config, customEmblems: nextEmblems })
    },

    shuffleBlock: (blockId) => {
      const { config } = get()
      const nextBlocks = config.blocks.map((b) => (b.id === blockId ? shuffleBlockConfig(b) : b))
      commitConfig({ ...config, blocks: nextBlocks })
    },

    shuffleTheme: () => {
      const { config } = get()
      commitConfig({ ...config, theme: shuffleThemeConfig(config.theme) })
    },

    shuffleAllModules: () => {
      const { config } = get()
      commitConfig(shuffleProfile(config))
    },

    undo: () => {
      const { past, future, config } = get()
      if (past.length === 0) return
      const prev = past[past.length - 1]
      if (!prev) return
      schedulePersist(prev)
      set({
        config: prev,
        past: past.slice(0, -1),
        future: [cloneConfig(config), ...future].slice(0, MAX_HISTORY),
        selectedBlockId: prev.blocks.some((b) => b.id === get().selectedBlockId)
          ? get().selectedBlockId
          : (prev.blocks[0]?.id ?? null),
      })
    },

    redo: () => {
      const { past, future, config } = get()
      if (future.length === 0) return
      const next = future[0]
      if (!next) return
      schedulePersist(next)
      set({
        config: next,
        past: pushHistory(past, config),
        future: future.slice(1),
        selectedBlockId: next.blocks.some((b) => b.id === get().selectedBlockId)
          ? get().selectedBlockId
          : (next.blocks[0]?.id ?? null),
      })
    },
  }
})
