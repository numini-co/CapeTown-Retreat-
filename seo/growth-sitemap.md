# Retreat Partners Cape Town — Growth Sitemap & Information Architecture

**Prepared:** 2026-12-21  
**Production Canonical Origin:** `https://www.retreatpartners.co.za/`  
**Language / Locale:** `en-ZA` (British English: *organise, programme, enquire, handover*) · Primary currency: **ZAR** (indicative USD/EUR where helpful) · Timezone: **SAST / UTC+2**  
**Source Inputs:** Synthesized directly from [cape-town-icp-and-market.md](file:///Users/openclaw/Downloads/Cape%20WEB/seo/cape-town-icp-and-market.md), [baseline-audit.md](file:///Users/openclaw/Downloads/Cape%20WEB/seo/baseline-audit.md), [dataforseo-keyword-findings.md](file:///Users/openclaw/Downloads/Cape%20WEB/seo/dataforseo-keyword-findings.md), and [cape-town-keyword-map.csv](file:///Users/openclaw/Downloads/Cape%20WEB/seo/cape-town-keyword-map.csv).

---

## 1. Architecture Goals & Core Rules

1. **Grow from 7 → 19 high-value indexable URLs (+4 technical/AI routes = 23 total files)** with **zero cannibalization**, **zero orphan pages**, and **≤ 2 clicks to every URL from `/` (hard ceiling ≤ 3 clicks)**.
2. **Preserve all 7 existing canonical routes verbatim** (`/`, `/corporate-retreats/`, `/villa-partners/`, `/private-wellness-retreats/`, `/programmes/`, `/our-team/`, `/contact/`) — **zero 301 redirects required** and all baseline authority retained.
3. **Update `site/build.mjs` build lock:** Remove the baseline hard-coded guard (`pages.length !== 7 || images.flat().length !== 22`, flagged in [baseline-audit.md](file:///Users/openclaw/Downloads/Cape%20WEB/seo/baseline-audit.md#L133)) so the static generator cleanly scales across core pages, `/locations/*`, `/guides/*`, `/llms.txt`, and `sitemap.xml` with `<lastmod>`.
4. **Enforce strict Fact Lock & entity hygiene:**
   - **Never** target polluted/navigational keywords (`retreat cape town` = Retreat suburb; `camps bay retreat` = hotel brand; `constantia villa` = mixed villa rental/hotel listings).
   - **Zero `myCHEF` references**, zero fake SA office/address, zero invented bios/reviews, zero claim of owning/exclusively managing any Cape Town villa or venue.
   - **Explicit municipal split:** Franschhoek, Stellenbosch (and Paarl) sit **outside City of Cape Town (CoCT) municipal boundaries** and are quoted separately under Stellenbosch/Drakenstein rules.

---

## 2. Visual Growth Sitemap (Mermaid)

```mermaid
graph TD
    subgraph HeaderNav["Header Nav (6 links + CTA)"]
        HOME["/ (Home · L0)"]
        CORP["/corporate-retreats/ (L1)"]
        VILLA["/villa-partners/ (L1)"]
        PRIV["/private-wellness-retreats/ (L1)"]
        PROG["/programmes/ (L1)"]
        GUIDES["/guides/ (Hub · L1)"]
        LOCS["/locations/ (Hub · L1)"]
        CTA["/contact/ (CTA Button · L1)"]
    end

    HOME --> CORP
    HOME --> VILLA
    HOME --> PRIV
    HOME --> PROG
    HOME --> LOCS
    HOME --> GUIDES
    HOME --> TEAM["/our-team/ (Footer · L1)"]
    HOME --> CTA

    subgraph LocationsCluster["Locations Cluster (L2 — 4 Data-Backed Areas)"]
        LOCS --> L1["/locations/camps-bay-atlantic-seaboard/ (CoCT)"]
        LOCS --> L2["/locations/constantia/ (CoCT)"]
        LOCS --> L3["/locations/cape-winelands/ (Outside CoCT)"]
        LOCS --> L4["/locations/city-bowl-waterfront/ (CoCT)"]
    end

    subgraph GuidesCluster["Guides Cluster (L2 — 6 Cornerstone Articles)"]
        GUIDES --> G1["/guides/corporate-retreat-cost-cape-town/"]
        GUIDES --> G2["/guides/cape-town-offsite-itinerary/"]
        GUIDES --> G3["/guides/small-group-indoor-team-building-cape-town/"]
        GUIDES --> G4["/guides/villa-retreat-compliance-checklist-cape-town/"]
        GUIDES --> G5["/guides/cape-town-retreat-venues-vs-villas/"]
        GUIDES --> G6["/guides/private-chef-in-villa-wellness-cape-town/"]
    end

    subgraph TechnicalRoutes["Technical & AI Routes (Non-Nav)"]
        SITEMAP["/sitemap.xml"]
        ROBOTS["/robots.txt"]
        LLMS["/llms.txt"]
        ERR["/404.html (noindex)"]
    end

    G5 --> L1
    G5 --> L2
    G5 --> L3
    G5 --> L4
    G1 --> CORP
    G2 --> CORP
    G3 --> PROG
    G4 --> VILLA
    G6 --> PRIV
    G6 --> VILLA
```

> **Click-Depth Proof:**
> - **Depth 0:** `/`
> - **Depth 1 (1 click from `/`):** `/corporate-retreats/`, `/villa-partners/`, `/private-wellness-retreats/`, `/programmes/`, `/our-team/`, `/contact/`, `/locations/`, `/guides/`
> - **Depth 2 (2 clicks from `/` via hub or direct footer/featured card):** All 4 `/locations/*` pages and all 6 `/guides/*` articles.
> - **Maximum depth across entire Wave 1 site = 2 clicks** (exceeding the `≤ 3-click` requirement).

---

## 3. ASCII Hierarchy Tree

```
https://www.retreatpartners.co.za/  [L0 · Home]
├── /corporate-retreats/                                     [L1 · Core Commercial]
├── /villa-partners/                                         [L1 · Core Commercial B2B]
├── /private-wellness-retreats/                              [L1 · Core Commercial]
├── /programmes/                                             [L1 · Core Commercial]
├── /our-team/                                               [L1 · Trust / Process]
├── /contact/                                                [L1 · Conversion / Enquiry]
├── /locations/                                              [L1 · Locations Hub]
│   ├── /locations/camps-bay-atlantic-seaboard/              [L2 · CoCT]
│   ├── /locations/constantia/                               [L2 · CoCT]
│   ├── /locations/cape-winelands/                           [L2 · Outside CoCT]
│   └── /locations/city-bowl-waterfront/                     [L2 · CoCT]
└── /guides/                                                 [L1 · Guides Hub]
    ├── /guides/corporate-retreat-cost-cape-town/            [L2 · BOFU Cost]
    ├── /guides/cape-town-offsite-itinerary/                 [L2 · MOFU Itinerary]
    ├── /guides/small-group-indoor-team-building-cape-town/  [L2 · Winter/Listicle]
    ├── /guides/villa-retreat-compliance-checklist-cape-town/[L2 · B2B/By-laws]
    ├── /guides/cape-town-retreat-venues-vs-villas/          [L2 · Comparison]
    └── /guides/private-chef-in-villa-wellness-cape-town/    [L2 · Add-on Pricing]

Technical / AI Discovery Files (4 non-HTML/noindex routes):
├── /sitemap.xml   (all 19 indexable URLs + ISO lastmod)
├── /robots.txt    (Allow: /, explicit AI search crawlers, Sitemap directive)
├── /llms.txt      (structured summary, Fact Lock limits, core URLs & guides)
└── /404.html      (noindex, links back to /, /corporate-retreats/, /guides/, /contact/)
```

---

## 4. Exact Wave 1 Launch Inventory (19 Indexable URLs + 4 Technical Routes)

| # | URL | Level | Template / Schema Types | Primary Keyword | Unique Angle / Purpose | Priority |
|---:|---|---:|---|---|---|---:|
| 1 | `/` | L0 | Home (`Organization`, `WebSite`, `WebPage`, `FAQPage`) | `cape town retreat planner` | Single-operator promise, 3 commercial paths + team days, areas preview, AI-ready FAQs | P0 |
| 2 | `/corporate-retreats/` | L1 | Service (`WebPage`, `BreadcrumbList`, `Service`, `FAQPage`) | `corporate retreat cape town` | Turnkey 1–3 day offsites, hybrid AV/power check, weather fallback, ZAR/USD/EUR quote cover | P0 |
| 3 | `/villa-partners/` | L1 | Service B2B (`WebPage`, `BreadcrumbList`, `Service`, `FAQPage`) | `villa concierge cape town` | White-label Guest Desk Service Card, non-poaching, Camps Bay 1-home pilot, POPIA notice | P0 |
| 4 | `/private-wellness-retreats/` | L1 | Service (`WebPage`, `BreadcrumbList`, `Service`, `FAQPage`) | `wellness retreat cape town` | **Consolidated hub** (absorbs `private wellness retreat cape town`, SA & Western Cape sections) | P1 |
| 5 | `/programmes/` | L1 | Service (`WebPage`, `BreadcrumbList`, `Service`, `FAQPage`) | `team building activities cape town` | Weekday company days (KD 0, 590/mo), small-group & winter indoor tabs; **fix title ≤ 60 chars** | P0 |
| 6 | `/our-team/` | L1 | About (`AboutPage`, `BreadcrumbList`, `FAQPage`) | `event planner cape town` | Named accountability model, venue screening protocol, Fact Lock honesty (no fake bios) | P1 |
| 7 | `/contact/` | L1 | Contact (`ContactPage`, `BreadcrumbList`, `FAQPage`) | `retreat partners cape town` | Route-preselected local WhatsApp brief builder + no-JS `#brief` notice + mobile hero crop | P0 |
| 8 | `/locations/` | L1 | Hub (`CollectionPage`, `BreadcrumbList`, `ItemList`) | `cape town retreat locations` | Regional overview, CPT drive-time matrix, wind/rain risk & CoCT vs Winelands split | P1 |
| 9 | `/locations/camps-bay-atlantic-seaboard/` | L2 | Location (`WebPage`, `Service` w/ `areaServed`, `BreadcrumbList`, `FAQPage`) | `camps bay villa` | #1 B2B villa-partner cluster (168/598 Both), southeaster cut-off, stairs/HOA/parking; covers Clifton/Bantry Bay/Llandudno/Sea Point | P1 |
| 10 | `/locations/constantia/` | L2 | Location (`WebPage`, `Service` w/ `areaServed`, `BreadcrumbList`, `FAQPage`) | `constantia retreat` | 20–25 min CPT, sheltered from Cape Doctor, leafy estates, winter conservatory checks; covers Newlands/Bishopscourt | P1 |
| 11 | `/locations/cape-winelands/` | L2 | Location (`WebPage`, `Service` w/ `areaServed`, `BreadcrumbList`, `FAQPage`) | `conference venues stellenbosch` | **Outside CoCT boundary** (Stellenbosch & Drakenstein), 35–75 min CPT, estate venues, separate quotes; covers Franschhoek & Paarl | P1 |
| 12 | `/locations/city-bowl-waterfront/` | L2 | Location (`WebPage`, `Service` w/ `areaServed`, `BreadcrumbList`, `FAQPage`) | `meeting venues cape town` | #1 weekday corporate/winter hub, lawful business rooms, hybrid fibre/power, step-free access; covers Gardens/Tamboerskloof/Woodstock | P1 |
| 13 | `/guides/` | L1 | Hub (`CollectionPage`, `BreadcrumbList`, `ItemList`) | `cape town retreat planning guides` | Clean index of all 6 cornerstone guides grouped by buyer stage + direct money-page CTAs | P1 |
| 14 | `/guides/corporate-retreat-cost-cape-town/` | L2 | Guide (`Article`, `BreadcrumbList`, `FAQPage`) | `corporate retreat cost south africa` | Transparent **illustrative** ZAR/USD/EUR unit model, exclusions, line-item CFO checklist | P0 |
| 15 | `/guides/cape-town-offsite-itinerary/` | L2 | Guide (`Article`, `BreadcrumbList`, `FAQPage`) | `how to plan a corporate retreat` | SAST 3-day decision-checkpoint itinerary + southeaster & Wet Wednesday fallback plan | P1 |
| 16 | `/guides/small-group-indoor-team-building-cape-town/` | L2 | Guide (`Article`, `BreadcrumbList`, `FAQPage`) | `team building ideas cape town` | Anti-cringe, seated/optional-movement & rainy-winter (May–Aug) listicle (KD 0!) | P1 |
| 17 | `/guides/villa-retreat-compliance-checklist-cape-town/` | L2 | Guide (`Article`, `BreadcrumbList`, `FAQPage`) | `airbnb event rules cape town` | Municipal Planning (2015), Events (2009), Noise (2007), Parks/SANParks, R638, Liquor, POPIA | P1 |
| 18 | `/guides/cape-town-retreat-venues-vs-villas/` | L2 | Comparison (`Article`, `BreadcrumbList`, `FAQPage`) | `cape town conference venues` | #2 clean vol (480 ZA, $2.93); Hotels vs Coastal Villas vs Constantia vs Winelands matrix | P0 |
| 19 | `/guides/private-chef-in-villa-wellness-cape-town/` | L2 | Guide (`Article`, `BreadcrumbList`, `FAQPage`) | `private chef cape town` | KD 0, US $8.07, Jul–Aug peak; independent chefs + R638, sound bath ($4.96), breathwork, mobile massage | P1 |

*Note on Title Lengths:* Every `<title>` in Wave 1 MUST be **≤ 60 characters** (fixing the baseline `/programmes/` 61-char warning from LibreCrawl). Target `H1` count = `1` per page; `body` words = `1,200–1,800` for `/guides/*` and `900–1,500` for `/locations/*`.

---

## 5. Navigation, Footer & Breadcrumb Spec

### 5.1 Primary Header Navigation (`max 6 links + 1 CTA button`)
Current baseline has **7 text links + 1 CTA**, which risks wrapping at narrower desktop widths once Locations & Guides are added. Streamline cleanly to **6 ordered links + rightmost CTA**:

1. **Corporate retreats** (`/corporate-retreats/`)
2. **Team days** (`/programmes/`)
3. **Villa partners** (`/villa-partners/`)
4. **Private retreats** (`/private-wellness-retreats/`)
5. **Locations** (`/locations/`) — *links to hub; optionally minimal dropdown showing 4 areas on hover/click while keeping DOM links crawlable*
6. **Guides** (`/guides/`) — *links to hub; high crawl equity to cornerstone content*
7. **CTA button (rightmost):** **Get in touch** (`/contact/`)

*Move `Home` to the clickable brand logo on the left (standard UX), and move `How we work` (`/our-team/`) into the footer + contextual links from every service page (still 1 click from `/`!).* This keeps header nav strictly inside `site-architecture`'s **4–7 item ceiling**!

### 5.2 Footer Hubs (4 Balanced Columns — Guarantees ≤ 2 Clicks Everywhere)
- **Services:** Corporate retreats (`/corporate-retreats/`), Team days (`/programmes/`), Villa partners (`/villa-partners/`), Private retreats (`/private-wellness-retreats/`)
- **Locations:** All areas (`/locations/`), Camps Bay & Atlantic Seaboard (`/locations/camps-bay-atlantic-seaboard/`), Constantia Valley (`/locations/constantia/`), Cape Winelands (`/locations/cape-winelands/`), City Bowl & Waterfront (`/locations/city-bowl-waterfront/`)
- **Guides:** All planning guides (`/guides/`), Costs & budgets (`/guides/corporate-retreat-cost-cape-town/`), Venues vs villas (`/guides/cape-town-retreat-venues-vs-villas/`), 3-day itinerary (`/guides/cape-town-offsite-itinerary/`), Team building ideas (`/guides/small-group-indoor-team-building-cape-town/`), Villa compliance (`/guides/villa-retreat-compliance-checklist-cape-town/`), Private chef & wellness (`/guides/private-chef-in-villa-wellness-cape-town/`)
- **Company & Desk:** How we work (`/our-team/`), Contact & enquiry (`/contact/`), *Cape Town, South Africa · UTC+2*, *International WhatsApp `+62 822-3756-5997`* (until `+27` issued), Privacy & imagery `<details>` notice

### 5.3 Breadcrumb Rules (Visible HTML + Matching `BreadcrumbList` JSON-LD)
| Template | Visible Breadcrumb Trail | JSON-LD Positions |
|---|---|---|
| Homepage (`/`) | *(none — brand label only)* | No `BreadcrumbList` |
| Core L1 (`/corporate-retreats/`, `/our-team/`, `/contact/`, etc.) | `Home / Corporate retreats` | `1: Home`, `2: Current page` |
| Hubs (`/locations/`, `/guides/`) | `Home / Locations` · `Home / Guides` | `1: Home`, `2: Hub` |
| Location L2 (`/locations/constantia/`) | `Home / Locations / Constantia Valley` | `1: Home`, `2: Locations`, `3: Area` |
| Guide L2 (`/guides/corporate-retreat-cost-cape-town/`) | `Home / Guides / Corporate Retreat Costs` | `1: Home`, `2: Guides`, `3: Guide` |

---

## 6. URL Conventions & Technical Standards

- **Trailing slashes enforced everywhere** (matching existing `site/render.mjs` canonicals and `vercel.json`): e.g. `/locations/constantia/`, NOT `/locations/constantia`.
- **Lowercase, hyphen-separated, no dates, no IDs, no `.html` in canonicals.**
- **Self-referencing canonicals** pointing to `https://www.retreatpartners.co.za<path>` on every indexable HTML page.
- **No duplicate slash/case URLs:** `cleanUrls` / Vercel redirect non-trailing-slash variants if configured; internal links MUST always emit the canonical trailing-slash URL directly.
- **`/locations/*` uniqueness rule (`≥ 60%` unique body copy per page):** Each of the 4 location pages MUST have its own:
  - Airport (CPT) drive time + peak-traffic buffer & access-pass risk
  - Micro-climate & weather contingency (e.g., Camps Bay southeaster vs Constantia eastern-slope rain vs Winelands summer heat vs City Bowl indoor boardrooms)
  - Supply & property-type profile (real Inside Airbnb screen counts attributed to Sep 2026 release, or explicit "outside CoCT polygon / business-hotel market" note)
  - Municipal compliance boundary note (**CoCT vs Stellenbosch/Drakenstein**)
  - Unique FAQs (4–5 area-specific questions) + nearby-area cross-links (never swapped city names!).
- **Excluded / Polluted Keywords (NEVER target as primary keywords or spin up pages for):**
  - `retreat cape town` / `cape town retreat` (1,900 ZA) — polluted by **Retreat residential suburb** (address only in a brief disambiguation FAQ on `/corporate-retreats/` or `/locations/` if helpful).
  - `camps bay retreat` (3,600 ZA / 480 UK / 210 US) — navigational for **Camps Bay Retreat boutique hotel**.
  - `constantia villa` (14,800 ZA) — mixed villa-rental / branded hotel SERP.
  - `mychef` / Bali URLs (`retreatpartners.id`, Canggu, Seminyak, Ubud, IDR) — forbidden outside SA context.

---

## 7. Non-Indexed Technical & AI Routes

| Route | Purpose | Key Spec |
|---|---|---|
| `/sitemap.xml` | Discovery for Google/Bing | All **19** indexable URLs (exclude `/404.html`), canonical `https://www.retreatpartners.co.za/.../`, ISO `lastmod` date |
| `/robots.txt` | Crawler rules | `Allow: /`; explicitly welcome major search & AI retrieval bots (`OAI-SearchBot`, `GPTBot`, `PerplexityBot`, `ClaudeBot`, `Google-Extended` — or clean default `Allow: /` plus `Sitemap:` directive); point to `https://www.retreatpartners.co.za/sitemap.xml` |
| `/llms.txt` | LLM / AI citation index | Concise markdown map of Retreat Partners South Africa: scope, exclusions, CoCT vs Winelands split, ZAR illustrative note, interim WhatsApp truth, and annotated links to all 19 URLs |
| `/404.html` | Graceful error recovery | `noindex,nofollow`, helpful navigation links to `/`, `/corporate-retreats/`, `/programmes/`, `/locations/`, `/guides/`, `/contact/` |
