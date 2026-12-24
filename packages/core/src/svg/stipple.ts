import type { DitherPortrait, MorphLogoId, PortraitSize } from '../schema/config.js'
import type { ThemeModeTokens } from '../themes/presets.js'
import { LINUX_TUX_256_B64 } from './stipple-assets.js'

const B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
const B64_LOOKUP = new Int16Array(128).fill(-1)
for (let i = 0; i < B64_CHARS.length; i++) {
  B64_LOOKUP[B64_CHARS.charCodeAt(i)] = i
}

function bytesToBase64(bytes: Uint8Array): string {
  let out = ''
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i] ?? 0
    const b = bytes[i + 1] ?? 0
    const c = bytes[i + 2] ?? 0
    const triple = (a << 16) | (b << 8) | c
    out += B64_CHARS[(triple >> 18) & 63] ?? ''
    out += B64_CHARS[(triple >> 12) & 63] ?? ''
    out += i + 1 < bytes.length ? (B64_CHARS[(triple >> 6) & 63] ?? '') : '='
    out += i + 2 < bytes.length ? (B64_CHARS[triple & 63] ?? '') : '='
  }
  return out
}

function base64ToBytes(b64: string): Uint8Array {
  const clean = b64.replace(/[\r\n\s]+/g, '')
  let pad = 0
  if (clean.endsWith('==')) pad = 2
  else if (clean.endsWith('=')) pad = 1
  const outLen = Math.max(0, Math.floor((clean.length * 3) / 4) - pad)
  const out = new Uint8Array(outLen)
  let o = 0
  for (let i = 0; i < clean.length; i += 4) {
    const c0 = B64_LOOKUP[clean.charCodeAt(i)] ?? 0
    const c1 = B64_LOOKUP[clean.charCodeAt(i + 1)] ?? 0
    const c2 = clean[i + 2] === '=' ? 0 : (B64_LOOKUP[clean.charCodeAt(i + 2)] ?? 0)
    const c3 = clean[i + 3] === '=' ? 0 : (B64_LOOKUP[clean.charCodeAt(i + 3)] ?? 0)
    const triple = (c0 << 18) | (c1 << 12) | (c2 << 6) | c3
    if (o < outLen) out[o++] = (triple >> 16) & 255
    if (o < outLen) out[o++] = (triple >> 8) & 255
    if (o < outLen) out[o++] = triple & 255
  }
  return out
}

export function pack1Bit(bits: Uint8Array): string {
  const bytes = new Uint8Array(Math.ceil(bits.length / 8))
  for (let i = 0; i < bits.length; i++) {
    if ((bits[i] ?? 0) > 0) {
      const idx = i >> 3
      bytes[idx] = (bytes[idx] ?? 0) | (1 << (7 - (i & 7)))
    }
  }
  return bytesToBase64(bytes)
}

export function unpack1Bit(b64: string, count: number): Uint8Array {
  const bytes = base64ToBytes(b64)
  const out = new Uint8Array(count)
  for (let i = 0; i < count; i++) {
    out[i] = ((bytes[i >> 3] ?? 0) >> (7 - (i & 7))) & 1
  }
  return out
}

export function pack2Bit(tones: Uint8Array): string {
  const bytes = new Uint8Array(Math.ceil(tones.length / 4))
  for (let i = 0; i < tones.length; i++) {
    const val = Math.max(0, Math.min(3, tones[i] ?? 0))
    const idx = i >> 2
    const shift = (3 - (i & 3)) * 2
    bytes[idx] = (bytes[idx] ?? 0) | (val << shift)
  }
  return bytesToBase64(bytes)
}

export function unpack2Bit(b64: string, count: number): Uint8Array {
  const bytes = base64ToBytes(b64)
  const out = new Uint8Array(count)
  for (let i = 0; i < count; i++) {
    const shift = (3 - (i & 3)) * 2
    out[i] = ((bytes[i >> 2] ?? 0) >> shift) & 3
  }
  return out
}

