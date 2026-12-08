import type { DevlogPost } from '@/lib/data/devlogPosts'

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/** `2026-07-28` -> RFC 822 date at 00:00 UTC, as RSS 2.0 requires. */
function toRfc822(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toUTCString()
}

interface FeedMeta {
  title: string
  description: string
  language?: string
}

export function buildRssFeed(posts: DevlogPost[], siteUrl: string, meta: FeedMeta): string {
  const base = siteUrl.replace(/\/+$/, '')
  const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date))
  const lastBuild = sorted.length ? toRfc822(sorted[0].date) : new Date(0).toUTCString()

  const items = sorted
    .map((post) => {
      const url = `${base}/devlog/${post.slug}`
      return [
        '    <item>',
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${escapeXml(url)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
        `      <pubDate>${toRfc822(post.date)}</pubDate>`,
        `      <category>${escapeXml(post.category)}</category>`,
        ...post.tags.map((t) => `      <category>${escapeXml(t)}</category>`),
        `      <description>${escapeXml(post.excerpt)}</description>`,
        '    </item>',
      ].join('\n')
    })
    .join('\n')

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escapeXml(meta.title)}</title>`,
    `    <link>${escapeXml(`${base}/devlog`)}</link>`,
    `    <description>${escapeXml(meta.description)}</description>`,
    `    <language>${meta.language ?? 'en'}</language>`,
    `    <lastBuildDate>${lastBuild}</lastBuildDate>`,
    `    <atom:link href="${escapeXml(`${base}/feed.xml`)}" rel="self" type="application/rss+xml" />`,
    items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n')
}
