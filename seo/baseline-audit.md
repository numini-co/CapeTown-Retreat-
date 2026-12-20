# Retreat Partners Cape Town — BEFORE Baseline Audit & Tooling Report

**Audit date:** 2026-12-21  
**Target build:** `/Users/openclaw/Downloads/Cape WEB/site/dist` built with `VERCEL_ENV=production node build.mjs` (production target `https://www.retreatpartners.co.za/`, served locally at `http://127.0.0.1:4180` for automated crawling & Lighthouse).  
**Source integrity:** Zero source files modified inside `site/`. Temporary local HTTP server stopped cleanly (no process listening on port `4180`). No `git push` executed.

---

## 1. Executive Summary

The current static site is architecturally clean and fast overall (7 indexable HTML pages, 100 Best Practices, 100 SEO category score in Lighthouse, `CLS = 0` across all routes), **but** it has clear technical, accessibility, performance, localization, and organic-coverage gaps to beat in the upgrade:

| Metric | BEFORE Baseline | Target (AFTER) |
|---|---:|---:|
| Unlighthouse composite score (mobile, throttled) | **98 / 100** | **100 / 100** |
| Performance (average / min across 7 routes) | **95 / 78** (`/` = 78, `/corporate-retreats/` = 94, `/contact/` = 96) | **≥ 98 avg / ≥ 95 min** |
| Accessibility (average / min across 7 routes) | **97 / 96** (6/7 routes fail `link-name`) | **100 / 100** |
| Best Practices | **100 / 100** | **100 / 100** |
| Lighthouse SEO | **100 / 100** | **100 / 100** |
| LCP > 2.5 s routes | **1** (`/contact/` = **2.7 s**) | **0** (all < 2.0 s) |
| TBT > 200 ms routes | **2** (`/` = **850 ms**, `/corporate-retreats/` = **250 ms**) | **0** (all < 100 ms) |
| Indexable URLs in `sitemap.xml` | **7** | **Expanded hub + cluster architecture** |
| LibreCrawl non-localhost SEO warnings | **1** (`/programmes/` title = **61 chars**) | **0** (all titles ≤ 60 chars) |
| `llms.txt` present | **No** | **Yes** |
| Localized SA phone / contact readiness | **No** (`contact.json` still uses `+62 822-3756-5997`) | Documented truth / updated when SA number issued |

