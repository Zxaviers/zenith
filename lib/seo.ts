import type { DevlogPost } from '@/lib/data/devlogPosts'

/** JSON for an inline <script type="application/ld+json">; `<` is escaped so content can never close the tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

export function buildDevlogJsonLd(
  post: DevlogPost,
  { siteUrl, authorName }: { siteUrl: string; authorName: string }
) {
  const base = siteUrl.replace(/\/+$/, '')
  const url = `${base}/devlog/${post.slug}`

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        mainEntityOfPage: url,
        url,
        headline: post.title,
        description: post.excerpt,
        datePublished: post.date,
        dateModified: post.date,
        articleSection: post.category,
        keywords: post.tags.join(', '),
        inLanguage: 'en',
        image: `${base}/opengraph-image`,
        author: { '@type': 'Person', '@id': `${base}/#person`, name: authorName },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: base },
          { '@type': 'ListItem', position: 2, name: 'Devlog', item: `${base}/devlog` },
          { '@type': 'ListItem', position: 3, name: post.title, item: url },
        ],
      },
    ],
  }
}