export function decodePortraitTones(portrait: DitherPortrait): Uint8Array {
  const count = portrait.size * portrait.size
  if (portrait.packedBits) {
    return portrait.bitDepth === '2bit'
      ? unpack2Bit(portrait.packedBits, count)
      : unpack1Bit(portrait.packedBits, count)
  }
  const out = new Uint8Array(count)
  const px = portrait.pixels ?? ''
  for (let i = 0; i < count && i < px.length; i++) {
    const n = Number(px[i])
    out[i] = n === 1 || n === 2 || n === 3 ? n : 0
  }
  return out
}

export function floydSteinberg1Bit(gray: Float32Array, width: number, height: number): Uint8Array {
  const work = new Float32Array(width * height)
  for (let i = 0; i < work.length; i++) {
    work[i] = Math.max(0, Math.min(1, (gray[i] ?? 0) / 255))
  }
  const out = new Uint8Array(width * height)

  for (let y = 0; y < height; y++) {
    const ltr = y % 2 === 0
    const dir = ltr ? 1 : -1
    const start = ltr ? 0 : width - 1
    const end = ltr ? width : -1
    for (let x = start; x !== end; x += dir) {
      const idx = y * width + x
      const oldVal = work[idx] ?? 0
      const nextVal = oldVal >= 0.5 ? 1 : 0
      out[idx] = nextVal
      const err = oldVal - nextVal
      const nx = x + dir
      if (nx >= 0 && nx < width) {
        work[y * width + nx] = (work[y * width + nx] ?? 0) + (err * 7) / 16
      }
      if (y + 1 < height) {
        const px = x - dir
        if (px >= 0 && px < width) {
          work[(y + 1) * width + px] = (work[(y + 1) * width + px] ?? 0) + (err * 3) / 16
        }
        work[(y + 1) * width + x] = (work[(y + 1) * width + x] ?? 0) + (err * 5) / 16
        if (nx >= 0 && nx < width) {
          work[(y + 1) * width + nx] = (work[(y + 1) * width + nx] ?? 0) + err / 16
        }
      }
    }
  }
  return out
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v))
}

function sdEllipse(x: number, y: number, cx: number, cy: number, rx: number, ry: number): number {
  const dx = (x - cx) / rx
  const dy = (y - cy) / ry
  return Math.hypot(dx, dy) - 1
}

function sdSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const vx = bx - ax
  const vy = by - ay
  const wx = px - ax
  const wy = py - ay
  const len2 = vx * vx + vy * vy
  const t = len2 > 0 ? clamp01((wx * vx + wy * vy) / len2) : 0
  return Math.hypot(px - (ax + t * vx), py - (ay + t * vy))
}

function resampleBinaryMask(src: Uint8Array, srcSize: number, dstSize: number): Uint8Array {
  if (srcSize === dstSize) return src
  const out = new Uint8Array(dstSize * dstSize)
  const ratio = srcSize / dstSize
  for (let y = 0; y < dstSize; y++) {
    const sy0 = Math.floor(y * ratio)
    const sy1 = Math.min(srcSize, Math.max(sy0 + 1, Math.ceil((y + 1) * ratio)))
    for (let x = 0; x < dstSize; x++) {
      const sx0 = Math.floor(x * ratio)
      const sx1 = Math.min(srcSize, Math.max(sx0 + 1, Math.ceil((x + 1) * ratio)))
      let lit = 0
      let count = 0
      for (let sy = sy0; sy < sy1; sy++) {
        for (let sx = sx0; sx < sx1; sx++) {
          lit += src[sy * srcSize + sx] ?? 0
          count += 1
        }
      }
      out[y * dstSize + x] = lit >= count * (dstSize < 32 ? 0.35 : 0.42) ? 1 : 0
    }
  }
  return out
}

export type HdPortraitPresetId = MorphLogoId

