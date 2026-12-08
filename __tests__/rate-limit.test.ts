// @vitest-environment node
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { checkRateLimit, getClientIp, resetRateLimit } from '@/lib/rateLimit'

const CFG = { limit: 3, windowMs: 1000 }

describe('checkRateLimit', () => {
  beforeEach(() => {
    resetRateLimit()
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'))
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('allows up to the limit then blocks', () => {
    for (let i = 0; i < 3; i++) expect(checkRateLimit('a', CFG).allowed).toBe(true)
    const blocked = checkRateLimit('a', CFG)
    expect(blocked.allowed).toBe(false)
    expect(blocked.retryAfterSeconds).toBe(1)
  })

  it('reports how long until the oldest hit expires', () => {
    const cfg = { limit: 1, windowMs: 60_000 }
    checkRateLimit('a', cfg)
    vi.setSystemTime(Date.now() + 20_000)
    expect(checkRateLimit('a', cfg).retryAfterSeconds).toBe(40)
  })

  it('slides: old hits fall out of the window one by one', () => {
    checkRateLimit('a', CFG) // t=0
    vi.setSystemTime(Date.now() + 600)
    checkRateLimit('a', CFG) // t=600
    checkRateLimit('a', CFG) // t=600
    expect(checkRateLimit('a', CFG).allowed).toBe(false)

    vi.setSystemTime(Date.now() + 500) // t=1100: the t=0 hit expired, two remain
    expect(checkRateLimit('a', CFG).allowed).toBe(true)
    expect(checkRateLimit('a', CFG).allowed).toBe(false)
  })

  it('keeps keys independent', () => {
    for (let i = 0; i < 3; i++) checkRateLimit('a', CFG)
    expect(checkRateLimit('a', CFG).allowed).toBe(false)
    expect(checkRateLimit('b', CFG).allowed).toBe(true)
  })

  it('stays bounded when flooded with distinct keys', () => {
    for (let i = 0; i < 5000; i++) checkRateLimit(`ip-${i}`, CFG)
    // The oldest keys were evicted, so the very first IP gets a fresh bucket.
    expect(checkRateLimit('ip-0', CFG).allowed).toBe(true)
    // ...and the limiter still works for recent keys.
    for (let i = 0; i < 2; i++) checkRateLimit('ip-4999', CFG)
    expect(checkRateLimit('ip-4999', CFG).allowed).toBe(false)
  })
})

describe('getClientIp', () => {
  const req = (h: Record<string, string>) => new Request('http://x.test', { headers: h })

  it('prefers x-real-ip', () => {
    expect(getClientIp(req({ 'x-real-ip': '1.1.1.1', 'x-forwarded-for': '2.2.2.2' }))).toBe('1.1.1.1')
  })
  it('uses the first x-forwarded-for entry', () => {
    expect(getClientIp(req({ 'x-forwarded-for': ' 2.2.2.2 , 3.3.3.3' }))).toBe('2.2.2.2')
  })
  it('falls back to a shared bucket', () => {
    expect(getClientIp(req({}))).toBe('unknown')
  })
})
