# Frontend-First Portfolio Update Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make zenithcode.my.id tell the same story as the Dec 2026 CV: same projects, frontend-first headline, current CV download, correct level, projects near the top.

**Architecture:** Content and ordering changes only. Project data lives in `lib/data/projects.ts` (consumed by Mission Log, `/projects/[slug]`, sitemap and e2e routes, so those follow automatically). Identity copy lives in `lib/config/siteConfig.ts`. Section order lives in `app/page.tsx` and `components/layout/Navbar.tsx`.

**Tech Stack:** Next.js 15, React 19, TypeScript, Tailwind 4, Vitest + Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-19-frontend-first-portfolio-update-design.md`

## Global Constraints

- Work in `C:\Users\riski\Downloads\Desktop\coding\project\arsip\web_projects\zenith`, on a new branch `feat/frontend-first-content` cut from `origin/main` (the current branch `feat/rate-limit-rss-e2e` is already merged via PR #5). Do not stage the untracked `assets-src/` or `tickets/` folders.
- Keep the Cosmic Explorer design system (DESIGN.md); no new sections, pages or features.
- Facts come from the CV (`C:\Users\riski\Downloads\Documents\CV Rizky Mardhani 2026-12.pdf`) and project READMEs. No invented metrics, dates or roles.
- Balerejo: Rizky was "Project Manager & Frontend Developer"; "a teammate handled DevOps and repository setup"; the GitHub repo is a fork of Syafa Hadyan's, so the entry has no `repo` field.
- Do not push or open the PR without Rizky's go-ahead; Rizky merges himself.
- Commit trailer on every commit: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.

## Review Focus

- Old project URLs `/projects/pcb-custom-malang` and `/projects/bootstrap-portfolio` are linked from search results and old CVs: expect a permanent redirect to `/#mission-log`, not a 404 (Task 2).
- A Balerejo entry that links a repo or omits Rizky's role would misattribute work: expect no `repo`, and the role stated in the text (Task 2).
- Non-"building now" projects need `problem`, `solution` and `learnings`, or `/projects/[slug]` renders empty headings; entries with no `preview` image must not render a broken image (Task 2).
- After reordering, the Projects nav link and the hero "Launch into Mission Log" button must still land on the Mission Log, and the mobile layout must still not scroll sideways (Task 4).
- A longer role string changes `<title>`, meta description and OG tags: the existing "single-suffix title" e2e must still pass (Task 3).

---

### Task 1: Branch, CV swap, spec and plan committed

**Files:**
- Replace: `public/CV-Rizky-Mardhani.pdf` (same filename, new content)
- Add: `docs/superpowers/specs/2026-12-19-frontend-first-portfolio-update-design.md`, `docs/superpowers/plans/2026-12-19-frontend-first-portfolio-update.md`

**Interfaces:**
- Produces: branch `feat/frontend-first-content` that later tasks commit to.

- [ ] **Step 1: Create the branch**

Run: `git fetch origin && git switch -c feat/frontend-first-content origin/main`
Expected: switched to the new branch; `git status --short` shows only `assets-src/`, `tickets/` and the two new docs as untracked.

- [ ] **Step 2: Copy the Dec 2026 CV over the public file**

Run: `cp "C:/Users/riski/Downloads/Documents/CV Rizky Mardhani 2026-12.pdf" public/CV-Rizky-Mardhani.pdf`

- [ ] **Step 3: Verify it is the new CV**

Run: `cmp public/CV-Rizky-Mardhani.pdf "C:/Users/riski/Downloads/Documents/CV Rizky Mardhani 2026-12.pdf" && echo SAME`
Expected: `SAME`. Also run `cmp public/CV-Rizky-Mardhani.pdf "C:/Users/riski/Downloads/Documents/CV Rizky Mardhani.pdf"`; expected: they differ.

- [ ] **Step 4: Commit by path**

```bash
git add -- public/CV-Rizky-Mardhani.pdf docs/superpowers/specs docs/superpowers/plans
git commit -m "content: ship the Dec 2026 CV and record the frontend-first update design"
```

---

### Task 2: Project list matches the CV

**Files:**
- Modify: `lib/data/projects.ts`, `next.config.mjs`
- Test: `__tests__/projects-data.test.ts` (create), `e2e/site.e2e.ts`

**Interfaces:**
- Consumes: `Project` interface and `projects` export in `lib/data/projects.ts` (unchanged shape).
- Produces: slugs `desa-balerejo`, `zenith`, `bchecker`, `blink` (shipped, in this order) then `jkt48-vault`, `zenspace` (`comingSoon: true`). Task 4's nav and the e2e routes rely on `#mission-log` still existing.