> **Localhost test caveats:** `unlighthouse-ci` and `LibreCrawl` ran against `python3 -m http.server 4180` (HTTP/1.1, no gzip/brotli, no `Cache-Control`). As a result, localhost-specific findings (`Canonical URL Different` pointing to `https://www.retreatpartners.co.za/...`, `document-latency-insight` compression savings, and Python server's lack of cache headers) are distinguished from real code/deploy issues below. Also note `vercel.json` currently sets `max-age=86400` (1 day) for `/assets/*` even though assets are content-hashed via `?v=`.

---

## 2. Installed Tools Inventory (All Outside Repo)

| Tool | Repo / Package | Exact Path / Binary | Version | Verification Status |
|---|---|---|---|---|
| **DataForSEO MCP Server** | `dataforseo/mcp-server-typescript` | `/Users/openclaw/Tools/dataforseo-mcp-server/dist/index.js` (`bin`: `dataforseo-mcp-server`) | `3.1.6` | **PASS** — Cloned, `npm install` (224 pkgs), `npm run build` (`tsc`) succeeded; `--version` outputs `3.1.6` |
| **Unlighthouse CLI** | `@unlighthouse/cli` (global npm) | `/Users/openclaw/.nvm/versions/node/v22.22.0/bin/unlighthouse-ci` | `0.20.0` | **PASS** — Global install complete (uses system Chrome `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`); scanned all 7 routes in 33s |
| **LibreCrawl** | `PhialsBasement/LibreCrawl` | `/Users/openclaw/Tools/LibreCrawl` (venv: `/Users/openclaw/Tools/LibreCrawl/.venv/bin/python`, Python `3.12.13`) | git clone (`main`) | **PASS** — Venv created via `uv`, all 30 deps installed; `src.crawler.WebCrawler` imported cleanly and completed full crawl of 31 URLs in ~1.5s |

> Note: `@unlighthouse/cli@0.20.0` exposes the `unlighthouse-ci` binary (there is no `unlighthouse` symlink in npm global `bin`). Global `lighthouse` CLI is also present at `/Users/openclaw/.nvm/versions/node/v22.22.0/bin/lighthouse`.

### Bali Reference Archive Extraction
- **Source:** `/Users/openclaw/.gemini/antigravity/brain/40df76b3-ec80-42d1-9a8a-fbdd3cc7d074/.user_uploaded/media_1797792704158_72cff327.zip` (`6.9M`)
- **Extracted to:** `/Users/openclaw/.gemini/antigravity/brain/40df76b3-ec80-42d1-9a8a-fbdd3cc7d074/scratch/bali-reference/Retreat-Partners/`
- **Contents verified:** `START-HERE.md`, `AI-HANDOFF.md`, `Retreat-Partners.pdf`, `brief/`, `seo/`, `brand/`, `design/`, `source/`, `site/`, `qa/` (posted notification to `@market-intel` immediately upon extraction).

---

## 3. BEFORE Unlighthouse Mobile Baseline (Throttled)

Command:
```sh
unlighthouse-ci --site http://127.0.0.1:4180 --disable-sitemap --disable-robots-txt \
  --urls "/,/villa-partners/,/corporate-retreats/,/private-wellness-retreats/,/programmes/,/our-team/,/contact/" \
  --mobile --throttle --no-cache --reporter jsonExpanded
```
Raw report: `/Users/openclaw/.gemini/antigravity/brain/d068b6a1-cbbd-4ede-9ca8-d50c5ff65716/scratch/unlighthouse-mobile/ci-result.json`

### Per-Route Scores & Core Web Vitals

| Route | Route Score | Perf | A11y | BP | SEO | FCP | LCP | CLS | TBT | SI | Max Pot. FID | TTFB (local) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | 94 | **78** | **96** | 100 | 100 | 1.0 s | 1.0 s | 0 | **850 ms** | **4.2 s** | **1,100 ms** | 210 ms |
| `/contact/` | 99 | **96** | 100 | 100 | 100 | 1.0 s | **2.7 s** | 0 | 0 ms | 2.8 s | 130 ms | 160 ms |
| `/corporate-retreats/` | 98 | **94** | **97** | 100 | 100 | 0.9 s | 0.9 s | 0 | **250 ms** | **3.3 s** | **300 ms** | 20 ms |
| `/our-team/` | 99 | 100 | **96** | 100 | 100 | 0.9 s | 0.9 s | 0 | 20 ms | 2.2 s | 230 ms | 0 ms |
| `/private-wellness-retreats/` | 99 | 100 | **96** | 100 | 100 | 0.9 s | 0.9 s | 0 | 0 ms | 1.5 s | 20 ms | 10 ms |
| `/programmes/` | 99 | 100 | **96** | 100 | 100 | 0.9 s | 0.9 s | 0 | 40 ms | 0.9 s | 130 ms | 10 ms |
| `/villa-partners/` | 99 | 100 | **96** | 100 | 100 | 0.9 s | 0.9 s | 0 | 0 ms | 0.9 s | 20 ms | 0 ms |
| **Average** | **98** | **95** | **97** | **100** | **100** | **0.95 s** | **1.18 s** | **0** | **166 ms** | — | **278 ms** | — |

### Exact Failed / Warning Audits

| Audit ID | Impact | Affected Routes | Root Cause & Evidence |
|---|---|---|---|
| `link-name` (A11y, **0**) | **High — Drops A11y 100 → 96/97** | 6/7 (all except `/contact/`) | `site/render.mjs:75` renders `<a href="#overview">${arrow} <span>Explore ...</span></a>`, and `site/web/assets/style.css:207` sets `@media(max-width:590px){ .edge a span{display:none} }`, removing the link's accessible name on mobile. Add `aria-label` or visually-hidden `.sr-only` text. |
| `image-delivery-insight` (Perf) | **Medium–High — 21–94 KiB wasted/page** | 7/7 | WebP files are under-compressed for rendered mobile dimensions: `/` (**94 KiB** — `cape-town-retreat-planner-hero-mobile.webp` 84.8 KB → 53.5 KB wasted, `private-garden-yoga.webp` 78.0 KB → 23.4 KB wasted, `cape-town-villa-hosts.webp` 67.1 KB → 12.5 KB wasted, `cape-town-offsite-room.webp` 61.3 KB → 6.7 KB wasted); `/programmes/` (**83 KiB**); `/private-wellness-retreats/` (**60 KiB**); `/contact/` (**52 KiB** — `plan-cape-town-retreat.webp` 64.9 KB → 47.7 KB wasted); `/villa-partners/` (**39 KiB**); `/our-team/` (**24 KiB**); `/corporate-retreats/` (**21 KiB**). |
| `render-blocking-insight` (Perf) | **Medium — 70–190 ms wasted** | 7/7 | External `/assets/style.css?v=3316ce8690` (`14,638 B` uncompressed) blocks first render on all routes (`wastedMs`: 162–203 ms). Consider inlining critical CSS (entire file is <15 KB minified/raw) or minifying. |
| `largest-contentful-paint` (`/contact/` = 2.7 s) | **Medium — Above 2.5 s CWV threshold** | `/contact/` | LCP element is `div#brief > div.welcome > picture > img` (`/assets/plan-cape-town-retreat.webp`, 64.9 KB, 47.7 KB reducible; no `-mobile` crop variant for `/contact/`). |
| `long-tasks` / `total-blocking-time` | **Medium — `/` 850 ms, `/corporate-retreats/` 250 ms** | `/`, `/corporate-retreats/` | `/` recorded 1× `1,096 ms` `Unattributable` main-thread task (`Other`: 1,149 ms); `/corporate-retreats/` recorded 3 long tasks (`298 ms` Unattributable, `73 ms` HTML, `56 ms` `site.js`). Likely amplified by parallel headless Chrome runs during Unlighthouse + large WebP decode on mobile. Re-verify single-route & AFTER build. |
| `cache-insight` (Perf) | **Low (prod header fix needed)** | 7/7 | Local `http.server` sends no `Cache-Control` (266–460 KiB savings flagged). Production `vercel.json` currently uses `max-age=86400` (1 day) for `/assets/*` despite `?v=<sha256>` cache-busting — upgrade to `public, max-age=31536000, immutable`. |
| `document-latency-insight` (Perf) | **Low (local artifact)** | 7/7 | 11–14 KiB savings because Python `http.server` sends uncompressed HTML (Vercel serves Brotli/Gzip automatically). |

---

## 4. BEFORE LibreCrawl Metrics (`http://127.0.0.1:4180`)

Executed via `/Users/openclaw/Tools/LibreCrawl/.venv/bin/python` using `src.crawler.WebCrawler` (`enable_javascript=False`, `respect_robots_txt=True`, `max_depth=4`, `concurrency=4`).  
Raw output: `/Users/openclaw/.gemini/antigravity/brain/d068b6a1-cbbd-4ede-9ca8-d50c5ff65716/scratch/librecrawl-baseline.json`

- **Status:** `completed` (`speed`: `20.54` URLs/s)
- **Total URLs discovered & crawled:** `31` (`7` HTML pages + `22` WebP assets + `2` external URLs: `whatsapp.com/legal/privacy-policy`, `wa.me/6282237565997?...`)
- **Total links recorded:** `85`
- **Depth:** `0` (`/`), `1` (all 6 other HTML pages)
- **Total issues flagged:** `8`
  - **1 real SEO warning:** `/programmes/` — `Title Too Long` (**61 characters**, recommended ≤ 60: `Team Building & Wellness Days in Cape Town | Retreat Partners`).
  - **7 localhost canonical warnings (expected in local crawl):** `Canonical URL Different` pointing to `https://www.retreatpartners.co.za/...` (which correctly marks localhost as `Non-Indexable` during local server crawl, confirming production canonicals are properly wired).

| URL | Status | Bytes | Depth | Words (LibreCrawl) | Internal Links | External Links | Resp. Time (ms) | Issues |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| `/` | 200 | 18,978 | 0 | 1,179 | 30 | 2 | 941.8 | Canonical != localhost |
| `/corporate-retreats/` | 200 | 20,785 | 1 | 1,167 | 25 | 2 | 74.0 | Canonical != localhost |
| `/programmes/` | 200 | 19,835 | 1 | 1,119 | 26 | 2 | 59.7 | **Title Too Long (61 chars)**, Canonical != localhost |
| `/private-wellness-retreats/` | 200 | 19,888 | 1 | 1,116 | 25 | 2 | 69.5 | Canonical != localhost |
| `/contact/` | 200 | 18,347 | 1 | 1,110 | 20 | 3 | 16.4 | Canonical != localhost |
| `/villa-partners/` | 200 | 19,569 | 1 | 1,085 | 26 | 2 | 76.0 | Canonical != localhost |
| `/our-team/` | 200 | 17,528 | 1 | 1,078 | 26 | 2 | 12.0 | Canonical != localhost |

---

## 5. Static HTML, Meta, Schema, Image & Asset Audit

Parsed across all 8 HTML files in `site/dist/` (7 indexable pages + `404.html`):

| Route | Title (len) | Desc (len) | H1 (`count=1`) | Body Words (BS4) | Imgs (alt / dim / hero loading) | JSON-LD Schema Types | FAQ `<details>` | Inbound Links |
|---|---|---|---|---:|---|---|---:|---:|
| `/` | `Cape Town Retreat Planner for Teams & Private Groups` (**52**) | **152** | `Cape Town retreats, beautifully run.` | 1,298 | 5 (0 missing alt, 0 empty, 0 missing w/h, hero eager+high) | `Organization`, `WebPage`, `WebSite` | 5 (**no `FAQPage`**) | 7 |
| `/villa-partners/` | `Villa Concierge & Wellness Services in Cape Town` (**48**) | **147** | `Your guests. Your name.` | 1,213 | 3 (all clean, hero eager+high) | `Organization`, `WebPage`, `BreadcrumbList`, `Service`, `FAQPage` | 5 | 7 |
| `/corporate-retreats/` | `Corporate Retreats & Team Offsites in Cape Town` (**47**) | **150** | `Corporate retreats in Cape Town.` | 1,294 | 3 (all clean, hero eager+high) | `Organization`, `WebPage`, `BreadcrumbList`, `Service`, `FAQPage` | 5 | 7 |
| `/private-wellness-retreats/` | `Private Wellness Retreats in Cape Town \| Retreat Partners` (**57**) | **151** | `A little time for yourselves.` | 1,244 | 3 (all clean, hero eager+high) | `Organization`, `WebPage`, `BreadcrumbList`, `Service`, `FAQPage` | 5 | 7 |
| `/programmes/` | `Team Building & Wellness Days in Cape Town \| Retreat Partners` (**61** ⚠️) | **148** | `A team day with purpose.` | 1,244 | 3 (all clean, hero eager+high) | `Organization`, `WebPage`, `BreadcrumbList`, `Service`, `FAQPage` | 5 | 7 |
| `/our-team/` | `How We Plan Your Cape Town Retreat \| Retreat Partners` (**53**) | **151** | `One person to call.` | 1,204 | 3 (all clean, hero eager+high) | `Organization`, `AboutPage`, `BreadcrumbList` | 5 (**no `FAQPage`**) | 7 |
| `/contact/` | `Plan a Cape Town Retreat \| Retreat Partners` (**43**) | **151** | `Tell us about your plans.` | 1,241 | 2 (all clean, hero eager+high) | `Organization`, `ContactPage`, `BreadcrumbList` | 5 (**no `FAQPage`**) | 7 |
| `/404.html` | `Page not found \| Retreat Partners Cape Town` (**43**) | 0 (`noindex`) | `Let’s get back.` | 29 | 0 | None | 0 | 0 |

### Additional Technical & Content Baseline Checks
- **Duplicates:** `0` duplicate titles, `0` duplicate meta descriptions, `0` duplicate H1s.
- **Heading hierarchy:** `0` skipped heading levels across all 8 HTML files.
- **Language / OG / Twitter:** All 7 indexable pages have `lang="en-ZA"`, `og:title`, `og:description`, `og:image`, and `twitter:card="summary_large_image"`. None have `hreflang`.
- **Fonts & preloads:** All 7 indexable pages preload self-hosted `/assets/newsreader.woff2` (`58,084 B`), `/assets/italic.woff2` (`64,520 B`), `/assets/dm-sans.woff2` (`36,932 B`).
- **Assets total:** `2,352,120 B` (`2.24 MiB`) across `site/dist/assets/`; `28` WebP files totaling `2,164,646 B` (`2.06 MiB`, desktop heroes `109–152 KB`, mobile heroes `51–85 KB`, inline photos `40–87 KB`). Unused-in-HTML files are only `dm-sans-OFL.txt` and `newsreader-OFL.txt` (font licenses).
- **Robots & Sitemap:** `robots.txt` allows `/` and points to `https://www.retreatpartners.co.za/sitemap.xml` (no `lastmod`, 7 URLs only).
- **JS-only hash fragments (20 links flagged by static anchor check):** `/corporate-retreats/`, `/private-wellness-retreats/`, `/programmes/`, and `/villa-partners/` link to `/contact/#<route>` (5× each). There are no matching HTML `id` attributes on `/contact/`; instead, `site/web/assets/site.js:70-73` intercepts `location.hash` to pre-select the enquiry dropdown (`#villa-partners`, `#corporate-retreats`, `#private-wellness-retreats`, `#programmes`). Not a functional bug, though static crawlers cannot match them to DOM IDs.
- **Build-system constraint to update during Phase 3:** `site/build.mjs:20` currently hard-fails if `pages.length !== 7 || new Set(routes).size !== 7 || images.flat().length !== 22`. It must be updated before adding new pillar/suburb/guide pages.
- **Contact / trust baseline:** `site/contact.json` still uses interim Indonesian WhatsApp `+62 822-3756-5997` (disclosed in `render.mjs:150` as an international desk). No email address, no `+27` SA phone number, no dedicated privacy/terms route.

---

## 6. Prioritized Issues to Beat (Checklist for AFTER Audit)

1. **P0 — Accessibility (`link-name`):** Fix `<a href="#overview">` mobile accessible name (`render.mjs:75` / `style.css:207`) so all routes hit **A11y 100/100**.
2. **P0 — SEO title length:** Shorten `/programmes/` `<title>` from **61 chars → ≤ 60 chars** (zero LibreCrawl SEO warnings).
3. **P0 — Architecture / Organic Coverage:** Remove the 7-page/22-image lock in `site/build.mjs:20` and expand beyond 7 URLs to cover data-validated Cape Town hubs, corporate/wellness/team-building sub-intents, practical guides, and comparison/cost pages (plus `llms.txt`, `lastmod` in `sitemap.xml`, and `BreadcrumbList` where applicable).
4. **P1 — Performance & CWV:**
   - Re-compress oversized WebP assets (`cape-town-retreat-planner-hero-mobile.webp`, `cape-town-team-day-hero-mobile.webp`, `plan-cape-town-retreat.webp`, `private-garden-yoga.webp`, etc.) and add a mobile crop variant for `/contact/` LCP (**2.7 s → < 2.0 s**).
   - Minify or inline critical CSS (`style.css`, 14.6 KB) to eliminate `render-blocking-insight` (70–190 ms savings).
   - Verify `/` and `/corporate-retreats/` single-route TBT (< 100 ms) and desktop + mobile Unlighthouse scores **≥ 98 avg**.
   - Upgrade `/assets/*` caching in `vercel.json` from `max-age=86400` to `public, max-age=31536000, immutable` (safe because `?v=<sha256>` hashes assets).
5. **P1 — Schema & AI-Search Readiness:**
   - Add `FAQPage` (or aligned Q&A / `HowTo` / `Article` schema on new guides) consistently on pages with FAQs where helpful for AI citation; ensure `Organization` schema accurately reflects `areaServed` and interim contact reality (never fabricate SA office or unverified ratings).
   - Add `/llms.txt` and ensure `robots.txt` explicitly allows major AI search crawlers while keeping `Sitemap:` accurate.
6. **P2 — Security Headers / Links / HTML Polish:**
   - Note CSP in `vercel.json` (`default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; ...`) — verify any inlined scripts/JSON-LD continue working cleanly (`application/ld+json` is unaffected by `script-src 'self'`).
   - Add `decoding="async"` / dimensions where needed on any new images; consider giving `/contact/` a crisp semantic `#brief` fallback notice for no-JS users linking to `#...` anchors.
   - Keep strict Fact Lock on `+62 822-3756-5997` until client confirms an approved `+27` number.
