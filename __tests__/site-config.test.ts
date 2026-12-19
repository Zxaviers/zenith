import { describe, it, expect, vi } from 'vitest'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { siteConfig } from '@/lib/config/siteConfig'

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f)
    return statSync(p).isDirectory() ? sources(p) : /\.(ts|tsx)$/.test(f) ? [p] : []
  })
}

describe('site identity', () => {
  it('leads with frontend', () => {
    expect(siteConfig.role).toMatch(/^Frontend Developer/)
    expect(siteConfig.focus).toMatch(/^Frontend/)
  })
  it('shows level 22 from one source of truth', () => {
    expect(siteConfig.levelNumber).toBe(22)
    expect(siteConfig.level).toBe('Lv. 22 Explorer')
  })
  it('has no hard-coded stale level left in app, components or lib', () => {
    const offenders = ['app', 'components', 'lib']
      .flatMap(sources)
      .filter((f) => /Lv\. 2[01]\b/.test(readFileSync(f, 'utf8')))
    expect(offenders).toEqual([])
  })
})

describe('role cannot be overridden by a stale environment variable', () => {
  it('ignores NEXT_PUBLIC_SITE_ROLE (Vercel still has the old headline set)', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_ROLE', 'Web Enthusiast & IoT Embedded Explorer')
    vi.resetModules()
    const { siteConfig: fresh } = await import('@/lib/config/siteConfig')
    expect(fresh.role).toMatch(/^Frontend Developer/)
    vi.unstubAllEnvs()
  })
})

describe('social share card', () => {
  const og = readFileSync(join('app', 'opengraph-image.tsx'), 'utf8')
  it('uses the frontend-first tagline, not the old IoT one', () => {
    expect(og).toContain('FRONTEND DEVELOPER')
    expect(og).not.toMatch(/IOT TELEMETRY/)
    expect(og).not.toMatch(/ESP32 \/ IOT/)
  })
})
