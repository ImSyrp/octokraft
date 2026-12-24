import {
  type DitherPortrait,
  type HeroBlock,
  MORPH_LOGO_IDS,
  type MorphLogoId,
  PORTRAIT_SIZES,
  type PortraitSize,
  renderBlockAssets,
  resolveTheme,
} from '@gps/core'
import { Check, Copy, Download, Plus, RotateCcw, Shuffle, Trash2, Upload, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import {
  type DitherAlgorithm,
  fileToCustomMorphLogo,
  fileToDitheredPortrait,
  PRESET_PORTRAITS,
} from '../lib/dither.js'
import {
  HERO_ACCENT_SWATCHES,
  shuffleHeroContent,
  shuffleHeroStyle,
  shuffleHeroVisual,
} from '../lib/shuffle.js'
import { downloadTextFile } from '../lib/zipExport.js'
import { useStudioStore } from '../store/studioStore.js'
import { CollapsibleSection } from './CollapsibleSection.js'
import { EmblemField } from './EmblemField.js'

const inputBaseCls =
  'h-8 min-w-0 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-emerald-500/60'
const inputCls = `${inputBaseCls} w-full`
const labelCls = 'mb-1 block text-[11px] font-medium text-zinc-400'

const HERO_VARIANTS: ReadonlyArray<{ id: HeroBlock['variant']; label: string }> = [
  { id: 'spotlight-glass', label: 'Spotlight Glass' },
  { id: 'terminal-dev', label: 'Terminal Dev' },
  { id: 'vim-split', label: 'Studio Split' },
  { id: 'arcade-crt', label: 'Arcade CRT' },
  { id: 'rpg-card', label: 'RPG Sheet' },
  { id: 'aurora-wave', label: 'Aurora Wave' },
  { id: 'cyber-grid', label: 'Cyber Grid' },
  { id: 'bento-cover', label: 'Bento Cover' },
  { id: 'minimal-swiss', label: 'Minimal Swiss' },
]

const PATTERNS: ReadonlyArray<{ id: NonNullable<HeroBlock['pattern']>; label: string }> = [
  { id: 'auto', label: 'Auto' },
  { id: 'dots', label: 'Dots' },
  { id: 'grid', label: 'Grid' },
  { id: 'diagonal', label: 'Diag' },
  { id: 'none', label: 'None' },
]

const MORPH_LABELS: Record<MorphLogoId, string> = {
  linux: 'Linux',
  kubernetes: 'K8s',
  docker: 'Docker',
  github: 'GitHub',
  rust: 'Rust',
  terraform: 'Terraform',
  python: 'Python',
  react: 'React',
}

const ALGO_LABELS: Record<DitherAlgorithm, string> = {
  'floyd-steinberg': 'Floyd 1b',
  atkinson: 'Atkinson',
  bayer: 'Bayer',
  posterize: 'Poster',
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <span className={labelCls}>{label}</span>
      {children}
    </div>
  )
}

function resolveShownVisual(block: HeroBlock): 'portrait' | 'emblem' | 'code-card' | 'none' {
  if (block.visualMode && block.visualMode !== 'auto') return block.visualMode
  if (block.variant === 'vim-split') {
    return block.portrait ? 'portrait' : block.emblemId ? 'emblem' : 'none'
  }
  if (block.variant === 'spotlight-glass') {
    return block.portrait ? 'portrait' : block.emblemId ? 'emblem' : 'code-card'
  }
  if (block.variant === 'terminal-dev' || block.variant === 'bento-cover') {
    return block.emblemId ? 'emblem' : block.variant === 'terminal-dev' ? 'code-card' : 'none'
  }
  return 'none'
}

