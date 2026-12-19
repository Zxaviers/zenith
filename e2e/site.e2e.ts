import { test, expect, type Page } from '@playwright/test'
import { devlogPosts } from '../lib/data/devlogPosts'
import { projects } from '../lib/data/projects'

/** Host the build is expected to advertise in canonical / og:url / sitemap. */
const SITE = (process.env.E2E_SITE_URL ?? 'https://www.zenithcode.my.id').replace(/\/+$/, '')

const ROUTES = [
  '/',
  '/devlog',
  '/arcade',
  '/style-guide',
  ...devlogPosts.map((p) => `/devlog/${p.slug}`),
  ...projects.filter((p) => !p.comingSoon).map((p) => `/projects/${p.slug}`),
]

/** Collect everything the browser would show as a red console error. */
function trackErrors(page: Page) {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`)
  })
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`))
  page.on('requestfailed', (req) => errors.push(`requestfailed: ${req.url()} ${req.failure()?.errorText}`))
  page.on('response', (res) => {
    if (res.status() >= 400) errors.push(`HTTP ${res.status()}: ${res.url()}`)
  })
  return errors
}

async function settle(page: Page) {
  await page.waitForLoadState('networkidle')
  // Past the 0.9s preloader, and long enough for hydration errors to be reported.
  await page.waitForTimeout(1500)
  // Trigger whileInView sections and lazy content.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 700) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 40))
    }
    window.scrollTo(0, 0)
  })
}

const strip = (u: string) => u.replace(/\/+$/, '')

test.describe('every page', () => {
  for (const route of ROUTES) {
    test(`${route}: no console errors, failed requests or HTTP errors`, async ({ page }) => {
      const errors = trackErrors(page)
      const res = await page.goto(route)
      expect(res?.status()).toBe(200)
      await settle(page)
      expect(errors, errors.join('\n')).toEqual([])
    })

    test(`${route}: single-suffix title, canonical and og:url`, async ({ page }) => {
      await page.goto(route)
      const title = await page.title()
      expect(title.length).toBeGreaterThan(0)
      expect(title.match(/\| Zenith/g)?.length ?? 0).toBeLessThanOrEqual(1)

      const expected = strip(`${SITE}${route === '/' ? '' : route}`)
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
      const ogUrl = await page.locator('meta[property="og:url"]').getAttribute('content')
      expect(strip(canonical ?? '')).toBe(expected)
      expect(strip(ogUrl ?? '')).toBe(expected)
    })
  }
})

test('devlog posts expose BlogPosting JSON-LD', async ({ page }) => {
  const post = devlogPosts[0]
  await page.goto(`/devlog/${post.slug}`)
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents()
  const graph = blocks.map((b) => JSON.parse(b)).flatMap((j) => j['@graph'] ?? [j])
  const article = graph.find((n) => n['@type'] === 'BlogPosting')
  expect(article?.headline).toBe(post.title)
  expect(strip(article?.url)).toBe(`${SITE}/devlog/${post.slug}`)
  expect(graph.some((n) => n['@type'] === 'BreadcrumbList')).toBe(true)
})

test('skip link is the first tab stop and moves focus to main content', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#main-content')).toBeFocused()
})

test.describe('crawler files', () => {
  test('sitemap lists every route on the canonical host', async ({ request }) => {
    const res = await request.get('/sitemap.xml')
    expect(res.status()).toBe(200)
    const locs = [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
    expect(locs.length).toBeGreaterThanOrEqual(ROUTES.length)
    for (const loc of locs) expect(loc.startsWith(SITE), loc).toBe(true)
    for (const route of ROUTES) expect(locs.map(strip)).toContain(strip(`${SITE}${route === '/' ? '' : route}`))
  })

  test('robots.txt points at the canonical sitemap', async ({ request }) => {
    const body = await (await request.get('/robots.txt')).text()
    expect(body).toContain(`Sitemap: ${SITE}/sitemap.xml`)
  })

  test('RSS feed has one item per devlog post', async ({ request }) => {
    const res = await request.get('/feed.xml')
    expect(res.status()).toBe(200)
    expect(res.headers()['content-type']).toContain('application/rss+xml')
    const xml = await res.text()
    expect((xml.match(/<item>/g) ?? []).length).toBe(devlogPosts.length)
  })

  test('the home page advertises the feed', async ({ page }) => {
    await page.goto('/')
    const href = await page.locator('link[rel="alternate"][type="application/rss+xml"]').getAttribute('href')
    expect(href).toContain('/feed.xml')
  })
})

test.describe('mobile layout (375px)', () => {
  test.use({ viewport: { width: 375, height: 812 } })

  for (const route of ROUTES) {
    test(`${route}: no horizontal scroll`, async ({ page }) => {
      await page.goto(route)
      await settle(page)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      expect(overflow).toBeLessThanOrEqual(0)
    })
  }
})

test.describe('retired project URLs', () => {
  for (const slug of ['pcb-custom-malang', 'bootstrap-portfolio']) {
    test(`/projects/${slug} permanently redirects to the Mission Log`, async ({ request }) => {
      const res = await request.get(`/projects/${slug}`, { maxRedirects: 0 })
      expect([301, 308]).toContain(res.status())
      expect(res.headers()['location']).toContain('/#mission-log')
    })
  }
})

test.describe('section order', () => {
  test('Mission Log comes before Mission Control', async ({ page }) => {
    await page.goto('/')
    const before = await page.evaluate(() => {
      const a = document.getElementById('mission-log')!
      const b = document.getElementById('mission-control')!
      return Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)
    })
    expect(before).toBe(true)
  })

  test('the Projects nav link and the hero button both land on the Mission Log', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: /^Projects/ }).first().click()
    await expect(page.locator('#mission-log')).toBeInViewport()
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.getByRole('link', { name: /Launch into Mission Log/ }).click()
    await expect(page.locator('#mission-log')).toBeInViewport()
  })
})

test.describe('home page metadata', () => {
  test('title fits a search result and the description does not read as a job at the university', async ({ page }) => {
    await page.goto('/')
    expect((await page.title()).length).toBeLessThanOrEqual(60)
    const description = await page.locator('meta[name="description"]').getAttribute('content')
    expect(description).not.toMatch(/Student at/)
  })
})
