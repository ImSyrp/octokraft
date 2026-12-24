import { renderProfileBundle } from '@gps/core'
import {
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  FileCode2,
  Maximize2,
  Minimize2,
  Shuffle,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { downloadTextFile, svgToDataUri } from '../lib/zipExport.js'
import { useStudioStore } from '../store/studioStore.js'

interface PreviewCanvasProps {
  focusMode?: boolean
  onToggleFocus?: () => void
}

export function PreviewCanvas({ focusMode = false, onToggleFocus }: PreviewCanvasProps) {
  const config = useStudioStore((s) => s.config)
  const metrics = useStudioStore((s) => s.metrics)
  const previewMode = useStudioStore((s) => s.previewMode)
  const viewTab = useStudioStore((s) => s.viewTab)
  const selectedBlockId = useStudioStore((s) => s.selectedBlockId)
  const selectBlock = useStudioStore((s) => s.selectBlock)
  const setViewTab = useStudioStore((s) => s.setViewTab)
  const shuffleBlock = useStudioStore((s) => s.shuffleBlock)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const blockRefs = useRef<Record<string, HTMLElement | null>>({})

  const bundle = useMemo(() => renderProfileBundle(config, { metrics }), [config, metrics])

  useEffect(() => {
    if (viewTab !== 'full' || !selectedBlockId) return
    const el = blockRefs.current[selectedBlockId]
    const container = scrollContainerRef.current
    if (!el || !container) return
    const elRect = el.getBoundingClientRect()
    const cRect = container.getBoundingClientRect()
    if (elRect.top < cRect.top + 8 || elRect.bottom > cRect.bottom - 8) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [selectedBlockId, viewTab])

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      setTimeout(() => setCopiedKey(null), 1600)
    } catch {
      // Clipboard API may be unavailable in non-secure contexts.
    }
  }

  const isDark = previewMode === 'dark'
  const visibleBlocks =
    viewTab === 'single'
      ? bundle.blocks.filter((entry) => entry.block.id === selectedBlockId)
      : bundle.blocks

  return (
    <main className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-zinc-900/60">
      <div className="flex shrink-0 items-center justify-between border-b border-zinc-800 bg-zinc-950/60 px-3 py-2">
        <div className="flex items-center gap-1 rounded-lg bg-zinc-900 p-0.5">
          {(
            [
              ['full', 'Full Profile', Eye],
              ['single', 'Selected Widget', FileCode2],
              ['markdown', 'Markdown', Code2],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setViewTab(id)}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                viewTab === id ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-[11px] font-mono text-zinc-500">
          <span className="tabular-nums">{bundle.blocks.length} active</span>
          <span className="hidden sm:inline">·</span>
          <span className="hidden sm:inline">
            GitHub {isDark ? 'Dark (#0d1117)' : 'Light (#ffffff)'}
          </span>
          {onToggleFocus && (
            <button
              type="button"
              onClick={onToggleFocus}
              title={focusMode ? 'Show sidebars' : 'Focus Mode (hide sidebars)'}
              aria-label={focusMode ? 'Exit focus mode' : 'Enter focus mode'}
              className={`ml-1 hidden items-center gap-1 rounded-md border px-2 py-1 font-sans text-[11px] font-medium transition lg:flex ${
                focusMode
                  ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                  : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
              }`}
            >
              {focusMode ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
              {focusMode ? 'Panels' : 'Focus'}
            </button>
          )}
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        className="studio-scroll min-h-0 flex-1 overflow-y-auto p-3 sm:p-6"
      >
        {viewTab === 'markdown' ? (
          <div className="mx-auto max-w-[896px] overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
            <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-2.5">
              <span className="font-mono text-xs text-zinc-300">{config.meta.readmePath}</span>
              <button
                type="button"
                onClick={() => copyText(bundle.readme, 'readme')}
                className="flex items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
              >
                {copiedKey === 'readme' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedKey === 'readme' ? 'Copied' : 'Copy README'}
              </button>
            </div>
            <pre className="studio-scroll overflow-x-auto p-4 font-mono text-xs leading-relaxed text-zinc-300">
              {bundle.readme}
            </pre>
          </div>
        ) : (
          <div
            className="mx-auto max-w-[896px] overflow-hidden rounded-xl border transition-colors"
            style={{
              backgroundColor: isDark ? '#0d1117' : '#ffffff',
              borderColor: isDark ? '#30363d' : '#d0d7de',
            }}
          >
            <div
              className="flex items-center justify-between border-b px-4 py-2 font-mono text-xs"
              style={{
                borderColor: isDark ? '#30363d' : '#d0d7de',
                color: isDark ? '#8b949e' : '#57606a',
              }}
            >
              <span>{config.meta.username || 'username'}/README.md</span>
              <span className="text-[10.5px] opacity-80">
                {config.theme.animations ? 'Animated SVG' : 'Static SVG'}
              </span>
            </div>

            <div className="space-y-4 p-4 sm:p-6">
              {visibleBlocks.length === 0 && (
                <div className="py-12 text-center text-xs text-zinc-500">
                  {viewTab === 'single'
                    ? 'Select an enabled block to preview it here.'
                    : 'Enable or add a block to build your profile.'}
                </div>
              )}

              {visibleBlocks.map(({ block, assets }) => {
                const selected = block.id === selectedBlockId
                const firstAsset = assets[0]
                return (
                  <section
                    key={block.id}
                    ref={(node) => {
                      blockRefs.current[block.id] = node
                    }}
                    aria-label={block.id}
                    className={`group relative rounded-xl p-1 text-left transition ${
                      selected
                        ? 'ring-2 ring-emerald-500/70'
                        : 'hover:ring-1 hover:ring-zinc-500/40'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => selectBlock(block.id)}
                      aria-label={`Select block ${block.id}`}
                      className="absolute inset-0 z-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400"
                    />
                    {firstAsset && (
                      <div className="absolute right-2 top-2 z-10 flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-950/90 p-1 opacity-0 shadow-lg backdrop-blur transition group-hover:opacity-100 group-focus-within:opacity-100">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            shuffleBlock(block.id)
                          }}
                          title="Shuffle this module"
                          aria-label={`Shuffle block ${block.id}`}
                          className="flex items-center gap-1 rounded px-2 py-1 text-[10.5px] font-medium text-emerald-300 hover:bg-emerald-500/10"
                        >
                          <Shuffle className="h-3 w-3" />
                          Shuffle
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            copyText(isDark ? firstAsset.dark : firstAsset.light, `${block.id}-svg`)
                          }}
                          className="flex items-center gap-1 rounded px-2 py-1 text-[10.5px] font-medium text-zinc-200 hover:bg-zinc-800"
                        >
                          {copiedKey === `${block.id}-svg` ? (
                            <Check className="h-3 w-3 text-emerald-400" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                          Copy SVG
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            const slug = firstAsset.filenameBase.replace(/\//g, '-')
                            downloadTextFile(firstAsset.dark, `${slug}-dark.svg`, 'image/svg+xml')
                            downloadTextFile(firstAsset.light, `${slug}-light.svg`, 'image/svg+xml')
                          }}
                          title="Download Dark & Light SVG pair"
                          className="flex items-center gap-1 rounded px-2 py-1 text-[10.5px] font-medium text-zinc-200 hover:bg-zinc-800"
                        >
                          <Download className="h-3 w-3" />
                          Pair
                        </button>
                      </div>
                    )}

                    <div className="pointer-events-none relative z-10">
                      {block.type === 'featured-projects' ? (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {assets.map((asset) => (
                            <img
                              key={asset.assetKey}
                              src={svgToDataUri(isDark ? asset.dark : asset.light)}
                              alt={asset.alt}
                              className="block w-full rounded-lg"
                            />
                          ))}
                        </div>
                      ) : block.type === 'social-dock' ? (
                        <div className="space-y-2 py-1 text-center">
                          <div className="flex flex-wrap items-center justify-center gap-2">
                            {assets.map((asset) => (
                              <img
                                key={asset.assetKey}
                                src={svgToDataUri(isDark ? asset.dark : asset.light)}
                                alt={asset.alt}
                                width={asset.width}
                                height={asset.height}
                                className="block"
                              />
                            ))}
                          </div>
                          {block.footerNote && (
                            <p
                              className="text-xs"
                              style={{ color: isDark ? '#8b949e' : '#57606a' }}
                            >
                              {block.footerNote}
                            </p>
                          )}
                        </div>
                      ) : block.type === 'tech-stack' && block.layout === 'individual' ? (
                        <div className="flex flex-wrap items-center justify-center gap-2 py-2">
                          {assets.map((asset) => (
                            <img
                              key={asset.assetKey}
                              src={svgToDataUri(isDark ? asset.dark : asset.light)}
                              alt={asset.alt}
                              width={asset.width}
                              height={asset.height}
                              className="block"
                            />
                          ))}
                        </div>
                      ) : (
                        assets.map((asset) => (
                          <img
                            key={asset.assetKey}
                            src={svgToDataUri(isDark ? asset.dark : asset.light)}
                            alt={asset.alt}
                            className="block w-full"
                          />
                        ))
                      )}
                    </div>
                  </section>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
