import {
  DIVIDER_ICON_IDS,
  type ProfileBlock,
  type RadarChartConfig,
  renderBlockAssets,
  resolveTheme,
  SOCIAL_PLATFORM_IDS,
} from '@gps/core'
import { Eye, Plus, Shuffle, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { svgToDataUri } from '../lib/zipExport.js'
import { useStudioStore } from '../store/studioStore.js'
import { BannerInspector } from './BannerInspector.js'
import { CustomSelect } from './CustomSelect.js'
import { EmblemField } from './EmblemField.js'
import { TechIconPicker } from './TechIconPicker.js'

const inputBaseCls =
  'h-8 min-w-0 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-emerald-500/60'
const inputCls = `${inputBaseCls} w-full`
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

function RadarChartEditor({
  label,
  chart,
  onChange,
}: {
  label: string
  chart: RadarChartConfig
  onChange: (next: RadarChartConfig) => void
}) {
  return (
    <div className="space-y-2 rounded-lg border border-zinc-800 bg-zinc-900/50 p-2.5">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
          {label}
        </span>
        {chart.axes.length < 8 && (
          <button
            type="button"
            onClick={() =>
              onChange({ ...chart, axes: [...chart.axes, { label: 'New Skill', value: 75 }] })
            }
            className="flex items-center gap-0.5 text-[10px] text-emerald-400"
          >
            <Plus className="h-3 w-3" /> Axis
          </button>
        )}
      </div>
      <input
        value={chart.title}
        onChange={(e) => onChange({ ...chart, title: e.target.value })}
        className={inputCls}
        placeholder="Radar title"
      />
      <div className="space-y-1.5">
        {chart.axes.map((axis, idx) => (
          <div
            key={idx}
            className="space-y-1 rounded border border-zinc-800/80 bg-zinc-950/70 p-1.5"
          >
            <div className="flex items-center gap-1.5">
              <input
                value={axis.label}
                onChange={(e) =>
                  onChange({
                    ...chart,
                    axes: chart.axes.map((a, i) =>
                      i === idx ? { ...a, label: e.target.value } : a,
                    ),
                  })
                }
                className={`${inputBaseCls} h-7 flex-1`}
              />
              <span className="w-9 shrink-0 text-right font-mono text-[11px] tabular-nums text-emerald-400">
                {axis.value}%
              </span>
              {chart.axes.length > 5 && (
                <button
                  type="button"
                  onClick={() =>
                    onChange({ ...chart, axes: chart.axes.filter((_, i) => i !== idx) })
                  }
                  aria-label="Remove axis"
                  className="rounded p-1 text-zinc-500 hover:text-red-300"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={axis.value}
              onChange={(e) =>
                onChange({
                  ...chart,
                  axes: chart.axes.map((a, i) =>
                    i === idx ? { ...a, value: Number(e.target.value) } : a,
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
}

export function InspectorPanel() {
  const config = useStudioStore((s) => s.config)
  const selectedBlockId = useStudioStore((s) => s.selectedBlockId)
  const updateBlock = useStudioStore((s) => s.updateBlock)
  const shuffleBlock = useStudioStore((s) => s.shuffleBlock)
  const metrics = useStudioStore((s) => s.metrics)
  const setMetrics = useStudioStore((s) => s.setMetrics)
  const previewMode = useStudioStore((s) => s.previewMode)
  const [activeTechGroup, setActiveTechGroup] = useState(0)
  const [pinPreview, setPinPreview] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  const block = config.blocks.find((b) => b.id === selectedBlockId)
  const setBlock = (next: ProfileBlock) => updateBlock(next.id, () => next)

  useEffect(() => {
    if (selectedBlockId && scrollRef.current) {
      scrollRef.current.scrollTop = 0
    }
  }, [selectedBlockId])

  const pinnedAsset = useMemo(() => {
    if (!pinPreview || !block) return null
    const resolvedTheme = resolveTheme(config.theme)
    const [first] = renderBlockAssets(block, {
      theme: resolvedTheme,
      metrics,
      customEmblems: config.customEmblems,
      assetsDir: config.meta.assetsDir,
    })
    return first ?? null
  }, [pinPreview, block, config.theme, config.customEmblems, config.meta.assetsDir, metrics])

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
        return <BannerInspector block={b} onChange={setBlock} />

      case 'typing-banner':
        return (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Field label="Prefix">
                <input
                  value={b.prefix}
                  onChange={(e) => setBlock({ ...b, prefix: e.target.value })}
                  placeholder="$ "
                  className={`${inputCls} font-mono`}
                />
              </Field>
              <Field label="Align">
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-zinc-900 p-1">
                  {(['center', 'left'] as const).map((align) => (
                    <button
                      key={align}
                      type="button"
                      onClick={() => setBlock({ ...b, align })}
                      className={`rounded py-1 text-[11px] font-medium capitalize ${
                        b.align === align ? 'bg-zinc-700 text-zinc-100' : 'text-zinc-400'
                      }`}
                    >
                      {align}
                    </button>
                  ))}
                </div>
              </Field>
            </div>
            <label className="block">
              <div className="mb-1 flex justify-between text-[11px] text-zinc-400">
                <span>Seconds per Line</span>
                <span className="font-mono tabular-nums text-emerald-400">
                  {b.speedSeconds.toFixed(1)}s
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={8}
                step={0.2}
                value={b.speedSeconds}
                onChange={(e) => setBlock({ ...b, speedSeconds: Number(e.target.value) })}
                className="w-full accent-emerald-500"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2">
              <span className="text-xs text-zinc-200">Blinking Cursor</span>
              <input
                type="checkbox"
                checked={b.showCursor}
                onChange={(e) => setBlock({ ...b, showCursor: e.target.checked })}
                className="h-4 w-4 accent-emerald-500"
              />
            </label>
            <div className="space-y-2 border-t border-zinc-800 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-zinc-400">Rotating Lines</span>
                {b.lines.length < 4 && (
                  <button
                    type="button"
                    onClick={() =>
                      setBlock({ ...b, lines: [...b.lines, 'Shipping clean open-source tools'] })
                    }
                    className="flex items-center gap-1 text-[10.5px] text-emerald-400"
                  >
                    <Plus className="h-3 w-3" /> Line
                  </button>
                )}
              </div>
              {b.lines.map((line, idx) => (
                <div key={idx} className="flex gap-1.5">
                  <input
                    value={line}
                    onChange={(e) =>
                      setBlock({
                        ...b,
                        lines: b.lines.map((l, i) => (i === idx ? e.target.value : l)),
                      })
                    }
                    className={`${inputCls} font-mono`}
                  />
                  {b.lines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setBlock({ ...b, lines: b.lines.filter((_, i) => i !== idx) })}
                      aria-label="Remove line"
                      className="rounded px-1.5 text-zinc-500 hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )

      case 'skill-radar':
        return (
          <div className="space-y-3">
            <Field label="Layout Mode">
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-zinc-900 p-1">
                {(['single', 'dual'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() =>
                      setBlock({
                        ...b,
                        mode: m,
                        secondary:
                          m === 'dual' && !b.secondary
                            ? {
                                title: 'Language Stack',
                                axes: [
                                  { label: 'Go', value: 82 },
                                  { label: 'Python', value: 86 },
                                  { label: 'TypeScript', value: 90 },
                                  { label: 'Bash', value: 84 },
                                  { label: 'SQL', value: 78 },
                                ],
                              }
                            : b.secondary,
                      })
                    }
                    className={`rounded py-1 text-xs font-medium capitalize ${
                      b.mode === m ? 'bg-zinc-700 text-zinc-100' : 'text-zinc-400'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </Field>
            <RadarChartEditor
              label="Primary Radar"
              chart={b.primary}
              onChange={(primary) => setBlock({ ...b, primary })}
            />
            {b.mode === 'dual' && b.secondary && (
              <RadarChartEditor
                label="Secondary Radar"
                chart={b.secondary}
                onChange={(secondary) => setBlock({ ...b, secondary })}
              />
            )}
            <Field label="Bottom Caption">
              <input
                value={b.caption}
                onChange={(e) => setBlock({ ...b, caption: e.target.value })}
                className={`${inputCls} font-mono`}
              />
            </Field>
          </div>
        )

      case 'emblem':
        return (
          <div className="space-y-3">
            <EmblemField
              value={b.emblemId}
              style={b.emblemStyle}
              variant={b.emblemVariant}
              palette={b.emblemPalette}
              onChange={(emblemId) => setBlock({ ...b, emblemId: emblemId || 'volcano' })}
              onStyleChange={(emblemStyle) => setBlock({ ...b, emblemStyle })}
              onVariantChange={(emblemVariant) => setBlock({ ...b, emblemVariant })}
              onPaletteChange={(emblemPalette) => setBlock({ ...b, emblemPalette })}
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
            <EmblemField
              value={b.emblemId}
              style={b.emblemStyle}
              variant={b.emblemVariant}
              palette={b.emblemPalette}
              onChange={(emblemId) => setBlock({ ...b, emblemId })}
              onStyleChange={(emblemStyle) => setBlock({ ...b, emblemStyle })}
              onVariantChange={(emblemVariant) => setBlock({ ...b, emblemVariant })}
              onPaletteChange={(emblemPalette) => setBlock({ ...b, emblemPalette })}
            />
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
                    className={`${inputBaseCls} w-20 shrink-0 font-mono`}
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
                    className={`${inputBaseCls} flex-1`}
                  />
                  {b.entries.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setBlock({ ...b, entries: b.entries.filter((_, i) => i !== idx) })
                      }
                      aria-label="Remove row"
                      className="shrink-0 rounded px-1.5 text-zinc-500 hover:bg-zinc-800 hover:text-red-300"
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
                <CustomSelect
                  value={b.language}
                  options={[
                    { value: 'ts', label: 'TypeScript', badge: 'ts' },
                    { value: 'python', label: 'Python', badge: 'py' },
                    { value: 'go', label: 'Go', badge: 'go' },
                    { value: 'rust', label: 'Rust', badge: 'rs' },
                    { value: 'json', label: 'JSON', badge: 'json' },
                  ]}
                  onChange={(val) => setBlock({ ...b, language: val as typeof b.language })}
                  ariaLabel="Code card language"
                />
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
                    className={`${inputBaseCls} w-20 shrink-0 font-mono`}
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
                    className={`${inputBaseCls} flex-1`}
                  />
                  {b.entries.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setBlock({ ...b, entries: b.entries.filter((_, i) => i !== idx) })
                      }
                      aria-label="Remove property"
                      className="shrink-0 rounded px-1.5 text-zinc-500 hover:bg-zinc-800 hover:text-red-300"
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
                        className={`${inputBaseCls} w-20 shrink-0 font-mono`}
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
                        className={`${inputBaseCls} flex-1`}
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

      case 'achievements':
        return (
          <div className="space-y-3">
            <Field label="Heading">
              <input
                value={b.heading}
                onChange={(e) => setBlock({ ...b, heading: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Layout Style">
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-zinc-900 p-1">
                {(
                  [
                    ['trophy-grid', 'Trophy Grid'],
                    ['medal-row', 'Medal Row'],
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
            <div className="space-y-2 border-t border-zinc-800 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-zinc-400">
                  Achievements ({b.items.length}/6)
                </span>
                {b.items.length < 6 && (
                  <button
                    type="button"
                    onClick={() =>
                      setBlock({
                        ...b,
                        items: [
                          ...b.items,
                          {
                            title: 'New Badge',
                            subtitle: 'Milestone description',
                            tier: 'gold',
                            icon: 'star',
                            progress: 100,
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
              {b.items.map((item, idx) => (
                <div
                  key={idx}
                  className="space-y-1.5 rounded-lg border border-zinc-800 bg-zinc-900/50 p-2"
                >
                  <div className="flex items-center justify-between gap-1">
                    <input
                      value={item.title}
                      onChange={(e) =>
                        setBlock({
                          ...b,
                          items: b.items.map((row, i) =>
                            i === idx ? { ...row, title: e.target.value } : row,
                          ),
                        })
                      }
                      className={`${inputBaseCls} flex-1`}
                    />
                    {b.items.length > 2 && (
                      <button
                        type="button"
                        onClick={() =>
                          setBlock({ ...b, items: b.items.filter((_, i) => i !== idx) })
                        }
                        aria-label="Remove achievement"
                        className="shrink-0 rounded p-1 text-zinc-500 hover:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <input
                    value={item.subtitle}
                    onChange={(e) =>
                      setBlock({
                        ...b,
                        items: b.items.map((row, i) =>
                          i === idx ? { ...row, subtitle: e.target.value } : row,
                        ),
                      })
                    }
                    className={inputCls}
                  />
                  <div className="grid grid-cols-2 gap-1.5">
                    <CustomSelect
                      value={item.tier}
                      size="sm"
                      options={[
                        { value: 'platinum', label: 'Platinum' },
                        { value: 'gold', label: 'Gold' },
                        { value: 'silver', label: 'Silver' },
                        { value: 'bronze', label: 'Bronze' },
                      ]}
                      onChange={(val) =>
                        setBlock({
                          ...b,
                          items: b.items.map((row, i) =>
                            i === idx ? { ...row, tier: val as typeof row.tier } : row,
                          ),
                        })
                      }
                      ariaLabel="Achievement tier"
                    />
                    <CustomSelect
                      value={item.icon}
                      size="sm"
                      options={[
                        { value: 'trophy', label: 'Trophy' },
                        { value: 'crown', label: 'Crown' },
                        { value: 'shield', label: 'Shield' },
                        { value: 'flame', label: 'Flame' },
                        { value: 'star', label: 'Star' },
                        { value: 'code', label: 'Code' },
                      ]}
                      onChange={(val) =>
                        setBlock({
                          ...b,
                          items: b.items.map((row, i) =>
                            i === idx ? { ...row, icon: val as typeof row.icon } : row,
                          ),
                        })
                      }
                      ariaLabel="Achievement icon"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={item.progress}
                      onChange={(e) =>
                        setBlock({
                          ...b,
                          items: b.items.map((row, i) =>
                            i === idx ? { ...row, progress: Number(e.target.value) } : row,
                          ),
                        })
                      }
                      className="flex-1 accent-emerald-500"
                    />
                    <span className="w-8 text-right font-mono text-[10px] tabular-nums text-emerald-400">
                      {item.progress}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )

      case 'music-player':
        return (
          <div className="space-y-3">
            <Field label="Deck Style">
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-zinc-900 p-1">
                {(
                  [
                    ['cassette', 'Cassette'],
                    ['vinyl', 'Vinyl'],
                    ['winamp', 'Winamp'],
                  ] as const
                ).map(([st, lbl]) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setBlock({ ...b, deckStyle: st })}
                    className={`rounded py-1 text-[10.5px] font-medium ${
                      b.deckStyle === st ? 'bg-zinc-700 text-emerald-300' : 'text-zinc-400'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Track Title">
              <input
                value={b.trackTitle}
                onChange={(e) => setBlock({ ...b, trackTitle: e.target.value })}
                className={inputCls}
              />
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Artist">
                <input
                  value={b.artist}
                  onChange={(e) => setBlock({ ...b, artist: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label="Album">
                <input
                  value={b.album}
                  onChange={(e) => setBlock({ ...b, album: e.target.value })}
                  className={inputCls}
                />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Field label="BPM / Signal">
                <input
                  value={b.bpmLabel}
                  onChange={(e) => setBlock({ ...b, bpmLabel: e.target.value })}
                  className={`${inputCls} font-mono`}
                />
              </Field>
              <Field label="Duration">
                <input
                  value={b.duration}
                  onChange={(e) => setBlock({ ...b, duration: e.target.value })}
                  className={`${inputCls} font-mono`}
                />
              </Field>
            </div>
            <label className="block">
              <div className="mb-1 flex justify-between text-[11px] text-zinc-400">
                <span>Playback Position</span>
                <span className="font-mono tabular-nums text-emerald-400">{b.elapsedPercent}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={b.elapsedPercent}
                onChange={(e) => setBlock({ ...b, elapsedPercent: Number(e.target.value) })}
                className="w-full accent-emerald-500"
              />
            </label>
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
                    ['cli-command', 'CLI Command'],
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
                <CustomSelect
                  value={b.icon}
                  options={DIVIDER_ICON_IDS.map((icon) => ({ value: icon, label: icon }))}
                  onChange={(val) => setBlock({ ...b, icon: val as typeof b.icon })}
                  ariaLabel="Divider icon"
                />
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
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-zinc-900 p-1">
                {(
                  [
                    ['glow-card', 'Glow Card'],
                    ['minimal-pill', 'Minimal Pill'],
                    ['compact-tile', 'Compact Tile'],
                    ['yaml-tree', 'YAML Tree'],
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
            {b.style === 'yaml-tree' && (
              <div className="space-y-2">
                <Field label="Terminal Command Title">
                  <input
                    value={b.commandTitle ?? ''}
                    placeholder="user:~$ cat tech-stack.yaml"
                    onChange={(e) => setBlock({ ...b, commandTitle: e.target.value })}
                    className={`${inputCls} font-mono`}
                  />
                </Field>
                <Field label="Status Footer">
                  <input
                    value={b.statusFooter ?? ''}
                    placeholder="status: ready · environment: production"
                    onChange={(e) => setBlock({ ...b, statusFooter: e.target.value })}
                    className={`${inputCls} font-mono`}
                  />
                </Field>
              </div>
            )}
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
                    <CustomSelect
                      value={link.platform}
                      options={SOCIAL_PLATFORM_IDS.map((p) => ({ value: p, label: p }))}
                      onChange={(val) =>
                        setBlock({
                          ...b,
                          links: b.links.map((row, i) =>
                            i === idx ? { ...row, platform: val as typeof row.platform } : row,
                          ),
                        })
                      }
                      ariaLabel="Social platform"
                      className="w-24 shrink-0"
                    />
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
                      className={`${inputBaseCls} flex-1`}
                    />
                    <button
                      type="button"
                      onClick={() => setBlock({ ...b, links: b.links.filter((_, i) => i !== idx) })}
                      aria-label="Remove link"
                      className="shrink-0 rounded px-1.5 text-zinc-500 hover:text-red-300"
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
    <aside className="flex h-full min-h-0 flex-col overflow-hidden border-l border-zinc-800 bg-zinc-950">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-zinc-800 px-3.5 py-2.5">
        <div className="min-w-0">
          <div className="text-xs font-semibold text-zinc-100">Inspector</div>
          <div className="truncate font-mono text-[10.5px] text-emerald-400">{block.id}</div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPinPreview((v) => !v)}
            title="Pin live preview of selected block"
            aria-label="Toggle pinned preview"
            aria-pressed={pinPreview}
            className={`flex h-7 w-7 items-center justify-center rounded-lg border transition ${
              pinPreview
                ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                : 'border-zinc-800 bg-zinc-900/80 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
          {block.type !== 'hero' && (
            <button
              type="button"
              onClick={() => shuffleBlock(block.id)}
              title="Shuffle this module"
              aria-label={`Shuffle ${block.id}`}
              className="flex shrink-0 items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900/80 px-2 py-1 text-[11px] font-medium text-emerald-300 transition hover:border-emerald-500/50 hover:bg-emerald-500/10"
            >
              <Shuffle className="h-3 w-3" />
              Shuffle
            </button>
          )}
        </div>
      </div>
      {pinPreview && pinnedAsset && (
        <div
          className="shrink-0 border-b border-zinc-800 px-3 py-2"
          style={{ backgroundColor: previewMode === 'dark' ? '#0d1117' : '#ffffff' }}
        >
          <img
            src={svgToDataUri(previewMode === 'dark' ? pinnedAsset.dark : pinnedAsset.light)}
            alt={pinnedAsset.alt}
            className="mx-auto block max-h-[136px] w-auto max-w-full rounded"
          />
        </div>
      )}
      <div
        ref={scrollRef}
        className="studio-scroll min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-3.5"
      >
        {renderFields(block)}
      </div>
    </aside>
  )
}
