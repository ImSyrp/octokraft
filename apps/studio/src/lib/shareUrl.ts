import { type ProfileConfig, parseProfileConfig } from '@gps/core'
import { deflateSync, inflateSync, strFromU8, strToU8 } from 'fflate'

const MAX_COMPRESSED_CHARS = 6000

function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i] ?? 0)
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(encoded: string): Uint8Array {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/')
  const padLen = (4 - (padded.length % 4)) % 4
  const binary = atob(padded + '='.repeat(padLen))
  const out = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i)
  }
  return out
}

function compressConfig(config: ProfileConfig): string {
  const bytes = strToU8(JSON.stringify(config))
  const compressed = deflateSync(bytes, { level: 9 })
  return toBase64Url(compressed)
}

export function encodeShareConfig(config: ProfileConfig): {
  hash: string
  strippedPortrait: boolean
} {
  const full = compressConfig(config)
  if (full.length <= MAX_COMPRESSED_CHARS) {
    return { hash: `#c=${full}`, strippedPortrait: false }
  }

  let strippedPortrait = false
  const trimmed: ProfileConfig = {
    ...config,
    blocks: config.blocks.map((block) => {
      if (
        block.type === 'hero' &&
        block.portrait?.packedBits &&
        block.portrait.packedBits.length > 4000
      ) {
        strippedPortrait = true
        return {
          ...block,
          portrait: undefined,
          visualMode: block.emblemId ? 'emblem' : 'auto',
          emblemId: block.emblemId ?? 'globe',
        }
      }
      return block
    }),
  }
  return { hash: `#c=${compressConfig(trimmed)}`, strippedPortrait }
}

export function decodeShareHash(hash: string): ProfileConfig | null {
  if (!hash.startsWith('#c=')) return null
  const payload = hash.slice(3).trim()
  if (!payload) return null
  try {
    const compressed = fromBase64Url(payload)
    const raw = strFromU8(inflateSync(compressed))
    return parseProfileConfig(JSON.parse(raw))
  } catch {
    return null
  }
}
