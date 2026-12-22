export type ThemeMode = 'dark' | 'light'

export const FONT_MONO =
  "'JetBrains Mono', 'Cascadia Code', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"

export const FONT_SANS =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif"

export function escapeXml(value: unknown): string {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

function slugPart(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function defsId(blockId: string, mode: ThemeMode, localName: string): string {
  return ['gps', slugPart(blockId) || 'block', mode, slugPart(localName) || 'id'].join('-')
}

export function sanitizeUrl(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(trimmed)) return trimmed
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString()
    }
    return null
  } catch {
    return null
  }
}

export function truncateText(text: string, maxChars: number): string {
  const clean = text.trim().replace(/\s+/g, ' ')
  if (clean.length <= maxChars) return clean
  if (maxChars <= 1) return '…'
  return `${clean.slice(0, maxChars - 1).trimEnd()}…`
}

export function wrapLines(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const clean = text.trim().replace(/\s+/g, ' ')
  if (!clean || maxLines <= 0) return []

  const words = clean.split(' ')
  const lines: string[] = []
  let current = ''

  for (let i = 0; i < words.length; i++) {
    const word = words[i] ?? ''
    const next = current ? `${current} ${word}` : word

    if (next.length <= maxCharsPerLine) {
      current = next
      continue
    }

    if (lines.length === maxLines - 1) {
      const remaining = [current, ...words.slice(i)].filter(Boolean).join(' ')
      lines.push(truncateText(remaining, maxCharsPerLine))
      return lines
    }

    if (current) {
      lines.push(current)
      current = word.length > maxCharsPerLine ? truncateText(word, maxCharsPerLine) : word
    } else {
      lines.push(truncateText(word, maxCharsPerLine))
      current = ''
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current)
  }

  return lines
}

export function formatCompactNumber(num: number): string {
  const value = Number.isFinite(num) ? Math.max(0, num) : 0
  if (value >= 1_000_000) {
    const formatted = (value / 1_000_000).toFixed(1).replace(/\.0$/, '')
    return `${formatted}M`
  }
  if (value >= 1_000) {
    const formatted = (value / 1_000).toFixed(1).replace(/\.0$/, '')
    return `${formatted}k`
  }
  return String(Math.round(value))
}

export function reducedMotionCss(enabled: boolean): string {
  if (!enabled) return ''
  return '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.001ms !important; animation-iteration-count: 1 !important; transition-duration: 0.001ms !important; } }'
}

export interface SvgDocOptions {
  width: number
  height: number
  title?: string
  defs?: string
  style?: string
  body: string
}

export function svgDoc({ width, height, title, defs, style, body }: SvgDocOptions): string {
  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" fill="none">`,
  ]
  if (title) {
    parts.push(`  <title>${escapeXml(title)}</title>`)
  }
  if (defs?.trim()) {
    parts.push(`  <defs>\n${defs.trim()}\n  </defs>`)
  }
  if (style?.trim()) {
    parts.push(`  <style>\n${style.trim()}\n  </style>`)
  }
  parts.push(body.trim())
  parts.push('</svg>')
  return `${parts.join('\n')}\n`
}
