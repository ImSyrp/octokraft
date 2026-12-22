import { Eye, Layers, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { BlockRail } from './components/BlockRail.js'
import { ExportModal } from './components/ExportModal.js'
import { InspectorPanel } from './components/InspectorPanel.js'
import { PreviewCanvas } from './components/PreviewCanvas.js'
import { TopBar } from './components/TopBar.js'
import { useStudioStore } from './store/studioStore.js'

export function App() {
  const hydrateFromStorage = useStudioStore((s) => s.hydrateFromStorage)
  const recoveryWarning = useStudioStore((s) => s.recoveryWarning)
  const dismissRecoveryWarning = useStudioStore((s) => s.dismissRecoveryWarning)
  const undo = useStudioStore((s) => s.undo)
  const redo = useStudioStore((s) => s.redo)

  const [exportOpen, setExportOpen] = useState(false)
  const [mobilePane, setMobilePane] = useState<'blocks' | 'preview' | 'inspector'>('preview')

  useEffect(() => {
    hydrateFromStorage()
  }, [hydrateFromStorage])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && exportOpen) {
        setExportOpen(false)
        return
      }
      const target = e.target as HTMLElement | null
      const inEditable =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT'
      if (inEditable) return

      const mod = e.ctrlKey || e.metaKey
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
  }, [exportOpen, undo, redo])

  return (
    <div className="flex h-full flex-col bg-zinc-950 text-zinc-100">
      <TopBar onOpenExport={() => setExportOpen(true)} />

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

      <div className="hidden min-h-0 flex-1 lg:grid lg:grid-cols-[276px_minmax(0,1fr)_316px]">
        <BlockRail />
        <PreviewCanvas />
        <InspectorPanel />
      </div>

      <div className="flex min-h-0 flex-1 flex-col lg:hidden">
        <div className="min-h-0 flex-1 overflow-hidden">
          {mobilePane === 'blocks' && (
            <BlockRail onBlockSelected={() => setMobilePane('inspector')} />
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

      <ExportModal open={exportOpen} onClose={() => setExportOpen(false)} />
    </div>
  )
}