export function samplePointillistCloud(
  mask: Uint8Array,
  size: number,
  targetDots: number,
  rng: () => number,
): Array<[number, number]> {
  const edges: Array<[number, number]> = []
  const interior: Array<[number, number]> = []

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if ((mask[y * size + x] ?? 0) === 0) continue
      const isEdge =
        x === 0 ||
        y === 0 ||
        x === size - 1 ||
        y === size - 1 ||
        (mask[y * size + (x - 1)] ?? 0) === 0 ||
        (mask[y * size + (x + 1)] ?? 0) === 0 ||
        (mask[(y - 1) * size + x] ?? 0) === 0 ||
        (mask[(y + 1) * size + x] ?? 0) === 0
      if (isEdge) edges.push([x, y])
      else interior.push([x, y])
    }
  }

  const totalLit = edges.length + interior.length
  if (totalLit === 0) return []
  if (totalLit <= targetDots) return [...edges, ...interior]

  // Keep a crisp contour fraction so silhouettes read cleanly as 1px stardust.
  const edgeBudget = Math.min(edges.length, Math.round(targetDots * 0.42))
  const edgeSample = samplePoints(edges, edgeBudget, rng)
  const interiorBudget = Math.max(0, targetDots - edgeSample.length)
  const interiorSample = samplePoints(interior, Math.min(interior.length, interiorBudget), rng)
  return [...edgeSample, ...interiorSample]
}

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
]

function quantize4(value: number): number {
  if (value < 64) return 0
  if (value < 128) return 1
  if (value < 192) return 2
  return 3
}

function buildShadedMaskGray(mask: Uint8Array, size: number): Float32Array {
  const gray = new Float32Array(size * size)
  const radius = Math.max(1, Math.round(size / 64))
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x
      if ((mask[idx] ?? 0) === 0) continue
      let nearEdge = false
      let midEdge = false
      for (let d = 1; d <= radius && !nearEdge; d++) {
        if (
          x - d < 0 ||
          x + d >= size ||
          y - d < 0 ||
          y + d >= size ||
          (mask[y * size + (x - d)] ?? 0) === 0 ||
          (mask[y * size + (x + d)] ?? 0) === 0 ||
          (mask[(y - d) * size + x] ?? 0) === 0 ||
          (mask[(y + d) * size + x] ?? 0) === 0
        ) {
          nearEdge = true
        }
      }
      if (!nearEdge) {
        const d2 = radius * 2 + 1
        if (
          x - d2 < 0 ||
          x + d2 >= size ||
          y - d2 < 0 ||
          y + d2 >= size ||
          (mask[y * size + (x - d2)] ?? 0) === 0 ||
          (mask[y * size + (x + d2)] ?? 0) === 0 ||
          (mask[(y - d2) * size + x] ?? 0) === 0 ||
          (mask[(y + d2) * size + x] ?? 0) === 0
        ) {
          midEdge = true
        }
      }
      gray[idx] = nearEdge ? 238 : midEdge ? 172 : 112
    }
  }
  return gray
}

export function buildHdPortraitPreset(
  presetId: HdPortraitPresetId,
  size: PortraitSize,
  algorithm: DitherPortrait['algorithm'] = 'floyd-steinberg',
): DitherPortrait {
  const mask = getMorphLogoMask(presetId, size)

  if (algorithm !== 'floyd-steinberg') {
    const gray = buildShadedMaskGray(mask, size)
    const tones = new Uint8Array(size * size)
    if (algorithm === 'posterize') {
      for (let i = 0; i < tones.length; i++) {
        tones[i] = (mask[i] ?? 0) === 0 ? 0 : quantize4(gray[i] ?? 0)
      }
    } else if (algorithm === 'bayer') {
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const idx = y * size + x
          if ((mask[idx] ?? 0) === 0) continue
          const threshold = ((BAYER_4X4[y % 4]?.[x % 4] ?? 0) / 16 - 0.5) * 68
          tones[idx] = Math.max(
            1,
            quantize4(Math.max(0, Math.min(255, (gray[idx] ?? 0) + threshold))),
          )
        }
      }
    } else {
      const work = new Float32Array(gray)
      const spread: Array<[number, number]> = [
        [1, 0],
        [2, 0],
        [-1, 1],
        [0, 1],
        [1, 1],
        [0, 2],
      ]
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const idx = y * size + x
          if ((mask[idx] ?? 0) === 0) continue
          const oldVal = Math.max(0, Math.min(255, work[idx] ?? 0))
          const q = quantize4(oldVal)
          tones[idx] = q
          const err = (oldVal - q * 85) / 8
          for (const [dx, dy] of spread) {
            const nx = x + dx
            const ny = y + dy
            if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
              const nIdx = ny * size + nx
              if ((mask[nIdx] ?? 0) > 0) {
                work[nIdx] = (work[nIdx] ?? 0) + err
              }
            }
          }
        }
      }
    }
    return {
      size,
      bitDepth: '2bit',
      algorithm,
      packedBits: pack2Bit(tones),
    }
  }

  if (size < 64) {
    return {
      size,
      bitDepth: '1bit',
      algorithm: 'floyd-steinberg',
      packedBits: pack1Bit(mask),
    }
  }

  const totalLit = mask.reduce((acc, v) => acc + (v > 0 ? 1 : 0), 0)
  const targetDots = Math.min(
    totalLit,
    Math.max(420, Math.round((size / 256) * (size / 256) * 2800 + totalLit * 0.14)),
  )
  const cloud = samplePointillistCloud(mask, size, targetDots, mulberry32(314159))
  const out = new Uint8Array(size * size)
  for (const [x, y] of cloud) {
    out[y * size + x] = 1
  }
  return {
    size,
    bitDepth: '1bit',
    algorithm: 'floyd-steinberg',
    packedBits: pack1Bit(out),
  }
}

