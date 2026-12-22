import { describe, expect, it } from 'vitest'
import { resolveTheme } from '../../themes/resolve.js'
import { BUILTIN_EMBLEM_IDS, renderEmblemGroup } from '../index.js'

describe('emblems', () => {
  const theme = resolveTheme({
    preset: 'emerald-terminal',
    radius: 'rounded',
    animations: true,
    fontStyle: 'mono',
  })

  it('renders all 6 built-in animated emblems', () => {
    expect(BUILTIN_EMBLEM_IDS).toEqual([
      'volcano',
      'pc-rgb',
      'rocket',
      'coffee',
      'terminal-cat',
      'globe',
    ])

    for (const id of BUILTIN_EMBLEM_IDS) {
      const result = renderEmblemGroup(id, {
        tokens: theme.dark,
        mode: 'dark',
        blockId: 'test-block',
        animations: true,
        customEmblems: {},
      })
      expect(result.markup).toContain('<rect')
      expect(result.css).toContain('@keyframes')
    }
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

  it('renders a custom 16x16 pixel emblem with selected effect', () => {
    const grid = Array.from({ length: 16 }, (_, r) =>
      r === 4 ? '..ab' + '.'.repeat(12) : '.'.repeat(16),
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
        },
      },
    })
    expect(result.markup).toContain('#4ade80')
    expect(result.markup).toContain('#f97316')
    expect(result.css).toContain('@keyframes')
  })
})
