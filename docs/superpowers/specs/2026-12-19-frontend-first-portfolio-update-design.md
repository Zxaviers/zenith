# Zenith: frontend-first portfolio update (design)

Status: approved by Rizky in chat on 2026-12-19 ("do that").
Size: small change (content and ordering; no new features).

## Intent and why

zenithcode.my.id is the portfolio that Rizky's new CV (`CV Rizky Mardhani 2026-12.pdf`) sends recruiters to. The CV was written for a frontend internship application (Suitmedia, Magang Mitra, 8 Feb - 11 Jun 2027). The site and the CV currently disagree, so a recruiter who clicks through sees a different person than the one on the CV.

Known mismatches (verified 2026-12-19):

- `public/CV-Rizky-Mardhani.pdf` is byte-identical to the Feb 2026 CV, not the Dec 2026 one.
- The CV dropped PCB Custom Malang; the site still lists it first, next to Bootstrap Portfolio.
- The CV leads with Desa Balerejo (balerejo.com), BChecker, Collabboard and Blink. None are on the site.
- The CV is frontend-first. The site says "Web Enthusiast & IoT Embedded Explorer", focus "IoT and Web Integration".
- `siteConfig.level` is hard-coded "Lv. 21 Explorer"; Rizky turned 22 on 6 Dec 2026.
- Projects (Mission Log) come fourth, after Mission Control, Constellation and Flight Path.

## Goals

1. A recruiter who opens the site from the CV sees the same projects, role and story.
2. Projects are reachable without scrolling past three other sections.
3. Every claim on the site is something Rizky can defend in an interview.

## Non-goals

- No redesign. The Cosmic Explorer design system (DESIGN.md) stays.
- No new sections, pages or features. Arcade, IoT Workbench, devlog and contact form stay as they are.
- No ML or AI positioning for this update.

## Anti-goals

- Claiming work that is not Rizky's. The Balerejo repo is a fork of Syafa Hadyan's, so the site must state Rizky's role (PM and frontend) and link the live site, not imply authorship of the whole codebase.
- Overstating depth. Collabboard has only 2 commits on GitHub.
- Shipping a broken build or a regressed Lighthouse/a11y state (tickets PERF-01, PERF-02, A11Y-01 exist; do not undo that work).

## Approaches considered

- A. Content-only refresh (CV + project list, leave headline and order). Smallest, but leaves the IoT-first pitch and buried projects.
- B. Content plus frontend-first headline and section order (chosen). Fits the deadline, keeps the design system, fixes every mismatch above.
- C. Full redesign. Rejected: the existing design is distinctive and tested, and the application deadline does not leave room.

Rizky chose B.

## Decisions

1. **CV.** Replace `public/CV-Rizky-Mardhani.pdf` with `CV Rizky Mardhani 2026-12.pdf` (keep the same public filename so the link and download name do not change).
2. **Projects (`lib/data/projects.ts`, Mission Log).** Feature, in this order: Desa Balerejo, Zenith, BChecker, Blink. Then "building now": ZenSpace, JKT48 Vault. Remove Bootstrap Portfolio and PCB Custom Malang. Collabboard: demote (one line or omit; builder's call, flag it). Each entry: problem, Rizky's role/result, stack, link (live site preferred; repo only if it shows Rizky's own commits).
3. **Headline.** `siteConfig.role` becomes frontend-first (builder proposes wording; IoT stays as secondary in About/Constellation). `focus` updated to match.
4. **Order.** Mission Log moves directly after the Hero section.
5. **Level.** Replace hard-coded "Lv. 21" with the correct value (22), preferably computed from the birth year so it does not go stale again. Check the places that repeat it (`style-guide`, DESIGN.md, hero pill, About panel).
6. **Skills (Constellation).** Align labels and scores with what the Dec 2026 CV claims; remove claims the CV does not make. Builder reads the CV PDF for the source of truth.

## Constraints

- Next.js 15 / React 19 / Tailwind 4; tests via vitest and Playwright; CI runs lint, tests, build and e2e.
- Deploys from `main` on Vercel; `NEXT_PUBLIC_*` values are baked at build time.
- Work on a branch and open a PR, as in earlier sessions. Rizky merges himself.

## Left to the builder

- Exact headline wording and project blurbs (draft, then Rizky reviews).
- Source of facts for Blink, BChecker and Balerejo: the CV PDF and each project's README. Do not invent metrics.
- Which existing e2e tests reference removed projects or the old order, and updating them.

## Open items for Rizky

- MGM Lab entry on the CV still lacks a period and duty line (from the CV session; not part of this site change).
