# Retreat Partners — Design System (`DESIGN.md`)

Single source of truth for the **Retreat Partners • Cape Town** web interface (`https://www.retreatpartners.co.za`). All tokens in this document map 1:1 to CSS custom properties in [style.css](file:///Users/openclaw/Downloads/Cape%20WEB/site/web/assets/style.css).

---

## 1. Brand Aesthetic Direction & Anti-Slop Guardrails

**Positioning:** *Your Retreat. Our Operation.*
Retreat Partners is a Cape Town B2B retreat operations company—not a yoga studio, travel agency, or package marketplace. The visual language reflects calm hospitality execution, architectural warmth, and operational confidence.

### Guardrails
- **Sentence case** on all headings, labels, navigation, and buttons. No tracked-out ALL-CAPS eyebrows.
- **No single-word italic/color gimmicks** inside display headlines.
- **No public pricing**, package tables, currency conversions, commission percentages, or unverified metrics (`52+`, `2 PMs`, `24-hour`).
- **No middle-dot meta strings** (`A · B · C`) or em-dash template labels (`WORD — fragment`).
- **No generic SaaS card shadows** or gradient washes. Depth comes from tonal surface contrast (limestone, paper, linen, deep botanical forest) and crisp hairline borders.
- **No emojis as UI icons** and no hand-authored multi-path decorative SVGs. Use the 21 bundled public-domain **Noun Project** line SVGs in `site/web/assets/icons/`.

---

## 2. Semantic Color Tokens

Grounds the interface in Cape Town architectural materials: limestone plaster, crisp paper, linen, fynbos/botanical forest, warm bronze, and coastal sand.

| Semantic Token | Raw Token | Hex / Value | Role |
|---|---|---|---|
| `--surface-canvas` | `--stone` | `#f3f1ec` | Default page background |
| `--surface-elevated` | `--paper` | `#ffffff` | Cards, enquiry form container, breadcrumb bar |
| `--surface-tint` | `--linen` | `#e8e5dc` | Alternating editorial bands, FAQ bands |
| `--surface-inverse` | `--forest-deep` | `#13251f` | Hero backing, scrolled header, closing CTA band |
| `--brand-forest` | `--forest` | `#1c352d` | Primary brand dark action, icons on light surfaces |
| `--text-primary` | `--ink` | `#161b19` | Primary body & headings on light surfaces (WCAG AAA) |
| `--text-secondary` | `--muted` | `#525b57` | Supporting copy & captions on light surfaces (WCAG AA+) |
| `--accent-bronze` | `--bronze` | `#8b6e4b` | Sequential process numerals (`01`–`04`) |
| `--accent-sand` | `--sand` | `#ede3cf` | Hover fills on dark surfaces, focus rings on dark, icons on forest |
| `--action-wa` | `--wa` | `#187042` | Floating WhatsApp pill (`--wa-hover: #125934`) |
| `--border-subtle` | `--line` | `rgba(22,27,25,.12)` | Hairline dividers, card outlines |
| `--border-strong` | `--line-strong` | `rgba(22,27,25,.24)` | Input borders, structural top rules |
| `--border-inverse` | `--line-light` | `rgba(243,241,236,.2)` | Hairlines on dark forest surfaces |
| `--focus-ring` | `--focus` | `#8b4a2b` | Keyboard `:focus-visible` outline on light surfaces |

### Contrast Pairs (Verified WCAG AA 4.5:1+)
- `#161b19` on `#f3f1ec` / `#ffffff` / `#e8e5dc` → AAA
- `#525b57` on `#f3f1ec` / `#ffffff` → AA+ (~6.2:1+)
- `#ffffff` on `#13251f` / `#1c352d` → AAA
- `#ede3cf` on `#13251f` → AAA (~12:1+)
- `#13251f` on `#ffffff` / `#ede3cf` → AAA

---

## 3. Typography Scale

Self-hosted variable `.woff2` fonts in `site/web/assets/` (zero external font CDN requests):
- **Display & Editorial Serif (`--serif`):** `Newsreader` (`newsreader.woff2`, `italic.woff2`), weights `200–800`.
- **UI & Body Sans (`--sans`):** `DM Sans` (`dm-sans.woff2`), weights `100–1000`.

| Role | Size / Clamp | Line Height | Tracking | Wrapping |
|---|---|---|---|---|
| Homepage Hero `<h1>` | `clamp(56px, 9.2vw, 148px)` (mobile `clamp(48px, 13vw, 68px)`) | `0.98` | `-0.035em` | `balance` |
| Page Hero `<h1>` | `clamp(44px, 5.4vw, 84px)` | `1.05` | `-0.028em` | `balance` |
| Section `<h2>` | `clamp(32px, 3.3vw, 52px)` | `1.1` | `-0.028em` | `balance` |
| Card / Item `<h3>` | `clamp(22px, 1.9vw, 28px)` | `1.2` | `-0.02em` | `balance` |
| Body | `17px` (`16px` mobile) | `1.66` | `0` | `pretty`, measure `<= 68ch` |
| Nav / Small Control | `14px` | `1.2` | `0` | `nowrap` |

Use `font-variant-numeric: tabular-nums` on sequential step numbers, phone numbers, and dates.

---

## 4. Spacing, Nested Radii & Elevation

- **Container:** `--container-max: 1320px`
- **Page gutter:** `--edge: clamp(20px, 5vw, 84px)`
- **Section rhythm:** `--space: clamp(68px, 7.5vw, 124px)`
- **Radii (nested corners follow `inner = outer - padding`):**
  - `--radius-sm: 4px` — form inputs, tabs, inline callouts, skip link
  - `--radius-md: 8px` — media frames, cards, form container (`.formbox`)
  - `--radius-lg: 12px` — hero/featured editorial containers if used
  - `--radius-pill: 999px` — primary CTA buttons, floating WhatsApp pill
- **Elevation:** Flat architectural hairlines (`1px solid var(--border-subtle)`); shadow reserved strictly for floating overlays (`--shadow-float: 0 12px 30px rgba(10,20,16,.22)`).

---

## 5. Motion System

- **Easing:** `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`
- **Durations:** `--dur-fast: 160ms`, `--dur-med: 240ms`, `--dur-slow: 420ms`
- **Choreography:**
  1. **Single Hero Entrance:** One orchestrated `fade + translateY(14px -> 0)` settle on `.hero .first > *` on page load. No scattered fade-up entrances on every section.
  2. **Scroll-Driven Header Compaction & Progress Hairline:** Pure CSS `animation-timeline: scroll(block root)` shrinks `.mast` height and fills `.scroll-progress` along the header bottom border.
  3. **Tactile Media Zoom:** Pointer hover scales `.card-media img` and `.photo-frame img` softly (`scale(1.03)`) inside `overflow: hidden`.
  4. **State Disclosures:** Native `<details>` FAQ accordion height transition + Day-tab panel switch + subtle arrow slide (`translateX(3px)`) on primary button hover.
- **Accessibility:** All motion wraps cleanly in `@media (prefers-reduced-motion: no-preference)` or disables under `reduce`.

---

## 6. Component Inventory & Icon Taxonomy

- **Core Sections:** Fixed Header (`.mast`), Full-Screen Hero (`.hero`), Breadcrumb Subbar (`.subbar`), Editorial Split (`.split`), Integrated Capabilities (`.cap-layout`), Partner Directory (`.partner-list`), Concept Matrix (`.concept-grid`), Four-Stage Process (`.process-grid`), Day-Tab Switcher (`.switch`), Location/Guide Cards (`.area-card`, `.guide-card`), Related Links (`.related-grid`), Article Layout + TOC (`.article-layout`), FAQ Accordion (`.faq`), Enquiry Form (`.formbox`), Closing Band (`.closing`), Footer, Floating WhatsApp Pill (`.wa-float`).
- **Icons (`site/web/assets/icons/` — 21 public-domain Noun Project SVGs, `viewBox="0 0 100 100"`, `fill="currentColor"`):**
  - **Capabilities:** `food`, `wellness`, `venues`, `transport`, `staffing`, `operations`
  - **Partners & Concepts:** `organizers`, `companies`, `agencies`, `coaches`, `villas`, `concept-wellness`, `concept-corporate`, `concept-fitness`
  - **Navigation, Contact & UI:** `arrow-right`, `book`, `calendar`, `chat`, `email`, `location`, `phone`
- **Optical Alignment:** `.icon-row` aligns icons to the top line of wrapped `<h3>` titles (`align-items: flex-start; margin-top: .14em`), and `.icon-row.heading-icon` aligns `24px` icons to the cap-height of multi-line serif `<h2>` headings (`margin-top: .30em`).

---

## 7. Asset & CSP Governance

- Zero-dependency static build (`site/build.mjs` → `site/dist/`).
- Strict CSP (`default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'`).
- All SVGs inlined at build time; all images served locally as responsive `.webp` `<picture>` elements with explicit `width`/`height` to prevent CLS.
