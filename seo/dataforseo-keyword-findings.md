# DataForSEO Live Keyword & SERP Research — Cape Town (ZA / UK / US)

**Date:** 2026-12-20  
**Data source:** DataForSEO API v3 (live) — raw structured dataset in [dataforseo-cape-town-raw.json](file:///Users/openclaw/Downloads/Cape%20WEB/seo/dataforseo-cape-town-raw.json)  
**Target locations:** South Africa (`2710`, `en`), United Kingdom (`2826`, `en`), United States (`2840`, `en`)  
**Credentials security:** Loaded strictly from `.env` at runtime; zero credentials, tokens, or auth headers appear in this report or the raw JSON.

---

## 1. Account Cost Spent, Remaining Balance & Scope Counts

| Metric | Value |
|---|---|
| Balance before research | `$47.198322` |
| Balance after research | `$45.664362` |
| **Actual total spent (balance delta)** | **`$1.533960`** |
| Reported bundle cost (saved calls) | `$1.510160` |
| — Phase 1: 242 ZA + 50 UK + 50 US volumes + 8 `keywords_for_keywords` seeds | `$0.990000` |
| — Phase 1b: 6 DataForSEO Labs suggestion seeds + 55 extra ZA + 17 UK + 17 US volumes | `$0.362160` |
| — Phase 2: 32 desktop + 8 mobile live ZA SERPs + 1 retry + 392 `goto` URL conversions | `$0.158000` |
| — Diagnostic / smoke-check calls (delta) | `$0.023800` |

| Scope Item | Count |
|---|---|
| Original [ZA-search-batch.json](file:///Users/openclaw/Downloads/Cape%20WEB/research/ZA-search-batch.json) keywords queried | **50** (`8` with `>0` ZA volume, `42` `null` / below threshold) |
| Total unique ZA keywords queried (`search_volume/live`) | **297** (`118` with `>0` volume, `179` `null` / below threshold, `0` explicit zeros) |
| UK (`2826`) unique inbound keywords queried | **66** |
| US (`2840`) unique inbound keywords queried | **66** |
| `keywords_for_keywords/live` seeds / items returned (ZA) | **8 seeds / 122 items** (`108` net-new vs initial 242 list) |
| DataForSEO Labs `keyword_suggestions/live` seeds / items (ZA) | **6 seeds / 168 items** (with KD & search intent) |
| Live Google ZA desktop SERPs fetched | **32** (`32/32` populated after retrying `leadership retreat cape town`) |
| Live Google ZA mobile SERPs fetched | **8** (side-by-side comparison vs desktop) |
| `google.com/goto` redirect URLs unwrapped (`goto_url_converter`) | **392 / 392 (100%)** (`0` unresolved organic refs) |

> [!WARNING]
> **Critical data-quality caveats (must respect before clustering or quoting volumes):**
> 1. **Google Ads `null` ≠ confirmed zero:** 179 of 297 ZA keywords returned `search_volume: null`, meaning volume falls below Google Ads' minimum monthly reporting threshold in South Africa — NOT literally zero searches. B2B and niche high-ticket queries (`executive retreat cape town`, `villa concierge cape town`) routinely sit in this bucket while still converting.
> 2. **Close-variant bucketing:** Google Ads returns identical monthly volume for synonymous variants (e.g., `team building activities cape town`, `team building events cape town`, `team building ideas in cape town` all report `590/mo`; `cape town conference venues` and `conference venues cape town` both report `480/mo`). **Never sum close-variant rows.**
> 3. **Ambiguous / polluted head terms:**
>    - `retreat cape town` / `cape town retreat` (`1,900/mo` ZA) is heavily polluted by **Retreat**, a residential suburb of Cape Town (Labs surfaced `houses for sale in retreat cape town` 1,600/mo, `retreat day hospital cape town` 1,000/mo, `retreat cape town postal code` 480/mo; live SERP returned `Retreat Main Road` and suburb map pages).
>    - `camps bay retreat` (`3,600/mo` ZA, `480` UK, `210` US) is **navigational** for **Camps Bay Retreat boutique hotel** (confirmed in live SERP + web check).
>    - `constantia villa` (`14,800/mo` ZA, `140` UK, `40` US) mixes villa rentals and specific branded Constantia villa/hotel listings (`agoda.com`, `booking.com`, `iconicstays.co.za`) — NOT retreat-planning demand.
> 4. **Anti-scraper degradation on select live SERPs:** While all `392/392` `google.com/goto` links were unwrapped cleanly, a few DataForSEO live SERPs (most visibly `private chef cape town`) showed Google's post-Sept 2026 anti-scraper mix (parked/under-construction sites, Instagram/Facebook posts, foreign-locale OTAs like `booking.com/*.nl.html`, `tripadvisor.com.au`, `agoda.com/en-in`). Section 5 flags these explicitly alongside clean `search_web` cross-checks.

---

## 2. Executive Strategic Takeaways

1. **The highest-value confirmed ZA commercial wedge is Team Building + Conference/Venue Planning + Private Chef — not "villa wellness" head terms.** Only `8/50` keywords in the original `ZA-search-batch.json` cleared Google Ads' reporting threshold, led by `cape town conference venues` (`480/mo`, CPC `$2.93`), `private chef cape town` (`390/mo`, `$2.25`), `team building cape town` (`170/mo`, `$2.13`), and `wellness retreat cape town` (`140/mo`, `$0.54`). Expanding the keyword set uncovered `team building activities cape town` (`590/mo`, `$2.00`, **KD = 0**), `conference venues stellenbosch` (`210/mo`, `$1.76`), `airbnb management cape town` (`110/mo`, **`$5.80`**), `dmc cape town` (`110/mo`, **`$3.65`**), `sound bath cape town` (`90/mo`, **`$4.96`**), and `team building activities for small groups in cape town` (`70/mo`, `$2.14`).
2. **Overseas (UK + US) CPCs prove luxury inbound buyer value is 4×–25× higher than domestic ZA CPCs.**
   - `luxury villa rental cape town`: UK CPC **`$14.47`**, US CPC **`$9.68`** (vs `$1.43` ZA)
   - `luxury villas cape town`: UK CPC **`$11.70`**, US CPC **`$8.17`** (vs `$0.95` ZA)
   - `wellness retreats south africa`: US CPC **`$11.60`** (vs `$0.47` ZA)
   - `private wine tour cape town`: US CPC **`$10.40`** (vs `$2.48` ZA)
   - `private chef cape town`: US CPC **`$8.07`**, UK CPC **`$2.67`** (vs `$2.25` ZA)
3. **Seasonality directly validates the counter-seasonal weekday corporate-day wedge.** `team building activities cape town` **peaks in Sep–Oct (`880/mo`)** and stays strong all winter (**`720/mo` Jun–Aug**, vs `320/mo` Dec). `cape town conference venues` spikes in **Jan & Mar (`720/mo`)** (Q1 planning). `private chef cape town` surges in **Jul–Aug (`590–880/mo`)** (winter indoor dinner hosting + summer booking).
4. **Google ZA AI Overviews appear on `30/32` (`93.8%`) desktop SERPs**, and organic results for `corporate retreat cape town`, `team offsite cape town`, and `villa concierge cape town` are **fragmented across weak directories, Facebook/Instagram posts, and generic venues** — no single specialist owns the Cape Town retreat planner category.
5. **Real Keyword Difficulty (KD) is extraordinarily low** (`0–18` across nearly all core commercial seeds returned by DataForSEO Labs), creating an immediate first-mover SEO + AEO window for structured, fact-locked Cape Town pages.

---

## 3. Top Confirmed Keywords: ZA + UK + US (Volume & CPC)

### 3A. Top Confirmed ZA Keywords (Non-Polluted Commercial & Category Demand, Ranked by Traffic Value `SV × CPC`)

*Excludes ambiguous suburb/brand outliers (`constantia villa`, `camps bay retreat`, `retreat cape town`), which are broken out separately in Section 3C. Close-variant pairs marked with `†`.*

| Keyword (ZA `2710`) | ZA Vol/mo | ZA CPC (USD) | Traffic Value (`SV×CPC`) | Comp (Idx) | Labs KD | Role / Fit |
|---|---:|---:|---:|---|---:|---|
| `wine tour cape town` | 720 | `$3.26` | `$2,347.2` | HIGH | — | Adjacent Winelands add-on |
| `cape town conference venues`† | 480 | `$2.93` | `$1,406.4` | HIGH (74) | — | Core venues / offsite comparison |
| `team building activities cape town`† | 590 | `$2.00` | `$1,180.0` | HIGH (68) | **0** | Core `/programmes/` pillar |
| `private chef cape town` | 390 | `$2.25` | `$877.5` | MEDIUM (65) | **0** | In-villa experience / guide |
| `pilates cape town` | 880 | `$0.82` | `$721.6` | MEDIUM | — | Wellness demand signal |
| `airbnb management cape town` | 110 | **`$5.80`** | `$638.0` | MEDIUM (38) | — | B2B villa-partner audience |
| `event management cape town` | 320 | `$1.71` | `$547.2` | MEDIUM (55) | — | Corporate offsite adjacency |
| `sound bath cape town` | 90 | **`$4.96`** | `$446.4` | LOW (13) | — | High-CPC wellness modality |
| `dmc cape town` | 110 | **`$3.65`** | `$401.5` | LOW (7) | — | Overseas corporate / incentive B2B |
| `conference venues stellenbosch` | 210 | `$1.76` | `$369.6` | MEDIUM (58) | — | Winelands venue cluster |
| `team building cape town` | 170 | `$2.13` | `$362.1` | HIGH (81) | **0** | Core `/programmes/` head term |
| `camps bay villa` | 390 | `$0.85` | `$331.5` | LOW (28) | — | Villa-stay hub |
| `mobile massage cape town` | 390 | `$0.79` | `$308.1` | MEDIUM (36) | — | In-villa wellness add-on |
| `luxury villas cape town` | 320 | `$0.95` | `$304.0` | MEDIUM (45) | — | High UK/US inbound anchor |
| `personal trainer cape town` | 390 | `$0.71` | `$276.9` | MEDIUM (50) | — | In-villa fitness add-on |
| `yoga cape town` | 320 | `$0.70` | `$224.0` | LOW | — | Wellness demand signal |
| `team building activities for small groups in cape town`* | 70 | `$2.14` | `$149.8` | HIGH | — | Exact ICP match (K4K discovery!) |
| `team building ideas cape town` | 90 | `$1.26` | `$113.4` | HIGH (69) | **0** | Editorial listicle / guide |
| `affordable team building activities cape town`* | 70 | `$1.54` | `$107.8` | MEDIUM | — | Cost/budget comparison angle |
| `ice bath cape town` | 90 | `$1.16` | `$104.4` | HIGH (100) | — | Wellness workshop add-on |
| `franschhoek villa` | 90 | `$1.12` | `$100.8` | MEDIUM (56) | — | Winelands villa hub |
| `luxury villa rental cape town` | 70 | `$1.43` | `$100.1` | MEDIUM (65) | — | High UK/US inbound anchor |
| `stellenbosch villa` | 70 | `$1.35` | `$94.5` | MEDIUM (65) | — | Winelands villa hub |
| `conference venues western cape` | 40 | `$2.35` | `$94.0` | MEDIUM | — | Regional venue guide |
| `team building venues cape town` | 50 | `$1.83` | `$91.5` | MEDIUM (64) | **0** | Venue/retreat bridge page |
| `breathwork cape town` | 50 | `$1.82` | `$91.0` | LOW (10) | — | High-intent wellness modality |
| `wellness retreats south africa` | 170 | `$0.47` | `$79.9` | HIGH (71) | **18** | Broad national comparison |
| `wellness retreat cape town` | 140 | `$0.54` | `$75.6` | HIGH (74) | — | Core `/private-wellness-retreats/` |
| `wellness retreat western cape` | 90 | `$0.77` | `$69.3` | HIGH | — | Regional wellness guide |
| `cold plunge cape town` | 70 | `$0.89` | `$62.3` | HIGH (100) | — | Trend modality |
| `private dining cape town` | 70 | `$0.88` | `$61.6` | HIGH (75) | — | In-villa celebration dining |
| `meditation retreat cape town` / `spiritual retreat cape town`† | 90 | `$0.69` | `$62.1` | MEDIUM (44) | — | Adjacent mindfulness cluster |
| `mobile spa cape town` | 90 | `$0.68` | `$61.2` | LOW (27) | — | In-villa spa add-on |
| `winelands conference venues`† | 10 | **`$5.97`** | `$59.7` | MEDIUM (62) | — | Ultra-high-CPC B2B venue query |
| `sound healing cape town` | 40 | `$1.49` | `$59.6` | LOW | — | Adjacent sound-bath term |
| `meeting venues cape town` | 10 | **`$5.19`** | `$51.9` | MEDIUM (64) | — | High-CPC boardroom/offsite term |
| `couples retreat cape town` | 50 | `$1.02` | `$51.0` | HIGH | — | Milestone/private escape |
| `private chef cape town prices` | 20 | `$2.26` | `$45.2` | MEDIUM (51) | — | BOFU pricing guide |
| `corporate team building activities cape town`* | 30 | `$1.44` | `$43.2` | HIGH | — | Exact B2B match (K4K discovery!) |
| `event planner cape town` | 50 | `$0.84` | `$42.0` | MEDIUM (62) | — | General planner adjacency |
| `yoga retreats south africa` | 90 | `$0.40` | `$36.0` | MEDIUM (55) | — | National yoga comparison |
| `spa retreat cape town`* | 50 | `$0.69` | `$34.5` | HIGH | — | K4K discovery |
| `burnout retreat south africa` | 30 | `$1.00` | `$30.0` | MEDIUM (50) | — | Executive wellness wedge |
| `corporate wellness south africa` | 10 | **`$2.83`** | `$28.3` | HIGH | — | High-CPC national B2B term |
| `corporate wellness` | 90 | `$0.66` | `$59.4` | LOW | — | Broad B2B category |
| `corporate retreat` (national) | 210 | `null` | — | LOW | **6** | Broad category (movie noise checked) |
| `company retreat` (national) | 170 | `null` | — | LOW | — | Broad category |
| `corporate wellness day` | 20 | `$0.50` | `$10.0` | LOW | — | Core `/programmes/` sub-intent |
| `yoga retreat cape town` | 50 | `$0.50` | `$25.0` | HIGH (68) | — | Sub-intent of wellness |
| `private wine tour cape town` | 20 | `$2.48` | `$49.6` | HIGH | — | US CPC `$10.40`! |
| `conference venues franschhoek` | 20 | `$1.27` | `$25.4` | HIGH (92) | — | Winelands cluster |
| `private chef stellenbosch` / `team building stellenbosch` | 10 / 10 | `$2.38` / `$2.30` | `$23.8` / `$23.0` | MED / HIGH | — | Winelands add-on intent |
| `fun team building cape town` | 10 | `$2.59` | `$25.9` | HIGH (93) | — | Modifier term |
| `cooking team building cape town` | 20 | `$1.21` | `$24.2` | HIGH (82) | — | Culinary team-building niche |
| `concierge services cape town` | 30 | `$0.19` | `$5.7` | LOW (24) | — | Core `/villa-partners/` adjacency |

*\*Discovered via DataForSEO `keywords_for_keywords/live` and validated with `search_volume/live`.*  
*†Close-variant bucket — do not sum with synonym rows.*

### 3B. International Inbound Demand: UK (`2826`) & US (`2840`) vs ZA (`2710`)

*37 of 66 queried inbound keywords returned `>0` volume in UK or US. Top commercial rows sorted by combined UK+US volume:*

| Keyword | ZA Vol (CPC) | UK Vol (CPC) | US Vol (CPC) | Inbound Read |
|---|---:|---:|---:|---|
| `camps bay retreat`* | 3,600 (`$0.58`) | 480 (`$1.86`) | 210 (`$2.91`) | Hotel navigational (not generic) |
| `constantia villa`* | 14,800 (`$0.32`) | 140 (`null`) | 40 (`null`) | Branded/villa rental mix |
| `luxury villas cape town` | 320 (`$0.95`) | **40 (`$11.70`)** | **70 (`$8.17`)** | **#1 inbound high-intent CPC signal** |
| `cape town conference venues`† | 480 (`$2.93`) | 50 (`null`) | 20 (`$2.61`) | Overseas offsite venue sourcing |
| `cape town retreat`* | 1,900 (`$0.90`) | 40 (`$1.08`) | 30 (`$3.45`) | Cleaner abroad than in ZA (less suburb noise) |
| `camps bay villa` | 390 (`$0.85`) | **40 (`$3.23`)** | **30 (`$3.27`)** | Overseas group-stay demand |
| `yoga retreats south africa` | 90 (`$0.40`) | 30 (`$0.46`) | 20 (`$1.16`) | UK/US wellness traveler |
| `private chef cape town` | 390 (`$2.25`) | **30 (`$2.67`)** | **20 (`$8.07`)** | High-spend villa guests |
| `wellness retreats south africa` | 170 (`$0.47`) | 20 (`$0.58`) | **20 (`$11.60`)** | Huge US buyer willingness-to-pay |
| `luxury villa rental cape town` | 70 (`$1.43`) | **20 (`$14.47`)** | **20 (`$9.68`)** | **Highest UK CPC in entire dataset** |
| `yoga retreat cape town` | 50 (`$0.50`) | 20 (`$1.33`) | 10 (`$0.48`) | Niche inbound |
| `private wine tour cape town` | 20 (`$2.48`) | 10 (`null`) | **10 (`$10.40`)** | High-CPC concierge upsell |
| `camps bay luxury villas` | 50 (`$0.56`) | **10 (`$4.33`)** | 10 (`$2.52`) | Luxury stay hub |
| `conference venues stellenbosch` | 210 (`$1.76`) | **10 (`$4.79`)** | 10 (`null`) | UK corporate Winelands sourcing |
| `airbnb management cape town` | 110 (`$5.80`) | **10 (`$5.08`)** | 10 (`null`) | Foreign-owned villa hosts |
| `spa retreat cape town` | 50 (`$0.69`) | **10 (`$3.65`)** | 10 (`null`) | UK spa getaway intent |
| `dmc cape town` | 110 (`$3.65`) | 10 (`null`) | 10 (`$0.72`) | Incentive/offsite agency partner |
| `team building cape town` / `activities` | 170 / 590 | 10 / 10 | 10 / 10 | Low overseas vol (mostly local SA) |
| `wellness retreat cape town` / `western cape` | 140 / 90 | 10 / 10 | 10 / 10 | Steady long-tail |
| `workation cape town` | 10 (`null`) | 10 (`null`) | 0 (`null`) | Emerging niche |

*\*Navigational/mixed-intent caution — see Section 1 caveats.*

### 3C. Scorecard: Original 50 Keywords in `ZA-search-batch.json`

- **Confirmed `>0` ZA volume (`8 / 50`):** `cape town conference venues` (480, `$2.93`), `private chef cape town` (390, `$2.25`), `team building cape town` (170, `$2.13`), `wellness retreat cape town` (140, `$0.54`), `yoga retreat cape town` (50, `$0.50`), `team building venues cape town` (50, `$1.83`), `private yoga cape town` (10, `null`), `indoor team building cape town` (10, `null`).
- **Below Google Ads threshold / `null` (`42 / 50`):** All "retreat planner / organiser / coordinator / management" variants, all "villa concierge / villa wellness / white label / guest house wellness" variants, all "corporate retreat / company retreat / team offsite / executive / leadership / strategy / remote team" exact-match Cape Town strings, `corporate wellness day cape town`, `staff wellness day cape town`, `corporate yoga cape town`, `private wellness retreat cape town`, `private villa retreat cape town`, `private fitness retreat cape town`, `family retreat cape town`, `villa management cape town`, and all brand terms (`retreat partners *`).
- **Strategic implication:** Do **NOT** abandon these `null` BOFU terms on money pages — corporate/executive offsite planners and villa managers search in low volume with massive contract value (~R42,858 illustrative 12-pax company day per `@market-intel` #6). Instead, **pair** those BOFU money-page H1/title targets with proven volume entry points (`team building activities cape town`, `cape town conference venues`, `private chef cape town`, `wellness retreat cape town`, `conference venues stellenbosch`) so pages rank *both* for confirmed volume and high-ACV long-tails.

### 3D. Seasonality Snapshot (ZA Google Ads Monthly Searches, Dec 2025 – Nov 2026)

| Keyword | Dec | Jan | Feb | Mar | Apr | May | Jun | Jul | Aug | Sep | Oct | Nov | Peak Window |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| `team building activities cape town` | 320 | 480 | 590 | 720 | 590 | 590 | **720** | **720** | **720** | **880** | **880** | 720 | **Sep–Oct (winter/spring strong!)** |
| `cape town conference venues` | 320 | **720** | 590 | **720** | 480 | 480 | 390 | 480 | 480 | 390 | 480 | 390 | **Jan & Mar (Q1 planning)** |
| `private chef cape town` | 260 | 320 | 260 | 320 | 260 | 320 | 260 | **590** | **880** | 390 | 260 | 320 | **Jul–Aug (winter surge)** |
| `wellness retreat cape town` | 110 | **210** | 170 | 170 | 140 | 140 | 140 | 140 | 140 | 110 | 140 | 170 | **Jan–Mar (New Year reset)** |
| `luxury villas cape town` | **390** | **390** | 260 | 320 | 260 | 260 | 260 | 320 | 320 | 320 | 320 | 320 | **Dec–Jan (+ steady Jul–Nov)** |
| `airbnb management cape town` | 90 | 90 | 110 | 140 | **170** | 140 | 90 | 140 | **170** | 70 | 110 | 70 | **Apr & Aug (pre-season prep)** |

---

## 4. Suburb & Location Demand Comparison (ZA `2710`)

*Comparing baseline accommodation pull alongside retreat, villa, conference, and team-building demand across every Cape Town cluster:*

| Area / Cluster | `accommodation` Vol (CPC) | `villa` Vol (CPC) | `retreat` Vol (CPC) | `conference / team / chef` Signals | Strategic SEO Role |
|---|---:|---:|---:|---|---|
| **Stellenbosch** (Winelands) | **5,400** (`$1.35`) | 70 (`$1.35`) | 20 (`$0.38`) | **`conference venues stellenbosch` 210 (`$1.76`)**, `team building` 10 (`$2.30`), `private chef` 10 (`$2.38`) | **#1 Winelands corporate hub** (quote outside CoCT!) |
| **Franschhoek** (Winelands) | **1,900** (`$1.41`) | 90 (`$1.12`) | 10 (`$0.32`) | `conference venues franschhoek` 20 (`$1.27`); K4K: `spa franschhoek` 880 (`$0.40`), `bridges retreat centre` 390 | **#2 Winelands luxury/wellness hub** |
| **Camps Bay** (Atlantic Seaboard) | **1,900** (`$1.05`) | **390** (`$0.85`) + `luxury villas` 50 | 3,600* (hotel nav!) | Strongest UK/US villa CPCs (`$3.23–$4.33`); 168/598 screened `Both` homes (`@market-intel`) | **#1 villa-partner cluster** |
| **Somerset West** (Helderberg) | **1,300** (`$1.36`) | — | `null` | `conference venues somerset west` 30 (`$0.17`) | Secondary Winelands/Helderberg |
| **V&A Waterfront** | **1,300** (`$1.21`) | — | — | `conference venues waterfront cape town` `null` | Hotel/exec city anchor |
| **Hout Bay** | **880** (`$1.10`) | 70 (`$0.67`) | 30 (`$0.91`) | All 3 queried terms `>0`! | Quiet villa/wellness valley |
| **Constantia** | **320** (`$1.36`) | **14,800*** (mixed!) | 10 (`null`) | `private chef constantia` 10 (`null`) | High-estate privacy & wine valley |
| **Noordhoek** | **320** (`$1.08`) | `null` | `null` | — | Coastal retreat / lower search pull |
| **Clifton** | **210** (`$1.01`) | **260** (`$0.60`) | — | Ultra-luxury villa stock; low volume | Pair with Camps Bay (Atlantic Seaboard) |
| **Paarl** (Winelands) | — | — | `null` | `conference venues paarl` 70 (`$1.19`); K4K: `sante spa paarl` 70 (`$0.90`) | Wellness/estate destination anchor |
| **Bantry Bay / Llandudno / Sea Point** | — | 50 / 20 / 10 | — | Villa-only search demand | Mention inside Atlantic Seaboard hub |
| **Cape Winelands** (region) | — | — | `null` | **`winelands conference venues` 10 (`$5.97`!)** | Highest-CPC regional corporate query |
| **City Bowl / Hermanus** | — | `null` | `null` | 0/1 City Bowl, 0/3 Hermanus `>0` | Do NOT build standalone pages yet |

*\*Navigational/mixed-entity caution (`camps bay retreat` = hotel; `constantia villa` = rentals/branded listings).*

---

## 5. Top Competing Domains in Google ZA SERPs per Intent

*Extracted from unwrapped DataForSEO Live Desktop SERPs (`32` queries, `0` unresolved `goto` URLs). Social platforms (`facebook.com`, `instagram.com`, `youtube.com`) excluded from specialist counts and noted separately. Live `search_web` cross-check domains shown where anti-scraper noise appeared.*

| Intent Pillar | Top Domains in DataForSEO ZA SERPs (Appearance Count) | Live `search_web` Cross-Check & Quality Flag |
|---|---|---|
| **Corporate Retreats & Offsites** (`7` SERPs) | `oldfoundryhotel.com` (2), `sonnekus.co.za` (2), `ideascartel.com` (2), `app.ipoint.co.za` (2), `quicket.co.za` (2), `meetingsbooker.com` (1), `corporateteambuilding.capetown` (1), `office.safarinow.com` (1), `venuereport.com` (1), `travelmag.co.za` (1) | **Moderate-High quality; fragmented market.** `search_web` confirms `oldfoundryhotel.com`, `ideascartel.com`, `sonnekus.co.za`, plus `planretreat.com`, `capegrace.com`, `retreatsandvenues.com`, `capetownmagazine.com`. Zero dedicated planner owns the SERP. |
| **Team Building & Wellness Days** (`6` SERPs) | `teambuilding.co.za` (3), `activityhub.co.za` (2), `teamland.com` (2), `whatstheplan.life` (2), `corporateteambuilding.capetown` (2), `tiggertoo.co.za` (1), `fomosa.co.za` (1), `eludeescaperooms.co.za` (1), `kanonprivatenaturereserve.com` (1) | **Good quality.** `search_web` aligns with `teambuilding.co.za`, plus `naturalwanders.co.za`, `bestdayever.capetown`, `ontourscapetown.com`, `capetownmagazine.com`, `surfoffice.com`. |
| **Private Wellness & Yoga** (`6` SERPs) | `capetourism.com` (4), `whereitallbegan.travel` (3), `getaway.co.za` (3), `collabjourneys.com` (3), `bookings.gettimely.com` (3), `tripaneer.com` (3), `travel.safariportal.app` (2), `wholetruthretreat.com` (2), `atgtherapeutichome.co.za` (2), `bookyogaretreats.com` (2) | **Good quality; editorial/directory heavy.** `search_web` adds `sanctmwellness.com`, `campsbayretreat.com`, `bushmanskloof.co.za`, `bookretreats.com`, `luxurylifestylemag.co.uk`. |
| **Villa Concierge & Experiences** (`6` SERPs) | `capeconcierge.co.za` (2), `houtenhavens.co.za` (2), `focusonyoumobilespa.com` (2), `luxuryescapes.capetown` (1), `uppers.seeff.com` (1), `conciergecapetown.co.za` (1), `vacations.capetown` (1) | **Mixed:** `villa concierge cape town` is clean (`capeconcierge.co.za`, `luxuryescapes.capetown`, `conciergecapetown.co.za` match `search_web`). **`private chef cape town` is degraded** (parked/under-construction sites + IG/FB); real competitors from `search_web` are `privatechefscapetown.co.za`, `tableprivatechefs.co.za`, `scotthendrieprivatechef.co.za`, `takeachef.com`, `chefnguests.co.za`, `roryprivatechef.co.za`. |
| **Venues & DMC** (`4` SERPs) | `conference-venues.co.za` (5), `bnbfinder.co.za` (3), `meetingsbooker.com` (2), `conferences.co.za` (2), `capeconference.co.za` (1), `hawthorn.co.za` (1), `businesslink.co.za` (1), `southerndestinations.com` (1), `cape-events.co.za` (1) | **Clean directory dominance.** Pure directories dominate venue queries — ideal for a **curated comparison guide** rather than trying to out-list them. |

### AI Overview Prevalence & Cited Sources (Google ZA Desktop)
- **AI Overview present:** **`30 / 32` desktop SERPs (`93.8%`)** (absent only on `corporate retreat south africa` and `villa concierge cape town` on desktop; `villa concierge cape town` **did** trigger AIO on mobile!).
- **Top AIO reference domains** (outside Google internal links): `facebook.com` (6), `youtube.com` (2), `capepointroute.co.za` (2), `getyourguide.com` (2), `tripadvisor.co.za` (2), `elitecollection.co.za` (1), `kanonprivatenaturereserve.com` (1), `breathlessnomad.co.za` (1), `corporatewellnesscompany.co.za` (1), `riverlodge.co.za` (1). Thin, non-specialist citations = huge **GEO / citation-capture opportunity** for clean structured pages with tables, prices, and FAQ schema.

---

## 6. SERP Overlap Patterns, Desktop vs Mobile & People Also Ask Bank

### 6A. Live SERP URL-Overlap Clusters (Input for Phase 2 `seo-cluster`)

| Shared URLs | Shared Domains | Query Pair | Implication (Merge vs Separate) |
|---:|---:|---|---|
| **4** | 5 | `wellness retreat cape town` ↔ `private wellness retreat cape town` | **ONE page** (`/private-wellness-retreats/`) — Google serves the same 4 guide/listing URLs (`capetourism.com`, `collabjourneys.com`, `getaway.co.za`, `whereitallbegan.travel`). |
| **2** | 4 | `wellness retreat cape town` ↔ `wellness retreats south africa` | Merge section or supporting national comparison guide linking cleanly to the core page. |
| **2** | 3 | `team building cape town` ↔ `team building activities for small groups in cape town` | **ONE pillar** (`/programmes/`) with explicit small-group section (`teamland.com`, `teambuilding.co.za` shared). |
| **2** | 3 | `wellness retreat cape town` ↔ `wellness retreat western cape` | Same editorial guides (`capetourism.com`, `whereitallbegan.travel`) — cover Western Cape (Winelands/Paarl/Cederberg) inside or via 1 regional guide. |
| **2** | 2 | `team building activities cape town` ↔ `indoor team building cape town` | Strong indoor/winter sub-section inside `/programmes/` (or winter guide linking up). |
| **1** | 3 | `executive retreat cape town` ↔ `corporate retreat south africa` | `ideascartel.com` + `sonnekus.co.za` rank for both — keep `/corporate-retreats/` as single hub covering executive/leadership/strategy offsites. |
| **0** | 0–1 | `corporate retreat cape town` vs `team building cape town` vs `wellness retreat cape town` vs `villa concierge cape town` vs `cape town conference venues` | **5 DISTINCT intents → keep separate dedicated money pages!** (Zero cannibalization risk.) |

*Full pairwise overlap list (`shared_urls >= 1` or `shared_domains >= 3`) is stored in `serp_overlap_pairs` inside [dataforseo-cape-town-raw.json](file:///Users/openclaw/Downloads/Cape%20WEB/seo/dataforseo-cape-town-raw.json).*

### 6B. Desktop vs Mobile SERP Comparison (8 Core Queries, ZA `2710`)

| Keyword | Shared URLs | Shared Domains | AIO (D→M) | Local Pack (D→M) | PAA (D→M) | Key Difference |
|---|---:|---:|---|---|---|---|
| `private chef cape town` | **8** | 7 | Y → Y | 3 → 3 | 4 → 4 | Very stable |
| `wellness retreat cape town` | **6** | 6 | Y → Y | 3 → 3 | 4 → 4 | Very stable |
| `team building activities cape town` | **6** | 6 | Y → Y | 3 → 3 | 4 → 4 | Very stable |
| `cape town conference venues` | **4** | 5 | Y → Y | 3 → 3 | **0 → 4** | Mobile surfaces PAA |
| `team building cape town` | 1 | 2 | **Y → N** | 3 → 3 | 4 → 4 | Mobile omits AIO, shifts ranking URLs |
| `corporate retreat cape town` | 0 | 2 | Y → Y | **0 → 3** | 4 → 4 | **Mobile adds Local Pack (GBP matters!)** |
| `villa concierge cape town` | 0 | 2 | **N → Y** | 3 → 3 | **0 → 4** | **Mobile adds AIO + PAA** |
| `mobile massage cape town` | 0 | 2 | Y → Y | 3 → 3 | 4 → 4 | Volatile local/social mobile pack |

### 6C. Curated People Also Ask (PAA) Question Bank (`78` Unique Questions Captured)

**Corporate Retreats & Offsites (target `/corporate-retreats/` + guide FAQ):**
- What is the purpose of a corporate retreat?
- How to plan a corporate retreat?
- What are some good retreats around Cape Town? / in South Africa?
- Where to go for a company retreat?
- What are some good corporate event venues in Cape Town?
- What happens at a leadership retreat?
- How much does leadership training cost?
- Where to work remotely in Cape Town?
- *(Disambiguation FAQ)*: Is Retreat a suburb in Cape Town? / How far is Retreat from Cape Town?

**Team Building & Corporate Wellness Days (target `/programmes/` FAQ):**
- How much does a team building activity cost? / How much does team building cost?
- What are the best team building activities for a small group?
- What are some good team building activities in Cape Town?
- What is the best place for team building?
- What happens on wellness Day?
- What are some examples of corporate wellness activities?
- What is the best corporate wellness program for my company?
- What are some unique / fun activities for adults in Cape Town?

**Private Wellness & Yoga Retreats (target `/private-wellness-retreats/` FAQ):**
- What does a retreat cost?
- What are some good wellness retreats in Cape Town?
- What are the best wellness retreats in South Africa?
- Can you go on a retreat by yourself?
- Are there any luxury yoga retreats in Cape Town?
- What happens in a private yoga session? / Are private yoga lessons worth it?
- How much is a yoga class in South Africa?
- What are the signs you need a retreat?

**Villa Concierge, Private Chef & B2B Partners (target `/villa-partners/` + guides FAQ):**
- What is a villa concierge?
- What does a concierge service include?
- How much does a luxury concierge cost?
- How much does it cost to pay someone to manage your Airbnb?
- How much does a private chef cost for a meal? / What is the hourly rate for a chef in South Africa?
- What are the best transfer services in Cape Town? / alternatives to Uber in Cape Town?
- Is mobile massage more expensive? / How much to pay for a 1 hour massage?
- What does a DMC company do?

---

## 7. High-Leverage Content, Guide & Comparison Keyword Opportunities

*Prioritized by real ZA/UK/US CPC, low KD, counter-seasonal pull, and exact fit with Retreat Partners South Africa's weekday company-day + villa-partner positioning:*

| Priority | Proposed Asset / Target Angle | Primary Keyword(s) (Verified Vol / CPC) | Why Now (Data Signal) |
|---|---|---|---|
| **P0** | Upgrade `/programmes/` (weekday company days + small-group & indoor winter tabs) | `team building activities cape town` (590 / `$2.00` / KD 0), `team building cape town` (170 / `$2.13` / KD 0), `team building activities for small groups in cape town` (70 / `$2.14`), `indoor team building cape town` (10) | Highest confirmed non-venue volume, peaks Sep–Oct (`880/mo`), holds `720/mo` in winter, KD=0, direct match to R42.9k company-day wedge. |
| **P0** | Upgrade `/corporate-retreats/` (turnkey planning, Winelands vs Coastal, ZAR/USD/EUR ranges) | `corporate retreat cape town` (null, fragmented SERP), `corporate retreat` (210 / KD 6), `company retreat` (170), `meeting venues cape town` (10 / `$5.19`) | Zero dominant specialist in Google ZA; Mobile adds Local Pack; pairs high-ACV B2B intent with pricing/itinerary FAQ answering 8+ PAA questions. |
| **P1** | New Editorial Guide: **Corporate Retreat & Team Offsite Cost Guide (Cape Town & Winelands)** | `how to plan a corporate retreat` (10), `team building cost` / `what does a retreat cost` (PAA cluster), `winelands conference venues` (10 / **`$5.97`**), `conference venues stellenbosch` (210 / `$1.76`) | Captures BOFU budget researchers, feeds AI Overviews (`93.8%` prevalence), differentiates vs pure venue directories (`conference-venues.co.za`). |
| **P1** | New Comparison Guide: **Cape Town Conference & Retreat Venues vs Private Villa Offsites (Camps Bay, Constantia, Franschhoek, Stellenbosch)** | `cape town conference venues` (480 / `$2.93`), `conference venues stellenbosch` (210 / `$1.76`), `conference venues franschhoek` (20 / `$1.27`), `team building venues cape town` (50 / `$1.83` / KD 0) | Bridges high-volume venue intent into Retreat Partners' core value proposition (turnkey facilitation & private-space compliance) without over-building thin suburb pages. |
| **P1** | Upgrade `/villa-partners/` + New B2B Note: **In-Villa Wellness, Private Chef & Concierge Coordination** | `airbnb management cape town` (110 / **`$5.80`** ZA, `$5.08` UK), `dmc cape town` (110 / **`$3.65`**), `luxury villa rental cape town` (70 ZA / UK **`$14.47`**, US **`$9.68`**), `concierge services cape town` (30) | Targets multi-listing villa managers & overseas DMCs with white-label coordination; captures ultra-high UK/US CPC intent. |
| **P2** | New Guide: **Winter & Wet-Weather Team Building & Retreat Guide (May–Aug Cape Town)** | `indoor team building cape town` (10), `team building ideas cape town` (90 / `$1.26` / KD 0), `private chef cape town` (390 / `$2.25`, peaks Jul–Aug 590–880!) | Owns Cape Town's green-season corporate wedge when southeaster wind & rain break hotel itineraries. |
| **P2** | New Guide: **Private Chef, Breathwork & In-Villa Wellness Pricing in Cape Town** | `private chef cape town prices` (20 / `$2.26`), `sound bath cape town` (90 / **`$4.96`**), `breathwork cape town` (50 / `$1.82`), `mobile massage cape town` (390 / `$0.79`) | High-CPC add-on discovery funnel feeding both `/villa-partners/` and `/private-wellness-retreats/`. |
| **P2** | Upgrade `/private-wellness-retreats/` (merge small-group, luxury, solo/couple FAQ — avoid separate Western Cape cannibalization!) | `wellness retreat cape town` (140 / `$0.54`), `wellness retreats south africa` (170 / `$0.47` / KD 18, US CPC **`$11.60`**!), `wellness retreat western cape` (90 / `$0.77`), `yoga retreat cape town` (50 / `$0.50`) | SERP overlap (`4` shared URLs with `private wellness retreat cape town`) proves ONE strong consolidated hub beats thin splits. |
