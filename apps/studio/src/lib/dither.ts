import {
  buildHdPortraitPreset,
  type CustomMorphLogo,
  type DitherPortrait,
  floydSteinberg1Bit,
  type HdPortraitPresetId,
  type MorphLogoId,
  type PortraitSize,
  pack1Bit,
  pack2Bit,
} from '@gps/core'

export type DitherAlgorithm = DitherPortrait['algorithm']

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
]

function clamp255(n: number): number {
  return Math.max(0, Math.min(255, n))
}

function quantize4(value: number): number {
  if (value < 64) return 0
  if (value < 128) return 1
  if (value < 192) return 2
  return 3
}

function toneCenter(level: number): number {
  return level * 85
}

function autoContrastAndSharpen(src: Float32Array, size: number, contrast: number): Float32Array {
  const hist = new Uint32Array(256)
  for (let i = 0; i < src.length; i++) {
    hist[Math.round(clamp255(src[i] ?? 0))]! += 1
  }
  const cutoff = Math.max(1, Math.floor(src.length * 0.01))
  let lo = 0
  let sum = 0
  while (lo < 255 && sum < cutoff) {
    sum += hist[lo] ?? 0
    lo += 1
  }
  let hi = 255
  sum = 0
  while (hi > lo && sum < cutoff) {
    sum += hist[hi] ?? 0
    hi -= 1
  }
  const range = Math.max(1, hi - lo)
  const stretched = new Float32Array(src.length)
  for (let i = 0; i < src.length; i++) {
    const norm = (((src[i] ?? 0) - lo) / range) * 255
    stretched[i] = clamp255((norm - 127.5) * contrast + 127.5)
  }

  if (size < 32) return stretched

  // Mild 3x3 unsharp mask keeps facial features sharp in 1-bit stipple output.
  const out = new Float32Array(src.length)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x
      if (x === 0 || y === 0 || x === size - 1 || y === size - 1) {
        out[idx] = stretched[idx] ?? 0
        continue
      }
      const center = stretched[idx] ?? 0
      const avg =
        ((stretched[idx - 1] ?? 0) +
          (stretched[idx + 1] ?? 0) +
          (stretched[idx - size] ?? 0) +
          (stretched[idx + size] ?? 0)) /
        4
      out[idx] = clamp255(center + (center - avg) * 0.85)
    }
  }
  return out
}

