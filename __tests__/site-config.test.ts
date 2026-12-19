import { describe, it, expect } from 'vitest'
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