- [ ] **Step 1: Write the failing unit test** in `__tests__/projects-data.test.ts`

```ts
import { describe, it, expect } from 'vitest'
import { projects } from '@/lib/data/projects'

const shipped = projects.filter((p) => !p.comingSoon)

describe('projects match the Dec 2026 CV', () => {
  it('features Balerejo, Zenith, BChecker, Blink in that order', () => {
    expect(shipped.map((p) => p.slug)).toEqual(['desa-balerejo', 'zenith', 'bchecker', 'blink'])
  })
  it('keeps ZenSpace and JKT48 Vault as building-now', () => {
    expect(projects.filter((p) => p.comingSoon).map((p) => p.slug).sort()).toEqual(['jkt48-vault', 'zenspace'])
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
```

- [ ] **Step 2: Run it to see it fail**

Run: `npx vitest run __tests__/projects-data.test.ts`
Expected: FAIL (slugs still `pcb-custom-malang`, `bootstrap-portfolio`).

- [ ] **Step 3: Replace the two old entries in `lib/data/projects.ts` with four, keeping `jkt48-vault` then `zenspace` unchanged at the end**

Values (write the prose from these facts; keep each `problem`/`solution`/`learnings` to 1-2 sentences, no invented numbers):

| slug | title | link | repo | techStack | facts for the text |
|---|---|---|---|---|---|
| `desa-balerejo` | Desa Balerejo Website | `https://balerejo.com` | none | Next.js, TypeScript, Tailwind CSS, Monorepo | Official site for Desa Balerejo, Blitar (MMD FILKOM UB 2026): village profile and a catalog of local businesses (UMKM). Rizky was project manager and frontend developer; a teammate handled DevOps and repository setup. |
| `zenith` | Zenith (this site) | `https://www.zenithcode.my.id` | `https://github.com/Zxaviers/zenith` | Next.js 15, TypeScript, Tailwind CSS, Vitest, Playwright, Vercel | Rework of the earlier React portfolio into a Next.js app: design system, devlog with RSS, rate-limited contact form, Playwright smoke suite in CI. |
| `bchecker` | BChecker | `https://bchecker-next.vercel.app` | verify with `gh repo view Zxaviers/bchecker-next`; omit the field if it is private or missing | Next.js, TypeScript, Vitest, Vercel | CPU/GPU bottleneck estimator rebuilt from an earlier Laravel version; uses published Blender Open Data scores for 70 CPUs and 75 GPUs, with sources and limits documented. |
| `blink` | Blink | `https://github.com/Zxaviers/blink-notch/releases` (verify a release exists with `gh release list -R Zxaviers/blink-notch`) | `https://github.com/Zxaviers/blink-notch` | Rust, Windows | Windows desktop "notch" for deadlines, music and quick controls; open source (MIT). |

Omit `preview` on all four (the field is optional and `MissionCard`/`DetailPanel` guard it). Collabboard is intentionally not listed (2 commits; stays on the CV only).

- [ ] **Step 4: Run the unit test to see it pass**

Run: `npx vitest run __tests__/projects-data.test.ts`
Expected: PASS (5 tests).

- [ ] **Step 5: Write the failing redirect test** appended to `e2e/site.e2e.ts`

```ts
test.describe('retired project URLs', () => {
  for (const slug of ['pcb-custom-malang', 'bootstrap-portfolio']) {
    test(`/projects/${slug} permanently redirects to the Mission Log`, async ({ request }) => {
      const res = await request.get(`/projects/${slug}`, { maxRedirects: 0 })
      expect([301, 308]).toContain(res.status())
      expect(res.headers()['location']).toContain('/#mission-log')
    })
  }
})
```

- [ ] **Step 6: Add `async redirects()` to `next.config.mjs`** returning one `{ source: '/projects/<slug>', destination: '/#mission-log', permanent: true }` per retired slug (the devlog article about PCB Custom Malang stays; it does not link `/projects/*`).

- [ ] **Step 7: Build and run the e2e file**

Run: `npm run build && npx playwright test e2e/site.e2e.ts -g "retired project URLs|every page|crawler files"`
Expected: all selected tests pass; new routes `/projects/desa-balerejo`, `/projects/zenith`, `/projects/bchecker`, `/projects/blink` return 200 with no console errors, and the sitemap lists them.

- [ ] **Step 8: Commit**

```bash
git add -- lib/data/projects.ts next.config.mjs __tests__/projects-data.test.ts e2e/site.e2e.ts
git commit -m "content: align projects with the CV and redirect retired project pages"
```