export function ditherRgbaToPortrait(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  options: {
    size: PortraitSize
    algorithm: DitherAlgorithm
    contrast?: number
  },
): DitherPortrait {
  const { size, algorithm } = options
  const factor = Math.max(0.5, Math.min(2.2, options.contrast ?? 1.25))
  const raw = new Float32Array(size * size)

  for (let y = 0; y < size; y++) {
    const sy = Math.min(height - 1, Math.floor((y / size) * height))
    for (let x = 0; x < size; x++) {
      const sx = Math.min(width - 1, Math.floor((x / size) * width))
      const i = (sy * width + sx) * 4
      const r = rgba[i] ?? 0
      const g = rgba[i + 1] ?? 0
      const b = rgba[i + 2] ?? 0
      const a = (rgba[i + 3] ?? 255) / 255
      raw[y * size + x] = (0.299 * r + 0.587 * g + 0.114 * b) * a
    }
  }

  const gray = autoContrastAndSharpen(raw, size, factor)

  if (algorithm === 'floyd-steinberg') {
    const bits = floydSteinberg1Bit(gray, size, size)
    return {
      size,
      bitDepth: '1bit',
      algorithm: 'floyd-steinberg',
      packedBits: pack1Bit(bits),
    }
  }

  const tones = new Uint8Array(size * size)
  if (algorithm === 'posterize') {
    for (let i = 0; i < tones.length; i++) {
      tones[i] = quantize4(gray[i] ?? 0)
    }
  } else if (algorithm === 'bayer') {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const threshold = ((BAYER_4X4[y % 4]?.[x % 4] ?? 0) / 16 - 0.5) * 70
        tones[y * size + x] = quantize4(clamp255((gray[y * size + x] ?? 0) + threshold))
      }
    }
  } else {
    const work = new Float32Array(gray)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = y * size + x
        const oldVal = clamp255(work[idx] ?? 0)
        const q = quantize4(oldVal)
        tones[idx] = q
        const err = (oldVal - toneCenter(q)) / 8
        const spread: Array<[number, number]> = [
          [1, 0],
          [2, 0],
          [-1, 1],
          [0, 1],
          [1, 1],
          [0, 2],
        ]
        for (const [dx, dy] of spread) {
          const nx = x + dx
          const ny = y + dy
          if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
            const nIdx = ny * size + nx
            work[nIdx] = (work[nIdx] ?? 0) + err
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

export function ditherRgbaTo32x32(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  algorithm: Exclude<DitherAlgorithm, 'floyd-steinberg'>,
  contrast = 1.15,
): string {
  const size = 32
  const gray = new Float32Array(size * size)
  const factor = Math.max(0.5, Math.min(2.2, contrast))

  for (let y = 0; y < size; y++) {
    const sy = Math.min(height - 1, Math.floor((y / size) * height))
    for (let x = 0; x < size; x++) {
      const sx = Math.min(width - 1, Math.floor((x / size) * width))
      const i = (sy * width + sx) * 4
      const r = rgba[i] ?? 0
      const g = rgba[i + 1] ?? 0
      const b = rgba[i + 2] ?? 0
      const a = (rgba[i + 3] ?? 255) / 255
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) * a
      gray[y * size + x] = clamp255((lum - 127.5) * factor + 127.5)
    }
  }

  const out: number[] = new Array(size * size).fill(0)
  if (algorithm === 'posterize') {
    for (let i = 0; i < size * size; i++) out[i] = quantize4(gray[i] ?? 0)
    return out.join('')
  }
  if (algorithm === 'bayer') {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const threshold = ((BAYER_4X4[y % 4]?.[x % 4] ?? 0) / 16 - 0.5) * 70
        out[y * size + x] = quantize4(clamp255((gray[y * size + x] ?? 0) + threshold))
      }
    }
    return out.join('')
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x
      const oldVal = clamp255(gray[idx] ?? 0)
      const q = quantize4(oldVal)
      out[idx] = q
      const err = (oldVal - toneCenter(q)) / 8
      const spread: Array<[number, number]> = [
        [1, 0],
        [2, 0],
        [-1, 1],
        [0, 1],
        [1, 1],
        [0, 2],
      ]
      for (const [dx, dy] of spread) {
        const nx = x + dx
        const ny = y + dy
        if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
          const nIdx = ny * size + nx
          gray[nIdx] = (gray[nIdx] ?? 0) + err
        }
      }
    }
  }
  return out.join('')
}

function edgeConnected(mask: Uint8Array, width: number, height: number): Uint8Array {
  const connected = new Uint8Array(width * height)
  const queue = new Int32Array(width * height)
  let head = 0
  let tail = 0

  const push = (x: number, y: number) => {
    const idx = y * width + x
    if (mask[idx] === 1 && connected[idx] === 0) {
      connected[idx] = 1
      queue[tail++] = idx
    }
  }

  for (let x = 0; x < width; x++) {
    push(x, 0)
    push(x, height - 1)
  }
  for (let y = 0; y < height; y++) {
    push(0, y)
    push(width - 1, y)
  }

  while (head < tail) {
    const idx = queue[head++] ?? 0
    const x = idx % width
    const y = Math.floor(idx / width)
    if (x > 0) push(x - 1, y)
    if (x + 1 < width) push(x + 1, y)
    if (y > 0) push(x, y - 1)
    if (y + 1 < height) push(x, y + 1)
  }
  return connected
}

export function extractSilhouetteMask(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
): Uint8Array {
  const total = width * height
  let allOpaque = true
  for (let i = 0; i < total; i++) {
    if ((rgba[i * 4 + 3] ?? 255) < 250) {
      allOpaque = false
      break
    }
  }

  if (!allOpaque) {
    const out = new Uint8Array(total)
    for (let i = 0; i < total; i++) {
      out[i] = (rgba[i * 4 + 3] ?? 0) > 110 ? 1 : 0
    }
    return out
  }

  // Flood-fill only edge-connected light pixels so enclosed white details (like Tux's belly) stay intact.
  const lightMask = new Uint8Array(total)
  for (let i = 0; i < total; i++) {
    const r = rgba[i * 4] ?? 0
    const g = rgba[i * 4 + 1] ?? 0
    const b = rgba[i * 4 + 2] ?? 0
    const gray = 0.299 * r + 0.587 * g + 0.114 * b
    lightMask[i] = gray >= 220 ? 1 : 0
  }
  const background = edgeConnected(lightMask, width, height)
  const out = new Uint8Array(total)
  for (let i = 0; i < total; i++) {
    out[i] = background[i] === 1 ? 0 : 1
  }
  return out
}

