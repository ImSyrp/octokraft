import { renderProfileBundle } from '@gps/core'
import { Check, Copy, Download, FileArchive, FileCode2, Workflow, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { buildProfileZip, downloadZipBytes } from '../lib/zipExport.js'
import { useStudioStore } from '../store/studioStore.js'

interface ExportModalProps {
  open: boolean
  onClose: () => void
}

export function ExportModal({ open, onClose }: ExportModalProps) {
  const config = useStudioStore((s) => s.config)
  const metrics = useStudioStore((s) => s.metrics)
  const [tab, setTab] = useState<'zip' | 'markdown' | 'action'>('zip')
  const [copied, setCopied] = useState<string | null>(null)

  const bundle = useMemo(
    () => (open ? renderProfileBundle(config, { metrics }) : null),
    [open, config, metrics],
  )

  if (!open || !bundle) return null

  const filePaths = Object.keys(bundle.files).sort()
  const configJson = `${JSON.stringify(config, null, 2)}\n`

  const copy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(id)
      setTimeout(() => setCopied(null), 1600)
    } catch {
      // Ignore clipboard permission denials.
    }
  }

  const handleDownloadZip = () => {
    const bytes = buildProfileZip(config, metrics)
    downloadZipBytes(bytes, 'github-profile-studio-pack.zip')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Export Profile Pack"
    >
      <button
        type="button"
        aria-label="Close export modal backdrop"
        onClick={onClose}
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
      />
      <div className="relative z-10 flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-3.5">
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">Export Profile Pack</h2>
            <p className="text-xs text-zinc-500">
              100% pure SVG assets — zero external API dependency.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex border-b border-zinc-800 px-5 pt-2">
          {(
            [
              ['zip', 'ZIP Pack', FileArchive],
              ['markdown', 'README Markdown', FileCode2],
              ['action', 'GitHub Action', Workflow],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-medium transition ${
                tab === id
                  ? 'border-emerald-400 text-emerald-300'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>

        <div className="studio-scroll flex-1 overflow-y-auto p-5">
          {tab === 'zip' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {[
                  ['1. Unzip', 'Extract into your username/username profile repository.'],
                  ['2. Commit & Push', 'Upload README.md, assets/, and profile.config.json.'],
                  ['3. Done', 'GitHub auto-switches dark & light SVGs and refreshes daily.'],
                ].map(([title, desc]) => (
                  <div key={title} className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3">
                    <div className="text-xs font-semibold text-zinc-100">{title}</div>
                    <div className="mt-1 text-[11px] text-zinc-400">{desc}</div>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-3">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-medium text-zinc-200">Included Files</span>
                  <span className="font-mono tabular-nums text-emerald-400">
                    {filePaths.length} files
                  </span>
                </div>
                <div className="studio-scroll max-h-44 space-y-1 overflow-y-auto font-mono text-[11px] text-zinc-400">
                  {filePaths.map((fp) => (
                    <div key={fp} className="truncate">
                      {fp}
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleDownloadZip}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400"
              >
                <Download className="h-4 w-4" />
                Download github-profile-studio-pack.zip
              </button>
            </div>
          )}

          {tab === 'markdown' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-zinc-300">{config.meta.readmePath}</span>
                <button
                  type="button"
                  onClick={() => copy(bundle.readme, 'md')}
                  className="flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
                >
                  {copied === 'md' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copied === 'md' ? 'Copied' : 'Copy Markdown'}
                </button>
              </div>
              <pre className="studio-scroll max-h-80 overflow-auto rounded-lg border border-zinc-800 bg-zinc-900/70 p-3 font-mono text-[11px] text-zinc-300">
                {bundle.readme}
              </pre>
            </div>
          )}

          {tab === 'action' && (
            <div className="space-y-4">
              {bundle.workflow ? (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-zinc-300">
                      .github/workflows/update-profile.yml
                    </span>
                    <button
                      type="button"
                      onClick={() => copy(bundle.workflow ?? '', 'wf')}
                      className="flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-200 hover:bg-zinc-800"
                    >
                      {copied === 'wf' ? (
                        <Check className="h-3 w-3 text-emerald-400" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      {copied === 'wf' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <pre className="studio-scroll max-h-52 overflow-auto rounded-lg border border-zinc-800 bg-zinc-900/70 p-3 font-mono text-[11px] text-zinc-300">
                    {bundle.workflow}
                  </pre>
                </div>
              ) : (
                <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3 text-xs text-zinc-400">
                  Your current profile uses only static blocks — no GitHub Action workflow is
                  required. Add GitHub Analytics, Streak &amp; Snake, or set Featured Projects to
                  GitHub Auto to enable daily refreshes.
                </div>
              )}

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-zinc-300">profile.config.json</span>
                  <button
                    type="button"
                    onClick={() => copy(configJson, 'cfg')}
                    className="flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-200 hover:bg-zinc-800"
                  >
                    {copied === 'cfg' ? (
                      <Check className="h-3 w-3 text-emerald-400" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    {copied === 'cfg' ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <pre className="studio-scroll max-h-44 overflow-auto rounded-lg border border-zinc-800 bg-zinc-900/70 p-3 font-mono text-[11px] text-zinc-300">
                  {configJson}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
