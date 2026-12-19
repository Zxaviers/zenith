/**
 * Site Configuration - Reads environment variables with safe defaults.
 */
export const siteConfig = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || 'Rizky Mardhani',
  handle: process.env.NEXT_PUBLIC_SITE_HANDLE || 'Zenith',
  // Not env-driven on purpose: NEXT_PUBLIC_* values are baked at build time, and a leftover
  // NEXT_PUBLIC_SITE_ROLE on Vercel kept the old headline alive. Change it here.
  role: 'Frontend Developer & Computer Engineering Student',
  shortRole: 'Frontend Developer', // used in <title>, which search results cut off near 60 characters
  location: process.env.NEXT_PUBLIC_SITE_LOCATION || 'Indonesia 🇮🇩',
  university: process.env.NEXT_PUBLIC_SITE_UNIVERSITY || 'Brawijaya University',
  // Level = age. On 6 December bump levelNumber and level, and reset levelXp to ~0; this is the only place they live.
  levelNumber: 22,
  levelXp: 4, // flavour only: roughly how far past the birthday we are
  level: 'Lv. 22 Explorer',
  focus: 'Frontend Web · IoT Prototyping',
  timezone: process.env.NEXT_PUBLIC_SITE_TIMEZONE || 'UTC+7',

  socials: {
    github: process.env.NEXT_PUBLIC_GITHUB_URL || 'https://github.com/Zxaviers',
    linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL || 'https://linkedin.com/in/rizky-mardhani1st',
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || 'https://instagram.com/ryzennth_',
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'riskimardhani@gmail.com',
    liveSite: process.env.NEXT_PUBLIC_LIVE_SITE_URL || 'https://www.zenithcode.my.id', // www is the canonical host; the apex domain redirects here
  },
}
