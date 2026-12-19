export interface Project {
  slug?: string
  title: string
  desc: string
  preview?: string
  link?: string
  repo?: string
  techStack?: string[]
  problem?: string
  solution?: string
  learnings?: string
  comingSoon?: boolean
}

export const projects: Project[] = [
  {
    slug: 'desa-balerejo',
    title: 'Desa Balerejo Website',
    desc: 'Official website for Desa Balerejo, Blitar: village profile and a catalog of local businesses (UMKM), built for MMD FILKOM UB 2026.',
    link: 'https://balerejo.com',
    // No `repo`: the public GitHub repo is a fork of a teammate's, so it would not show my own commits.
    techStack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Monorepo'],
    problem:
      'The village needed an official online presence: a village profile and a place to list its local businesses (UMKM), as part of the MMD FILKOM UB 2026 program.',
    solution:
      'A Next.js monorepo. I was the project manager and frontend developer; a teammate handled DevOps and repository setup.',
    learnings:
      'Coordinated the work as project manager while building the frontend; a teammate owned DevOps.',
  },
  {
    slug: 'zenith',
    title: 'Zenith (this site)',
    desc: 'Personal portfolio reworked from an earlier React site into a Next.js 15 app: design system, devlog with RSS, rate-limited contact form and a Playwright smoke suite in CI.',
    link: 'https://www.zenithcode.my.id',
    repo: 'https://github.com/Zxaviers/zenith',
    techStack: ['Next.js 15', 'TypeScript', 'Tailwind CSS', 'Vitest', 'Playwright', 'Vercel'],
    problem:
      'My earlier portfolio was a plain React app. I wanted a site with proper SEO, an accessible interface and a devlog, on a framework I could test and deploy automatically.',
    solution:
      'Rebuilt in Next.js 15 with TypeScript and Tailwind 4 around a pixel-art design system. Added a devlog with an RSS feed and BlogPosting JSON-LD, a rate-limited contact form (5 sends per 10 minutes per IP), and Vitest plus a Playwright smoke suite that runs in CI after the production build.',
    learnings:
      'Hydration and canonical-host bugs, plus a build-time environment variable mix-up on Vercel, taught me to check the live site after each deploy and not only the pull request.',
  },
  {
    slug: 'bchecker',
    title: 'BChecker',
    desc: 'CPU/GPU bottleneck estimator rebuilt from an earlier Laravel version. It uses published Blender Open Data scores for 70 CPUs and 75 GPUs, with sources and limits documented.',
    link: 'https://bchecker-next.vercel.app',
    repo: 'https://github.com/Zxaviers/bchecker-next',
    techStack: ['Next.js', 'TypeScript', 'Vitest', 'Vercel'],
    problem:
      'I wanted a CPU/GPU bottleneck estimate that shows where its numbers come from and where it can be wrong.',
    solution:
      'Rebuilt my earlier Laravel version in Next.js and TypeScript. It scores builds from published Blender Open Data results for 70 CPUs and 75 GPUs, and documents its sources and limits.',
    learnings:
      "Practised stating a model's limits openly next to its result, and covering the bottleneck API route and key components with Vitest.",
  },
  {
    slug: 'blink',
    title: 'Blink',
    desc: 'Windows desktop "notch" for deadlines, music and quick controls, written in Rust; open source (MIT).',
    link: 'https://github.com/Zxaviers/blink-notch/releases',
    repo: 'https://github.com/Zxaviers/blink-notch',
    techStack: ['Rust', 'Windows'],
    problem:
      'I wanted my deadlines, music and quick controls in one small, always-available spot on Windows.',
    solution:
      'A native Windows app written in Rust, shaped like a notch, that brings deadlines, music and quick controls together. Open source under MIT, with tagged releases (latest v0.3.2).',
    learnings:
      'Took it through tagged public releases (v0.3.0 to v0.3.2) with release notes on GitHub.',
  },
  {
    slug: 'jkt48-vault',
    title: 'JKT48 Vault',
    desc: 'Premium photo gallery & media archive powered by Google Drive storage and Google Sheets database, featuring masonry layout, member filtering, and full-size lightbox viewer.',
    techStack: ['Next.js 15', 'TypeScript', 'Tailwind CSS', 'Google Drive API', 'Google Sheets API'],
    problem:
      'Needed a neat, fast, and easy-to-manage JKT48 photo gallery curation and archive platform without complicated paid database infrastructure.',
    solution:
      'Uses Google Drive as proxied file storage and Google Sheets as a dynamic database, wrapped in a modern Next.js 15 masonry-grid interface with member search, category filters, and a protected admin panel.',
    learnings:
      'Implemented proxied Google Drive API file streaming, Google Sheets API integration via a Google Cloud service account, and masonry layout performance optimization in the App Router.',
    comingSoon: true,
  },
  {
    slug: 'zenspace',
    title: 'ZenSpace',
    desc: 'SaaS Unified Cloud Drive that aggregates multiple Google Drive accounts into a single virtual workspace with combined storage quota, file indexing, and smart upload routing.',
    techStack: ['Next.js 15', 'TypeScript', 'PostgreSQL', 'Drizzle ORM', 'Google Drive API', 'Auth.js'],
    problem:
      'Users often hold several separate Google Drive accounts with a limited 15GB quota each, and juggling accounts to find or upload files is a hassle.',
    solution:
      'A SaaS platform that merges multiple Google Drive accounts into one unified virtual vault with total quota aggregation, virtual file indexing, at-rest OAuth2 token encryption (AES-GCM), and automatic smart upload routing to the account with the most remaining quota.',
    learnings:
      'Designed the Drizzle ORM + Neon PostgreSQL schema for the Edge runtime, a secure multi-account OAuth2 architecture, and real-time quota sync.',
    comingSoon: true,
  },
]
