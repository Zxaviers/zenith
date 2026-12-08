import { devlogPosts } from '@/lib/data/devlogPosts'
import { siteConfig } from '@/lib/config/siteConfig'
import { buildRssFeed } from '@/lib/feed'

export const dynamic = 'force-static'

export function GET() {
  const xml = buildRssFeed(devlogPosts, siteConfig.socials.liveSite, {
    title: `${siteConfig.handle} Devlog — ${siteConfig.name}`,
    description: 'Technical notes on ESP32 / IoT hardware, web engineering and browser games.',
  })

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600',
    },
  })
}
