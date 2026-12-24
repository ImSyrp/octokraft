import { searchTechIcons, TECH_CATEGORIES, type TechCategory } from '@gps/core'
import { Check, Search } from 'lucide-react'
import { useState } from 'react'

interface TechIconPickerProps {
  selectedIds: string[]
  onToggle: (iconId: string) => void
}

export function TechIconPicker({ selectedIds, onToggle }: TechIconPickerProps) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<TechCategory | 'all'>('all')
  const selected = new Set(selectedIds)
  const matches = searchTechIcons(query, category)

  return (
    <div className="space-y-2 rounded-lg border border-zinc-800 bg-zinc-950/70 p-2.5">
      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-zinc-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search 82 icons (e.g. terraform, rust)..."
          className="h-7 w-full rounded-md border border-zinc-800 bg-zinc-900 pl-8 pr-2 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-emerald-500/60"
        />
      </div>

      <div className="flex flex-wrap gap-1">
        <button
          type="button"
          onClick={() => setCategory('all')}
          className={`rounded-full px-2 py-0.5 text-[10px] font-medium transition ${
            category === 'all'
              ? 'bg-emerald-500/20 text-emerald-300'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'
          }`}
        >
          All
        </button>
        {TECH_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`rounded-full px-2 py-0.5 text-[10px] font-medium transition ${
              category === cat.id
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {cat.label.split(' ')[0]}
          </button>
        ))}
      </div>

      <div className="studio-scroll grid max-h-48 grid-cols-3 gap-1 overflow-y-auto pr-0.5">
        {matches.map((icon) => {
          const active = selected.has(icon.id)
          const previewSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="none">${icon.svg(icon.color)}</svg>`
          return (
            <button
              key={icon.id}
              type="button"
              onClick={() => onToggle(icon.id)}
              className={`relative flex flex-col items-center gap-1 rounded-md border px-1 py-1.5 text-center transition ${
                active
                  ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-200'
                  : 'border-zinc-800/80 bg-zinc-900/60 text-zinc-300 hover:border-zinc-700'
              }`}
            >
              {active && <Check className="absolute right-1 top-1 h-2.5 w-2.5 text-emerald-400" />}
              <img
                src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(previewSvg)}`}
                alt=""
                width={18}
                height={18}
                className="pointer-events-none"
              />
              <span className="w-full truncate font-mono text-[9.5px]">{icon.name}</span>
            </button>
          )
        })}
        {matches.length === 0 && (
          <div className="col-span-3 py-4 text-center text-[11px] text-zinc-500">
            No icons match &ldquo;{query}&rdquo;
          </div>
        )}
      </div>
    </div>
  )
}
