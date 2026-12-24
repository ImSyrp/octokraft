import { describe, expect, it } from 'vitest'
import { customEmblemSchema, EMBLEM_PALETTE_IDS, EMBLEM_VARIANTS } from '../../schema/config.js'
import { resolveTheme } from '../../themes/resolve.js'
import {
  BUILTIN_ALT_PIXEL_EMBLEMS,
  BUILTIN_EMBLEM_IDS,
  BUILTIN_PIXEL_EMBLEMS,
  EMBLEM_PALETTE_PRESETS,
  EMBLEM_VARIANT_LABELS,
  getBuiltinPixelEmblem,
  renderEmblemGroup,
} from '../index.js'

describe('emblems', () => {
  const theme = resolveTheme({
    preset: 'emerald-terminal',
    radius: 'rounded',
    animations: true,
    fontStyle: 'mono',
  })

  it('renders all 11 built-in emblems across both variants, 3 styles, and 6 palettes', () => {
    expect(BUILTIN_EMBLEM_IDS).toEqual([
      'volcano',
      'pc-rgb',
      'rocket',
      'coffee',
      'terminal-cat',
      'globe',
      'heart',
      'gamepad',
      'arcade-mob',
      'rpg-crest',
      'synth-tape',
    ])

    for (const id of BUILTIN_EMBLEM_IDS) {
      expect(() => customEmblemSchema.parse(BUILTIN_PIXEL_EMBLEMS[id])).not.toThrow()
      expect(() => customEmblemSchema.parse(BUILTIN_ALT_PIXEL_EMBLEMS[id])).not.toThrow()
      expect(EMBLEM_VARIANT_LABELS[id].classic.length).toBeGreaterThan(0)
      expect(EMBLEM_VARIANT_LABELS[id].alt.length).toBeGreaterThan(0)

      for (const emblemVariant of EMBLEM_VARIANTS) {
        expect(getBuiltinPixelEmblem(id, emblemVariant).grid).toHaveLength(16)
        expect(getBuiltinPixelEmblem(id, emblemVariant).baseBuiltin).toBe(id)

        for (const emblemPalette of EMBLEM_PALETTE_IDS) {
          expect(EMBLEM_PALETTE_PRESETS[emblemPalette].swatches).toHaveLength(3)

          for (const emblemStyle of ['clean', 'pixel-8bit', 'mosaic'] as const) {
            const result = renderEmblemGroup(id, {
              tokens: theme.dark,
              mode: 'dark',
              blockId: `test-${id}-${emblemVariant}-${emblemPalette}-${emblemStyle}`,
              animations: true,
              customEmblems: {},
              emblemStyle,
              emblemVariant,
              emblemPalette,
            })
            expect(result.markup).toContain('<rect')
            expect(result.css).toContain('@keyframes')
            if (emblemStyle === 'mosaic') {
              expect(result.markup).toContain('rx="1.8"')
            }
          }
        }
      }
    }
  })

  it('preserves authentic classic rocket colors by default without overriding to theme accent', () => {
    const result = renderEmblemGroup('rocket', {
      tokens: theme.dark,
      mode: 'dark',
      blockId: 'classic-rocket',
      animations: true,
      customEmblems: {},
      emblemStyle: 'clean',
      emblemPalette: 'classic',
    })
    expect(result.markup).toContain('#f43f5e')
    expect(result.markup).toContain('#f8fafc')
    expect(result.markup).toContain('#38bdf8')
  })

  it('restores Clean Vector when emblemStyle is clean on a customized built-in emblem', () => {
    const customPc = {
      ...getBuiltinPixelEmblem('pc-rgb', 'classic'),
      name: 'My PC',
    }
    const cleanResult = renderEmblemGroup('custom:my-pc', {
      tokens: theme.dark,
      mode: 'dark',
      blockId: 'custom-pc-clean',
      animations: true,
      customEmblems: { 'my-pc': customPc },
      emblemStyle: 'clean',
      emblemVariant: 'classic',
      emblemPalette: 'classic',
    })
    expect(cleanResult.markup).toContain('width="84" height="58"')

    const mosaicResult = renderEmblemGroup('custom:my-pc', {
      tokens: theme.dark,
      mode: 'dark',
      blockId: 'custom-pc-mosaic',
      animations: true,
      customEmblems: { 'my-pc': customPc },
      emblemStyle: 'mosaic',
    })
    expect(mosaicResult.markup).toContain('rx="1.8"')
  })

  it('omits keyframes when animations are disabled', () => {
    const result = renderEmblemGroup('volcano', {
      tokens: theme.dark,
      mode: 'dark',
      blockId: 'static-block',
      animations: false,
      customEmblems: {},
    })
    expect(result.css).toBe('')
  })

  it('renders a scratch custom 16x16 pixel emblem with selected effect and renderStyle', () => {
    const grid = Array.from({ length: 16 }, (_, r) =>
      r === 4 ? `..ab${'.'.repeat(12)}` : '.'.repeat(16),
    )
    const result = renderEmblemGroup('custom:my-cat', {
      tokens: theme.dark,
      mode: 'dark',
      blockId: 'custom-block',
      animations: true,
      customEmblems: {
        'my-cat': {
          name: 'My Cat',
          palette: { a: '#4ade80', b: '#f97316' },
          grid,
          effect: 'float',
          renderStyle: 'smooth',
        },
      },
    })
    expect(result.markup).toContain('#4ade80')
    expect(result.markup).toContain('#f97316')
    expect(result.markup).toContain('rx="3.3"')
    expect(result.css).toContain('@keyframes')
  })
})
