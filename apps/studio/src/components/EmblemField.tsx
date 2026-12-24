import {
  BUILTIN_EMBLEM_IDS,
  BUILTIN_PIXEL_EMBLEMS,
  type BuiltinEmblemId,
  EMBLEM_PALETTE_IDS,
  EMBLEM_PALETTE_PRESETS,
  EMBLEM_VARIANT_LABELS,
  type EmblemPaletteId,
  type EmblemStyle,
  type EmblemVariant,
  getBuiltinPixelEmblem,
} from '@gps/core'
import { useState } from 'react'
import { useStudioStore } from '../store/studioStore.js'
import { CustomSelect, type SelectOption } from './CustomSelect.js'
import { PixelArtEditor } from './PixelArtEditor.js'

const EMBLEM_LABELS: Record<BuiltinEmblemId, string> = {
  volcano: 'Volcano',
  'pc-rgb': 'PC Setup',
  rocket: 'Rocket',
  coffee: 'Coffee',
  'terminal-cat': 'Terminal Cat',
  globe: 'Planet Earth',
  heart: 'Heart',
  gamepad: 'Gamepad',
  'arcade-mob': 'Arcade Mob',
  'rpg-crest': 'RPG Crest',
  'synth-tape': 'Synth Media',
}

export function EmblemField({
  value,
  style,
  variant,
  palette,
  onChange,
  onStyleChange,
  onVariantChange,
  onPaletteChange,
}: {
  value: string | undefined
  style?: EmblemStyle
  variant?: EmblemVariant
  palette?: EmblemPaletteId
  onChange: (next: string | undefined) => void
  onStyleChange?: (next: EmblemStyle) => void
  onVariantChange?: (next: EmblemVariant) => void
  onPaletteChange?: (next: EmblemPaletteId) => void
}) {
  const customEmblems = useStudioStore((s) => s.config.customEmblems)
  const upsertCustomEmblem = useStudioStore((s) => s.upsertCustomEmblem)
  const deleteCustomEmblem = useStudioStore((s) => s.deleteCustomEmblem)
  const [editingCustom, setEditingCustom] = useState(false)
  const customIds = Object.keys(customEmblems)
  const activeCustomKey = value?.startsWith('custom:') ? value.slice(7) : null
  const activeCustom = activeCustomKey ? customEmblems[activeCustomKey] : undefined
  const isBuiltin =
    Boolean(value) && (BUILTIN_EMBLEM_IDS as readonly string[]).includes(value ?? '')
  const linkedBuiltin: BuiltinEmblemId = isBuiltin
    ? (value as BuiltinEmblemId)
    : activeCustom?.baseBuiltin &&
        (BUILTIN_EMBLEM_IDS as readonly string[]).includes(activeCustom.baseBuiltin)
      ? (activeCustom.baseBuiltin as BuiltinEmblemId)
      : 'volcano'

  const effectiveVariant: EmblemVariant = variant ?? 'classic'
  const effectivePalette: EmblemPaletteId = palette ?? 'classic'
  const effectiveStyle: EmblemStyle =
    style ??
    (linkedBuiltin === 'volcano' ? 'pixel-8bit' : linkedBuiltin === 'heart' ? 'mosaic' : 'clean')

  const options: SelectOption[] = [
    ...BUILTIN_EMBLEM_IDS.map((id) => {
      const bp = BUILTIN_PIXEL_EMBLEMS[id]
      return {
        value: id,
        label: EMBLEM_LABELS[id],
        badge: id === 'volcano' ? '8-bit' : id === 'heart' ? 'mosaic' : 'vector',
        swatches: Object.values(bp.palette).slice(0, 3),
      }
    }),
    ...customIds.map((id) => {
      const custom = customEmblems[id]
      return {
        value: `custom:${id}`,
        label: custom?.name ?? id,
        badge: 'custom',
        swatches: custom ? Object.values(custom.palette).slice(0, 3) : undefined,
      }
    }),
  ]

  const variantLabels = EMBLEM_VARIANT_LABELS[linkedBuiltin]
  const editorInitial = activeCustom
    ? activeCustom
    : getBuiltinPixelEmblem(linkedBuiltin, effectiveVariant, effectivePalette)
  const editorId = activeCustomKey ?? `${linkedBuiltin}-${effectiveVariant}-custom`

  return (
    <div className="space-y-2.5">
      <div>
        <span className="mb-1 block text-[11px] font-medium text-zinc-400">Emblem</span>
        <CustomSelect
          value={value ?? 'volcano'}
          options={options}
          onChange={(next) => onChange(next)}
          ariaLabel="Select emblem"
        />
      </div>

      {onVariantChange && (
        <div>
          <span className="mb-1 block text-[11px] font-medium text-zinc-400">Design Variant</span>
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-zinc-900 p-1">
            {(['classic', 'alt'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => {
                  onVariantChange(v)
                  if (activeCustomKey) onChange(linkedBuiltin)
                }}
                className={`truncate rounded-md px-2 py-1 text-[10.5px] font-medium transition ${
                  !activeCustomKey && effectiveVariant === v
                    ? 'bg-zinc-700 text-emerald-300'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {variantLabels[v]}
              </button>
            ))}
          </div>
        </div>
      )}

      {onStyleChange && (
        <div>
          <div className="mb-1 flex items-center justify-between">
            <span className="text-[11px] font-medium text-zinc-400">Render Style</span>
            {activeCustomKey && effectiveStyle === 'clean' && (
              <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9.5px] font-medium text-emerald-300">
                Pixels saved
              </span>
            )}
          </div>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-zinc-900 p-1">
            {(
              [
                ['clean', 'Clean'],
                ['pixel-8bit', '8-Bit'],
                ['mosaic', 'Mosaic'],
              ] as const
            ).map(([s, label]) => (
              <button
                key={s}
                type="button"
                onClick={() => onStyleChange(s)}
                className={`rounded-md py-1 text-[10.5px] font-medium transition ${
                  effectiveStyle === s
                    ? 'bg-zinc-700 text-emerald-300'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {onPaletteChange && (
        <div>
          <span className="mb-1 block text-[11px] font-medium text-zinc-400">Color Palette</span>
          <div className="grid grid-cols-3 gap-1">
            {EMBLEM_PALETTE_IDS.map((pid) => {
              const preset = EMBLEM_PALETTE_PRESETS[pid]
              const active = effectivePalette === pid
              return (
                <button
                  key={pid}
                  type="button"
                  onClick={() => {
                    onPaletteChange(pid)
                    if (activeCustomKey && effectiveStyle !== 'clean') onChange(linkedBuiltin)
                  }}
                  className={`flex items-center gap-1.5 rounded-md border px-1.5 py-1 text-[10px] font-medium transition ${
                    active
                      ? 'border-emerald-500/70 bg-emerald-500/15 text-emerald-200'
                      : 'border-zinc-800 bg-zinc-900/70 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  <span className="flex shrink-0 -space-x-1">
                    {preset.swatches.map((hex, i) => (
                      <span
                        key={`${hex}-${i}`}
                        className="h-2.5 w-2.5 rounded-full border border-zinc-950"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </span>
                  <span className="truncate">{preset.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setEditingCustom((v) => !v)}
        className="w-full rounded-lg border border-dashed border-zinc-700 bg-zinc-900/40 py-1.5 text-[11px] font-medium text-emerald-400 transition hover:border-emerald-500/50 hover:bg-emerald-500/10"
      >
        {editingCustom
          ? 'Hide 16×16 Studio'
          : `Customize ${activeCustom?.name ?? EMBLEM_LABELS[linkedBuiltin]} (16×16)`}
      </button>

      {editingCustom && (
        <PixelArtEditor
          key={editorId}
          emblemId={editorId}
          baseBuiltin={linkedBuiltin}
          initial={editorInitial}
          canDelete={Boolean(activeCustomKey && customEmblems[activeCustomKey])}
          onSave={(id, emblem) => {
            upsertCustomEmblem(id, emblem)
            onChange(`custom:${id}`)
            if (onStyleChange && effectiveStyle === 'clean') {
              onStyleChange(emblem.renderStyle === 'pixel-8bit' ? 'pixel-8bit' : 'mosaic')
            }
          }}
          onDelete={(id) => {
            deleteCustomEmblem(id)
            if (value === `custom:${id}`) onChange(linkedBuiltin)
            setEditingCustom(false)
          }}
        />
      )}
    </div>
  )
}
