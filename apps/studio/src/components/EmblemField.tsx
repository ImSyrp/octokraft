import { BUILTIN_EMBLEM_IDS } from '@gps/core'
import { useState } from 'react'
import { useStudioStore } from '../store/studioStore.js'
import { PixelArtEditor } from './PixelArtEditor.js'

const inputCls =
  'h-8 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-emerald-500/60'

export function EmblemField({
  value,
  onChange,
}: {
  value: string | undefined
  onChange: (next: string | undefined) => void
}) {
  const customEmblems = useStudioStore((s) => s.config.customEmblems)
  const upsertCustomEmblem = useStudioStore((s) => s.upsertCustomEmblem)
  const deleteCustomEmblem = useStudioStore((s) => s.deleteCustomEmblem)
  const [editingCustom, setEditingCustom] = useState(false)
  const customIds = Object.keys(customEmblems)
  const activeCustomKey = value?.startsWith('custom:') ? value.slice(7) : null

  return (
    <div className="space-y-2">
      <div>
        <span className="mb-1 block text-[11px] font-medium text-zinc-400">Emblem</span>
        <select
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value || undefined)}
          className={inputCls}
        >
          <option value="">None (Default card)</option>
          {BUILTIN_EMBLEM_IDS.map((id) => (
            <option key={id} value={id}>
              Preset: {id}
            </option>
          ))}
          {customIds.map((id) => (
            <option key={id} value={`custom:${id}`}>
              Custom: {customEmblems[id]?.name ?? id}
            </option>
          ))}
        </select>
      </div>
      <button
        type="button"
        onClick={() => setEditingCustom((v) => !v)}
        className="w-full rounded-lg border border-dashed border-zinc-700 bg-zinc-900/50 py-1.5 text-[11px] font-medium text-emerald-400 transition hover:border-emerald-500/50 hover:bg-emerald-500/10"
      >
        {editingCustom ? 'Hide 16×16 Pixel Studio' : 'Draw / Edit 16×16 Pixel Emblem'}
      </button>
      {editingCustom && (
        <PixelArtEditor
          emblemId={activeCustomKey || 'custom-badge'}
          initial={activeCustomKey ? customEmblems[activeCustomKey] : undefined}
          onSave={(id, emblem) => {
            upsertCustomEmblem(id, emblem)
            onChange(`custom:${id}`)
          }}
          onDelete={(id) => {
            deleteCustomEmblem(id)
            if (value === `custom:${id}`) onChange('volcano')
            setEditingCustom(false)
          }}
        />
      )}
    </div>
  )
}