export function getMorphLogoMask(logoId: MorphLogoId, size = 256): Uint8Array {
  if (logoId === 'linux') {
    const tux256 = unpack1Bit(LINUX_TUX_256_B64, 256 * 256)
    return resampleBinaryMask(tux256, 256, size)
  }

  const out = new Uint8Array(size * size)
  const inv = size > 1 ? 1 / (size - 1) : 1

  for (let py = 0; py < size; py++) {
    const v = py * inv
    for (let px = 0; px < size; px++) {
      const u = px * inv
      const cx = u - 0.5
      let on = false

      switch (logoId) {
        case 'kubernetes': {
          const r = Math.hypot(cx, v - 0.5)
          const ang = Math.atan2(v - 0.5, cx)
          const outerRing = Math.abs(r - 0.32) < 0.044
          const innerRing = Math.abs(r - 0.115) < 0.03
          const centerDot = r < 0.042
          const spokePhase = (ang + Math.PI / 2 + Math.PI * 2) % ((Math.PI * 2) / 7)
          const distFromSpoke = Math.min(spokePhase, (Math.PI * 2) / 7 - spokePhase) * r
          const spoke = r > 0.09 && r < 0.44 && distFromSpoke < 0.025
          const handleKnob = r >= 0.4 && r <= 0.46 && distFromSpoke < 0.038
          on = outerRing || innerRing || centerDot || spoke || handleKnob
          break
        }

        case 'docker': {
          const hull = sdEllipse(u, v, 0.44, 0.56, 0.32, 0.23)
          const inHull = hull < 0 && v >= 0.54
          const tailStem = sdSegment(u, v, 0.72, 0.6, 0.85, 0.52) < 0.04
          const tailUpper = sdEllipse(u, v, 0.835, 0.445, 0.033, 0.068) < 0
          const tailSide = sdEllipse(u, v, 0.905, 0.505, 0.056, 0.028) < 0
          on = inHull || tailStem || tailUpper || tailSide

          const drawBox = (x0: number, y0: number) =>
            u >= x0 && u <= x0 + 0.08 && v >= y0 && v <= y0 + 0.075

          for (const bx of [0.16, 0.26, 0.36, 0.46, 0.56]) {
            if (drawBox(bx, 0.44)) on = true
          }
          for (const bx of [0.26, 0.36, 0.46]) {
            if (drawBox(bx, 0.34)) on = true
          }
          if (drawBox(0.36, 0.24)) on = true

          if (Math.hypot(u - 0.24, v - 0.63) < 0.024) on = false
          if (sdSegment(u, v, 0.14, 0.695, 0.27, 0.69) < 0.01) on = false
          break
        }

        case 'github': {
          const head = sdEllipse(u, v, 0.5, 0.46, 0.29, 0.23)
          const earL = sdEllipse(u, v, 0.28, 0.25, 0.08, 0.11)
          const earR = sdEllipse(u, v, 0.72, 0.25, 0.08, 0.11)
          const body = sdEllipse(u, v, 0.5, 0.8, 0.18, 0.18)
          const tail = sdSegment(u, v, 0.34, 0.82, 0.18, 0.74)
          on = head < 0 || earL < 0 || earR < 0 || (body < 0 && v < 0.91) || tail < 0.035
          if (sdEllipse(u, v, 0.5, 0.5, 0.21, 0.12) < 0) on = false
          if (
            sdEllipse(u, v, 0.42, 0.5, 0.036, 0.048) < 0 ||
            sdEllipse(u, v, 0.58, 0.5, 0.036, 0.048) < 0
          ) {
            on = true
          }
          break
        }

        case 'rust': {
          const r = Math.hypot(cx, v - 0.5)
          const ang = Math.atan2(v - 0.5, cx)
          const tooth = Math.cos(ang * 24) > 0.3
          const gearOuter = r <= (tooth ? 0.44 : 0.39) && r >= 0.3
          const stem = Math.abs(u - 0.39) < 0.045 && v >= 0.34 && v <= 0.68
          const topBar = v >= 0.34 && v <= 0.41 && u >= 0.35 && u <= 0.61
          const midBar = v >= 0.49 && v <= 0.56 && u >= 0.35 && u <= 0.61
          const curve = sdEllipse(u, v, 0.57, 0.45, 0.095, 0.105)
          const leg = sdSegment(u, v, 0.52, 0.54, 0.65, 0.67)
          on =
            gearOuter ||
            stem ||
            topBar ||
            midBar ||
            (Math.abs(curve) < 0.32 && u > 0.52) ||
            leg < 0.04
          break
        }

        case 'terraform': {
          const block = (x0: number, y0: number, skew: number) =>
            u >= x0 &&
            u <= x0 + 0.19 &&
            v >= y0 + (u - x0) * skew &&
            v <= y0 + 0.24 + (u - x0) * skew
          on =
            block(0.18, 0.14, 0.55) ||
            block(0.41, 0.27, 0.55) ||
            block(0.41, 0.56, 0.55) ||
            (u >= 0.64 &&
              u <= 0.83 &&
              v >= 0.38 - (u - 0.64) * 0.55 &&
              v <= 0.62 - (u - 0.64) * 0.55)
          break
        }

        case 'python': {
          const topBox = u >= 0.32 && u <= 0.68 && v >= 0.16 && v <= 0.44
          const leftArm = u >= 0.16 && u <= 0.52 && v >= 0.34 && v <= 0.66
          const botBox = u >= 0.32 && u <= 0.68 && v >= 0.56 && v <= 0.84
          const rightArm = u >= 0.48 && u <= 0.84 && v >= 0.34 && v <= 0.66
          on = topBox || leftArm || botBox || rightArm
          if (Math.hypot(u - 0.42, v - 0.26) < 0.028) on = false
          if (Math.hypot(u - 0.58, v - 0.74) < 0.028) on = false
          if (sdSegment(u, v, 0.29, 0.5, 0.71, 0.5) < 0.02) on = false
          break
        }

        case 'react': {
          const d0 = Math.hypot(cx, v - 0.5)
          const orbit = (theta: number) => {
            const rx = cx * Math.cos(theta) + (v - 0.5) * Math.sin(theta)
            const ry = -cx * Math.sin(theta) + (v - 0.5) * Math.cos(theta)
            return Math.abs(Math.hypot(rx / 0.41, ry / 0.155) - 1) < 0.13
          }
          on = d0 < 0.072 || orbit(0) || orbit(Math.PI / 3) || orbit(-Math.PI / 3)
          break
        }
      }

      if (on) out[py * size + px] = 1
    }
  }

  return out
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function extractLitPoints(tones: Uint8Array, size: number): Array<[number, number]> {
  const pts: Array<[number, number]> = []
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if ((tones[y * size + x] ?? 0) > 0) {
        pts.push([x, y])
      }
    }
  }
  return pts
}

