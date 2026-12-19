import { describe, it, expect } from 'vitest'
import { projects } from '@/lib/data/projects'

const shipped = projects.filter((p) => !p.comingSoon)

describe('projects match the Dec 2026 CV', () => {
  it('features Balerejo, Zenith, BChecker, Blink in that order', () => {
    expect(shipped.map((p) => p.slug)).toEqual(['desa-balerejo', 'zenith', 'bchecker', 'blink'])
  })
  it('keeps ZenSpace and JKT48 Vault as building-now', () => {
    expect(projects.filter((p) => p.comingSoon).map((p) => p.slug)).toEqual(['zenspace', 'jkt48-vault'])
  })
  it('drops the projects the CV dropped', () => {
    const slugs = projects.map((p) => p.slug)
    expect(slugs).not.toContain('pcb-custom-malang')
    expect(slugs).not.toContain('bootstrap-portfolio')
  })
  it('every shipped project has a detail page worth opening', () => {
    for (const p of shipped) {
      expect(p.slug, p.title).toBeTruthy()
      expect(p.problem, p.title).toBeTruthy()
      expect(p.solution, p.title).toBeTruthy()
      expect(p.learnings, p.title).toBeTruthy()
      expect(p.link || p.repo, p.title).toBeTruthy()
    }
  })
  it('does not claim authorship of the Balerejo repo and states the role', () => {
    const b = projects.find((p) => p.slug === 'desa-balerejo')!
    expect(b.repo).toBeUndefined()
    expect(b.link).toBe('https://balerejo.com')
    expect(`${b.desc} ${b.solution}`).toMatch(/project manager/i)
    expect(b.solution).toMatch(/teammate.*devops/i)
  })
})

describe('project cards say what they link to', () => {
  it('no card offers a GitHub releases page as a "live" link', () => {
    for (const p of projects) expect(p.link ?? '', p.title).not.toMatch(/\/releases/)
  })
  it('tech chips are technologies, not architecture notes', () => {
    for (const p of projects) expect(p.techStack ?? [], p.title).not.toContain('Monorepo')
  })
})

describe('project claims stay defensible', () => {
  it('makes no unverifiable "first project" claims', () => {
    for (const p of projects) expect(p.learnings ?? '', p.title).not.toMatch(/\bfirst project\b/i)
  })
})
