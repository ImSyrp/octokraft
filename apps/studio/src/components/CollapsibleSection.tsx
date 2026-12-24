import { ChevronDown } from 'lucide-react'
import { useState } from 'react'

interface CollapsibleSectionProps {
  title: string
  badge?: string
  defaultOpen?: boolean
  children: React.ReactNode
}

export function CollapsibleSection({
  title,
  badge,
  defaultOpen = false,
  children,
}: CollapsibleSectionProps) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="border-t border-zinc-800/80 pt-2">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 rounded-md py-1 text-left transition hover:text-zinc-100"
      >
        <span className="text-[11px] font-medium text-zinc-300">{title}</span>
        <span className="flex items-center gap-1.5">
          {badge && (
            <span className="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-zinc-400">
              {badge}
            </span>
          )}
          <ChevronDown
            className={`h-3.5 w-3.5 text-zinc-500 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </span>
      </button>
      {open && <div className="mt-2 space-y-2.5 pb-1">{children}</div>}
    </div>
  )
}