function samplePoints(
  points: Array<[number, number]>,
  count: number,
  rng: () => number,
): Array<[number, number]> {
  if (points.length === 0) return []
  const out: Array<[number, number]> = []
  if (points.length <= count) {
    for (let i = 0; i < count; i++) {
      const p = points[Math.floor(rng() * points.length)]
      if (p) out.push(p)
    }
    return out
  }
  const picked = new Set<number>()
  let guard = 0
  while (picked.size < count && guard < count * 8) {
    picked.add(Math.floor(rng() * points.length))
    guard += 1
  }
  for (const idx of picked) {
    const p = points[idx]
    if (p) out.push(p)
  }
  while (out.length < count) {
    const p = points[Math.floor(rng() * points.length)]
    if (p) out.push(p)
  }
  return out
}

export function matchParticlePoints(
  source: Array<[number, number]>,
  target: Array<[number, number]>,
): Array<[number, number]> {
  const n = Math.min(source.length, target.length)
  if (n === 0) return []
  const sortOrder = (arr: Array<[number, number]>) =>
    arr
      .slice(0, n)
      .map((p, idx) => ({ p, idx }))
      .sort((a, b) => a.p[1] - b.p[1] || a.p[0] - b.p[0])

  const srcSorted = sortOrder(source)
  const tgtSorted = sortOrder(target)
  const result: Array<[number, number]> = new Array(n)
  for (let i = 0; i < n; i++) {
    const s = srcSorted[i]
    const t = tgtSorted[i]
    if (s && t) result[s.idx] = t.p
  }
  return result
}