async function decodeImageFile(file: File): Promise<HTMLImageElement> {
  const objectUrl = URL.createObjectURL(file)
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => {
        URL.revokeObjectURL(objectUrl)
        resolve(el)
      }
      el.onerror = () => {
        URL.revokeObjectURL(objectUrl)
        reject(new Error('Could not decode image file.'))
      }
      el.src = objectUrl
    })
  } catch (err) {
    URL.revokeObjectURL(objectUrl)
    throw err
  }
}

export async function fileToDitheredPortrait(
  file: File,
  options: {
    size: PortraitSize
    algorithm: DitherAlgorithm
    contrast: number
    cropMode?: 'portrait' | 'square'
    morphLogos?: MorphLogoId[]
    customMorphLogo?: CustomMorphLogo
    morphShuffle?: boolean
    morphSeed?: number
  },
): Promise<DitherPortrait> {
  const img = await decodeImageFile(file)
  const size = options.size
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context is unavailable.')

  ctx.fillStyle = '#000000'
  ctx.fillRect(0, 0, size, size)

  const minSide = Math.min(img.width, img.height)
  const cropSide = options.cropMode === 'portrait' ? Math.round(minSide * 0.68) : minSide
  const sx = (img.width - cropSide) / 2
  const sy =
    options.cropMode === 'portrait'
      ? Math.max(0, Math.round(img.height * 0.06))
      : (img.height - cropSide) / 2

  ctx.drawImage(img, sx, sy, cropSide, cropSide, 0, 0, size, size)
  const imageData = ctx.getImageData(0, 0, size, size)
  const base = ditherRgbaToPortrait(imageData.data, size, size, {
    size,
    algorithm: options.algorithm,
    contrast: options.contrast,
  })
  return {
    ...base,
    morphLogos: options.morphLogos,
    customMorphLogo: options.customMorphLogo,
    morphShuffle: options.morphShuffle,
    morphSeed: options.morphSeed,
  }
}

export async function fileToCustomMorphLogo(file: File): Promise<CustomMorphLogo> {
  const img = await decodeImageFile(file)
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context is unavailable.')

  const maxDraw = 104
  const scale = Math.min(maxDraw / img.width, maxDraw / img.height)
  const w = Math.max(1, Math.round(img.width * scale))
  const h = Math.max(1, Math.round(img.height * scale))
  const ox = Math.floor((128 - w) / 2)
  const oy = Math.floor((128 - h) / 2)
  ctx.drawImage(img, ox, oy, w, h)

  const imageData = ctx.getImageData(0, 0, 128, 128)
  const mask = extractSilhouetteMask(imageData.data, 128, 128)
  const cleanName = file.name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 20)

  return {
    name: cleanName || 'custom-logo',
    size: 128,
    packedBits: pack1Bit(mask),
  }
}

export interface PortraitPreset {
  id: HdPortraitPresetId
  label: string
  build: (size: PortraitSize, algorithm?: DitherAlgorithm) => DitherPortrait
}

export const PRESET_PORTRAITS: PortraitPreset[] = [
  {
    id: 'linux',
    label: 'Linux',
    build: (size, algo = 'floyd-steinberg') => buildHdPortraitPreset('linux', size, algo),
  },
  {
    id: 'kubernetes',
    label: 'K8s',
    build: (size, algo = 'floyd-steinberg') => buildHdPortraitPreset('kubernetes', size, algo),
  },
  {
    id: 'docker',
    label: 'Docker',
    build: (size, algo = 'floyd-steinberg') => buildHdPortraitPreset('docker', size, algo),
  },
  {
    id: 'github',
    label: 'GitHub',
    build: (size, algo = 'floyd-steinberg') => buildHdPortraitPreset('github', size, algo),
  },
  {
    id: 'rust',
    label: 'Rust',
    build: (size, algo = 'floyd-steinberg') => buildHdPortraitPreset('rust', size, algo),
  },
  {
    id: 'terraform',
    label: 'Terraform',
    build: (size, algo = 'floyd-steinberg') => buildHdPortraitPreset('terraform', size, algo),
  },
  {
    id: 'python',
    label: 'Python',
    build: (size, algo = 'floyd-steinberg') => buildHdPortraitPreset('python', size, algo),
  },
  {
    id: 'react',
    label: 'React',
    build: (size, algo = 'floyd-steinberg') => buildHdPortraitPreset('react', size, algo),
  },
]
