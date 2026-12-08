// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { buildRssFeed, escapeXml } from '@/lib/feed'
import { buildDevlogJsonLd, serializeJsonLd } from '@/lib/seo'
import { devlogPosts, type DevlogPost } from '@/lib/data/devlogPosts'

const SITE = 'https://www.zenithcode.my.id/'

const tricky: DevlogPost = {
  slug: 'tricky-post',
  title: 'R&D: <ADC> "noise" & it\'s fun',
  date: '2026-08-14',
  readTime: '1 min read',
  category: 'Web Engineering',
  excerpt: 'Uses <script>alert(1)</script> & more',
  tags: ['C++', 'a&b'],
  content: ['x'],
}

describe('escapeXml', () => {
  it('escapes all five XML special characters', () => {
    expect(escapeXml(`<a href="x">Tom & 'Jerry'</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;Tom &amp; &apos;Jerry&apos;&lt;/a&gt;'
    )
  })
})

describe('buildRssFeed', () => {
  const xml = buildRssFeed(devlogPosts, SITE, { title: 'T', description: 'D' })

  it('is a well-formed RSS 2.0 document with one item per post', () => {
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true)
    expect(xml).toContain('<rss version="2.0"')
    expect((xml.match(/<item>/g) ?? []).length).toBe(devlogPosts.length)
    expect((xml.match(/<\/item>/g) ?? []).length).toBe(devlogPosts.length)
  })

  it('uses the www host without a double slash', () => {
    expect(xml).toContain('<link>https://www.zenithcode.my.id/devlog</link>')
    expect(xml).toContain(`<link>https://www.zenithcode.my.id/devlog/${devlogPosts[0].slug}</link>`)
    expect(xml).not.toMatch(/my\.id\/\/devlog/)
    expect(xml).toContain('href="https://www.zenithcode.my.id/feed.xml" rel="self"')
  })

  it('lists the newest post first', () => {
    const dates = [...xml.matchAll(/<pubDate>([^<]+)<\/pubDate>/g)].map((m) => Date.parse(m[1]))
    expect(dates.length).toBe(devlogPosts.length)
    expect(dates).toEqual([...dates].sort((a, b) => b - a))
  })

  it('writes RFC 822 pubDates at 00:00 UTC', () => {
    const one = buildRssFeed([tricky], SITE, { title: 'T', description: 'D' })
    expect(one).toContain('<pubDate>Fri, 14 Aug 2026 00:00:00 GMT</pubDate>')
  })

  it('escapes hostile characters in titles, excerpts and tags', () => {
    const one = buildRssFeed([tricky], SITE, { title: 'T', description: 'D' })
    expect(one).toContain('R&amp;D: &lt;ADC&gt; &quot;noise&quot; &amp; it&apos;s fun')
    expect(one).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
    expect(one).toContain('<category>a&amp;b</category>')
    expect(one).not.toContain('<script>')
  })

  it('still produces a valid empty channel', () => {
    const empty = buildRssFeed([], SITE, { title: 'T', description: 'D' })
    expect(empty).toContain('<channel>')
    expect(empty).not.toContain('<item>')
  })
})

describe('buildDevlogJsonLd', () => {
  const post = devlogPosts[0]
  const ld = buildDevlogJsonLd(post, { siteUrl: SITE, authorName: 'Rizky Mardhani' })
  const [article, crumbs] = ld['@graph'] as any[]

  it('describes the post as a BlogPosting with canonical URLs', () => {
    expect(ld['@context']).toBe('https://schema.org')
    expect(article['@type']).toBe('BlogPosting')
    expect(article.url).toBe(`https://www.zenithcode.my.id/devlog/${post.slug}`)
    expect(article.headline).toBe(post.title)
    expect(article.datePublished).toBe(post.date)
    expect(article.author['@id']).toBe('https://www.zenithcode.my.id/#person')
    expect(article.keywords).toBe(post.tags.join(', '))
  })

  it('has a 3-level breadcrumb: Home > Devlog > post', () => {
    expect(crumbs['@type']).toBe('BreadcrumbList')
    expect(crumbs.itemListElement.map((i: any) => i.position)).toEqual([1, 2, 3])
    expect(crumbs.itemListElement.map((i: any) => i.name)).toEqual(['Home', 'Devlog', post.title])
    expect(crumbs.itemListElement[1].item).toBe('https://www.zenithcode.my.id/devlog')
  })
})

describe('serializeJsonLd', () => {
  it('never lets content close the script tag', () => {
    const out = serializeJsonLd({ x: '</script><script>alert(1)</script>' })
    expect(out).not.toContain('<')
    expect(JSON.parse(out).x).toBe('</script><script>alert(1)</script>')
  })
})
