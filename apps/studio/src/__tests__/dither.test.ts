import { describe, expect, it } from 'vitest'
import { ditherRgbaTo32x32, PRESET_PORTRAITS } from '../lib/dither.js'

function makeSolid(r: number, g: number, b: number): Uint8ClampedArray {
  const data = new Uint8ClampedArray(32 * 32 * 4)
  for (let i = 0; i < 32 * 32; i++) {
    data[i * 4] = r
    data[i * 4 + 1] = g
    data[i * 4 + 2] = b
    data[i * 4 + 3] = 255
  }
  return data
}

function makeGradient(): Uint8ClampedArray {
  const data = new Uint8ClampedArray(32 * 32 * 4)
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const v = Math.round(((x + y) / 62) * 255)
      const i = (y * 32 + x) * 4
      data[i] = v
      data[i + 1] = v
      data[i + 2] = v
      data[i + 3] = 255
    }
  }
  return data
}

describe('ditherRgbaTo32x32', () => {
  it('returns 1024-char pixel strings in range 0-3 for all 3 algorithms', () => {
    const grad = makeGradient()
    for (const algo of ['atkinson', 'bayer', 'posterize'] as const) {
      const out = ditherRgbaTo32x32(grad, 32, 32, algo, 1.0)
      expect(out).toHaveLength(1024)
      expect(out).toMatch(/^[0-3]{1024}$/)
      expect(new Set(out.split('')).size).toBeGreaterThanOrEqual(3)
    }
  })

  it('maps solid black to 0 and solid white to 3', () => {
    expect(ditherRgbaTo32x32(makeSolid(0, 0, 0), 32, 32, 'posterize', 1.0)).toBe('0'.repeat(1024))
    expect(ditherRgbaTo32x32(makeSolid(255, 255, 255), 32, 32, 'posterize', 1.0)).toBe(
      '3'.repeat(1024),
    )
  })

  it('provides valid built-in 32x32 preset portraits', () => {
    expect(PRESET_PORTRAITS.length).toBeGreaterThanOrEqual(2)
    for (const preset of PRESET_PORTRAITS) {
      expect(preset.portrait.size).toBe(32)
      expect(preset.portrait.pixels).toMatch(/^[0-3]{1024}$/)
    }
  })
})