---

### Task 3: Frontend-first identity and the correct level

**Files:**
- Modify: `lib/config/siteConfig.ts`, `components/sections/Hero.tsx`, `components/sections/MissionControl.tsx`, `components/sections/FlightPath.tsx` (the two "Level" and "Focus" rows only), `app/style-guide/page.tsx` (the `Lv. 20` text only)
- Test: `__tests__/site-config.test.ts` (create)

**Interfaces:**
- Produces on `siteConfig`: `role: string` (default `'Frontend Developer & Computer Engineering Student'`), `focus: string` (`'Frontend Web · IoT Prototyping'`), `level: string` (`'Lv. 22 Explorer'`), new `levelNumber: number` (`22`), new `levelXp: number` (`4`, flavour value: about two weeks past the 6 Dec birthday). Hero and FlightPath read these instead of hard-coding.

- [ ] **Step 1: Write the failing test** in `__tests__/site-config.test.ts`

```ts
import { describe, it, expect } from 'vitest'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { siteConfig } from '@/lib/config/siteConfig'

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f)
    return statSync(p).isDirectory() ? sources(p) : /\.(ts|tsx)$/.test(f) ? [p] : []
  })
}

describe('site identity', () => {
  it('leads with frontend', () => {
    expect(siteConfig.role).toMatch(/^Frontend Developer/)
    expect(siteConfig.focus).toMatch(/^Frontend/)
  })
  it('shows level 22 from one source of truth', () => {
    expect(siteConfig.levelNumber).toBe(22)
    expect(siteConfig.level).toBe('Lv. 22 Explorer')
  })
  it('has no hard-coded stale level left in app, components or lib', () => {
    const offenders = ['app', 'components', 'lib']
      .flatMap(sources)
      .filter((f) => /Lv\. 2[01]\b/.test(readFileSync(f, 'utf8')))
    expect(offenders).toEqual([])
  })
})
```

- [ ] **Step 2: Run it to see it fail**

Run: `npx vitest run __tests__/site-config.test.ts`
Expected: FAIL (role is still "Web Enthusiast...", level 21, offenders in Hero, FlightPath, style-guide).

- [ ] **Step 3: Edit `siteConfig`** with the values in Interfaces (role keeps its `process.env.NEXT_PUBLIC_SITE_ROLE ||` override).

- [ ] **Step 4: Edit `Hero.tsx`**: render `{siteConfig.level}` in the pill, and set `PHRASES` to `['Building fast, accessible web apps', 'React · Next.js · TypeScript · Tailwind', 'ESP32 · MQTT · Docker data pipelines']`.

- [ ] **Step 5: Edit `FlightPath.tsx` rows**: `value: \`Lv. ${siteConfig.levelNumber} · ${siteConfig.levelXp}% XP\`` and `value: siteConfig.focus`.

- [ ] **Step 6: Edit `MissionControl.tsx` copy**: the dossier paragraph (currently line 138) becomes: "I'm Rizky Mardhani, a Computer Engineering student at Brawijaya University (FILKOM) focused on frontend development with React, Next.js and TypeScript. I was project manager and frontend developer of the Desa Balerejo village website, and I also build IoT prototypes with ESP32 and MQTT. Right now I'm building ZenSpace and JKT48 Vault." Rewrite the four dialogue lines (currently lines 22, 39, 43, 52) in the same spirit: web first, embedded second, no mention of custom PCB design as a current activity.

- [ ] **Step 7: Edit `app/style-guide/page.tsx`**: change `Lv. 20` to `Lv. 22` in the stat/tag sample line (the GPA in that line is fixed in Task 5).

- [ ] **Step 8: Run the unit tests**

Run: `npx vitest run`
Expected: PASS, including "no hard-coded stale level left".

- [ ] **Step 9: Commit**

```bash
git add -- lib/config/siteConfig.ts components/sections/Hero.tsx components/sections/MissionControl.tsx components/sections/FlightPath.tsx app/style-guide/page.tsx __tests__/site-config.test.ts
git commit -m "content: frontend-first headline, level 22 from one source of truth"
```

---

### Task 4: Projects directly after the hero

**Files:**
- Modify: `app/page.tsx`, `components/layout/Navbar.tsx` (the `NAV_ITEMS` array only)
- Test: `e2e/site.e2e.ts`

**Interfaces:**
- Consumes: section ids `mission-log`, `mission-control`, `constellation`, `flight-path`, `iot-workbench`, `send-a-transmission` (unchanged).
- Produces: DOM order Hero, Mission Log, Mission Control, Constellation, Flight Path, IoT Workbench, Transmission; nav order Projects, About, Skills, Experience, IoT Lab, Devlog, Contact.

