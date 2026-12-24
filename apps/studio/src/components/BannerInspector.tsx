import { type DitherPortrait, type HeroBlock, renderBlockAssets, resolveTheme } from '@gps/core'
import { Check, Copy, Download, Plus, RotateCcw, Shuffle, Trash2, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { type DitherAlgorithm, fileToDitheredPortrait, PRESET_PORTRAITS } from '../lib/dither.js'
import { downloadTextFile } from '../lib/zipExport.js'
import { useStudioStore } from '../store/studioStore.js'
import { EmblemField } from './EmblemField.js'

const inputCls =
  'h-8 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-emerald-500/60'
const labelCls = 'mb-1 block text-[11px] font-medium text-zinc-400'

const HERO_VARIANTS: ReadonlyArray<{
  id: HeroBlock['variant']
  label: string
  hint: string
  isNew?: boolean
}> = [
  { id: 'spotlight-glass', label: 'Spotlight Glass', hint: 'Mesh glass', isNew: true },
  { id: 'terminal-dev', label: 'Terminal Dev', hint: 'Glow card' },
  { id: 'vim-split', label: 'Vim Split', hint: 'IDE split' },
  { id: 'aurora-wave', label: 'Aurora Wave', hint: 'Soft waves' },
  { id: 'cyber-grid', label: 'Cyber Grid', hint: 'Neon horizon' },
  { id: 'bento-cover', label: 'Bento Cover', hint: 'Modular tiles' },
  { id: 'minimal-swiss', label: 'Minimal Swiss', hint: 'Clean rule' },
]

const PATTERNS: ReadonlyArray<{ id: NonNullable<HeroBlock['pattern']>; label: string }> = [
  { id: 'auto', label: 'Auto' },
  { id: 'dots', label: 'Dots' },
  { id: 'grid', label: 'Grid' },
  { id: 'diagonal', label: 'Diag' },
  { id: 'none', label: 'None' },
]

const VISUAL_MODES: ReadonlyArray<{ id: NonNullable<HeroBlock['visualMode']>; label: string }> = [
  { id: 'auto', label: 'Auto' },
  { id: 'emblem', label: 'Emblem' },
  { id: 'portrait', label: 'Dither' },
  { id: 'code-card', label: 'Code' },
  { id: 'none', label: 'None' },
]

const ACCENT_SWATCHES = ['#4ade80', '#ff6b35', '#38bdf8', '#c084fc', '#f43f5e', '#facc15']

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <span className={labelCls}>{label}</span>
      {children}
    </div>
  )
}

function PortraitDitherField({
  portrait,
  onChange,
}: {
  portrait: DitherPortrait | undefined
  onChange: (next: DitherPortrait | undefined) => void
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [algo, setAlgo] = useState<DitherAlgorithm>(portrait?.algorithm ?? 'atkinson')
  const [contrast, setContrast] = useState(1.2)
  const [lastFile, setLastFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)

  const processFile = async (file: File, nextAlgo: DitherAlgorithm, nextContrast: number) => {
    setError(null)
    try {
      const converted = await fileToDitheredPortrait(file, nextAlgo, nextContrast)
      onChange(converted)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process image.')
    }
  }

  return (
    <div className="space-y-2 rounded-lg border border-zinc-800 bg-zinc-900/60 p-2.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold text-zinc-200">32×32 Dither Portrait</span>
        {portrait && (
          <button
            type="button"
            onClick={() => {
              setLastFile(null)
              onChange(undefined)
            }}
            className="text-[10px] text-zinc-400 hover:text-red-300"
          >
            Clear
          </button>
        )}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (!file) return
          setLastFile(file)
          void processFile(file, algo, contrast)
        }}
      />
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-zinc-700 bg-zinc-950/70 py-1.5 text-[11px] font-medium text-emerald-400 hover:border-emerald-500/50 hover:bg-emerald-500/10"
      >
        <Upload className="h-3.5 w-3.5" />
        Upload Photo (Local only)
      </button>

      <div className="grid grid-cols-2 gap-1">
        {PRESET_PORTRAITS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => {
              setLastFile(null)
              setAlgo(preset.portrait.algorithm)
              onChange(preset.portrait)
            }}
            className="rounded border border-zinc-800 bg-zinc-950 px-2 py-1 text-[10.5px] text-zinc-300 hover:border-zinc-600"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-1 rounded-lg bg-zinc-950 p-1">
        {(['atkinson', 'bayer', 'posterize'] as const).map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => {
              setAlgo(a)
              if (lastFile) void processFile(lastFile, a, contrast)
              else if (portrait) onChange({ ...portrait, algorithm: a })
            }}
            className={`rounded py-1 text-[10px] font-medium capitalize ${
              algo === a ? 'bg-zinc-800 text-emerald-300' : 'text-zinc-400'
            }`}
          >
            {a}
          </button>
        ))}
      </div>

      <label className="block">
        <div className="mb-1 flex justify-between text-[10px] text-zinc-400">
          <span>Contrast</span>
          <span className="font-mono tabular-nums">{contrast.toFixed(2)}×</span>
        </div>
        <input
          type="range"
          min={0.7}
          max={2.0}
          step={0.05}
          value={contrast}
          onChange={(e) => {
            const next = Number(e.target.value)
            setContrast(next)
            if (lastFile) void processFile(lastFile, algo, next)
          }}
          className="w-full accent-emerald-500"
        />
      </label>

      {error && <div className="text-[10.5px] text-red-300">{error}</div>}
    </div>
  )
}

