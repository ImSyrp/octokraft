import { STARTER_TEMPLATES } from '@gps/core'
import {
  Check,
  Download,
  Github,
  Loader2,
  Moon,
  Redo2,
  Search,
  Share2,
  Shuffle,
  Sun,
  Terminal,
  Undo2,
  Upload,
  X,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { importGitHubProfile } from '../lib/githubImport.js'
import { encodeShareConfig } from '../lib/shareUrl.js'
import { useStudioStore } from '../store/studioStore.js'
import { CustomSelect } from './CustomSelect.js'

interface TopBarProps {
  onOpenExport: () => void
  onOpenPalette: () => void
  activeTemplateId: string
  onSelectTemplate: (id: string) => void
}

export function TopBar({
  onOpenExport,
  onOpenPalette,
  activeTemplateId,
  onSelectTemplate,
}: TopBarProps) {
  const config = useStudioStore((s) => s.config)
  const previewMode = useStudioStore((s) => s.previewMode)
  const past = useStudioStore((s) => s.past)
  const future = useStudioStore((s) => s.future)
  const setPreviewMode = useStudioStore((s) => s.setPreviewMode)
  const setMeta = useStudioStore((s) => s.setMeta)
  const setMetrics = useStudioStore((s) => s.setMetrics)
  const importConfigJson = useStudioStore((s) => s.importConfigJson)
  const undo = useStudioStore((s) => s.undo)
  const redo = useStudioStore((s) => s.redo)
  const shuffleAllModules = useStudioStore((s) => s.shuffleAllModules)

  const [usernameInput, setUsernameInput] = useState(config.meta.username || '')
  const [importing, setImporting] = useState(false)
  const [sharedCopied, setSharedCopied] = useState(false)
  const [notice, setNotice] = useState<{ kind: 'info' | 'error'; text: string } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleShare = async () => {
    try {
      const { hash, strippedPortrait } = encodeShareConfig(config)
      const url = `${window.location.origin}${window.location.pathname}${hash}`
      await navigator.clipboard.writeText(url)
      setSharedCopied(true)
      setTimeout(() => setSharedCopied(false), 1800)
      setNotice({
        kind: 'info',
        text: strippedPortrait
          ? 'Shareable link copied! Large uploaded portrait was trimmed to keep the URL compact.'
          : 'Shareable link copied to clipboard!',
      })
    } catch {
      setNotice({ kind: 'error', text: 'Could not copy shareable link in this browser context.' })
    }
  }

  const handleGitHubImport = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!usernameInput.trim()) return
    setImporting(true)
    setNotice(null)
    try {
      const result = await importGitHubProfile(usernameInput)
      setMeta({ username: result.metrics.username, displayName: result.displayName })
      setMetrics(result.metrics, 'github-rest')
      setNotice({
        kind: 'info',
        text: result.fromCache
          ? `Loaded @${result.metrics.username} from session cache. Browser preview weights top languages by repo count; GitHub Action weights by bytes.`
          : `Imported @${result.metrics.username} (${result.metrics.publicRepos} repos, ${result.metrics.totalStars} stars). Languages weighted by repo count in preview.`,
      })
    } catch (err) {
      setNotice({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to import GitHub profile.',
      })
    } finally {
      setImporting(false)
    }
  }

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const text = await file.text()
      importConfigJson(text)
      setNotice({ kind: 'info', text: `Imported ${file.name} successfully.` })
    } catch (err) {
      setNotice({
        kind: 'error',
        text: `Invalid config JSON: ${err instanceof Error ? err.message : 'parse error'}`,
      })
    }
  }

  return (
    <header className="relative z-30 shrink-0 border-b border-zinc-800 bg-zinc-950/95 backdrop-blur">
      <div className="flex h-14 items-center justify-between gap-3 px-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <Terminal className="h-4 w-4" />
            </div>
            <div className="hidden leading-tight sm:block">
              <div className="text-sm font-semibold tracking-tight text-zinc-100">Octokraft</div>
              <div className="text-[11px] text-zinc-500">GitHub SVG Studio</div>
            </div>
          </div>

          <div className="h-5 w-px bg-zinc-800 hidden md:block" />

          <div className="hidden w-52 shrink-0 md:block">
            <CustomSelect
              value={activeTemplateId}
              options={STARTER_TEMPLATES.map((t) => ({
                value: t.id,
                label: t.name,
                description: t.tagline,
              }))}
              onChange={(id) => onSelectTemplate(id)}
              ariaLabel="Starter template"
              menuClassName="w-72"
            />
          </div>

          <button
            type="button"
            onClick={onOpenPalette}
            title="Quick Actions (Ctrl+K)"
            className="hidden h-8 items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/70 px-2.5 text-xs text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-200 sm:flex"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Search</span>
            <kbd className="rounded border border-zinc-700 bg-zinc-950 px-1 py-0.5 font-mono text-[9.5px] text-zinc-400">
              Ctrl+K
            </kbd>
          </button>

          <form onSubmit={handleGitHubImport} className="hidden items-center gap-1.5 lg:flex">
            <div className="relative flex items-center">
              <Github className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-zinc-500" />
              <input
                type="text"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="GitHub username"
                aria-label="GitHub username to import"
                className="h-8 w-36 rounded-lg border border-zinc-800 bg-zinc-900 pl-8 pr-2 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-emerald-500/60 xl:w-44"
              />
            </div>
            <button
              type="submit"
              disabled={importing}
              className="flex h-8 items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800 disabled:opacity-50"
            >
              {importing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Fetch'}
            </button>
          </form>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={shuffleAllModules}
            title="Shuffle theme & all active modules"
            aria-label="Shuffle all modules"
            className="flex h-8 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 text-xs font-medium text-emerald-300 transition hover:border-emerald-500/50 hover:bg-emerald-500/10"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Shuffle</span>
          </button>

          <div className="flex rounded-lg border border-zinc-800 bg-zinc-900 p-0.5">
            <button
              type="button"
              onClick={() => setPreviewMode('dark')}
              title="Preview GitHub Dark mode"
              aria-label="Dark preview"
              className={`flex h-7 items-center gap-1 rounded-md px-2 text-xs font-medium transition ${
                previewMode === 'dark'
                  ? 'bg-zinc-800 text-zinc-100'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Dark</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('light')}
              title="Preview GitHub Light mode"
              aria-label="Light preview"
              className={`flex h-7 items-center gap-1 rounded-md px-2 text-xs font-medium transition ${
                previewMode === 'light'
                  ? 'bg-zinc-100 text-zinc-900'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Light</span>
            </button>
          </div>

          <div className="hidden items-center gap-1 sm:flex">
            <button
              type="button"
              onClick={undo}
              disabled={past.length === 0}
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 transition hover:bg-zinc-800 disabled:opacity-35"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={future.length === 0}
              title="Redo (Ctrl+Shift+Z)"
              aria-label="Redo"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 transition hover:bg-zinc-800 disabled:opacity-35"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleImportFile}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            title="Import profile.config.json"
            className="hidden h-8 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 text-xs font-medium text-zinc-300 transition hover:bg-zinc-800 sm:flex"
          >
            <Upload className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Import</span>
          </button>

          <button
            type="button"
            onClick={() => void handleShare()}
            title="Copy shareable profile link"
            aria-label="Share profile link"
            className="hidden h-8 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 text-xs font-medium text-zinc-300 transition hover:bg-zinc-800 sm:flex"
          >
            {sharedCopied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Share2 className="h-3.5 w-3.5" />
            )}
            <span className="hidden 2xl:inline">{sharedCopied ? 'Copied' : 'Share'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            className="flex h-8 items-center gap-1.5 rounded-lg bg-emerald-500 px-3 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/60"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Pack</span>
          </button>
        </div>
      </div>

      {notice && (
        <div
          className={`flex items-center justify-between gap-3 border-t px-4 py-1.5 text-xs ${
            notice.kind === 'error'
              ? 'border-red-900/60 bg-red-950/60 text-red-200'
              : 'border-emerald-900/50 bg-emerald-950/40 text-emerald-200'
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss message"
            className="rounded p-0.5 hover:bg-white/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </header>
  )
}
