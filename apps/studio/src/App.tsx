import { Eye, Layers, SlidersHorizontal, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { BlockRail } from './components/BlockRail.js'
import { CommandPalette } from './components/CommandPalette.js'
import { ExportModal } from './components/ExportModal.js'
import { InspectorPanel } from './components/InspectorPanel.js'
import { PreviewCanvas } from './components/PreviewCanvas.js'
import { TopBar } from './components/TopBar.js'
import { decodeShareHash } from './lib/shareUrl.js'
import { useStudioStore } from './store/studioStore.js'

export function App() {
  const hydrateFromStorage = useStudioStore((s) => s.hydrateFromStorage)
  const loadSharedConfig = useStudioStore((s) => s.loadSharedConfig)
  const recoveryWarning = useStudioStore((s) => s.recoveryWarning)
  const dismissRecoveryWarning = useStudioStore((s) => s.dismissRecoveryWarning)
  const loadTemplate = useStudioStore((s) => s.loadTemplate)
  const undo = useStudioStore((s) => s.undo)
  const redo = useStudioStore((s) => s.redo)

  const [exportOpen, setExportOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [focusMode, setFocusMode] = useState(false)
  const [sharedNotice, setSharedNotice] = useState<string | null>(null)
  const [activeTemplateId, setActiveTemplateId] = useState('systems-backend')
  const [mobilePane, setMobilePane] = useState<'blocks' | 'preview' | 'inspector'>('preview')

  const handleSelectTemplate = useCallback(
    (id: string) => {
      setActiveTemplateId(id)
      loadTemplate(id)
    },
    [loadTemplate],
  )

  useEffect(() => {
    const shared = decodeShareHash(window.location.hash)
    if (shared) {
      loadSharedConfig(shared)
      setSharedNotice('Loaded shared profile from link.')
      return
    }
    hydrateFromStorage()
  }, [hydrateFromStorage, loadSharedConfig])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((v) => !v)
        return
      }
      if (e.key === 'Escape') {
        if (paletteOpen) {
          setPaletteOpen(false)
          return
        }
        if (exportOpen) {
          setExportOpen(false)
          return
        }
      }
      const target = e.target as HTMLElement | null
      const inEditable =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT'
      if (inEditable) return

      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) redo()
        else undo()
      } else if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault()
        redo()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [exportOpen, paletteOpen, undo, redo])

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-zinc-950 text-zinc-100">
      <TopBar
        onOpenExport={() => setExportOpen(true)}
        onOpenPalette={() => setPaletteOpen(true)}
        activeTemplateId={activeTemplateId}
        onSelectTemplate={handleSelectTemplate}
      />

      {sharedNotice && (
        <div className="flex items-center justify-between gap-2 border-b border-emerald-900/50 bg-emerald-950/40 px-4 py-1.5 text-xs text-emerald-200">
          <span>{sharedNotice}</span>
          <button
            type="button"
            onClick={() => setSharedNotice(null)}
            aria-label="Dismiss notice"
            className="rounded p-0.5 hover:bg-white/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {recoveryWarning && (
        <div className="flex items-center justify-between gap-2 border-b border-amber-900/50 bg-amber-950/40 px-4 py-1.5 text-xs text-amber-200">
          <span>{recoveryWarning}</span>
          <button
            type="button"
            onClick={dismissRecoveryWarning}
            aria-label="Dismiss warning"
            className="rounded p-0.5 hover:bg-white/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div
        className={`hidden min-h-0 flex-1 overflow-hidden lg:grid ${
          focusMode ? 'lg:grid-cols-[minmax(0,1fr)]' : 'lg:grid-cols-[248px_minmax(0,1fr)_308px]'
        }`}
      >
        {!focusMode && (
          <BlockRail activeTemplateId={activeTemplateId} onSelectTemplate={handleSelectTemplate} />
        )}
        <PreviewCanvas focusMode={focusMode} onToggleFocus={() => setFocusMode((v) => !v)} />
        {!focusMode && <InspectorPanel />}
      </div>

      <div className="flex min-h-0 flex-1 flex-col lg:hidden">
        <div className="min-h-0 flex-1 overflow-hidden">
          {mobilePane === 'blocks' && (
            <BlockRail
              activeTemplateId={activeTemplateId}
              onSelectTemplate={handleSelectTemplate}
              onBlockSelected={() => setMobilePane('inspector')}
            />
          )}
          {mobilePane === 'preview' && <PreviewCanvas />}
          {mobilePane === 'inspector' && <InspectorPanel />}
        </div>
        <nav className="grid shrink-0 grid-cols-3 border-t border-zinc-800 bg-zinc-950">
          {(
            [
              ['blocks', 'Blocks', Layers],
              ['preview', 'Preview', Eye],
              ['inspector', 'Edit', SlidersHorizontal],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMobilePane(id)}
              className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${
                mobilePane === id ? 'text-emerald-400' : 'text-zinc-500'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </nav>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelectTemplate={handleSelectTemplate}
        onOpenExport={() => setExportOpen(true)}
        onToggleFocus={() => setFocusMode((v) => !v)}
        focusMode={focusMode}
      />
      <ExportModal open={exportOpen} onClose={() => setExportOpen(false)} />
    </div>
  )
}
