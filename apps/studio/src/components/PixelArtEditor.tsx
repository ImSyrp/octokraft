import {
  BUILTIN_EMBLEM_IDS,
  type BuiltinEmblemId,
  type CustomEmblem,
  EMBLEM_PALETTE_PRESETS,
  type EmblemPaletteId,
  getBuiltinPixelEmblem,
} from '@gps/core'
import { Eraser, FlipHorizontal2, Sparkles, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'

const DEFAULT_PALETTE: Record<string, string> = {
  a: '#4ade80',
  b: '#22c55e',
  c: '#38bdf8',
  d: '#f59e0b',
  e: '#f43f5e',
  f: '#f4f4f5',
}

const QUICK_PALETTES: ReadonlyArray<{
  id: Exclude<EmblemPaletteId, 'theme'>
  colors: [string, string, string, string, string, string]
}> = [
  { id: 'classic', colors: ['#0369a1', '#0ea5e9', '#22c55e', '#f97316', '#fde047', '#f8fafc'] },
  { id: 'cyber-neon', colors: ['#1e1b4b', '#6366f1', '#22d3ee', '#e879f9', '#fde047', '#f8fafc'] },
  { id: 'sunset-fire', colors: ['#451a03', '#b45309', '#fbbf24', '#f97316', '#f43f5e', '#fef3c7'] },
  {
    id: 'emerald-matrix',
    colors: ['#052e16', '#047857', '#4ade80', '#10b981', '#a7f3d0', '#ecfdf5'],
  },
  { id: 'mono-ice', colors: ['#0f172a', '#475569', '#94a3b8', '#38bdf8', '#e2e8f0', '#f8fafc'] },
]

function emptyGrid(): string[] {
  return Array.from({ length: 16 }, () => '.'.repeat(16))
}

interface PixelArtEditorProps {
  emblemId: string
  baseBuiltin?: BuiltinEmblemId
  initial?: CustomEmblem
  canDelete?: boolean
  onSave: (id: string, emblem: CustomEmblem) => void
  onDelete?: (id: string) => void
}

export function PixelArtEditor({
  emblemId,
  baseBuiltin,
  initial,
  canDelete = false,
  onSave,
  onDelete,
}: PixelArtEditorProps) {
  const fallback = getBuiltinPixelEmblem(baseBuiltin ?? 'heart')
  const [name, setName] = useState(initial?.name ?? fallback.name)
  const [trackedBase, setTrackedBase] = useState<string | undefined>(
    initial?.baseBuiltin ?? baseBuiltin,
  )
  const [palette, setPalette] = useState<Record<string, string>>(
    initial?.palette ? { ...initial.palette } : { ...DEFAULT_PALETTE },
  )
  const [grid, setGrid] = useState<string[]>(initial?.grid ? [...initial.grid] : [...fallback.grid])
  const [effect, setEffect] = useState<CustomEmblem['effect']>(initial?.effect ?? 'float')
  const [renderStyle, setRenderStyle] = useState<NonNullable<CustomEmblem['renderStyle']>>(
    initial?.renderStyle ?? 'mosaic',
  )
  const [activeKey, setActiveKey] = useState<string>(
    Object.keys(initial?.palette ?? palette)[0] ?? 'a',
  )
  const [mirror, setMirror] = useState(false)
  const [drawing, setDrawing] = useState(false)

  useEffect(() => {
    const src = initial ?? getBuiltinPixelEmblem(baseBuiltin ?? 'heart')
    setName(src.name)
    setTrackedBase(src.baseBuiltin ?? baseBuiltin)
    setPalette({ ...src.palette })
    setGrid([...src.grid])
    setEffect(src.effect)
    setRenderStyle(src.renderStyle ?? 'mosaic')
    setActiveKey(Object.keys(src.palette)[0] ?? 'a')
  }, [initial, baseBuiltin])

  const loadPreset = (presetId: BuiltinEmblemId) => {
    const src = getBuiltinPixelEmblem(presetId)
    setName(src.name)
    setTrackedBase(presetId)
    setPalette({ ...src.palette })
    setGrid([...src.grid])
    setEffect(src.effect)
    setRenderStyle(src.renderStyle ?? 'mosaic')
    setActiveKey(Object.keys(src.palette)[0] ?? 'a')
  }

  const applyQuickPalette = (presetId: Exclude<EmblemPaletteId, 'theme'>) => {
    if (presetId === 'classic' && trackedBase) {
      const valid = (BUILTIN_EMBLEM_IDS as readonly string[]).includes(trackedBase)
      if (valid) {
        const src = getBuiltinPixelEmblem(trackedBase as BuiltinEmblemId)
        setPalette({ ...src.palette })
        return
      }
    }
    const found = QUICK_PALETTES.find((q) => q.id === presetId)
    if (!found) return
    const keys = Object.keys(palette)
    const next: Record<string, string> = {}
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i]
      if (k) next[k] = found.colors[i] ?? '#4ade80'
    }
    setPalette(next)
  }

  const paintCell = (rowIdx: number, colIdx: number) => {
    setGrid((prev) => {
      const next = [...prev]
      const chars = (next[rowIdx] ?? '.'.repeat(16)).split('')
      chars[colIdx] = activeKey
      if (mirror) {
        chars[15 - colIdx] = activeKey
      }
      next[rowIdx] = chars.join('')
      return next
    })
  }

  const handleSave = () => {
    const cleanPalette: Record<string, string> = {}
    for (const [k, v] of Object.entries(palette).slice(0, 6)) {
      if (k !== '.' && /^#[0-9a-fA-F]{6}$/.test(v)) cleanPalette[k] = v
    }
    const cleanGrid = grid.map((row) =>
      row
        .split('')
        .map((ch) => (ch === '.' || ch in cleanPalette ? ch : '.'))
        .join(''),
    )
    const slug =
      emblemId
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'custom-badge'
    onSave(slug, {
      name: name.trim() || 'Custom Emblem',
      palette: cleanPalette,
      grid: cleanGrid,
      effect,
      renderStyle,
      baseBuiltin: trackedBase,
    })
  }

  return (
    <div
      className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/70 p-3"
      onPointerUp={() => setDrawing(false)}
      onPointerLeave={() => setDrawing(false)}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-100">
          <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
          16×16 Emblem Studio
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setMirror((m) => !m)}
            title="Horizontal symmetry mirror (paints both left & right)"
            aria-label="Toggle horizontal mirror"
            aria-pressed={mirror}
            className={`flex items-center gap-1 rounded px-1.5 py-1 text-[10px] font-medium transition ${
              mirror
                ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
            }`}
          >
            <FlipHorizontal2 className="h-3 w-3" />
            <span>Mirror</span>
          </button>
          <button
            type="button"
            onClick={() => setGrid(emptyGrid())}
            className="rounded px-1.5 py-1 text-[10px] text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1">
        {BUILTIN_EMBLEM_IDS.map((pid) => (
          <button
            key={pid}
            type="button"
            onClick={() => loadPreset(pid)}
            className="rounded border border-zinc-800 bg-zinc-950 px-1.5 py-0.5 text-[9.5px] font-medium capitalize text-zinc-400 transition hover:border-zinc-600 hover:text-zinc-100"
          >
            {pid === 'terminal-cat'
              ? 'cat'
              : pid === 'pc-rgb'
                ? 'pc'
                : pid === 'gamepad'
                  ? 'pad'
                  : pid === 'arcade-mob'
                    ? 'mob'
                    : pid === 'rpg-crest'
                      ? 'rpg'
                      : pid === 'synth-tape'
                        ? 'tape'
                        : pid}
          </button>
        ))}
      </div>

      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Emblem name"
        aria-label="Emblem name"
        className="h-7 w-full rounded-md border border-zinc-800 bg-zinc-950 px-2 text-xs text-zinc-100 outline-none focus:border-emerald-500/60"
      />

      <div
        className="checker-bg mx-auto grid w-fit select-none gap-px rounded-lg border border-zinc-700 p-1"
        style={{ gridTemplateColumns: 'repeat(16, 13px)' }}
      >
        {grid.map((row, r) =>
          row.split('').map((ch, c) => (
            <button
              key={`${r}-${c}`}
              type="button"
              aria-label={`Pixel ${r + 1},${c + 1}`}
              onPointerDown={() => {
                setDrawing(true)
                paintCell(r, c)
              }}
              onPointerEnter={() => {
                if (drawing) paintCell(r, c)
              }}
              className={`h-[13px] w-[13px] transition-opacity hover:opacity-80 ${
                ch === '.' ? 'border border-white/5' : 'border border-transparent'
              } ${
                renderStyle === 'mosaic'
                  ? 'rounded-[3px]'
                  : renderStyle === 'smooth'
                    ? 'rounded-full'
                    : 'rounded-none'
              }`}
              style={{ backgroundColor: ch === '.' ? 'transparent' : palette[ch] }}
            />
          )),
        )}
      </div>

      <div className="flex flex-wrap gap-1">
        {QUICK_PALETTES.map((qp) => (
          <button
            key={qp.id}
            type="button"
            onClick={() => applyQuickPalette(qp.id)}
            className="flex items-center gap-1 rounded border border-zinc-800 bg-zinc-950 px-1.5 py-0.5 text-[9.5px] font-medium text-zinc-400 transition hover:border-zinc-600 hover:text-zinc-100"
          >
            <span className="flex -space-x-0.5">
              {EMBLEM_PALETTE_PRESETS[qp.id].swatches.slice(0, 2).map((hex, i) => (
                <span
                  key={`${hex}-${i}`}
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </span>
            {EMBLEM_PALETTE_PRESETS[qp.id].label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {Object.entries(palette).map(([key, color]) => (
          <div
            key={key}
            className={`flex items-center gap-1 rounded border p-0.5 ${
              activeKey === key ? 'border-emerald-400 bg-zinc-800' : 'border-zinc-800 bg-zinc-950'
            }`}
          >
            <button
              type="button"
              onClick={() => setActiveKey(key)}
              aria-label={`Select color ${key}`}
              className="h-5 w-5 rounded-sm"
              style={{ backgroundColor: color }}
            />
            <input
              type="color"
              value={color}
              aria-label={`Change color ${key}`}
              onChange={(e) => setPalette((p) => ({ ...p, [key]: e.target.value }))}
              className="h-4 w-4 cursor-pointer bg-transparent p-0"
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() => setActiveKey('.')}
          title="Eraser"
          aria-label="Eraser"
          className={`flex h-6 items-center gap-1 rounded border px-2 text-[10px] font-medium ${
            activeKey === '.'
              ? 'border-emerald-400 bg-zinc-800 text-zinc-100'
              : 'border-zinc-800 bg-zinc-950 text-zinc-400'
          }`}
        >
          <Eraser className="h-3 w-3" />
          Erase
        </button>
      </div>

      <div className="space-y-1.5">
        <div className="grid grid-cols-3 gap-1 rounded-lg bg-zinc-950 p-1">
          {(
            [
              ['mosaic', 'Mosaic Tile'],
              ['pixel-8bit', '8-Bit Retro'],
              ['smooth', 'Dot Smooth'],
            ] as const
          ).map(([s, lbl]) => (
            <button
              key={s}
              type="button"
              onClick={() => setRenderStyle(s)}
              className={`rounded py-1 text-[9.5px] font-medium transition ${
                renderStyle === s
                  ? 'bg-zinc-800 text-emerald-300'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-4 gap-1 rounded-lg bg-zinc-950 p-1">
          {(['none', 'glow', 'twinkle', 'float'] as const).map((eff) => (
            <button
              key={eff}
              type="button"
              onClick={() => setEffect(eff)}
              className={`rounded py-1 text-[10px] font-medium capitalize transition ${
                effect === eff
                  ? 'bg-zinc-800 text-emerald-300'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {eff}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleSave}
          className="flex-1 rounded-lg bg-emerald-500 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400"
        >
          Apply Emblem
        </button>
        {onDelete && canDelete && (
          <button
            type="button"
            onClick={() => onDelete(emblemId)}
            aria-label="Delete custom emblem"
            className="rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 text-zinc-400 hover:border-red-900 hover:text-red-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  )
}
