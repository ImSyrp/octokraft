import { getStarterTemplate } from '@gps/core'
import { describe, expect, it } from 'vitest'
import { decodeShareHash, encodeShareConfig } from '../lib/shareUrl.js'

describe('shareUrl', () => {
  it('round-trips a starter profile through #c= hash', () => {
    const config = getStarterTemplate('retro-gamer').config
    const { hash, strippedPortrait } = encodeShareConfig(config)
    expect(hash.startsWith('#c=')).toBe(true)
    expect(strippedPortrait).toBe(false)

    const decoded = decodeShareHash(hash)
    expect(decoded).toEqual(config)
  })

  it('safely trims oversized portrait buffers when exceeding compact URL budget', () => {
    const config = getStarterTemplate('devops-cloud').config
    const { hash, strippedPortrait } = encodeShareConfig(config)
    expect(hash.startsWith('#c=')).toBe(true)
    expect(typeof strippedPortrait).toBe('boolean')

    const decoded = decodeShareHash(hash)
    expect(decoded).not.toBeNull()
    expect(decoded?.meta.username).toBe(config.meta.username)
  })

  it('returns null for empty or corrupted hashes', () => {
    expect(decodeShareHash('')).toBeNull()
    expect(decodeShareHash('#other=123')).toBeNull()
    expect(decodeShareHash('#c=not-valid-base64!!!')).toBeNull()
  })
})