export function buildHorizontalRunsPath(points: Array<[number, number]>): string {
  if (points.length === 0) return ''
  const sorted = [...points].sort((a, b) => a[1] - b[1] || a[0] - b[0])
  const chunks: string[] = []
  let i = 0
  while (i < sorted.length) {
    const start = sorted[i]
    if (!start) break
    const [x0, y] = start
    let x1 = x0
    i += 1
    while (i < sorted.length) {
      const next = sorted[i]
      if (!next || next[1] !== y || next[0] > x1 + 1) break
      x1 = next[0]
      i += 1
    }
    chunks.push(`M${x0} ${y}h${x1 - x0 + 1}`)
  }
  return chunks.join('')
}

export function buildStippleDotsPath(points: Array<[number, number]>): string {
  if (points.length === 0) return ''
  const sorted = [...points].sort((a, b) => a[1] - b[1] || a[0] - b[0])
  return sorted.map(([x, y]) => `M${x} ${y}h1`).join('')
}

function fmt(n: number): string {
  return Number(n.toFixed(1)).toString()
}

export interface PortraitVisualResult {
  markup: string
  css: string
  pointCount: number
  activeLogos: string[]
}

export function renderPortraitVisual(options: {
  portrait: DitherPortrait
  idBase: string
  x: number
  y: number
  displaySize: number
  tokens: ThemeModeTokens
  anim: boolean
}): PortraitVisualResult {
  const { portrait, idBase, x, y, displaySize, tokens, anim } = options
  const pSize = portrait.size
  const tones = decodePortraitTones(portrait)
  const is1Bit = portrait.bitDepth === '1bit' || portrait.algorithm === 'floyd-steinberg'
  const isRetroPixel = pSize <= 32
  const canvasRes = 256
  const outScale = Number((displaySize / canvasRes).toFixed(4))
  const scaleTransform =
    displaySize === canvasRes ? `translate(${x}, ${y})` : `translate(${x}, ${y}) scale(${outScale})`
  const retroScale = Number((displaySize / pSize).toFixed(4))
  const dotColor = tokens.accent

  const projectToCanvas = (pts: Array<[number, number]>): Array<[number, number]> => {
    if (pSize === canvasRes) return pts
    const factor = canvasRes / pSize
    const seen = new Set<number>()
    const mapped: Array<[number, number]> = []
    for (const [px, py] of pts) {
      const nx = Math.min(canvasRes - 1, Math.round(px * factor))
      const ny = Math.min(canvasRes - 1, Math.round(py * factor))
      const key = ny * canvasRes + nx
      if (!seen.has(key)) {
        seen.add(key)
        mapped.push([nx, ny])
      }
    }
    return mapped
  }

  const allLitRaw = extractLitPoints(tones, pSize)
  const allLitCanvas = isRetroPixel ? allLitRaw : projectToCanvas(allLitRaw)
  const seed = portrait.morphSeed ?? 314159
  const rng = mulberry32(seed)

  const requestedLogos: Array<{ label: string; mask: Uint8Array }> = []
  for (const id of portrait.morphLogos ?? []) {
    requestedLogos.push({ label: id, mask: getMorphLogoMask(id, canvasRes) })
  }
  if (portrait.morphShuffle && requestedLogos.length > 1) {
    for (let i = requestedLogos.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1))
      const a = requestedLogos[i]
      const b = requestedLogos[j]
      if (a && b) {
        requestedLogos[i] = b
        requestedLogos[j] = a
      }
    }
  }
  if (portrait.customMorphLogo) {
    const rawCustom = unpack1Bit(portrait.customMorphLogo.packedBits, 128 * 128)
    requestedLogos.push({
      label: portrait.customMorphLogo.name,
      mask: resampleBinaryMask(rawCustom, 128, canvasRes),
    })
  }

  const activeLogos = requestedLogos.map((l) => l.label)
  const canMorph = anim && requestedLogos.length > 0 && allLitCanvas.length > 0

  if (!canMorph) {
    if (is1Bit) {
      const markup = isRetroPixel
        ? `<g transform="translate(${x}, ${y}) scale(${retroScale})"><path d="${buildHorizontalRunsPath(allLitRaw)}" fill="none" stroke="${dotColor}" stroke-width="1" shape-rendering="crispEdges"/></g>`
        : `<g transform="${scaleTransform}"><path d="${buildStippleDotsPath(allLitCanvas)}" fill="none" stroke="${dotColor}" stroke-width="1" shape-rendering="crispEdges"/></g>`
      return {
        pointCount: allLitRaw.length,
        activeLogos,
        css: '',
        markup,
      }
    }
    const ramp: [string, string, string] = [tokens.border, tokens.accentSecondary, tokens.accent]
    const buckets: Array<Array<[number, number]>> = [[], [], []]
    for (let py = 0; py < pSize; py++) {
      for (let px = 0; px < pSize; px++) {
        const tone = tones[py * pSize + px] ?? 0
        if (tone >= 1 && tone <= 3) buckets[tone - 1]?.push([px, py])
      }
    }
    const paths = buckets
      .map((pts, idx) => {
        if (pts.length === 0) return ''
        const d = isRetroPixel
          ? buildHorizontalRunsPath(pts)
          : buildStippleDotsPath(projectToCanvas(pts))
        return `<path d="${d}" fill="none" stroke="${ramp[idx]}" stroke-width="1" shape-rendering="crispEdges"/>`
      })
      .join('')
    const transform = isRetroPixel ? `translate(${x}, ${y}) scale(${retroScale})` : scaleTransform
    return {
      pointCount: allLitRaw.length,
      activeLogos,
      css: '',
      markup: `<g transform="${transform}">${paths}</g>`,
    }
  }

  const PORTRAIT_HOLD = 3.2
  const TRANSITION = 1.3
  const LOGO_HOLD = 3.6
  const TRAVELLERS = Math.min(260, allLitCanvas.length)
  const HOLD_DOTS = 2600

  const times: number[] = [0, PORTRAIT_HOLD]
  for (let i = 0; i < requestedLogos.length; i++) {
    const prev = times[times.length - 1] ?? 0
    times.push(prev + TRANSITION)
    times.push(prev + TRANSITION + LOGO_HOLD)
  }
  const lastTime = times[times.length - 1] ?? 0
  times.push(lastTime + TRANSITION)
  const totalSec = times[times.length - 1] ?? 10
  const pct = (t: number) => `${((t / totalSec) * 100).toFixed(2)}%`

  const srcSample = isRetroPixel
    ? samplePoints(allLitRaw, TRAVELLERS, rng).map(([px, py]): [number, number] => [
        (px * canvasRes) / pSize,
        (py * canvasRes) / pSize,
      ])
    : samplePoints(allLitCanvas, TRAVELLERS, rng)
  const stageFrames: Array<Array<[number, number]>> = [srcSample]
  const holdClouds: string[] = []
  let current = srcSample

  for (const logo of requestedLogos) {
    const cloud = samplePointillistCloud(logo.mask, canvasRes, HOLD_DOTS, rng)
    const tgtSample = samplePoints(cloud, TRAVELLERS, rng)
    current = matchParticlePoints(current, tgtSample)
    stageFrames.push(current)
    holdClouds.push(buildStippleDotsPath(cloud))
  }

  // Build shared CSS @keyframes for portrait bands, traveller dots, and logo clouds.
  const t0 = pct(times[0] ?? 0)
  const t1 = pct(times[1] ?? PORTRAIT_HOLD)
  const t2 = pct(times[2] ?? PORTRAIT_HOLD + TRANSITION)
  const tLastStart = pct(times[times.length - 2] ?? totalSec - TRANSITION)
  const tEnd = '100%'

  const bandCss = `@keyframes ${idBase}-pb { 0%, ${t1} { opacity: 0.96; } ${t2}, ${tLastStart} { opacity: 0; } ${tEnd} { opacity: 0.96; } }
.${idBase}-pb { animation: ${idBase}-pb ${totalSec.toFixed(1)}s ease-in-out infinite; }`

  const trStops: string[] = []
  trStops.push(`0%, ${t1} { transform: translate(var(--x0), var(--y0)); opacity: 0; }`)
  for (let i = 0; i < requestedLogos.length; i++) {
    const arrive = pct(times[2 + i * 2] ?? 0)
    const depart = pct(times[3 + i * 2] ?? 0)
    trStops.push(
      `${arrive}, ${depart} { transform: translate(var(--x${i + 1}), var(--y${i + 1})); opacity: 1; }`,
    )
  }
  trStops.push(`${tEnd} { transform: translate(var(--x0), var(--y0)); opacity: 0; }`)

  const trCss = `@keyframes ${idBase}-tr { ${trStops.join(' ')} }
.${idBase}-tr { animation: ${idBase}-tr ${totalSec.toFixed(1)}s ease-in-out infinite; }`

  const cloudCssParts: string[] = []
  for (let i = 0; i < requestedLogos.length; i++) {
    const fadeStart = pct((times[2 + i * 2] ?? 0) - 0.15)
    const arrive = pct(times[2 + i * 2] ?? 0)
    const depart = pct(times[3 + i * 2] ?? 0)
    const fadeEnd = pct((times[3 + i * 2] ?? 0) + 0.35)
    cloudCssParts.push(
      `@keyframes ${idBase}-l${i} { ${t0}, ${fadeStart} { opacity: 0; } ${arrive}, ${depart} { opacity: 0.92; } ${fadeEnd}, ${tEnd} { opacity: 0; } }
.${idBase}-l${i} { opacity: 0; animation: ${idBase}-l${i} ${totalSec.toFixed(1)}s ease-in-out infinite; }`,
    )
  }

  const bandBuckets: Array<Array<[number, number]>> = Array.from({ length: 12 }, () => [])
  for (const p of isRetroPixel ? allLitRaw : allLitCanvas) {
    bandBuckets[Math.floor(rng() * 12)]?.push(p)
  }
  const portraitBands = bandBuckets
    .map((pts, idx) => {
      if (pts.length === 0) return ''
      const d = isRetroPixel ? buildHorizontalRunsPath(pts) : buildStippleDotsPath(pts)
      return `<path class="${idBase}-pb" style="animation-delay:${(idx * 0.03).toFixed(2)}s" d="${d}" fill="none" stroke="${dotColor}" stroke-width="1" shape-rendering="crispEdges"/>`
    })
    .join('')

  const travellersMarkup = srcSample
    .map((_, i) => {
      const vars: string[] = []
      for (let s = 0; s < stageFrames.length; s++) {
        const pt = stageFrames[s]?.[i] ?? [0, 0]
        vars.push(`--x${s}:${fmt(pt[0])}px;--y${s}:${fmt(pt[1])}px`)
      }
      return `<rect x="-0.55" y="-0.55" width="1.15" height="1.15" fill="${dotColor}" class="${idBase}-tr" style="${vars.join(';')}"/>`
    })
    .join('')

  const cloudsMarkup = holdClouds
    .map(
      (d, i) =>
        `<path class="${idBase}-l${i}" d="${d}" fill="none" stroke="${dotColor}" stroke-width="1" shape-rendering="crispEdges"/>`,
    )
    .join('')

  const portraitTransform = isRetroPixel
    ? `translate(${x}, ${y}) scale(${retroScale})`
    : scaleTransform
  const markup = `<g transform="${portraitTransform}">${portraitBands}</g>
  <g transform="${scaleTransform}">${travellersMarkup}${cloudsMarkup}</g>`

  return {
    pointCount: allLitRaw.length,
    activeLogos,
    css: [bandCss, trCss, ...cloudCssParts].join('\n'),
    markup,
  }
}
