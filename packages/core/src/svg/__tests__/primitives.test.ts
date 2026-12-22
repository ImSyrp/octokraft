import { describe, expect, it } from 'vitest'
import {
  defsId,
  escapeXml,
  formatCompactNumber,
  reducedMotionCss,
  sanitizeUrl,
  svgDoc,
  truncateText,
  wrapLines,
} from '../primitives.js'

describe('svg primitives', () => {
  it('escapes xml special characters', () => {
    expect(escapeXml(`<script>"a" & 'b'</script>`)).toBe(
      '&lt;script&gt;&quot;a&quot; &amp; &apos;b&apos;&lt;/script&gt;',
    )
  })

  it('builds collision-safe defs ids with gps prefix', () => {
    const id = defsId('Hero Main!', 'dark', 'bg_Grad')
    expect(id).toBe('gps-hero-main-dark-bg-grad')
    expect(id).toMatch(/^[a-z0-9-]+$/)
    expect(defsId('hero', 'dark', 'glow')).not.toBe(defsId('hero', 'light', 'glow'))
  })

  it('sanitizes external urls strictly', () => {
    expect(sanitizeUrl(' https://github.com/ImSyrp ')).toBe('https://github.com/ImSyrp')
    expect(sanitizeUrl('http://example.com')).toBe('http://example.com/')
    expect(sanitizeUrl('mailto:dev@example.com')).toBe('mailto:dev@example.com')
    expect(sanitizeUrl('javascript:alert(1)')).toBeNull()
    expect(sanitizeUrl('data:text/html,<script>alert(1)</script>')).toBeNull()
    expect(sanitizeUrl('vbscript:msgbox(1)')).toBeNull()
    expect(sanitizeUrl('')).toBeNull()
  })

  it('truncates and wraps long text cleanly', () => {
    expect(truncateText('hello world', 20)).toBe('hello world')
    expect(truncateText('a very long description text', 12)).toBe('a very long…')
    expect(wrapLines('one two three four five six seven', 12, 2)).toEqual([
      'one two',
      'three four…',
    ])
  })

  it('formats compact numbers', () => {
    expect(formatCompactNumber(0)).toBe('0')
    expect(formatCompactNumber(999)).toBe('999')
    expect(formatCompactNumber(1250)).toBe('1.3k')
    expect(formatCompactNumber(2000)).toBe('2k')
    expect(formatCompactNumber(1500000)).toBe('1.5M')
  })

  it('emits reduced-motion guard only when animations are enabled', () => {
    expect(reducedMotionCss(false)).toBe('')
    expect(reducedMotionCss(true)).toContain('prefers-reduced-motion: reduce')
  })

  it('wraps svg document with proper header and optional defs/style', () => {
    const out = svgDoc({
      width: 900,
      height: 200,
      title: 'Test <Title>',
      defs: '<linearGradient id="gps-a"></linearGradient>',
      style: '.t { fill: #fff; }',
      body: '<rect width="900" height="200"/>',
    })
    expect(out.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 200"')).toBe(
      true,
    )
    expect(out).toContain('<title>Test &lt;Title&gt;</title>')
    expect(out).toContain('<defs>')
    expect(out).toContain('<style>')
    expect(out.trimEnd().endsWith('</svg>')).toBe(true)
  })
})