- [ ] **Step 1: Write the failing e2e tests** appended to `e2e/site.e2e.ts`

```ts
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
    await page.waitForTimeout(1500)
    await page.getByRole('link', { name: /^Projects/ }).first().click()
    await expect(page.locator('#mission-log')).toBeInViewport()
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.getByRole('link', { name: /Launch into Mission Log/ }).click()
    await expect(page.locator('#mission-log')).toBeInViewport()
  })
})
```

- [ ] **Step 2: Run them to see the order test fail**

Run: `npm run build && npx playwright test e2e/site.e2e.ts -g "section order"`
Expected: "Mission Log comes before Mission Control" FAILS; the landing test may pass.

- [ ] **Step 3: Move `<MissionLog />` directly under `<Hero />` in `app/page.tsx`, and move the `Projects` entry to the first position of `NAV_ITEMS` in `Navbar.tsx`.**

- [ ] **Step 4: Run the whole e2e suite (includes the 375px overflow checks)**

Run: `npx playwright test`
Expected: all pass.

- [ ] **Step 5: Commit**

```bash
git add -- app/page.tsx components/layout/Navbar.tsx e2e/site.e2e.ts
git commit -m "feat(layout): Mission Log directly after the hero, Projects first in the nav"
```

---

### Task 5: Skills, timeline and docs match the CV

**Files:**
- Modify: `components/sections/Constellation.tsx` (data array only), `components/sections/FlightPath.tsx` (`MILESTONES`, `BADGES`), `app/style-guide/page.tsx`, `DESIGN.md`
- Test: none new; Task 6 runs the full suite

**Interfaces:**
- Consumes: `SkillLevel` values `'Proficient' | 'Familiar' | 'Basic'` and `levelScore: number` in `Constellation.tsx`.

- [ ] **Step 1: Skill levels.** Set `ESP32 Wi-Fi/BT` to `Familiar`, `levelScore: 78`, and `Arduino C++` to `Familiar`, `levelScore: 76` (the CV presents IoT as prototypes and a course project). Leave the six web skills and Git as they are (all listed under the CV's Frontend and Tools groups). Do not delete nodes; PCB Schematic Design, C / C++, Figma & Stitch, Linux and Vite & Build Tools are not on the CV, so list them in the final summary for Rizky to keep or cut.

- [ ] **Step 2: Timeline.** In `MILESTONES`: Computer Engineering `duration` becomes `'Aug 2024 — Present'` (CV: Aug 2024, expected Mar 2028); its second bullet becomes a CV-based line about the Desa Balerejo project manager/frontend role and the MGM Laboratory Maintenance Division (2026). `Full-Stack Web Engineering` duration stays `2023 — Present` only if Rizky confirms; otherwise use `2024 — Present` and mention it in the summary. In `BADGES`, put the Web badge first and replace `PCB Crafter` with `Team Lead` / `Balerejo PM`.

- [ ] **Step 3: Docs and style guide.** In `app/style-guide/page.tsx` change `3.73 GPA` to `3.48 GPA` (3.48 is the CV figure; 3.73 contradicted it). In `DESIGN.md` change the Hero line's `Lv. 20 Explorer` to `Lv. 22 Explorer`.

- [ ] **Step 4: Run unit tests**

Run: `npx vitest run`
Expected: PASS, including the "no hard-coded stale level" check.

- [ ] **Step 5: Commit**

```bash
git add -- components/sections/Constellation.tsx components/sections/FlightPath.tsx app/style-guide/page.tsx DESIGN.md
git commit -m "content: skills, timeline and style guide consistent with the CV"
```

---

### Task 6: Full verification and visual check

**Files:** none changed unless something fails.

- [ ] **Step 1: Run the CI sequence**

Run: `npm run lint && npx vitest run && npm run build && npx playwright test`
Expected: all green (previous baseline: 43 unit and 33 e2e tests, before this plan's additions). If `next build` fails only on the Google Fonts fetch, re-run once; that is a known flake.

- [ ] **Step 2: Look at it.** Start `npm run start`, open `/` at desktop width and at 375px width, and check: hero pill says `Lv. 22 Explorer`; Mission Log shows four shipped projects then two building-now; "Download CV" fetches the new PDF; no horizontal scroll; the nav's Projects link highlights while the Mission Log is on screen. Report what was seen, and anything not checked.

- [ ] **Step 3: Stop.** Do not push or open the PR. Summarize the branch and ask Rizky whether to push and open it.
