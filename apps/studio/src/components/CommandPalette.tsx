import { STARTER_TEMPLATES, THEME_PRESET_IDS, THEME_PRESETS } from '@gps/core'
import {
  Download,
  LayoutTemplate,
  Maximize2,
  Moon,
  Palette,
  Plus,
  Redo2,
  Search,
  Share2,
  Shuffle,
  Sun,
  Undo2,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { BLOCK_CATALOG } from '../lib/blockFactory.js'
import { encodeShareConfig } from '../lib/shareUrl.js'
import { useStudioStore } from '../store/studioStore.js'

interface CommandItem {
  id: string
  group: 'Actions' | 'Templates' | 'Themes' | 'Add Block'
  label: string
  hint?: string
  icon: React.ReactNode
  run: () => void
}

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
  onSelectTemplate: (id: string) => void
  onOpenExport: () => void
  onToggleFocus: () => void
  focusMode: boolean
}

export function CommandPalette({
  open,
  onClose,
  onSelectTemplate,
  onOpenExport,
  onToggleFocus,
  focusMode,
}: CommandPaletteProps) {
  const previewMode = useStudioStore((s) => s.previewMode)
  const config = useStudioStore((s) => s.config)
  const setPreviewMode = useStudioStore((s) => s.setPreviewMode)
  const setTheme = useStudioStore((s) => s.setTheme)
  const addBlock = useStudioStore((s) => s.addBlock)
  const selectedBlockId = useStudioStore((s) => s.selectedBlockId)
  const shuffleBlock = useStudioStore((s) => s.shuffleBlock)
  const shuffleTheme = useStudioStore((s) => s.shuffleTheme)
  const shuffleAllModules = useStudioStore((s) => s.shuffleAllModules)
  const undo = useStudioStore((s) => s.undo)
  const redo = useStudioStore((s) => s.redo)

  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    setQuery('')
    setActiveIndex(0)
    requestAnimationFrame(() => inputRef.current?.focus())
  }, [open])

  const items = useMemo<CommandItem[]>(() => {
    const actions: CommandItem[] = [
      {
        id: 'act-shuffle-all',
        group: 'Actions',
        label: 'Shuffle Entire Profile (Theme + All Modules)',
        hint: 'All modules',
        icon: <Shuffle className="h-3.5 w-3.5" />,
        run: shuffleAllModules,
      },
      ...(selectedBlockId
        ? [
            {
              id: 'act-shuffle-block',
              group: 'Actions' as const,
              label: 'Shuffle Selected Module',
              hint: selectedBlockId,
              icon: <Shuffle className="h-3.5 w-3.5" />,
              run: () => shuffleBlock(selectedBlockId),
            },
          ]
        : []),
      {
        id: 'act-shuffle-theme',
        group: 'Actions',
        label: 'Shuffle Theme',
        hint: 'Colors + style',
        icon: <Palette className="h-3.5 w-3.5" />,
        run: shuffleTheme,
      },
      {
        id: 'act-mode',
        group: 'Actions',
        label: previewMode === 'dark' ? 'Switch to Light Preview' : 'Switch to Dark Preview',
        hint: 'Preview',
        icon:
          previewMode === 'dark' ? (
            <Sun className="h-3.5 w-3.5" />
          ) : (
            <Moon className="h-3.5 w-3.5" />
          ),
        run: () => setPreviewMode(previewMode === 'dark' ? 'light' : 'dark'),
      },
      {
        id: 'act-focus',
        group: 'Actions',
        label: focusMode ? 'Exit Focus Mode' : 'Enter Focus Mode',
        hint: 'Sidebars',
        icon: <Maximize2 className="h-3.5 w-3.5" />,
        run: onToggleFocus,
      },
      {
        id: 'act-share',
        group: 'Actions',
        label: 'Copy Shareable Profile Link',
        hint: '#c= URL',
        icon: <Share2 className="h-3.5 w-3.5" />,
        run: () => {
          const { hash } = encodeShareConfig(config)
          const url = `${window.location.origin}${window.location.pathname}${hash}`
          void navigator.clipboard?.writeText(url)
        },
      },
      {
        id: 'act-export',
        group: 'Actions',
        label: 'Export Profile Pack (ZIP)',
        hint: 'README + SVGs',
        icon: <Download className="h-3.5 w-3.5" />,
        run: onOpenExport,
      },
      {
        id: 'act-undo',
        group: 'Actions',
        label: 'Undo Last Change',
        hint: 'Ctrl+Z',
        icon: <Undo2 className="h-3.5 w-3.5" />,
        run: undo,
      },
      {
        id: 'act-redo',
        group: 'Actions',
        label: 'Redo Change',
        hint: 'Ctrl+Shift+Z',
        icon: <Redo2 className="h-3.5 w-3.5" />,
        run: redo,
      },
    ]

    const templates: CommandItem[] = STARTER_TEMPLATES.map((t) => ({
      id: `tpl-${t.id}`,
      group: 'Templates',
      label: t.name,
      hint: t.tagline,
      icon: <LayoutTemplate className="h-3.5 w-3.5" />,
      run: () => onSelectTemplate(t.id),
    }))

    const themes: CommandItem[] = THEME_PRESET_IDS.map((id) => {
      const preset = THEME_PRESETS[id]
      return {
        id: `thm-${id}`,
        group: 'Themes',
        label: preset.name,
        hint: preset.description,
        icon: <Palette className="h-3.5 w-3.5" />,
        run: () => setTheme({ preset: id }),
      }
    })

    const blocks: CommandItem[] = BLOCK_CATALOG.map((entry) => ({
      id: `blk-${entry.type}`,
      group: 'Add Block',
      label: entry.label,
      hint: entry.category,
      icon: <Plus className="h-3.5 w-3.5" />,
      run: () => addBlock(entry.type),
    }))

    return [...actions, ...templates, ...themes, ...blocks]
  }, [
    previewMode,
    config,
    focusMode,
    onToggleFocus,
    onOpenExport,
    onSelectTemplate,
    setPreviewMode,
    setTheme,
    addBlock,
    selectedBlockId,
    shuffleBlock,
    shuffleTheme,
    shuffleAllModules,
    undo,
    redo,
  ])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        (item.hint?.toLowerCase().includes(q) ?? false),
    )
  }, [items, query])

  if (!open) return null

  const runItem = (item: CommandItem | undefined) => {
    if (!item) return
    item.run()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
      <button
        type="button"
        aria-label="Close command palette"
        onClick={onClose}
        className="absolute inset-0 bg-black/65 backdrop-blur-sm"
      />
      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-xl border border-zinc-700/80 bg-zinc-950 shadow-2xl">
        <div className="flex items-center gap-2.5 border-b border-zinc-800 px-3.5 py-2.5">
          <Search className="h-4 w-4 shrink-0 text-zinc-500" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActiveIndex(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setActiveIndex((i) =>
                  filtered.length ? (i - 1 + filtered.length) % filtered.length : 0,
                )
              } else if (e.key === 'Enter') {
                e.preventDefault()
                runItem(filtered[activeIndex])
              } else if (e.key === 'Escape') {
                e.preventDefault()
                onClose()
              }
            }}
            placeholder="Jump to template, theme, block, or action..."
            className="w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 outline-none"
          />
          <kbd className="rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
            ESC
          </kbd>
        </div>

        <ul className="studio-scroll max-h-80 overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <li className="px-3 py-8 text-center text-xs text-zinc-500">
              No matching commands found.
            </li>
          ) : (
            filtered.map((item, idx) => (
              <li key={item.id}>
                <button
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => runItem(item)}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                    idx === activeIndex
                      ? 'bg-emerald-500/15 text-emerald-200'
                      : 'text-zinc-300 hover:bg-zinc-900'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span className="shrink-0 text-zinc-400">{item.icon}</span>
                    <span className="truncate font-medium">{item.label}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-zinc-500">{item.group}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  )
}
