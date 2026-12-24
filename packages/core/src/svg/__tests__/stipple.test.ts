import { describe, expect, it } from 'vitest'
import {
  buildHdPortraitPreset,
  decodePortraitTones,
  floydSteinberg1Bit,
  getMorphLogoMask,
  matchParticlePoints,
  pack1Bit,
  pack2Bit,
  samplePointillistCloud,
  unpack1Bit,
  unpack2Bit,
} from '../stipple.js'

describe('stipple engine', () => {
  it('round-trips pack1Bit/unpack1Bit across 8, 32, 128, and 180 sizes', () => {
    for (const size of [8, 32, 128, 180] as const) {
      const total = size * size
      const input = new Uint8Array(total)
      for (let i = 0; i < total; i++) {
        input[i] = i % 3 === 0 || i % 7 === 0 ? 1 : 0
      }
      const packed = pack1Bit(input)
      const decoded = unpack1Bit(packed, total)
      expect(decoded).toEqual(input)
    }
  })

  it('round-trips pack2Bit/unpack2Bit across 8, 32, 128, and 180 sizes', () => {
    for (const size of [8, 32, 128, 180] as const) {
      const total = size * size
      const input = new Uint8Array(total)
      for (let i = 0; i < total; i++) {
        input[i] = i % 4
      }
      const packed = pack2Bit(input)
      const decoded = unpack2Bit(packed, total)
      expect(decoded).toEqual(input)
    }
  })

  it('produces valid binary output from serpentine Floyd-Steinberg diffusion', () => {
    const width = 32
    const height = 32
    const gray = new Float32Array(width * height)
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        gray[y * width + x] = Math.round((x / (width - 1)) * 255)
      }
    }
    const bits = floydSteinberg1Bit(gray, width, height)
    expect(bits).toHaveLength(width * height)
    let lit = 0
    for (const v of bits) {
      expect(v === 0 || v === 1).toBe(true)
      lit += v
    }
    expect(lit).toBeGreaterThan(width * height * 0.35)
    expect(lit).toBeLessThan(width * height * 0.65)
  })

  it('builds crisp HD presets and logo masks with realistic stipple density', () => {
    for (const presetId of ['linux', 'kubernetes', 'docker'] as const) {
      const preset = buildHdPortraitPreset(presetId, 256)
      const tones = decodePortraitTones(preset)
      expect(tones).toHaveLength(256 * 256)
      const litPreset = tones.reduce((acc, v) => acc + (v > 0 ? 1 : 0), 0)
      expect(litPreset).toBeGreaterThan(1500)
      expect(litPreset).toBeLessThan(12000)

      const mask = getMorphLogoMask(presetId, 256)
      expect(mask).toHaveLength(256 * 256)
      const lit = mask.reduce((acc, v) => acc + (v > 0 ? 1 : 0), 0)
      expect(lit / mask.length).toBeGreaterThan(0.05)
      expect(lit / mask.length).toBeLessThan(0.75)

      let seed = 42
      const rng = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0
        return seed / 4294967296
      }
      const cloud = samplePointillistCloud(mask, 256, 2600, rng)
      expect(cloud).toHaveLength(2600)
    }

    const tfMask = getMorphLogoMask('terraform', 256)
    expect(tfMask.reduce((acc, v) => acc + v, 0)).toBeGreaterThan(5000)
  })

  it('builds all 8 primary logos across all 4 dither algorithms with matching bitDepth', () => {
    const allIds = [
      'linux',
      'kubernetes',
      'docker',
      'github',
      'rust',
      'terraform',
      'python',
      'react',
    ] as const

    for (const id of allIds) {
      for (const algo of ['floyd-steinberg', 'atkinson', 'bayer', 'posterize'] as const) {
        const p = buildHdPortraitPreset(id, 64, algo)
        expect(p.size).toBe(64)
        expect(p.algorithm).toBe(algo)
        expect(p.bitDepth).toBe(algo === 'floyd-steinberg' ? '1bit' : '2bit')
        const tones = decodePortraitTones(p)
        expect(tones).toHaveLength(64 * 64)
        const lit = tones.reduce((acc, v) => acc + (v > 0 ? 1 : 0), 0)
        expect(lit).toBeGreaterThan(80)
      }
    }
  })

  it('matches source and target particle points 1-to-1 with preserved length', () => {
    const src: Array<[number, number]> = [
      [0, 0],
      [100, 100],
      [0, 100],
      [100, 0],
    ]
    const tgt: Array<[number, number]> = [
      [98, 2],
      [2, 3],
      [99, 97],
      [1, 99],
    ]
    const matched = matchParticlePoints(src, tgt)
    expect(matched).toHaveLength(src.length)
    const keys = new Set(matched.map(([x, y]) => `${x},${y}`))
    expect(keys.size).toBe(tgt.length)
  })
})
