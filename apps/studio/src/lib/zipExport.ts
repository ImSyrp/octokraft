import { type GitHubMetricsSnapshot, type ProfileConfig, renderProfileBundle } from '@gps/core'
import { strToU8, zipSync } from 'fflate'

export function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export function buildProfileZip(config: ProfileConfig, metrics: GitHubMetricsSnapshot): Uint8Array {
  const bundle = renderProfileBundle(config, { metrics })
  const entries: Record<string, Uint8Array> = {}
  for (const [filePath, content] of Object.entries(bundle.files)) {
    entries[filePath] = strToU8(content)
  }
  return zipSync(entries, { level: 6 })
}

export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function downloadTextFile(content: string, filename: string, mime = 'text/plain'): void {
  triggerDownload(new Blob([content], { type: `${mime};charset=utf-8` }), filename)
}

export function downloadZipBytes(bytes: Uint8Array, filename: string): void {
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  triggerDownload(new Blob([copy], { type: 'application/zip' }), filename)
}
