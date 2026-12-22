import {
  BUILTIN_EMBLEM_IDS,
  DIVIDER_ICON_IDS,
  type ProfileBlock,
  SOCIAL_PLATFORM_IDS,
} from '@gps/core'
import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useStudioStore } from '../store/studioStore.js'
import { PixelArtEditor } from './PixelArtEditor.js'
import { TechIconPicker } from './TechIconPicker.js'

const inputCls =
  'h-8 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-emerald-500/60'
const textareaCls =
  'w-full rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-emerald-500/60'
const labelCls = 'mb-1 block text-[11px] font-medium text-zinc-400'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <span className={labelCls}>{label}</span>
      {children}
    </div>
  )
}

function EmblemField({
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
      <Field label="Emblem">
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
      </Field>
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

export function InspectorPanel() {
  const config = useStudioStore((s) => s.config)
  const selectedBlockId = useStudioStore((s) => s.selectedBlockId)
  const updateBlock = useStudioStore((s) => s.updateBlock)
  const metrics = useStudioStore((s) => s.metrics)
  const setMetrics = useStudioStore((s) => s.setMetrics)
  const [activeTechGroup, setActiveTechGroup] = useState(0)

  const block = config.blocks.find((b) => b.id === selectedBlockId)
  const setBlock = (next: ProfileBlock) => updateBlock(next.id, () => next)

  if (!block) {
    return (
      <aside className="flex h-full flex-col items-center justify-center border-l border-zinc-800 bg-zinc-950 p-6 text-center">
        <div className="text-xs font-medium text-zinc-400">No block selected</div>
        <div className="mt-1 text-[11px] text-zinc-600">
          Click any block in the preview or left rail to customize it.
        </div>
      </aside>
    )
  }

  const renderFields = (b: ProfileBlock) => {
    switch (b.type) {
      case 'hero':
        return (
          <div className="space-y-3">
            <Field label="Banner Variant">
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ['terminal-dev', 'Terminal Dev'],
                    ['aurora-wave', 'Aurora Wave'],
                    ['cyber-grid', 'Cyber Grid'],
                    ['minimal-swiss', 'Minimal Swiss'],
                    ['bento-cover', 'Bento Cover'],
                  ] as const
                ).map(([v, label]) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setBlock({ ...b, variant: v })}
                    className={`rounded-lg border px-2 py-1.5 text-[11px] font-medium transition ${
                      b.variant === v
                        ? 'border-emerald-500/70 bg-emerald-500/15 text-emerald-200'
                        : 'border-zinc-800 bg-zinc-900/70 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Greeting">
              <input
                value={b.greeting}
                onChange={(e) => setBlock({ ...b, greeting: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Title">
              <input
                value={b.title}
                onChange={(e) => setBlock({ ...b, title: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Subtitle">
              <input
                value={b.subtitle}
                onChange={(e) => setBlock({ ...b, subtitle: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Tagline">
              <input
                value={b.taglines[0] ?? ''}
                onChange={(e) => setBlock({ ...b, taglines: [e.target.value] })}
                className={inputCls}
              />
            </Field>
            <Field label="Role Pills (comma-separated, max 4)">
              <input
                value={b.rolePills.join(', ')}
                onChange={(e) =>
                  setBlock({
                    ...b,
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
                  value={b.statusBadge}
                  onChange={(e) => setBlock({ ...b, statusBadge: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label="Location">
                <input
                  value={b.location}
                  onChange={(e) => setBlock({ ...b, location: e.target.value })}
                  className={inputCls}
                />
              </Field>
            </div>
            {(b.variant === 'terminal-dev' || b.variant === 'bento-cover') && (
              <EmblemField
                value={b.emblemId}
                onChange={(emblemId) => setBlock({ ...b, emblemId })}
              />
            )}
          </div>
        )

      case 'emblem':
        return (
          <div className="space-y-3">
            <EmblemField
              value={b.emblemId}
              onChange={(emblemId) => setBlock({ ...b, emblemId: emblemId || 'volcano' })}
            />
            <Field label="Caption">
              <input
                value={b.caption}
                onChange={(e) => setBlock({ ...b, caption: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Subcaption">
              <input
                value={b.subcaption}
                onChange={(e) => setBlock({ ...b, subcaption: e.target.value })}
                className={inputCls}
              />
            </Field>
          </div>
        )

      case 'neofetch':
        return (
          <div className="space-y-3">
            <Field label="Window Title">
              <input
                value={b.windowTitle}
                onChange={(e) => setBlock({ ...b, windowTitle: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Prompt Line">
              <input
                value={b.prompt}
                onChange={(e) => setBlock({ ...b, prompt: e.target.value })}
                className={`${inputCls} font-mono`}
              />
            </Field>
            <EmblemField value={b.emblemId} onChange={(emblemId) => setBlock({ ...b, emblemId })} />
            <div className="space-y-2 border-t border-zinc-800 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-zinc-400">Spec Rows</span>
                {b.entries.length < 8 && (
                  <button
                    type="button"
                    onClick={() =>
                      setBlock({ ...b, entries: [...b.entries, { key: 'KEY', value: 'Value' }] })
                    }
                    className="flex items-center gap-1 text-[10.5px] text-emerald-400 hover:text-emerald-300"
                  >
                    <Plus className="h-3 w-3" /> Add
                  </button>
                )}
              </div>
              {b.entries.map((entry, idx) => (
                <div key={idx} className="flex gap-1.5">
                  <input
                    value={entry.key}
                    onChange={(e) =>
                      setBlock({
                        ...b,
                        entries: b.entries.map((row, i) =>
                          i === idx ? { ...row, key: e.target.value } : row,
                        ),
                      })
                    }
                    className={`${inputCls} w-24 shrink-0 font-mono`}
                  />
                  <input
                    value={entry.value}
                    onChange={(e) =>
                      setBlock({
                        ...b,
                        entries: b.entries.map((row, i) =>
                          i === idx ? { ...row, value: e.target.value } : row,
                        ),
                      })
                    }
                    className={inputCls}
                  />
                  {b.entries.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setBlock({ ...b, entries: b.entries.filter((_, i) => i !== idx) })
                      }
                      aria-label="Remove row"
                      className="rounded px-1.5 text-zinc-500 hover:bg-zinc-800 hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )

      case 'code-card':
        return (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Field label="Language">
                <select
                  value={b.language}
                  onChange={(e) =>
                    setBlock({ ...b, language: e.target.value as typeof b.language })
                  }
                  className={inputCls}
                >
                  <option value="ts">TypeScript</option>
                  <option value="python">Python</option>
                  <option value="go">Go</option>
                  <option value="rust">Rust</option>
                  <option value="json">JSON</option>
                </select>
              </Field>
              <Field label="Symbol Name">
                <input
                  value={b.symbolName}
                  onChange={(e) => setBlock({ ...b, symbolName: e.target.value })}
                  className={`${inputCls} font-mono`}
                />
              </Field>
            </div>
            <Field label="Tabs (comma-separated, max 3)">
              <input
                value={b.tabs.join(', ')}
                onChange={(e) =>
                  setBlock({
                    ...b,
                    tabs: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .slice(0, 3),
                  })
                }
                className={`${inputCls} font-mono`}
              />
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Status Label">
                <input
                  value={b.vibeLabel}
                  onChange={(e) => setBlock({ ...b, vibeLabel: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label="Status Value">
                <input
                  value={b.vibeValue}
                  onChange={(e) => setBlock({ ...b, vibeValue: e.target.value })}
                  className={inputCls}
                />
              </Field>
            </div>
            <div className="space-y-2 border-t border-zinc-800 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-zinc-400">Properties</span>
                {b.entries.length < 8 && (
                  <button
                    type="button"
                    onClick={() =>
                      setBlock({ ...b, entries: [...b.entries, { key: 'field', value: 'value' }] })
                    }
                    className="flex items-center gap-1 text-[10.5px] text-emerald-400"
                  >
                    <Plus className="h-3 w-3" /> Add
                  </button>
                )}
              </div>
              {b.entries.map((entry, idx) => (
                <div key={idx} className="flex gap-1.5">
                  <input
                    value={entry.key}
                    onChange={(e) =>
                      setBlock({
                        ...b,
                        entries: b.entries.map((row, i) =>
                          i === idx ? { ...row, key: e.target.value } : row,
                        ),
                      })
                    }
                    className={`${inputCls} w-24 shrink-0 font-mono`}
                  />
                  <input
                    value={entry.value}
                    onChange={(e) =>
                      setBlock({
                        ...b,
                        entries: b.entries.map((row, i) =>
                          i === idx ? { ...row, value: e.target.value } : row,
                        ),
                      })
                    }
                    className={inputCls}
                  />
                  {b.entries.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setBlock({ ...b, entries: b.entries.filter((_, i) => i !== idx) })
                      }
                      aria-label="Remove property"
                      className="rounded px-1.5 text-zinc-500 hover:bg-zinc-800 hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )

      case 'quest-log':
        return (
          <div className="space-y-3">
            <Field label="Heading">
              <input
                value={b.heading}
                onChange={(e) => setBlock({ ...b, heading: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Season / Level Tag">
              <input
                value={b.seasonLabel}
                onChange={(e) => setBlock({ ...b, seasonLabel: e.target.value })}
                className={inputCls}
              />
            </Field>
            {(['class', 'mainQuest', 'sideQuest', 'focus'] as const).map((fieldKey) => (
              <Field key={fieldKey} label={fieldKey.replace(/([A-Z])/g, ' $1').toUpperCase()}>
                <input
                  value={b.fields[fieldKey]}
                  onChange={(e) =>
                    setBlock({ ...b, fields: { ...b.fields, [fieldKey]: e.target.value } })
                  }
                  className={inputCls}
                />
              </Field>
            ))}
            <div className="space-y-2.5 border-t border-zinc-800 pt-3">
              <span className="text-[11px] font-medium text-zinc-400">XP Skill Bars</span>
              {b.skills.map((skill, idx) => (
                <div
                  key={idx}
                  className="space-y-1 rounded-lg border border-zinc-800 bg-zinc-900/50 p-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      value={skill.label}
                      onChange={(e) =>
                        setBlock({
                          ...b,
                          skills: b.skills.map((s, i) =>
                            i === idx ? { ...s, label: e.target.value } : s,
                          ),
                        })
                      }
                      className={inputCls}
                    />
                    <span className="w-9 shrink-0 text-right font-mono text-xs tabular-nums text-emerald-400">
                      {skill.percent}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={skill.percent}
                    onChange={(e) =>
                      setBlock({
                        ...b,
                        skills: b.skills.map((s, i) =>
                          i === idx ? { ...s, percent: Number(e.target.value) } : s,
                        ),
                      })
                    }
                    className="w-full accent-emerald-500"
                  />
                </div>
              ))}
            </div>
          </div>
        )

      case 'featured-projects':
        return (
          <div className="space-y-3">
            <Field label="Data Source">
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-zinc-900 p-1">
                {(['manual', 'github-auto'] as const).map((src) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setBlock({ ...b, source: src })}
                    className={`rounded py-1 text-xs font-medium ${
                      b.source === src ? 'bg-zinc-700 text-zinc-100' : 'text-zinc-400'
                    }`}
                  >
                    {src === 'manual' ? 'Manual' : 'GitHub Auto'}
                  </button>
                ))}
              </div>
            </Field>
            <Field label={`Max Cards (${b.maxItems})`}>
              <input
                type="range"
                min={2}
                max={4}
                value={b.maxItems}
                onChange={(e) => setBlock({ ...b, maxItems: Number(e.target.value) })}
                className="w-full accent-emerald-500"
              />
            </Field>
            {b.source === 'github-auto' ? (
              <div className="rounded-lg border border-emerald-900/50 bg-emerald-950/30 p-2.5 text-[11px] leading-relaxed text-emerald-200/90">
                GitHub Action automatically refreshes these cards from your pinned/top repositories
                and updates the clickable README links inside HTML comment markers.
              </div>
            ) : (
              <div className="space-y-2.5">
                {b.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="space-y-1.5 rounded-lg border border-zinc-800 bg-zinc-900/50 p-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-zinc-500">CARD #{idx + 1}</span>
                      {b.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setBlock({ ...b, items: b.items.filter((_, i) => i !== idx) })
                          }
                          aria-label="Remove project"
                          className="text-zinc-500 hover:text-red-300"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                    <input
                      value={item.name}
                      placeholder="Repository name"
                      onChange={(e) =>
                        setBlock({
                          ...b,
                          items: b.items.map((it, i) =>
                            i === idx ? { ...it, name: e.target.value } : it,
                          ),
                        })
                      }
                      className={inputCls}
                    />
                    <textarea
                      rows={2}
                      value={item.description}
                      placeholder="Short description"
                      onChange={(e) =>
                        setBlock({
                          ...b,
                          items: b.items.map((it, i) =>
                            i === idx ? { ...it, description: e.target.value } : it,
                          ),
                        })
                      }
                      className={textareaCls}
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        value={item.language}
                        placeholder="Language"
                        onChange={(e) =>
                          setBlock({
                            ...b,
                            items: b.items.map((it, i) =>
                              i === idx ? { ...it, language: e.target.value } : it,
                            ),
                          })
                        }
                        className={inputCls}
                      />
                      <input
                        type="number"
                        min={0}
                        value={item.stars ?? 0}
                        onChange={(e) =>
                          setBlock({
                            ...b,
                            items: b.items.map((it, i) =>
                              i === idx ? { ...it, stars: Number(e.target.value) } : it,
                            ),
                          })
                        }
                        className={`${inputCls} tabular-nums`}
                      />
                    </div>
                    <input
                      value={item.url}
                      placeholder="https://github.com/user/repo"
                      onChange={(e) =>
                        setBlock({
                          ...b,
                          items: b.items.map((it, i) =>
                            i === idx ? { ...it, url: e.target.value } : it,
                          ),
                        })
                      }
                      className={`${inputCls} font-mono`}
                    />
                  </div>
                ))}
                {b.items.length < 4 && (
                  <button
                    type="button"
                    onClick={() =>
                      setBlock({
                        ...b,
                        items: [
                          ...b.items,
                          {
                            name: 'new-project',
                            description: 'Short description of your project.',
                            language: 'TypeScript',
                            stars: 1,
                            tags: ['open-source'],
                            url: 'https://github.com/example/new-project',
                          },
                        ],
                      })
                    }
                    className="flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-zinc-700 py-1.5 text-xs text-emerald-400 hover:border-emerald-500/50"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Project
                  </button>
                )}
              </div>
            )}
          </div>
        )

      case 'now-timeline':
        return (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-zinc-900 p-1">
              {(['now-quote', 'timeline'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setBlock({ ...b, mode: m })}
                  className={`rounded py-1 text-xs font-medium ${
                    b.mode === m ? 'bg-zinc-700 text-zinc-100' : 'text-zinc-400'
                  }`}
                >
                  {m === 'now-quote' ? 'Now & Quote' : 'Timeline'}
                </button>
              ))}
            </div>
            <Field label="Heading / Status Pill">
              <input
                value={b.statusLabel}
                onChange={(e) => setBlock({ ...b, statusLabel: e.target.value })}
                className={inputCls}
              />
            </Field>
            {b.mode === 'now-quote' ? (
              <>
                <Field label="Currently Building">
                  <textarea
                    rows={2}
                    value={b.nowText}
                    onChange={(e) => setBlock({ ...b, nowText: e.target.value })}
                    className={textareaCls}
                  />
                </Field>
                <Field label="Quote">
                  <textarea
                    rows={2}
                    value={b.quote}
                    onChange={(e) => setBlock({ ...b, quote: e.target.value })}
                    className={textareaCls}
                  />
                </Field>
                <Field label="Quote Author">
                  <input
                    value={b.quoteAuthor}
                    onChange={(e) => setBlock({ ...b, quoteAuthor: e.target.value })}
                    className={inputCls}
                  />
                </Field>
              </>
            ) : (
              <div className="space-y-2">
                {b.milestones.map((m, idx) => (
                  <div
                    key={idx}
                    className="space-y-1.5 rounded-lg border border-zinc-800 bg-zinc-900/50 p-2"
                  >
                    <div className="flex gap-1.5">
                      <input
                        value={m.period}
                        placeholder="2026"
                        onChange={(e) =>
                          setBlock({
                            ...b,
                            milestones: b.milestones.map((row, i) =>
                              i === idx ? { ...row, period: e.target.value } : row,
                            ),
                          })
                        }
                        className={`${inputCls} w-24 shrink-0 font-mono`}
                      />
                      <input
                        value={m.org}
                        placeholder="Org"
                        onChange={(e) =>
                          setBlock({
                            ...b,
                            milestones: b.milestones.map((row, i) =>
                              i === idx ? { ...row, org: e.target.value } : row,
                            ),
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                    <input
                      value={m.role}
                      placeholder="Role"
                      onChange={(e) =>
                        setBlock({
                          ...b,
                          milestones: b.milestones.map((row, i) =>
                            i === idx ? { ...row, role: e.target.value } : row,
                          ),
                        })
                      }
                      className={inputCls}
                    />
                    <input
                      value={m.summary}
                      placeholder="Summary"
                      onChange={(e) =>
                        setBlock({
                          ...b,
                          milestones: b.milestones.map((row, i) =>
                            i === idx ? { ...row, summary: e.target.value } : row,
                          ),
                        })
                      }
                      className={inputCls}
                    />
                  </div>
                ))}
                {b.milestones.length < 5 && (
                  <button
                    type="button"
                    onClick={() =>
                      setBlock({
                        ...b,
                        milestones: [
                          ...b.milestones,
                          {
                            period: '2026',
                            role: 'New Role',
                            org: 'Team',
                            summary: 'Impact note.',
                          },
                        ],
                      })
                    }
                    className="flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-zinc-700 py-1.5 text-xs text-emerald-400"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Milestone
                  </button>
                )}
              </div>
            )}
          </div>
        )

      case 'divider':
        return (
          <div className="space-y-3">
            <Field label="Variant">
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ['pill-icon', 'Pill + Icon'],
                    ['minimal-wave', 'Minimal Wave'],
                    ['terminal-path', 'Terminal Path'],
                    ['animated-gradient', 'Gradient Bar'],
                  ] as const
                ).map(([v, label]) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setBlock({ ...b, variant: v })}
                    className={`rounded-lg border px-2 py-1.5 text-[11px] font-medium ${
                      b.variant === v
                        ? 'border-emerald-500/70 bg-emerald-500/15 text-emerald-200'
                        : 'border-zinc-800 bg-zinc-900/70 text-zinc-400'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Label">
              <input
                value={b.label}
                onChange={(e) => setBlock({ ...b, label: e.target.value })}
                className={inputCls}
              />
            </Field>
            {b.variant === 'pill-icon' && (
              <Field label="Icon">
                <select
                  value={b.icon}
                  onChange={(e) => setBlock({ ...b, icon: e.target.value as typeof b.icon })}
                  className={inputCls}
                >
                  {DIVIDER_ICON_IDS.map((icon) => (
                    <option key={icon} value={icon}>
                      {icon}
                    </option>
                  ))}
                </select>
              </Field>
            )}
          </div>
        )

      case 'tech-stack': {
        const safeGroupIdx = Math.min(activeTechGroup, b.groups.length - 1)
        const activeGroup = b.groups[safeGroupIdx]
        return (
          <div className="space-y-3">
            <Field label="Card Style">
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-zinc-900 p-1">
                {(
                  [
                    ['glow-card', 'Glow'],
                    ['minimal-pill', 'Pill'],
                    ['compact-tile', 'Tile'],
                  ] as const
                ).map(([st, lbl]) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setBlock({ ...b, style: st })}
                    className={`rounded py-1 text-[11px] font-medium ${
                      b.style === st ? 'bg-zinc-700 text-zinc-100' : 'text-zinc-400'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Export Mode">
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-zinc-900 p-1">
                {(['board', 'individual'] as const).map((layout) => (
                  <button
                    key={layout}
                    type="button"
                    onClick={() => setBlock({ ...b, layout })}
                    className={`rounded py-1 text-[11px] font-medium capitalize ${
                      b.layout === layout ? 'bg-zinc-700 text-zinc-100' : 'text-zinc-400'
                    }`}
                  >
                    {layout === 'board' ? 'Unified Board' : 'Individual SVGs'}
                  </button>
                ))}
              </div>
            </Field>
            <div className="space-y-2 border-t border-zinc-800 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-zinc-400">Groups</span>
                {b.groups.length < 6 && (
                  <button
                    type="button"
                    onClick={() => {
                      setBlock({
                        ...b,
                        groups: [...b.groups, { title: 'New Group', icons: [] }],
                      })
                      setActiveTechGroup(b.groups.length)
                    }}
                    className="flex items-center gap-1 text-[10.5px] text-emerald-400"
                  >
                    <Plus className="h-3 w-3" /> Add Group
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1">
                {b.groups.map((grp, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveTechGroup(i)}
                    className={`rounded-md border px-2 py-1 text-[10.5px] font-medium ${
                      i === safeGroupIdx
                        ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
                        : 'border-zinc-800 bg-zinc-900 text-zinc-400'
                    }`}
                  >
                    {grp.title} ({grp.icons.length})
                  </button>
                ))}
              </div>
              {activeGroup && (
                <>
                  <div className="flex gap-1.5">
                    <input
                      value={activeGroup.title}
                      onChange={(e) =>
                        setBlock({
                          ...b,
                          groups: b.groups.map((g, i) =>
                            i === safeGroupIdx ? { ...g, title: e.target.value } : g,
                          ),
                        })
                      }
                      className={inputCls}
                    />
                    {b.groups.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          setBlock({
                            ...b,
                            groups: b.groups.filter((_, i) => i !== safeGroupIdx),
                          })
                          setActiveTechGroup(0)
                        }}
                        aria-label="Delete group"
                        className="rounded-lg border border-zinc-800 px-2 text-zinc-500 hover:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <TechIconPicker
                    selectedIds={activeGroup.icons}
                    onToggle={(iconId) =>
                      setBlock({
                        ...b,
                        groups: b.groups.map((g, i) => {
                          if (i !== safeGroupIdx) return g
                          const has = g.icons.includes(iconId)
                          return {
                            ...g,
                            icons: has
                              ? g.icons.filter((id) => id !== iconId)
                              : [...g.icons, iconId].slice(0, 20),
                          }
                        }),
                      })
                    }
                  />
                </>
              )}
            </div>
          </div>
        )
      }

      case 'github-stats':
        return (
          <div className="space-y-3">
            <Field label="Heading">
              <input
                value={b.heading}
                onChange={(e) => setBlock({ ...b, heading: e.target.value })}
                className={inputCls}
              />
            </Field>
            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2">
              <span className="text-xs text-zinc-200">Show Top 6 Languages Bar</span>
              <input
                type="checkbox"
                checked={b.showLanguages}
                onChange={(e) => setBlock({ ...b, showLanguages: e.target.checked })}
                className="h-4 w-4 accent-emerald-500"
              />
            </label>
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-2.5 text-[11px] leading-relaxed text-zinc-400">
              Preview uses sample or browser-imported REST stats. GitHub Action updates these daily
              via GraphQL using your repository&apos;s built-in token.
            </div>
            <button
              type="button"
              onClick={() =>
                setMetrics(
                  {
                    ...metrics,
                    publicRepos: Math.max(0, metrics.publicRepos + 1),
                    totalStars: metrics.totalStars + 5,
                  },
                  'sample',
                )
              }
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900 py-1.5 text-[11px] text-zinc-300 hover:bg-zinc-800"
            >
              Bump Sample Metrics (+5★)
            </button>
          </div>
        )

      case 'streak-snake':
        return (
          <div className="space-y-3">
            <Field label="Heading">
              <input
                value={b.heading}
                onChange={(e) => setBlock({ ...b, heading: e.target.value })}
                className={inputCls}
              />
            </Field>
            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2">
              <span className="text-xs text-zinc-200">Include Live Snake in Workflow</span>
              <input
                type="checkbox"
                checked={b.showSnake}
                onChange={(e) => setBlock({ ...b, showSnake: e.target.checked })}
                className="h-4 w-4 accent-emerald-500"
              />
            </label>
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-2.5 text-[11px] leading-relaxed text-zinc-400">
              {b.showSnake
                ? 'Generated workflow runs Platane/snk daily and embeds the contribution snake directly inside this card.'
                : 'Compact streak card mode (168px). No snake step will be added to your workflow.'}
            </div>
          </div>
        )

      case 'social-dock':
        return (
          <div className="space-y-3">
            <Field label="Button Style">
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-zinc-900 p-1">
                {(
                  [
                    ['pill', 'Pill'],
                    ['icon-box', 'Icon'],
                    ['terminal-tag', 'Tag'],
                  ] as const
                ).map(([st, lbl]) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setBlock({ ...b, style: st })}
                    className={`rounded py-1 text-[11px] font-medium ${
                      b.style === st ? 'bg-zinc-700 text-zinc-100' : 'text-zinc-400'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Footer Note">
              <input
                value={b.footerNote}
                onChange={(e) => setBlock({ ...b, footerNote: e.target.value })}
                className={inputCls}
              />
            </Field>
            <div className="space-y-2 border-t border-zinc-800 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-zinc-400">Links</span>
                {b.links.length < 12 && (
                  <button
                    type="button"
                    onClick={() =>
                      setBlock({
                        ...b,
                        links: [
                          ...b.links,
                          {
                            platform: 'website',
                            label: 'Website',
                            url: 'https://example.dev',
                          },
                        ],
                      })
                    }
                    className="flex items-center gap-1 text-[10.5px] text-emerald-400"
                  >
                    <Plus className="h-3 w-3" /> Add
                  </button>
                )}
              </div>
              {b.links.map((link, idx) => (
                <div
                  key={idx}
                  className="space-y-1.5 rounded-lg border border-zinc-800 bg-zinc-900/50 p-2"
                >
                  <div className="flex gap-1.5">
                    <select
                      value={link.platform}
                      onChange={(e) =>
                        setBlock({
                          ...b,
                          links: b.links.map((row, i) =>
                            i === idx
                              ? { ...row, platform: e.target.value as typeof row.platform }
                              : row,
                          ),
                        })
                      }
                      className={`${inputCls} w-28 shrink-0`}
                    >
                      {SOCIAL_PLATFORM_IDS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                    <input
                      value={link.label}
                      onChange={(e) =>
                        setBlock({
                          ...b,
                          links: b.links.map((row, i) =>
                            i === idx ? { ...row, label: e.target.value } : row,
                          ),
                        })
                      }
                      className={inputCls}
                    />
                    <button
                      type="button"
                      onClick={() => setBlock({ ...b, links: b.links.filter((_, i) => i !== idx) })}
                      aria-label="Remove link"
                      className="rounded px-1.5 text-zinc-500 hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <input
                    value={link.url}
                    placeholder="https://..."
                    onChange={(e) =>
                      setBlock({
                        ...b,
                        links: b.links.map((row, i) =>
                          i === idx ? { ...row, url: e.target.value } : row,
                        ),
                      })
                    }
                    className={`${inputCls} font-mono`}
                  />
                </div>
              ))}
            </div>
          </div>
        )
    }
  }

  return (
    <aside className="flex h-full flex-col border-l border-zinc-800 bg-zinc-950">
      <div className="shrink-0 border-b border-zinc-800 px-3.5 py-2.5">
        <div className="text-xs font-semibold text-zinc-100">Inspector</div>
        <div className="font-mono text-[10.5px] text-emerald-400">{block.id}</div>
      </div>
      <div className="studio-scroll flex-1 overflow-y-auto p-3.5">{renderFields(block)}</div>
    </aside>
  )
}
