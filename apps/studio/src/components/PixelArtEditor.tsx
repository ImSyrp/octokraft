import type { CustomEmblem } from '@gps/core'
import { Eraser, FlipHorizontal2, Sparkles, Trash2 } from 'lucide-react'
import { useState } from 'react'

const DEFAULT_PALETTE: Record<string, string> = {
  a: '#4ade80',
  b: '#22c55e',
  c: '#38bdf8',
  d: '#f59e0b',
  e: '#f43f5e',
  f: '#f4f4f5',
}

const STARTER_HEART_GRID = [
  '................',
  '................',
  '...eee....eee...',
  '..eeeee..eeeee..',
  '.eeeeeeeeeeeeee.',
  '.eeeeeeeeeeeeee.',
  '.eefeeeeeeeeeee.',
  '.eeeeeeeeeeeeee.',
  '..eeeeeeeeeeee..',
  '...eeeeeeeeee...',
  '....eeeeeeee....',
  '.....eeeeee.....',
  '......eeee......',
  '.......ee.......',
  '................',
  '................',
]

function emptyGrid(): string[] {
  return Array.from({ length: 16 }, () => '.'.repeat(16))
}

interface PixelArtEditorProps {
  emblemId: string
  initial?: CustomEmblem
  onSave: (id: string, emblem: CustomEmblem) => void
  onDelete?: (id: string) => void
}

export function PixelArtEditor({ emblemId, initial, onSave, onDelete }: PixelArtEditorProps) {
  const [name, setName] = useState(initial?.name ?? 'Custom Emblem')
  const [palette, setPalette] = useState<Record<string, string>>(
    initial?.palette ? { ...DEFAULT_PALETTE, ...initial.palette } : { ...DEFAULT_PALETTE },
  )
  const [grid, setGrid] = useState<string[]>(initial?.grid ?? STARTER_HEART_GRID)
  const [effect, setEffect] = useState<CustomEmblem['effect']>(initial?.effect ?? 'float')
  const [activeKey, setActiveKey] = useState<string>('e')
  const [mirror, setMirror] = useState(true)
  const [drawing, setDrawing] = useState(false)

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
    onSave(emblemId, {
      name: name.trim() || 'Custom Emblem',
      palette: cleanPalette,
      grid: cleanGrid,
      effect,
    })
  }

  return (
    <div
      className="space-y-3 rounded-lg border border-zinc-800 bg-zinc-900/70 p-3"
      onPointerUp={() => setDrawing(false)}
      onPointerLeave={() => setDrawing(false)}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-100">
          <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
          16×16 Pixel Studio
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setMirror((m) => !m)}
            title="Horizontal mirror"
            className={`rounded px-1.5 py-1 text-[10px] font-medium transition ${
              mirror ? 'bg-emerald-500/20 text-emerald-300' : 'text-zinc-400 hover:bg-zinc-800'
            }`}
          >
            <FlipHorizontal2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setGrid(emptyGrid())}
            className="rounded px-1.5 py-1 text-[10px] text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => setGrid(STARTER_HEART_GRID)}
            className="rounded px-1.5 py-1 text-[10px] text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
          >
            Heart
          </button>
        </div>
      </div>

      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Emblem name"
        className="h-7 w-full rounded border border-zinc-800 bg-zinc-950 px-2 text-xs text-zinc-100 outline-none focus:border-emerald-500/60"
      />

      <div
        className="checker-bg mx-auto grid w-fit select-none grid-cols-16 gap-px rounded border border-zinc-700 p-1"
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
              className="h-[13px] w-[13px] rounded-[1px] transition-opacity hover:opacity-80"
              style={{ backgroundColor: ch === '.' ? 'transparent' : palette[ch] }}
            />
          )),
        )}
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

      <div className="grid grid-cols-4 gap-1 rounded-lg bg-zinc-950 p-1">
        {(['none', 'glow', 'twinkle', 'float'] as const).map((eff) => (
          <button
            key={eff}
            type="button"
            onClick={() => setEffect(eff)}
            className={`rounded py-1 text-[10px] font-medium capitalize transition ${
              effect === eff ? 'bg-zinc-800 text-emerald-300' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {eff}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleSave}
          className="flex-1 rounded-lg bg-emerald-500 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400"
        >
          Apply Emblem
        </button>
        {onDelete && initial && (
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
