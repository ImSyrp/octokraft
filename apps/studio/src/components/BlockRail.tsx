import { type ProfileBlock, STARTER_TEMPLATES, THEME_PRESET_IDS, THEME_PRESETS } from '@gps/core'
import {
  ArrowDown,
  ArrowUp,
  ClipboardCopy,
  ClipboardPaste,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Layers,
  Palette,
  Plus,
  RotateCcw,
  Shuffle,
  Trash2,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { BLOCK_CATALOG } from '../lib/blockFactory.js'
import { useStudioStore } from '../store/studioStore.js'
import { CollapsibleSection } from './CollapsibleSection.js'
import { CustomSelect } from './CustomSelect.js'

const BLOCK_TYPE_LABELS: Record<ProfileBlock['type'], string> = {
  hero: 'Hero Banner',
  'typing-banner': 'Typing Tagline',
  emblem: 'Emblem Card',
  neofetch: 'Neofetch Terminal',
  'code-card': 'Code Card',
  'quest-log': 'Quest Log',
  'skill-radar': 'Skill Radar',
  'featured-projects': 'Featured Projects',
  'now-timeline': 'Now / Timeline',
  achievements: 'Achievement Shelf',
  'music-player': 'Retro Deck',
  divider: 'Section Divider',
  'tech-stack': 'Tech Arsenal',
  'github-stats': 'GitHub Stats',
  'streak-snake': 'Streak & Snake',
  'social-dock': 'Social Dock',
}

function describeTemplateBlock(block: ProfileBlock): string {
  switch (block.type) {
    case 'hero': {
      const v = block.variant === 'vim-split' ? 'Studio Split' : block.variant
      const slot = block.portrait ? 'stipple' : (block.emblemId ?? 'text')
      return `${v} · ${slot}`
    }
    case 'typing-banner':
      return `${block.lines.length} rotating lines`
    case 'emblem':
      return `${block.emblemId} · ${block.emblemStyle ?? 'default'}`
    case 'neofetch':
      return `${block.entries.length} specs · ${block.emblemId ?? 'volcano'}`
    case 'code-card':
      return `${block.language} · ${block.tabs[0] ?? block.symbolName}`
    case 'quest-log':
      return block.seasonLabel || block.heading
    case 'skill-radar':
      return `${block.mode} · ${block.primary.title}`
    case 'featured-projects':
      return `${block.source} · max ${block.maxItems}`
    case 'now-timeline':
      return block.mode === 'timeline' ? `${block.milestones.length} milestones` : 'Now & Quote'
    case 'achievements':
      return `${block.style} · ${block.items.length} badges`
    case 'music-player':
      return `${block.deckStyle} · ${block.trackTitle}`
    case 'divider':
      return `${block.variant} · ${block.label || block.icon}`
    case 'tech-stack':
      return `${block.style} · ${block.groups.length} groups`
    case 'github-stats':
      return block.showLanguages ? 'KPIs + languages' : 'KPIs only'
    case 'streak-snake':
      return block.showSnake ? 'Streak + snake' : 'Compact streak'
    case 'social-dock':
      return `${block.style} · ${block.links.length} links`
  }
}

interface BlockRailProps {
  onBlockSelected?: () => void
  activeTemplateId?: string
  onSelectTemplate?: (id: string) => void
}

export function BlockRail({ onBlockSelected, activeTemplateId, onSelectTemplate }: BlockRailProps) {
  const config = useStudioStore((s) => s.config)
  const selectedBlockId = useStudioStore((s) => s.selectedBlockId)
  const copiedBlock = useStudioStore((s) => s.copiedBlock)
  const selectBlock = useStudioStore((s) => s.selectBlock)
  const toggleBlock = useStudioStore((s) => s.toggleBlock)
  const moveBlock = useStudioStore((s) => s.moveBlock)
  const reorderBlocks = useStudioStore((s) => s.reorderBlocks)
  const copyBlock = useStudioStore((s) => s.copyBlock)
  const pasteBlock = useStudioStore((s) => s.pasteBlock)
  const duplicateBlock = useStudioStore((s) => s.duplicateBlock)
  const removeBlock = useStudioStore((s) => s.removeBlock)
  const addBlock = useStudioStore((s) => s.addBlock)
  const insertPresetBlock = useStudioStore((s) => s.insertPresetBlock)
  const setTheme = useStudioStore((s) => s.setTheme)
  const shuffleTheme = useStudioStore((s) => s.shuffleTheme)
  const setMeta = useStudioStore((s) => s.setMeta)
  const loadTemplate = useStudioStore((s) => s.loadTemplate)

  const [tab, setTab] = useState<'blocks' | 'theme'>('blocks')
  const [showAdd, setShowAdd] = useState(false)
  const [galleryTab, setGalleryTab] = useState<'new' | 'templates'>('new')
  const [sourceTemplateId, setSourceTemplateId] = useState(() =>
    activeTemplateId === 'systems-backend' ? 'devops-cloud' : 'systems-backend',
  )
  const [dragId, setDragId] = useState<string | null>(null)

  const categories = Array.from(new Set(BLOCK_CATALOG.map((c) => c.category)))
  const sourceTemplate =
    STARTER_TEMPLATES.find((t) => t.id === sourceTemplateId) ?? STARTER_TEMPLATES[0]
  const hasHero = config.blocks.some((b) => b.type === 'hero')

  return (
    <aside className="flex h-full min-h-0 flex-col overflow-hidden border-r border-zinc-800 bg-zinc-950">
      <div className="flex shrink-0 border-b border-zinc-800 p-2">
        <div className="grid w-full grid-cols-2 rounded-lg bg-zinc-900 p-0.5">
          <button
            type="button"
            onClick={() => setTab('blocks')}
            className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition ${
              tab === 'blocks' ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Blocks ({config.blocks.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('theme')}
            className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition ${
              tab === 'theme' ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Palette className="h-3.5 w-3.5" />
            Theme
          </button>
        </div>
      </div>

      <div className="studio-scroll flex-1 overflow-y-auto p-3">
        {tab === 'blocks' ? (
          <ul className="space-y-2">
            <div className="mb-2 md:hidden">
              <span className="mb-1 block text-[11px] font-medium text-zinc-400">
                Starter Template
              </span>
              <CustomSelect
                value={activeTemplateId ?? 'systems-backend'}
                options={STARTER_TEMPLATES.map((t) => ({
                  value: t.id,
                  label: t.name,
                  description: t.tagline,
                }))}
                onChange={(id) => {
                  if (onSelectTemplate) onSelectTemplate(id)
                  else loadTemplate(id)
                }}
                ariaLabel="Starter template"
              />
            </div>

            {config.blocks.map((block, index) => {
              const selected = block.id === selectedBlockId
              return (
                <li
                  key={block.id}
                  draggable
                  onDragStart={() => setDragId(block.id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragId && dragId !== block.id) reorderBlocks(dragId, block.id)
                    setDragId(null)
                  }}
                  onDragEnd={() => setDragId(null)}
                  className={`group list-none rounded-lg border px-2 py-1.5 transition ${
                    selected
                      ? 'border-emerald-500/60 bg-emerald-500/10'
                      : 'border-transparent bg-zinc-900/40 hover:border-zinc-800 hover:bg-zinc-900/80'
                  } ${!block.enabled ? 'opacity-50' : ''}`}
                >
                  <div className="relative flex items-center gap-1.5">
                    <GripVertical className="h-3.5 w-3.5 shrink-0 cursor-grab text-zinc-700 group-hover:text-zinc-400" />
                    <button
                      type="button"
                      title={block.id}
                      onClick={() => {
                        selectBlock(block.id)
                        onBlockSelected?.()
                      }}
                      className="min-w-0 flex-1 truncate text-left text-xs font-medium text-zinc-100"
                    >
                      {BLOCK_TYPE_LABELS[block.type]}
                    </button>
                    <div
                      className={`absolute right-6 top-1/2 hidden -translate-y-1/2 items-center gap-0.5 rounded-md pl-1.5 pr-0.5 group-hover:flex group-focus-within:flex ${
                        selected ? 'bg-zinc-900' : 'bg-zinc-900'
                      }`}
                    >
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => moveBlock(block.id, -1)}
                        title="Move up"
                        aria-label="Move up"
                        className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 disabled:opacity-25"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={index === config.blocks.length - 1}
                        onClick={() => moveBlock(block.id, 1)}
                        title="Move down"
                        aria-label="Move down"
                        className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 disabled:opacity-25"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => copyBlock(block.id)}
                        title="Copy block (paste into any template)"
                        aria-label="Copy block to clipboard"
                        className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-emerald-300"
                      >
                        <ClipboardCopy className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateBlock(block.id)}
                        title="Duplicate block"
                        aria-label="Duplicate block"
                        className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeBlock(block.id)}
                        title="Delete block"
                        aria-label="Delete block"
                        className="rounded p-1 text-zinc-400 hover:bg-red-950/80 hover:text-red-300"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBlock(block.id)}
                      title={block.enabled ? 'Hide block' : 'Show block'}
                      aria-label={block.enabled ? 'Hide block' : 'Show block'}
                      className="relative z-10 rounded p-1 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-100"
                    >
                      {block.enabled ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </li>
              )
            })}

            {copiedBlock && (
              <button
                type="button"
                onClick={() => {
                  pasteBlock()
                  onBlockSelected?.()
                }}
                className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 py-1.5 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/20"
              >
                <ClipboardPaste className="h-3.5 w-3.5" />
                Paste {BLOCK_TYPE_LABELS[copiedBlock.type]}
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowAdd((v) => !v)}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-zinc-700 bg-zinc-900/40 py-2 text-xs font-medium text-emerald-400 transition hover:border-emerald-500/50 hover:bg-emerald-500/10"
            >
              {showAdd ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {showAdd ? 'Close Block Gallery' : 'Add Block'}
            </button>

            {showAdd && (
              <div className="space-y-3 rounded-lg border border-zinc-800 bg-zinc-900/80 p-2.5">
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-zinc-950 p-0.5">
                  {(
                    [
                      ['new', 'New Block'],
                      ['templates', 'From Templates'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setGalleryTab(id)}
                      className={`rounded-md py-1 text-[10.5px] font-medium transition ${
                        galleryTab === id
                          ? 'bg-zinc-800 text-emerald-300'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {galleryTab === 'new' ? (
                  categories.map((cat) => (
                    <div key={cat}>
                      <div className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                        {cat}
                      </div>
                      <div className="space-y-1">
                        {BLOCK_CATALOG.filter((entry) => entry.category === cat).map((entry) => (
                          <button
                            key={entry.type}
                            type="button"
                            onClick={() => {
                              addBlock(entry.type)
                              setShowAdd(false)
                              onBlockSelected?.()
                            }}
                            className="w-full rounded-md border border-zinc-800 bg-zinc-950/80 px-2.5 py-2 text-left transition hover:border-emerald-500/50 hover:bg-zinc-800/80"
                          >
                            <div className="text-xs font-medium text-zinc-100">{entry.label}</div>
                            <div className="text-[10.5px] leading-snug text-zinc-500">
                              {entry.description}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="space-y-2">
                    <CustomSelect
                      value={sourceTemplateId}
                      options={STARTER_TEMPLATES.map((t) => ({
                        value: t.id,
                        label: t.name,
                        description: t.tagline,
                      }))}
                      onChange={(id) => setSourceTemplateId(id)}
                      ariaLabel="Source starter template"
                      size="sm"
                    />
                    <div className="space-y-1.5">
                      {sourceTemplate?.config.blocks.map((tplBlock) => (
                        <div
                          key={tplBlock.id}
                          className="flex items-center justify-between gap-2 rounded-md border border-zinc-800 bg-zinc-950/80 px-2 py-1.5"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-[11.5px] font-medium text-zinc-100">
                              {BLOCK_TYPE_LABELS[tplBlock.type]}
                            </div>
                            <div className="truncate text-[9.5px] text-zinc-500">
                              {describeTemplateBlock(tplBlock)}
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            {tplBlock.type === 'hero' && hasHero && (
                              <button
                                type="button"
                                title="Replace your current Hero Banner with this one"
                                onClick={() => {
                                  insertPresetBlock(tplBlock, { replaceHero: true })
                                  setShowAdd(false)
                                  onBlockSelected?.()
                                }}
                                className="rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 text-[10px] font-medium text-zinc-200 transition hover:border-emerald-500/50 hover:text-emerald-300"
                              >
                                Swap
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                insertPresetBlock(tplBlock)
                                setShowAdd(false)
                                onBlockSelected?.()
                              }}
                              className="rounded border border-emerald-500/40 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300 transition hover:bg-emerald-500/20"
                            >
                              + Add
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </ul>
        ) : (
          <div className="space-y-5">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Dual-Mode Themes ({THEME_PRESET_IDS.length})
                </div>
                <button
                  type="button"
                  onClick={shuffleTheme}
                  className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10.5px] font-medium text-emerald-400 transition hover:bg-emerald-500/10"
                >
                  <Shuffle className="h-3 w-3" />
                  Shuffle Theme
                </button>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {THEME_PRESET_IDS.map((id) => {
                  const preset = THEME_PRESETS[id]
                  const active = config.theme.preset === id
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setTheme({ preset: id })}
                      className={`flex items-center justify-between rounded-lg border p-2 text-left transition ${
                        active
                          ? 'border-emerald-500/70 bg-emerald-500/10'
                          : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="truncate text-xs font-medium text-zinc-100">
                          {preset.name}
                        </div>
                        <div className="truncate text-[10px] text-zinc-500">
                          {preset.description}
                        </div>
                      </div>
                      <div className="flex shrink-0 -space-x-1">
                        <span
                          className="h-4 w-4 rounded-full border border-zinc-700"
                          style={{ backgroundColor: preset.dark.bg }}
                        />
                        <span
                          className="h-4 w-4 rounded-full border border-zinc-700"
                          style={{ backgroundColor: preset.dark.accent }}
                        />
                        <span
                          className="h-4 w-4 rounded-full border border-zinc-400"
                          style={{ backgroundColor: preset.light.bg }}
                        />
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="space-y-3 border-t border-zinc-800 pt-4">
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-xs font-medium text-zinc-300">Accent Override</span>
                  {config.theme.accentOverride && (
                    <button
                      type="button"
                      onClick={() => setTheme({ accentOverride: undefined })}
                      className="flex items-center gap-1 text-[10px] text-zinc-400 hover:text-zinc-100"
                    >
                      <RotateCcw className="h-3 w-3" /> Reset
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label="Accent color override"
                    value={
                      config.theme.accentOverride || THEME_PRESETS[config.theme.preset].dark.accent
                    }
                    onChange={(e) => setTheme({ accentOverride: e.target.value })}
                    className="h-8 w-10 cursor-pointer rounded border border-zinc-700 bg-zinc-900 p-0.5"
                  />
                  <span className="font-mono text-xs text-zinc-400">
                    {config.theme.accentOverride || THEME_PRESETS[config.theme.preset].dark.accent}
                  </span>
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Corner Radius
                </span>
                <div className="grid grid-cols-3 gap-1 rounded-lg bg-zinc-900 p-1">
                  {(['sharp', 'rounded', 'pill'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setTheme({ radius: r })}
                      className={`rounded-md py-1 text-xs font-medium capitalize transition ${
                        config.theme.radius === r
                          ? 'bg-zinc-700 text-zinc-100'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-zinc-300">Typography</span>
                <div className="grid grid-cols-3 gap-1 rounded-lg bg-zinc-900 p-1">
                  {(['mono', 'mixed', 'sans'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setTheme({ fontStyle: f })}
                      className={`rounded-md py-1 text-xs font-medium capitalize transition ${
                        config.theme.fontStyle === f
                          ? 'bg-zinc-700 text-zinc-100'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2">
                <span className="text-xs font-medium text-zinc-200">SVG Animations</span>
                <input
                  type="checkbox"
                  checked={config.theme.animations}
                  onChange={(e) => setTheme({ animations: e.target.checked })}
                  className="h-4 w-4 accent-emerald-500"
                />
              </label>
            </div>

            <CollapsibleSection
              title="Profile Metadata"
              badge={`@${config.meta.username || 'user'}`}
              defaultOpen={false}
            >
              <label className="block">
                <span className="mb-1 block text-[11px] text-zinc-400">GitHub Username</span>
                <input
                  type="text"
                  value={config.meta.username}
                  onChange={(e) => setMeta({ username: e.target.value })}
                  className="h-8 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 text-xs text-zinc-100 outline-none focus:border-emerald-500/60"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] text-zinc-400">Display Name</span>
                <input
                  type="text"
                  value={config.meta.displayName}
                  onChange={(e) => setMeta({ displayName: e.target.value })}
                  className="h-8 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 text-xs text-zinc-100 outline-none focus:border-emerald-500/60"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] text-zinc-400">Assets Directory</span>
                <input
                  type="text"
                  value={config.meta.assetsDir}
                  onChange={(e) => setMeta({ assetsDir: e.target.value })}
                  className="h-8 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 font-mono text-xs text-zinc-100 outline-none focus:border-emerald-500/60"
                />
              </label>
            </CollapsibleSection>
          </div>
        )}
      </div>
    </aside>
  )
}
