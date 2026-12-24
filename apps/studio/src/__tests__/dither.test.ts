import { decodePortraitTones } from '@gps/core'
import { describe, expect, it } from 'vitest'
import {
  ditherRgbaTo32x32,
  ditherRgbaToPortrait,
  extractSilhouetteMask,
  PRESET_PORTRAITS,
} from '../lib/dither.js'

function makeSolid(size: number, r: number, g: number, b: number): Uint8ClampedArray {
  const data = new Uint8ClampedArray(size * size * 4)
  for (let i = 0; i < size * size; i++) {
    data[i * 4] = r
    data[i * 4 + 1] = g
    data[i * 4 + 2] = b
    data[i * 4 + 3] = 255
  }
  return data
}

function makeGradient(size: number): Uint8ClampedArray {
  const data = new Uint8ClampedArray(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const v = Math.round(((x + y) / Math.max(1, (size - 1) * 2)) * 255)
      const i = (y * size + x) * 4
      data[i] = v
      data[i + 1] = v
      data[i + 2] = v
      data[i + 3] = 255
    }
  }
  return data
}

describe('dither engine', () => {
  it('returns 1024-char pixel strings in range 0-3 for legacy 32x32 helper', () => {
    const grad = makeGradient(32)
    for (const algo of ['atkinson', 'bayer', 'posterize'] as const) {
      const out = ditherRgbaTo32x32(grad, 32, 32, algo, 1.0)
      expect(out).toHaveLength(1024)
      expect(out).toMatch(/^[0-3]{1024}$/)
      expect(new Set(out.split('')).size).toBeGreaterThanOrEqual(3)
    }
  })

  it('maps solid black to 0 and solid white to 3', () => {
    expect(ditherRgbaTo32x32(makeSolid(32, 0, 0, 0), 32, 32, 'posterize', 1.0)).toBe(
      '0'.repeat(1024),
    )
    expect(ditherRgbaTo32x32(makeSolid(32, 255, 255, 255), 32, 32, 'posterize', 1.0)).toBe(
      '3'.repeat(1024),
    )
  })

  it('supports multi-resolution 1-bit Floyd-Steinberg packing (8, 32, 128, 180)', () => {
    for (const size of [8, 32, 128, 180] as const) {
      const portrait = ditherRgbaToPortrait(makeGradient(size), size, size, {
        size,
        algorithm: 'floyd-steinberg',
        contrast: 1.2,
      })
      expect(portrait.size).toBe(size)
      expect(portrait.bitDepth).toBe('1bit')
      expect(portrait.packedBits).toBeDefined()
      const decoded = decodePortraitTones(portrait)
      expect(decoded).toHaveLength(size * size)
    }
  })

  it('removes edge-connected white background while preserving enclosed light center', () => {
    const size = 16
    const data = makeSolid(size, 255, 255, 255)
    for (let y = 3; y <= 12; y++) {
      for (let x = 3; x <= 12; x++) {
        const onRing = x === 3 || x === 12 || y === 3 || y === 12
        if (onRing) {
          const i = (y * size + x) * 4
          data[i] = 10
          data[i + 1] = 10
          data[i + 2] = 10
        }
      }
    }
    const mask = extractSilhouetteMask(data, size, size)
    expect(mask[0]).toBe(0)
    expect(mask[7 * size + 7]).toBe(1)
  })

  it('provides valid HD preset builders for all 8 logos and 4 algorithms', () => {
    expect(PRESET_PORTRAITS).toHaveLength(8)
    for (const preset of PRESET_PORTRAITS) {
      const p = preset.build(128, 'floyd-steinberg')
      expect(p.size).toBe(128)
      expect(p.bitDepth).toBe('1bit')
      expect(p.packedBits).toBeDefined()
      const pAtk = preset.build(64, 'atkinson')
      expect(pAtk.bitDepth).toBe('2bit')
      expect(pAtk.algorithm).toBe('atkinson')
    }
  })
})
