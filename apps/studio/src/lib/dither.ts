import type { DitherPortrait } from '@gps/core'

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

export function ditherRgbaTo32x32(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  algorithm: DitherAlgorithm,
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
    for (let i = 0; i < size * size; i++) {
      out[i] = quantize4(gray[i] ?? 0)
    }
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

  // Atkinson error diffusion keeps retro portraits sharp without muddy midtones.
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

export async function fileToDitheredPortrait(
  file: File,
  algorithm: DitherAlgorithm,
  contrast: number,
): Promise<DitherPortrait> {
  const objectUrl = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('Could not decode image file.'))
      el.src = objectUrl
    })

    const canvas = document.createElement('canvas')
    canvas.width = 32
    canvas.height = 32
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      throw new Error('Canvas 2D context is unavailable.')
    }

    const side = Math.min(img.width, img.height)
    const sx = (img.width - side) / 2
    const sy = (img.height - side) / 2
    ctx.drawImage(img, sx, sy, side, side, 0, 0, 32, 32)
    const imageData = ctx.getImageData(0, 0, 32, 32)
    return {
      size: 32,
      algorithm,
      pixels: ditherRgbaTo32x32(imageData.data, 32, 32, algorithm, contrast),
    }
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

export interface PortraitPreset {
  id: string
  label: string
  portrait: DitherPortrait
}

function buildCityPopSunset(): string {
  return Array.from({ length: 32 }, (_, y) =>
    Array.from({ length: 32 }, (_, x) => {
      const dx = x - 15.5
      const dy = y - 13
      const dist = Math.hypot(dx, dy)
      const bayer = ((x & 1) * 2 + (y & 1) * 3) % 4
      if (y < 21 && dist < 8.5) {
        return y % 3 === 1 && y > 10 ? '2' : '3'
      }
      if (y < 20) {
        if ((x * 7 + y * 13) % 41 === 0) return '2'
        return y + bayer > 19 ? '1' : '0'
      }
      if (y === 20) return '2'
      const wave = Math.sin(x * 0.55 + y * 0.9)
      if (y >= 21 && y <= 24) {
        if (Math.abs(dx) < 8 - (y - 21) && (x + y) % 2 === 0) return '3'
        return wave > 0.35 ? '2' : '1'
      }
      const tower =
        (x >= 1 && x <= 4 && y >= 17) ||
        (x >= 6 && x <= 9 && y >= 19) ||
        (x >= 22 && x <= 25 && y >= 18) ||
        (x >= 27 && x <= 30 && y >= 15)
      if (tower && y >= 25) return '0'
      return (y + (x & 1)) % 3 === 0 ? '2' : '1'
    }).join(''),
  ).join('')
}

function buildSynthAvatar(): string {
  return Array.from({ length: 32 }, (_, y) =>
    Array.from({ length: 32 }, (_, x) => {
      const dx = x - 15.5
      const head = Math.hypot(dx, y - 13) < 6.8
      const shoulders = y >= 21 && Math.abs(dx) < 11 - Math.max(0, 23 - y) * 1.4
      const visor = y >= 11 && y <= 13 && Math.abs(dx) < 4.8
      const border = Math.hypot(dx, y - 15.5) > 13.8 && Math.hypot(dx, y - 15.5) < 15.2
      if (visor) return '3'
      if (head) return dx > 1 ? '2' : '1'
      if (shoulders) return (x + y) % 2 === 0 ? '2' : '1'
      if (border) return '2'
      return (x + y) % 7 === 0 ? '1' : '0'
    }).join(''),
  ).join('')
}

export const PRESET_PORTRAITS: PortraitPreset[] = [
  {
    id: 'sunset',
    label: 'City-Pop Sunset',
    portrait: { size: 32, algorithm: 'bayer', pixels: buildCityPopSunset() },
  },
  {
    id: 'avatar',
    label: 'Synth Avatar',
    portrait: { size: 32, algorithm: 'atkinson', pixels: buildSynthAvatar() },
  },
]