function PortraitDitherField({
  portrait,
  onChange,
}: {
  portrait: DitherPortrait | undefined
  onChange: (next: DitherPortrait | undefined) => void
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const logoFileRef = useRef<HTMLInputElement>(null)
  const [algo, setAlgo] = useState<DitherAlgorithm>(portrait?.algorithm ?? 'floyd-steinberg')
  const [size, setSize] = useState<PortraitSize>(portrait?.size ?? 256)
  const [contrast, setContrast] = useState(1.25)
  const [cropMode, setCropMode] = useState<'portrait' | 'square'>('portrait')
  const [activePresetId, setActivePresetId] = useState<MorphLogoId>('linux')
  const [lastFile, setLastFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!portrait) return
    setAlgo(portrait.algorithm)
    setSize(portrait.size)
  }, [portrait?.algorithm, portrait?.size, portrait])

  const morphMeta = {
    morphLogos: portrait?.morphLogos,
    customMorphLogo: portrait?.customMorphLogo,
    morphShuffle: portrait?.morphShuffle,
    morphSeed: portrait?.morphSeed,
  }

  const processFile = async (
    file: File,
    nextSize: PortraitSize,
    nextAlgo: DitherAlgorithm,
    nextContrast: number,
    nextCrop: 'portrait' | 'square',
  ) => {
    setError(null)
    try {
      const converted = await fileToDitheredPortrait(file, {
        size: nextSize,
        algorithm: nextAlgo,
        contrast: nextContrast,
        cropMode: nextCrop,
        ...morphMeta,
      })
      onChange(converted)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process image.')
    }
  }

  const rebuildPreset = (
    presetId: MorphLogoId,
    nextSize: PortraitSize,
    nextAlgo: DitherAlgorithm = algo,
  ) => {
    const preset = PRESET_PORTRAITS.find((p) => p.id === presetId) ?? PRESET_PORTRAITS[0]
    if (!preset) return
    setActivePresetId(preset.id)
    setAlgo(nextAlgo)
    onChange({ ...preset.build(nextSize, nextAlgo), ...morphMeta })
  }

  const toggleMorphLogo = (id: MorphLogoId) => {
    if (!portrait) return
    const current = portrait.morphLogos ?? []
    if (current.includes(id)) {
      onChange({ ...portrait, morphLogos: current.filter((item) => item !== id) })
      return
    }
    if (current.length >= 3) return
    onChange({ ...portrait, morphLogos: [...current, id] })
  }

  return (
    <div className="space-y-3">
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
          void processFile(file, size, algo, contrast, cropMode)
        }}
      />

      <div>
        <span className="mb-1 block text-[11px] font-medium text-zinc-400">Primary Subject</span>
        <div className="grid grid-cols-4 gap-1">
          {PRESET_PORTRAITS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setLastFile(null)
                rebuildPreset(preset.id, size, algo)
              }}
              className={`rounded-md border px-1 py-1.5 text-[10px] font-medium transition ${
                !lastFile && activePresetId === preset.id
                  ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
                  : 'border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:border-zinc-700'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-zinc-700 bg-zinc-900/40 py-1.5 text-[11px] font-medium text-emerald-400 transition hover:border-emerald-500/50 hover:bg-emerald-500/10"
      >
        <Upload className="h-3.5 w-3.5" />
        Upload Photo (Local only)
      </button>

      {portrait && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-zinc-400">Morph Sequence</span>
            <span className="font-mono text-[10px] tabular-nums text-zinc-500">
              {(portrait.morphLogos ?? []).length}/3
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1">
            {MORPH_LOGO_IDS.map((logoId) => {
              const active = (portrait.morphLogos ?? []).includes(logoId)
              return (
                <button
                  key={logoId}
                  type="button"
                  onClick={() => toggleMorphLogo(logoId)}
                  className={`rounded-md border px-1 py-1 text-[10px] font-medium transition ${
                    active
                      ? 'border-emerald-500/70 bg-emerald-500/20 text-emerald-200'
                      : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  {MORPH_LABELS[logoId]}
                </button>
              )
            })}
          </div>

          <input
            ref={logoFileRef}
            type="file"
            accept="image/png,image/webp"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (!file) return
              setError(null)
              try {
                const customMorphLogo = await fileToCustomMorphLogo(file)
                onChange({ ...portrait, customMorphLogo })
              } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to read logo.')
              }
            }}
          />

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => logoFileRef.current?.click()}
              className="flex flex-1 items-center justify-center gap-1 rounded-md border border-dashed border-zinc-700 bg-zinc-900/50 py-1 text-[10.5px] font-medium text-zinc-300 hover:border-emerald-500/50 hover:text-emerald-300"
            >
              <Upload className="h-3 w-3" />
              Custom Logo PNG/WebP
            </button>
            {portrait.customMorphLogo && (
              <button
                type="button"
                title={`Remove ${portrait.customMorphLogo.name}`}
                onClick={() => onChange({ ...portrait, customMorphLogo: undefined })}
                className="flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-900 px-2 py-1 text-[10px] text-emerald-300 hover:border-red-500/50 hover:text-red-300"
              >
                <span className="max-w-16 truncate">{portrait.customMorphLogo.name}</span>
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>
      )}

      <CollapsibleSection title="Render & Dither" badge={`${size}px · ${ALGO_LABELS[algo]}`}>
        <div>
          <span className="mb-1 block text-[10px] font-medium text-zinc-400">
            Resolution ({size}×{size})
          </span>
          <div className="grid grid-cols-7 gap-0.5 rounded-lg bg-zinc-900 p-1">
            {PORTRAIT_SIZES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setSize(s)
                  if (lastFile) void processFile(lastFile, s, algo, contrast, cropMode)
                  else rebuildPreset(activePresetId, s, algo)
                }}
                className={`rounded py-1 font-mono text-[9px] font-semibold tabular-nums transition ${
                  size === s
                    ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/50'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1 rounded-lg bg-zinc-900 p-1">
          {(['floyd-steinberg', 'atkinson', 'bayer', 'posterize'] as const).map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => {
                setAlgo(a)
                if (lastFile) void processFile(lastFile, size, a, contrast, cropMode)
                else rebuildPreset(activePresetId, size, a)
              }}
              className={`rounded py-1 text-[9.5px] font-medium ${
                algo === a ? 'bg-zinc-700 text-emerald-300' : 'text-zinc-400'
              }`}
            >
              {ALGO_LABELS[a]}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-1 rounded-lg bg-zinc-900 p-1">
          {(['portrait', 'square'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setCropMode(m)
                if (lastFile) void processFile(lastFile, size, algo, contrast, m)
              }}
              className={`rounded py-1 text-[10px] font-medium ${
                cropMode === m ? 'bg-zinc-700 text-zinc-100' : 'text-zinc-400'
              }`}
            >
              {m === 'portrait' ? 'Head Crop' : 'Square'}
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
              if (lastFile) void processFile(lastFile, size, algo, next, cropMode)
            }}
            className="w-full accent-emerald-500"
          />
        </label>

        {portrait && (
          <div className="flex items-center gap-1.5">
            <label className="flex flex-1 cursor-pointer items-center justify-between rounded-md border border-zinc-800 bg-zinc-900/70 px-2.5 py-1.5">
              <span className="text-[10.5px] text-zinc-300">Randomize Order</span>
              <input
                type="checkbox"
                checked={Boolean(portrait.morphShuffle)}
                onChange={(e) => onChange({ ...portrait, morphShuffle: e.target.checked })}
                className="h-3.5 w-3.5 accent-emerald-500"
              />
            </label>
            {portrait.morphShuffle && (
              <button
                type="button"
                title="Re-seed random morph order"
                onClick={() =>
                  onChange({ ...portrait, morphSeed: Math.floor(Math.random() * 999999) })
                }
                className="flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-[10.5px] text-emerald-300 hover:border-emerald-500/50"
              >
                <Shuffle className="h-3 w-3" />
                Seed
              </button>
            )}
          </div>
        )}
      </CollapsibleSection>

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

  const handleShuffleAll = () => {
    onChange({
      ...block,
      ...shuffleHeroStyle(block),
      ...shuffleHeroVisual(block),
    })
  }

  const shownVisual = resolveShownVisual(block)
  const taglines = block.taglines.length > 0 ? block.taglines : ['']
  const patternBadge = (block.pattern ?? 'auto').replace(/^\w/, (c) => c.toUpperCase())
  const colorBadge = block.accentOverride ? block.accentOverride.toUpperCase() : 'Theme'

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => void handleCopySvg()}
          className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900/80 px-2 py-1.5 text-[11px] font-medium text-zinc-200 transition hover:bg-zinc-800"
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
          className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 transition hover:bg-zinc-800"
        >
          <Download className="h-3.5 w-3.5" />
          Pair
        </button>
        <button
          type="button"
          onClick={handleShuffleAll}
          title="Shuffle layout, colors, pattern & visual"
          className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1.5 text-[11px] font-medium text-emerald-300 transition hover:border-emerald-500/50 hover:bg-emerald-500/10"
        >
          <Shuffle className="h-3.5 w-3.5" />
          All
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
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-zinc-400">Banner Layout</span>
            <button
              type="button"
              onClick={() => onChange({ ...block, ...shuffleHeroStyle(block) })}
              className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10.5px] font-medium text-emerald-400 transition hover:bg-emerald-500/10"
            >
              <Shuffle className="h-3 w-3" />
              Shuffle Style
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {HERO_VARIANTS.map((v) => {
              const active = block.variant === v.id
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => onChange({ ...block, variant: v.id })}
                  className={`rounded-lg border px-2.5 py-2 text-left text-[11px] font-medium transition ${
                    active
                      ? 'border-emerald-500/70 bg-emerald-500/15 text-emerald-200'
                      : 'border-zinc-800 bg-zinc-900/60 text-zinc-300 hover:border-zinc-700 hover:text-zinc-100'
                  }`}
                >
                  {v.label}
                </button>
              )
            })}
          </div>

          <CollapsibleSection title="Backdrop & Frame" badge={patternBadge}>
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

            <div className="grid grid-cols-3 gap-1.5">
              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/60 px-2 py-1.5">
                <span className="text-[10.5px] text-zinc-200">Border</span>
                <input
                  type="checkbox"
                  checked={block.showBorder !== false}
                  onChange={(e) => onChange({ ...block, showBorder: e.target.checked })}
                  className="h-3.5 w-3.5 accent-emerald-500"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/60 px-2 py-1.5">
                <span className="text-[10.5px] text-zinc-200">Glow</span>
                <input
                  type="checkbox"
                  checked={block.showGlow !== false}
                  onChange={(e) => onChange({ ...block, showGlow: e.target.checked })}
                  className="h-3.5 w-3.5 accent-emerald-500"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/60 px-2 py-1.5">
                <span className="text-[10.5px] text-zinc-200">Top Line</span>
                <input
                  type="checkbox"
                  checked={block.showAccentBar !== false}
                  onChange={(e) => onChange({ ...block, showAccentBar: e.target.checked })}
                  className="h-3.5 w-3.5 accent-emerald-500"
                />
              </label>
            </div>
          </CollapsibleSection>

          <CollapsibleSection
            title="Custom Colors"
            badge={colorBadge}
            defaultOpen={Boolean(block.accentOverride || block.secondaryOverride)}
          >
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="mb-1 block text-[10px] text-zinc-400">Primary</span>
                <div className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-1.5 py-1">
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
                <div className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-1.5 py-1">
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

            <div className="flex items-center gap-1.5">
              {HERO_ACCENT_SWATCHES.map((hex) => (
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
                className="flex items-center gap-1 text-[10.5px] text-zinc-400 hover:text-emerald-300"
              >
                <RotateCcw className="h-3 w-3" />
                Reset to theme colors
              </button>
            )}
          </CollapsibleSection>
        </div>
      )}

      {tab === 'visual' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-zinc-400">Visual Slot</span>
            <button
              type="button"
              onClick={() => onChange({ ...block, ...shuffleHeroVisual(block) })}
              className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10.5px] font-medium text-emerald-400 transition hover:bg-emerald-500/10"
            >
              <Shuffle className="h-3 w-3" />
              Shuffle Visual
            </button>
          </div>

          <div className="grid grid-cols-4 gap-1 rounded-lg bg-zinc-900 p-1">
            {(
              [
                ['portrait', 'Stipple'],
                ['emblem', 'Emblem'],
                ['code-card', 'Code'],
                ['none', 'None'],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  const next: HeroBlock = { ...block, visualMode: mode }
                  if (mode === 'portrait' && !next.portrait && PRESET_PORTRAITS[0]) {
                    next.portrait = {
                      ...PRESET_PORTRAITS[0].build(256, 'floyd-steinberg'),
                      morphLogos: ['kubernetes', 'docker'],
                    }
                  }
                  if (mode === 'emblem' && !next.emblemId) {
                    next.emblemId = 'volcano'
                  }
                  onChange(next)
                }}
                className={`rounded-md py-1 text-[10.5px] font-medium transition ${
                  shownVisual === mode
                    ? 'bg-zinc-700 text-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {shownVisual !== 'none' && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-zinc-400">Placement</span>
              <div className="grid w-32 grid-cols-2 gap-1 rounded-lg bg-zinc-900 p-0.5">
                {(['left', 'right'] as const).map((pos) => {
                  const defaultPos = block.variant === 'vim-split' ? 'left' : 'right'
                  const activePos = block.visualPosition ?? defaultPos
                  return (
                    <button
                      key={pos}
                      type="button"
                      onClick={() => onChange({ ...block, visualPosition: pos })}
                      className={`rounded py-1 text-[10.5px] font-medium capitalize transition ${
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
            </div>
          )}

          {shownVisual === 'portrait' && (
            <PortraitDitherField
              portrait={block.portrait}
              onChange={(portrait) => onChange({ ...block, portrait })}
            />
          )}

          {shownVisual === 'emblem' && (
            <EmblemField
              value={block.emblemId}
              style={block.emblemStyle}
              variant={block.emblemVariant}
              palette={block.emblemPalette}
              onChange={(emblemId) => onChange({ ...block, emblemId })}
              onStyleChange={(emblemStyle) => onChange({ ...block, emblemStyle })}
              onVariantChange={(emblemVariant) => onChange({ ...block, emblemVariant })}
              onPaletteChange={(emblemPalette) => onChange({ ...block, emblemPalette })}
            />
          )}

          {shownVisual === 'code-card' && (
            <Field label="Snippet Header">
              <input
                value={block.windowTitle ?? ''}
                onChange={(e) => onChange({ ...block, windowTitle: e.target.value || undefined })}
                placeholder="status.ts"
                className={`${inputCls} font-mono`}
              />
            </Field>
          )}

          {shownVisual === 'none' && (
            <div className="rounded-lg border border-zinc-800/80 bg-zinc-900/40 p-3 text-[11px] text-zinc-400">
              Visual slot is hidden for maximum typography space.
            </div>
          )}
        </div>
      )}

      {tab === 'content' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-zinc-400">Text & Labels</span>
            <button
              type="button"
              onClick={() => onChange({ ...block, ...shuffleHeroContent(block) })}
              className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10.5px] font-medium text-emerald-400 transition hover:bg-emerald-500/10"
            >
              <Shuffle className="h-3 w-3" />
              Shuffle Copy
            </button>
          </div>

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
          <Field label="Greeting">
            <input
              value={block.greeting}
              onChange={(e) => onChange({ ...block, greeting: e.target.value })}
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
                  className={`${inputBaseCls} flex-1`}
                />
                {taglines.length > 1 && (
                  <button
                    type="button"
                    aria-label="Remove tagline"
                    onClick={() =>
                      onChange({ ...block, taglines: taglines.filter((_, i) => i !== idx) })
                    }
                    className="shrink-0 rounded px-1.5 text-zinc-500 hover:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <CollapsibleSection
            title="Badges & Window"
            badge={block.statusBadge || 'Optional'}
            defaultOpen={false}
          >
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
          </CollapsibleSection>

          {block.variant === 'vim-split' && (
            <CollapsibleSection
              title="YAML Buffer"
              badge={`${(block.yamlLines ?? []).length}/18`}
              defaultOpen={true}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-zinc-500">Empty value = section header.</span>
                {(block.yamlLines?.length ?? 0) < 18 && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...block,
                        yamlLines: [
                          ...(block.yamlLines ?? [
                            { key: 'profile', value: '' },
                            { key: 'name', value: block.title },
                            { key: 'role', value: block.subtitle },
                          ]),
                          { key: 'key', value: 'value' },
                        ],
                      })
                    }
                    className="flex items-center gap-0.5 text-[10.5px] text-emerald-400"
                  >
                    <Plus className="h-3 w-3" /> Line
                  </button>
                )}
              </div>
              <div className="space-y-1.5">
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
                      className={`${inputBaseCls} w-20 shrink-0 font-mono`}
                    />
                    <input
                      value={row.value}
                      placeholder="(section)"
                      onChange={(e) =>
                        onChange({
                          ...block,
                          yamlLines: (block.yamlLines ?? []).map((r, i) =>
                            i === idx ? { ...r, value: e.target.value } : r,
                          ),
                        })
                      }
                      className={`${inputBaseCls} flex-1`}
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
                      className="shrink-0 rounded px-1.5 text-zinc-500 hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </CollapsibleSection>
          )}
        </div>
      )}
    </div>
  )
}
