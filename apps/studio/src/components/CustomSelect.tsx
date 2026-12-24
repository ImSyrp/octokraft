import { Check, ChevronDown } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

export interface SelectOption {
  value: string
  label: string
  description?: string
  badge?: string
  swatches?: string[]
}

interface CustomSelectProps {
  value: string
  options: SelectOption[]
  onChange: (value: string) => void
  ariaLabel: string
  placeholder?: string
  size?: 'sm' | 'md'
  className?: string
  menuClassName?: string
}

interface MenuCoords {
  left: number
  width: number
  maxHeight: number
  top?: number
  bottom?: number
}

export function CustomSelect({
  value,
  options,
  onChange,
  ariaLabel,
  placeholder = 'Select...',
  size = 'md',
  className = '',
  menuClassName = '',
}: CustomSelectProps) {
  const [open, setOpen] = useState(false)
  const [focusIdx, setFocusIdx] = useState(0)
  const [coords, setCoords] = useState<MenuCoords | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const selected = options.find((opt) => opt.value === value)

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom - 12
    const spaceAbove = rect.top - 12
    const flipUp = spaceBelow < 220 && spaceAbove > spaceBelow
    const maxHeight = Math.min(260, Math.max(120, flipUp ? spaceAbove : spaceBelow))
    const width = Math.max(rect.width, 200)
    const clampedLeft = Math.max(12, Math.min(rect.left, window.innerWidth - width - 12))
    setCoords(
      flipUp
        ? { left: clampedLeft, width, maxHeight, bottom: window.innerHeight - rect.top + 6 }
        : { left: clampedLeft, width, maxHeight, top: rect.bottom + 6 },
    )
  }, [])

  useLayoutEffect(() => {
    if (!open) return
    updatePosition()
  }, [open, updatePosition])

  useEffect(() => {
    if (!open) return
    const idx = options.findIndex((o) => o.value === value)
    setFocusIdx(Math.max(idx, 0))

    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node
      if (rootRef.current?.contains(target) || menuRef.current?.contains(target)) return
      setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setOpen(false)
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setFocusIdx((i) => (options.length ? (i + 1) % options.length : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setFocusIdx((i) => (options.length ? (i - 1 + options.length) % options.length : 0))
      } else if (e.key === 'Enter') {
        e.preventDefault()
        const target = options[focusIdx]
        if (target) {
          onChange(target.value)
          setOpen(false)
        }
      }
    }
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, options, value, focusIdx, onChange, updatePosition])

  const heightCls = size === 'sm' ? 'h-7 px-2 text-[11px]' : 'h-8 px-2.5 text-xs'

  const menu =
    open && coords && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={menuRef}
            role="listbox"
            aria-label={ariaLabel}
            style={{
              position: 'fixed',
              left: coords.left,
              width: coords.width,
              maxHeight: coords.maxHeight,
              ...(coords.top !== undefined ? { top: coords.top } : { bottom: coords.bottom }),
            }}
            className={`studio-scroll z-[100] overflow-y-auto rounded-xl border border-zinc-700/80 bg-zinc-950/98 p-1 shadow-2xl backdrop-blur-md ${menuClassName}`}
          >
            {options.map((opt, idx) => {
              const isSelected = opt.value === value
              const isFocused = idx === focusIdx
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setFocusIdx(idx)}
                  onClick={() => {
                    onChange(opt.value)
                    setOpen(false)
                  }}
                  className={`flex w-full items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition ${
                    isSelected
                      ? 'bg-emerald-500/15 text-emerald-200'
                      : isFocused
                        ? 'bg-zinc-900 text-zinc-100'
                        : 'text-zinc-300 hover:bg-zinc-900'
                  }`}
                >
                  <span className="flex min-w-0 flex-1 items-start gap-2">
                    {opt.swatches && opt.swatches.length > 0 && (
                      <span className="mt-0.5 flex shrink-0 -space-x-1">
                        {opt.swatches.slice(0, 3).map((hex, i) => (
                          <span
                            key={`${hex}-${i}`}
                            className="h-3 w-3 rounded-full border border-zinc-950"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-medium">{opt.label}</span>
                        {opt.badge && (
                          <span className="rounded bg-zinc-800 px-1 py-0.5 font-mono text-[9px] uppercase text-zinc-400">
                            {opt.badge}
                          </span>
                        )}
                      </span>
                      {opt.description && (
                        <span className="mt-0.5 block truncate text-[10px] text-zinc-500">
                          {opt.description}
                        </span>
                      )}
                    </span>
                  </span>
                  {isSelected && <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />}
                </button>
              )
            })}
          </div>,
          document.body,
        )
      : null

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full items-center justify-between gap-2 rounded-lg border bg-zinc-900/90 font-medium text-zinc-100 outline-none transition ${heightCls} ${
          open
            ? 'border-emerald-500/70 ring-1 ring-emerald-500/30'
            : 'border-zinc-800 hover:border-zinc-700'
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {selected?.swatches && selected.swatches.length > 0 && (
            <span className="flex shrink-0 -space-x-1">
              {selected.swatches.slice(0, 3).map((hex, i) => (
                <span
                  key={`${hex}-${i}`}
                  className="h-2.5 w-2.5 rounded-full border border-zinc-900"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </span>
          )}
          <span className="truncate">{selected?.label ?? placeholder}</span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-zinc-500 transition-transform ${
            open ? 'rotate-180 text-emerald-400' : ''
          }`}
        />
      </button>
      {menu}
    </div>
  )
}