export function BannerInspector({
  block,
  onChange,
}: {
  block: HeroBlock
  onChange: (next: HeroBlock) => void
}) {
  const config = useStudioStore((s) => s.config)
  const metrics = useStudioStore((s) => s.metrics)
  const previewMode = useStudioStore((s) => s.previewMode)
  const [tab, setTab] = useState<'style' | 'visual' | 'content'>('style')
  const [copied, setCopied] = useState(false)

  const resolvedTheme = resolveTheme(config.theme)
  const activeAccent =
    block.accentOverride ??
    (previewMode === 'dark' ? resolvedTheme.dark.accent : resolvedTheme.light.accent)
  const activeSecondary =
    block.secondaryOverride ??
    (previewMode === 'dark'
      ? resolvedTheme.dark.accentSecondary
      : resolvedTheme.light.accentSecondary)

  const renderCurrentAsset = () => {
    const [asset] = renderBlockAssets(block, {
      theme: resolvedTheme,
      metrics,
      customEmblems: config.customEmblems,
      assetsDir: config.meta.assetsDir,
    })
    return asset
  }

  const handleCopySvg = async () => {
    const asset = renderCurrentAsset()
    if (!asset) return
    try {
      await navigator.clipboard.writeText(previewMode === 'dark' ? asset.dark : asset.light)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard API may be unavailable in non-secure contexts.
    }
  }

  const handleDownloadPair = () => {
    const asset = renderCurrentAsset()
    if (!asset) return
    const slug = asset.filenameBase.replace(/\//g, '-')
    downloadTextFile(asset.dark, `${slug}-dark.svg`, 'image/svg+xml')
    downloadTextFile(asset.light, `${slug}-light.svg`, 'image/svg+xml')
  }

  const handleShuffle = () => {
    const variants = HERO_VARIANTS.map((v) => v.id).filter((id) => id !== block.variant)
    const nextVariant = variants[Math.floor(Math.random() * variants.length)] ?? 'spotlight-glass'
    const patternPool: NonNullable<HeroBlock['pattern']>[] = ['dots', 'grid', 'diagonal', 'none']
    const nextPattern = patternPool[Math.floor(Math.random() * patternPool.length)] ?? 'grid'
    const posPool: NonNullable<HeroBlock['visualPosition']>[] = ['left', 'right']
    const nextPos = posPool[Math.floor(Math.random() * posPool.length)] ?? 'right'
    const nextVisual: NonNullable<HeroBlock['visualMode']> = block.portrait
      ? 'portrait'
      : block.emblemId
        ? 'emblem'
        : 'code-card'
    onChange({
      ...block,
      variant: nextVariant,
      pattern: nextPattern,
      visualPosition: nextPos,
      visualMode: nextVisual,
    })
  }

  const activeVisualMode = block.visualMode ?? 'auto'
  const showEmblemEditor =
    activeVisualMode === 'emblem' ||
    (activeVisualMode === 'auto' &&
      (block.variant === 'terminal-dev' ||
        block.variant === 'bento-cover' ||
        block.variant === 'spotlight-glass' ||
        block.variant === 'vim-split'))
  const showPortraitEditor =
    activeVisualMode === 'portrait' ||
    (activeVisualMode === 'auto' &&
      (block.variant === 'vim-split' || block.variant === 'spotlight-glass'))

  const taglines = block.taglines.length > 0 ? block.taglines : ['']

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => void handleCopySvg()}
          className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-1.5 text-[11px] font-medium text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-800"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-emerald-400" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          {copied ? 'Copied' : 'Copy SVG'}
        </button>
        <button
          type="button"
          onClick={handleDownloadPair}
          title="Download Dark & Light SVG pair"
          className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 transition hover:border-zinc-700 hover:bg-zinc-800"
        >
          <Download className="h-3.5 w-3.5" />
          Pair
        </button>
        <button
          type="button"
          onClick={handleShuffle}
          title="Shuffle layout, pattern & placement"
          className="flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-medium text-emerald-300 transition hover:bg-emerald-500/20"
        >
          <Shuffle className="h-3.5 w-3.5" />
          Shuffle
        </button>
      </div>

      <div className="grid grid-cols-3 gap-1 rounded-lg bg-zinc-900 p-1">
        {(
          [
            ['style', 'Style'],
            ['visual', 'Visual'],
            ['content', 'Content'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-md py-1 text-[11px] font-semibold transition ${
              tab === id ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'style' && (
        <div className="space-y-3">
          <Field label="Banner Style (7)">
            <div className="grid grid-cols-2 gap-1.5">
              {HERO_VARIANTS.map((v) => {
                const active = block.variant === v.id
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => onChange({ ...block, variant: v.id })}
                    className={`rounded-lg border px-2 py-1.5 text-left transition ${
                      active
                        ? 'border-emerald-500/70 bg-emerald-500/15 text-emerald-200'
                        : 'border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:border-zinc-700 hover:text-zinc-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate text-[11px] font-semibold">{v.label}</span>
                      {v.isNew && (
                        <span className="rounded bg-emerald-500/20 px-1 text-[9px] font-bold uppercase text-emerald-300">
                          New
                        </span>
                      )}
                    </div>
                    <div className="text-[9.5px] text-zinc-500">{v.hint}</div>
                  </button>
                )
              })}
            </div>
          </Field>

          <Field label="Backdrop Pattern">
            <div className="grid grid-cols-5 gap-1 rounded-lg bg-zinc-900 p-1">
              {PATTERNS.map((p) => {
                const current = block.pattern ?? 'auto'
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onChange({ ...block, pattern: p.id })}
                    className={`rounded py-1 text-[10px] font-medium transition ${
                      current === p.id
                        ? 'bg-zinc-700 text-zinc-100'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {p.label}
                  </button>
                )
              })}
            </div>
          </Field>

          <div className="grid grid-cols-2 gap-2">
            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/60 px-2.5 py-2">
              <span className="text-[11px] text-zinc-200">Border</span>
              <input
                type="checkbox"
                checked={block.showBorder !== false}
                onChange={(e) => onChange({ ...block, showBorder: e.target.checked })}
                className="h-3.5 w-3.5 accent-emerald-500"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/60 px-2.5 py-2">
              <span className="text-[11px] text-zinc-200">Glow</span>
              <input
                type="checkbox"
                checked={block.showGlow !== false}
                onChange={(e) => onChange({ ...block, showGlow: e.target.checked })}
                className="h-3.5 w-3.5 accent-emerald-500"
              />
            </label>
          </div>

          <div className="space-y-2 rounded-lg border border-zinc-800 bg-zinc-900/50 p-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-zinc-200">Banner Colors</span>
              {(block.accentOverride || block.secondaryOverride) && (
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...block,
                      accentOverride: undefined,
                      secondaryOverride: undefined,
                    })
                  }
                  className="flex items-center gap-1 text-[10px] text-zinc-400 hover:text-emerald-300"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="mb-1 block text-[10px] text-zinc-400">Primary Accent</span>
                <div className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950 px-1.5 py-1">
                  <input
                    type="color"
                    value={activeAccent}
                    onChange={(e) => onChange({ ...block, accentOverride: e.target.value })}
                    className="h-5 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <span className="font-mono text-[10.5px] uppercase text-zinc-300">
                    {activeAccent}
                  </span>
                </div>
              </label>

              <label className="block">
                <span className="mb-1 block text-[10px] text-zinc-400">Secondary</span>
                <div className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950 px-1.5 py-1">
                  <input
                    type="color"
                    value={activeSecondary}
                    onChange={(e) => onChange({ ...block, secondaryOverride: e.target.value })}
                    className="h-5 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <span className="font-mono text-[10.5px] uppercase text-zinc-300">
                    {activeSecondary}
                  </span>
                </div>
              </label>
            </div>

            <div className="flex items-center gap-1.5 pt-0.5">
              {ACCENT_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  title={`Use ${hex}`}
                  aria-label={`Set banner accent color ${hex}`}
                  onClick={() => onChange({ ...block, accentOverride: hex })}
                  className={`h-5 flex-1 rounded border transition ${
                    block.accentOverride?.toLowerCase() === hex
                      ? 'scale-105 border-white'
                      : 'border-zinc-700 hover:scale-105'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'visual' && (
        <div className="space-y-3">
          <Field label="Visual Slot">
            <div className="grid grid-cols-5 gap-1 rounded-lg bg-zinc-900 p-1">
              {VISUAL_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    const next: HeroBlock = { ...block, visualMode: m.id }
                    if (m.id === 'portrait' && !next.portrait && PRESET_PORTRAITS[0]) {
                      next.portrait = PRESET_PORTRAITS[0].portrait
                    }
                    if (m.id === 'emblem' && !next.emblemId) {
                      next.emblemId = 'volcano'
                    }
                    onChange(next)
                  }}
                  className={`rounded py-1 text-[10px] font-medium transition ${
                    activeVisualMode === m.id
                      ? 'bg-zinc-700 text-zinc-100'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </Field>

          {activeVisualMode !== 'none' && (
            <Field label="Slot Placement">
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-zinc-900 p-1">
                {(['left', 'right'] as const).map((pos) => {
                  const defaultPos = block.variant === 'vim-split' ? 'left' : 'right'
                  const activePos = block.visualPosition ?? defaultPos
                  return (
                    <button
                      key={pos}
                      type="button"
                      onClick={() => onChange({ ...block, visualPosition: pos })}
                      className={`rounded py-1 text-[11px] font-medium capitalize transition ${
                        activePos === pos
                          ? 'bg-zinc-700 text-zinc-100'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {pos}
                    </button>
                  )
                })}
              </div>
            </Field>
          )}

          {showEmblemEditor && (
            <EmblemField
              value={block.emblemId}
              onChange={(emblemId) => onChange({ ...block, emblemId })}
            />
          )}

          {showPortraitEditor && (
            <PortraitDitherField
              portrait={block.portrait}
              onChange={(portrait) => onChange({ ...block, portrait })}
            />
          )}

          {activeVisualMode === 'code-card' && (
            <Field label="Snippet Header">
              <input
                value={block.windowTitle ?? ''}
                onChange={(e) => onChange({ ...block, windowTitle: e.target.value || undefined })}
                placeholder="status.ts"
                className={`${inputCls} font-mono`}
              />
            </Field>
          )}

          {activeVisualMode === 'none' && (
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-3 text-[11px] text-zinc-400">
              Visual slot is hidden so your title, tagline, and pills get full horizontal space.
            </div>
          )}
        </div>
      )}

      {tab === 'content' && (
        <div className="space-y-3">
          <Field label="Greeting">
            <input
              value={block.greeting}
              onChange={(e) => onChange({ ...block, greeting: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label="Title">
            <input
              value={block.title}
              onChange={(e) => onChange({ ...block, title: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label="Subtitle">
            <input
              value={block.subtitle}
              onChange={(e) => onChange({ ...block, subtitle: e.target.value })}
              className={inputCls}
            />
          </Field>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-zinc-400">Taglines (1–3)</span>
              {taglines.length < 3 && (
                <button
                  type="button"
                  onClick={() => onChange({ ...block, taglines: [...taglines, ''] })}
                  className="flex items-center gap-0.5 text-[10.5px] text-emerald-400 hover:text-emerald-300"
                >
                  <Plus className="h-3 w-3" /> Add
                </button>
              )}
            </div>
            {taglines.map((line, idx) => (
              <div key={idx} className="flex gap-1.5">
                <input
                  value={line}
                  onChange={(e) =>
                    onChange({
                      ...block,
                      taglines: taglines.map((l, i) => (i === idx ? e.target.value : l)),
                    })
                  }
                  placeholder={`Tagline ${idx + 1}`}
                  className={inputCls}
                />
                {taglines.length > 1 && (
                  <button
                    type="button"
                    aria-label="Remove tagline"
                    onClick={() =>
                      onChange({ ...block, taglines: taglines.filter((_, i) => i !== idx) })
                    }
                    className="rounded px-1.5 text-zinc-500 hover:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
            <div className="text-[10px] text-zinc-500">
              Add 2–3 taglines to animate rotation in pure SVG.
            </div>
          </div>

          <Field label="Role Pills (comma-separated, max 4)">
            <input
              value={block.rolePills.join(', ')}
              onChange={(e) =>
                onChange({
                  ...block,
                  rolePills: e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .slice(0, 4),
                })
              }
              className={inputCls}
            />
          </Field>

          <div className="grid grid-cols-2 gap-2">
            <Field label="Status Badge">
              <input
                value={block.statusBadge}
                onChange={(e) => onChange({ ...block, statusBadge: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Location">
              <input
                value={block.location}
                onChange={(e) => onChange({ ...block, location: e.target.value })}
                className={inputCls}
              />
            </Field>
          </div>

          <Field label="Window / Tab Title">
            <input
              value={block.windowTitle ?? ''}
              onChange={(e) => onChange({ ...block, windowTitle: e.target.value || undefined })}
              placeholder={block.variant === 'vim-split' ? 'vim profile.yml' : 'status.ts'}
              className={`${inputCls} font-mono`}
            />
          </Field>

          {block.variant === 'vim-split' && (
            <div className="space-y-2 border-t border-zinc-800 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-zinc-400">YAML Buffer Lines</span>
                {(block.yamlLines?.length ?? 0) < 10 && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...block,
                        yamlLines: [
                          ...(block.yamlLines ?? [
                            { key: 'name', value: block.title },
                            { key: 'role', value: block.subtitle },
                          ]),
                          { key: 'key', value: 'value' },
                        ],
                      })
                    }
                    className="flex items-center gap-1 text-[10.5px] text-emerald-400"
                  >
                    <Plus className="h-3 w-3" /> Line
                  </button>
                )}
              </div>
              {(block.yamlLines ?? []).map((row, idx) => (
                <div key={idx} className="flex gap-1.5">
                  <input
                    value={row.key}
                    onChange={(e) =>
                      onChange({
                        ...block,
                        yamlLines: (block.yamlLines ?? []).map((r, i) =>
                          i === idx ? { ...r, key: e.target.value } : r,
                        ),
                      })
                    }
                    className={`${inputCls} w-24 shrink-0 font-mono`}
                  />
                  <input
                    value={row.value}
                    onChange={(e) =>
                      onChange({
                        ...block,
                        yamlLines: (block.yamlLines ?? []).map((r, i) =>
                          i === idx ? { ...r, value: e.target.value } : r,
                        ),
                      })
                    }
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...block,
                        yamlLines: (block.yamlLines ?? []).filter((_, i) => i !== idx),
                      })
                    }
                    aria-label="Remove YAML line"
                    className="rounded px-1.5 text-zinc-500 hover:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
