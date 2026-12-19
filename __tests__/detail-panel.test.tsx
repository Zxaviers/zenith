import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { DetailPanel } from '@/components/sections/mission-log/DetailPanel'
import type { Project } from '@/lib/data/projects'

const base: Project = {
  slug: 'demo',
  title: 'Demo',
  desc: 'A demo project.',
  problem: 'p',
  solution: 's',
  learnings: 'l',
}

describe('DetailPanel', () => {
  it('links to the project page even when the project also has a repo', () => {
    render(<DetailPanel project={{ ...base, repo: 'https://github.com/example/demo' }} onClose={vi.fn()} />)
    const details = screen.getByRole('link', { name: /details/i })
    expect(details.getAttribute('href')).toBe('/projects/demo')
    expect(screen.getByRole('link', { name: /repo/i }).getAttribute('href')).toBe('https://github.com/example/demo')
  })

  it('links to the project page when there is no repo', () => {
    render(<DetailPanel project={base} onClose={vi.fn()} />)
    expect(screen.getByRole('link', { name: /details/i }).getAttribute('href')).toBe('/projects/demo')
  })

  it('has no Details link for a project without a slug', () => {
    render(<DetailPanel project={{ ...base, slug: undefined }} onClose={vi.fn()} />)
    expect(screen.queryByRole('link', { name: /details/i })).toBeNull()
  })
})
