import { readFileSync, existsSync } from 'node:fs';

const readJson = file => JSON.parse(readFileSync(file, 'utf8'));
const readOptionalJson = (file, fallback) => (existsSync(file) ? readJson(file) : fallback);

const corePages = readJson('content.json');
const locationsData = readOptionalJson('locations.json', { hub: null, areas: [] });
const guidesData = readOptionalJson('guides.json', { hub: null, articles: [] });
const rawPhotos = readJson('photography.json');
const seoMeta = readOptionalJson('seo-meta.json', {});
const contact = readJson('contact.json');

const { phone, label: contactLabel } = contact;
const digits = phone.replace(/[^0-9]/g, '');
if (!/^\+[0-9 -]+$/.test(phone) || digits.length < 9 || digits.length > 15) {
  throw Error('Use an international number in contact.json');
}

const DEFAULT_DATE = seoMeta._defaults?.lastmod || '2026-12-21';
const DEFAULT_PUBLISHED = seoMeta._defaults?.datePublished || DEFAULT_DATE;
const DEFAULT_MODIFIED = seoMeta._defaults?.dateModified || DEFAULT_DATE;
const DESK = 'Cape Town, South Africa · UTC+2';
const WA_DEFAULT =
  'https://wa.me/' +
  digits +
  '?text=' +
  encodeURIComponent('Hello Retreat Partners, I’d like to plan a retreat in Cape Town.');

const mark = readFileSync('web/assets/mark.svg', 'utf8')
  .replace('#173d32', 'currentColor')
  .replace('<svg ', '<svg aria-hidden="true" ');
const arrow =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 12h19m-7-7 7 7-7 7"/></svg>';
const logo = '<a class="brand" href="/">' + mark + 'Retreat Partners</a>';

const esc = s =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const plain = s =>
  String(s ?? '')
    .replace(/\*\*/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

const inline = s =>
  esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(?<!\*)\*([^*]+?)\*(?!\*)/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\(((\/[a-z0-9/-]*\/?(?:#[a-z0-9-]+)?)|(https:\/\/[^)\s]+))\)/gi, (_, text, href) => {
      const ext = href.startsWith('https://');
      return `<a href="${href}"${ext ? ' rel="noreferrer"' : ''}>${text}</a>`;
    });

const slugify = s =>
  plain(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'section';

const labelTag = text => (text ? `<span class="label">${esc(text)}</span>` : '');
const directWa = `<a href="${WA_DEFAULT}" rel="noreferrer">Chat on WhatsApp <span class="out">${arrow}</span></a>`;

const coreBySlug = new Map(corePages.map(p => [p.slug, p]));
const areas = Array.isArray(locationsData.areas) ? locationsData.areas : [];
const articles = Array.isArray(guidesData.articles) ? guidesData.articles : [];
const areaBySlug = new Map(areas.map(a => [a.slug, a]));
const articleBySlug = new Map(articles.map(g => [g.slug, g]));

// Build unified route registry across all 19 Wave 1 routes (gracefully skips absent JSON during partial builds)
const entries = [];
const CORE_NAMES = {
  '': 'Home',
  'corporate-retreats': 'Corporate retreats',
  'programmes': 'Team days',
  'villa-partners': 'Villa partners',
  'private-wellness-retreats': 'Private retreats',
  'our-team': 'How we work',
  'contact': 'Contact',
};
const CORE_TAGS = {
  '': 'Retreat planning in Cape Town',
  'villa-partners': 'Villa partnerships',
  'corporate-retreats': 'Team offsites',
  'private-wellness-retreats': 'Private wellness retreats',
  'programmes': 'Cape Town team days',
  'our-team': 'How we work',
  'contact': 'Cape Town enquiries',
};

const CORE_ORDER = [
  '',
  'corporate-retreats',
  'programmes',
  'villa-partners',
  'private-wellness-retreats',
  'our-team',
  'contact',
];
for (const slug of CORE_ORDER) {
  const page = coreBySlug.get(slug);
  if (!page) continue;
  entries.push({
    kind: slug === '' ? 'home' : slug === 'contact' ? 'contact' : 'core',
    slug,
    route: slug ? `/${slug}/` : '/',
    navName: page.navLabel || CORE_NAMES[slug] || slug,
    eyebrow: page.eyebrow || CORE_TAGS[slug] || 'Retreat Partners',
    data: page,
    legacyIndex: corePages.indexOf(page),
  });
}

if (locationsData.hub) {
  entries.push({
    kind: 'locations-hub',
    slug: 'locations',
    route: '/locations/',
    navName: locationsData.hub.navLabel || 'Locations',
    eyebrow: locationsData.hub.eyebrow || 'Cape Town & Winelands areas',
    data: locationsData.hub,
  });
}
for (const area of areas) {
  entries.push({
    kind: 'location',
    slug: area.slug,
    route: `/locations/${area.slug}/`,
    navName: area.name || area.slug,
    eyebrow: area.eyebrow || area.municipality || 'Cape Town area',
    data: area,
  });
}

if (guidesData.hub) {
  entries.push({
    kind: 'guides-hub',
    slug: 'guides',
    route: '/guides/',
    navName: guidesData.hub.navLabel || 'Guides',
    eyebrow: guidesData.hub.eyebrow || 'Planning library',
    data: guidesData.hub,
  });
}
for (const article of articles) {
  entries.push({
    kind: 'guide',
    slug: article.slug,
    route: `/guides/${article.slug}/`,
    navName: article.navLabel || article.h1 || article.slug,
    eyebrow: article.eyebrow || article.category || 'Planning guide',
    data: article,
  });
}

export const pages = entries;
export const routes = entries.map(e => e.route);

function getShots(entry) {
  if (Array.isArray(rawPhotos)) {
    if (entry.legacyIndex !== undefined && rawPhotos[entry.legacyIndex]) {
      return rawPhotos[entry.legacyIndex];
    }
    return rawPhotos[0] || [];
  }
  if (rawPhotos[entry.route] && rawPhotos[entry.route].length) return rawPhotos[entry.route];
  // Safe fallback for previewing templates before sibling asset files land
  if (entry.kind === 'location' && rawPhotos['/locations/']?.length) return rawPhotos['/locations/'];
  if (entry.kind === 'guide' && rawPhotos['/guides/']?.length) return rawPhotos['/guides/'];
  return rawPhotos['/'] || [];
}

export function getReferencedAssets() {
  const refs = new Map();
  for (const entry of entries) {
    const shots = getShots(entry);
    shots.forEach((shot, j) => {
      if (shot.file) refs.set(shot.file, { isHero: j === 0, route: entry.route, kind: 'desktop' });
      if (shot.mobile) refs.set(shot.mobile, { isHero: j === 0, route: entry.route, kind: 'mobile' });
    });
  }
  return refs;
}

function renderPicture(shot, { isHero = false, cls = '', fallbackAlt = '' } = {}) {
  if (!shot || !shot.file) return '';
  const alt = esc(shot.alt || fallbackAlt);
  const attr = isHero
    ? 'loading="eager" fetchpriority="high"'
    : 'loading="lazy" decoding="async"';
  const stylePos = shot.focal ? ` style="object-position:${esc(shot.focal)}"` : '';
  const mobileSource = shot.mobile
    ? `<source media="(max-width:650px)" srcset="/assets/${esc(shot.mobile)}"${shot.mobileWidth ? ` width="${shot.mobileWidth}"` : ''}${shot.mobileHeight ? ` height="${shot.mobileHeight}"` : ''}>`
    : '';
  return `<picture${cls ? ` class="${cls}"` : ''}>${mobileSource}<img src="/assets/${esc(shot.file)}" alt="${alt}" width="${shot.width || 1200}" height="${shot.height || 800}" ${attr}${stylePos}></picture>`;
}

// Primary header nav strictly matches #12: 6 links + 1 rightmost CTA (Home on logo, /our-team/ in footer)
const HEADER_NAV = [
  { href: '/corporate-retreats/', label: 'Corporate retreats' },
  { href: '/programmes/', label: 'Team days' },
  { href: '/villa-partners/', label: 'Villa partners' },
  { href: '/private-wellness-retreats/', label: 'Private retreats' },
  { href: '/locations/', label: 'Locations' },
  { href: '/guides/', label: 'Guides' },
];

const contactUrlFor = entry => {
  if (entry.kind === 'contact') return '#brief';
  if (['corporate-retreats', 'villa-partners', 'private-wellness-retreats', 'programmes'].includes(entry.slug)) {
    return `/contact/#${entry.slug}`;
  }
  return '/contact/';
};

const ctaButton = (label, href, cls = '') =>
  `<a class="button${cls ? ' ' + cls : ''}" href="${href}">${esc(label)}${arrow}</a>`;

function renderHeader(entry) {
  const navHtml = HEADER_NAV.map(item => {
    const isCurrent =
      entry.route === item.href ||
      (item.href === '/locations/' && entry.kind === 'location') ||
      (item.href === '/guides/' && entry.kind === 'guide');
    return `<a href="${item.href}"${isCurrent ? ' aria-current="page"' : ''}>${esc(item.label)}</a>`;
  }).join('');
  return `<a class="skip" href="#main">Skip to content</a><header class="mast"><div class="bar">${logo}<button hidden class="menu" aria-expanded="false" aria-controls="menu" aria-label="Open menu"><span></span><span></span></button><nav aria-label="Main" id="menu">${navHtml}</nav><a class="button small" href="${contactUrlFor(entry)}">Get in touch ${arrow}</a></div></header>`;
}

function breadcrumbsFor(entry) {
  if (entry.kind === 'home') return [];
  const trail = [{ name: 'Home', url: '/' }];
  if (entry.kind === 'location') {
    trail.push({ name: 'Locations', url: '/locations/' });
  } else if (entry.kind === 'guide') {
    trail.push({ name: 'Guides', url: '/guides/' });
  }
  trail.push({ name: entry.navName, url: entry.route });
  return trail;
}

function renderBreadcrumb(entry) {
  const trail = breadcrumbsFor(entry);
  if (!trail.length) return '';
  return `<nav class="crumb-nav" aria-label="Breadcrumb"><ol class="crumb-list">${trail
    .map((item, idx) =>
      idx === trail.length - 1
        ? `<li aria-current="page">${esc(item.name)}</li>`
        : `<li><a href="${item.url}">${esc(item.name)}</a></li>`,
    )
    .join('')}</ol></nav>`;
}

function renderStatsBand(items) {
  if (!Array.isArray(items) || !items.length) return '';
  return `<div class="stat-band"><div class="wrap"><div class="stat-grid">${items
    .map(
      item =>
        `<div class="stat-item"><span class="stat-val">${esc(item.value)}</span><span class="stat-lbl">${esc(item.label)}</span>${item.note ? `<span class="stat-note">${esc(item.note)}</span>` : ''}</div>`,
    )
    .join('')}</div></div></div>`;
}

function renderTimeline(items) {
  return (
    '<ol class="timeline">' +
    items
      .map(s => {
        const match = String(s).match(/^\*\*(.+?) · (.+?)\.\*\* (.+)$/);
        if (!match) return `<li><span class="time"></span><div><p>${inline(s)}</p></div></li>`;
        return `<li><span class="time">${esc(match[1])}</span><div><strong>${esc(match[2])}</strong><p>${inline(match[3])}</p></div></li>`;
      })
      .join('') +
    '</ol>'
  );
}

function isTimelineList(items) {
  if (!Array.isArray(items) || !items.length) return false;
  return items.every(s => /^\*\*.+? · .+?\.\*\* /.test(String(s)));
}

function renderTable(b) {
  const caption = b.caption ? `<caption>${esc(b.caption)}</caption>` : '';
  const head = (b.headers || []).map(h => `<th scope="col">${esc(h)}</th>`).join('');
  const body = (b.rows || [])
    .map(
      row =>
        '<tr>' +
        row
          .map((cell, i) => (i === 0 ? `<th scope="row">${inline(cell)}</th>` : `<td>${inline(cell)}</td>`))
          .join('') +
        '</tr>',
    )
    .join('');
  return `<div class="table-wrap" role="region" tabindex="0"${b.caption ? ` aria-label="${esc(b.caption)}"` : ''}><table class="data-table">${caption}<thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

function renderCallout(b, extraCls = '') {
  const cls = ['callout', b.tone === 'warn' ? 'warn' : b.tone === 'cta' ? 'cta-box' : '', extraCls]
    .filter(Boolean)
    .join(' ');
  const primary = b.cta || b.primaryCta;
  const secondary = b.secondaryCta;
  const actions =
    primary || secondary
      ? `<div class="actions">${primary ? ctaButton(primary.label, primary.href) : ''}${secondary ? `<a class="secondary-link" href="${secondary.href}">${esc(secondary.label)}</a>` : ''}</div>`
      : '';
  return `<aside class="${cls}">${labelTag(b.label)}${b.title ? `<div class="callout-title">${inline(b.title)}</div>` : ''}<p>${inline(b.text)}</p>${actions}</aside>`;
}

function renderBlock(b) {
  if (!b || !b.type) return '';
  if (b.type === 'p') return `<p>${inline(b.text)}</p>`;
  if (b.type === 'h3') {
    const idAttr = b.id ? ` id="${esc(b.id)}"` : '';
    return `<h3${idAttr}>${inline(b.text)}</h3>`;
  }
  if (b.type === 'timeline') return renderTimeline(b.items || []);
  if (b.type === 'ul') {
    if (isTimelineList(b.items)) return renderTimeline(b.items);
    return `<ul>${(b.items || []).map(s => `<li>${inline(s)}</li>`).join('')}</ul>`;
  }
  if (b.type === 'ol') {
    return `<ol>${(b.items || []).map(s => `<li>${inline(s)}</li>`).join('')}</ol>`;
  }
  if (b.type === 'table') return renderTable(b);
  if (b.type === 'callout') return renderCallout(b);
  if (b.type === 'stats') {
    return `<div class="inline-stats">${(b.items || [])
      .map(
        it =>
          `<div class="inline-stat"><strong>${esc(it.value)}</strong><span>${esc(it.label)}${it.note ? ' · ' + esc(it.note) : ''}</span></div>`,
      )
      .join('')}</div>`;
  }
  return '';
}

function groupByH3(blocks) {
  const groups = [[]];
  for (const b of blocks || []) {
    if (b.type === 'h3') groups.push([]);
    groups[groups.length - 1].push(b);
  }
  return groups;
}

function renderOffsiteTabs(blocks, idPrefix = 'day') {
  const [lead, ...days] = groupByH3(blocks);
  if (days.length < 2) return (blocks || []).map(renderBlock).join('');
  const tabBtns = days
    .map((grp, i) => {
      const heading = grp[0]?.text || `Day ${i + 1}`;
      const short = heading.split('·')[0].trim() || `Day ${i + 1}`;
      return `<button type="button" id="pick-${idPrefix}-${i}" role="tab" aria-controls="${idPrefix}-${i}" aria-selected="${i === 0 ? 'true' : 'false'}">${esc(short)}</button>`;
    })
    .join('');
  const panels = days
    .map(
      (grp, i) =>
        `<div class="day" id="${idPrefix}-${i}">${grp.map(renderBlock).join('')}</div>`,
    )
    .join('');
  return (
    (lead || []).map(renderBlock).join('') +
    `<div class="switch" role="tablist" aria-label="Itinerary days" hidden>${tabBtns}</div>` +
    panels
  );
}

function renderHeadline(entry) {
  const h = entry.data.headline;
  if (Array.isArray(h) && h.length === 2) {
    return `<h1>${esc(h[0])} <em>${esc(h[1])}</em></h1>`;
  }
  return `<h1>${esc(entry.data.h1)}</h1>`;
}

function renderHero(entry) {
  const shots = getShots(entry);
  const p = entry.data;
  const secondary =
    entry.kind === 'home'
      ? '<a class="secondary-link" href="/corporate-retreats/">For companies</a>'
      : entry.kind === 'locations-hub'
        ? '<a class="secondary-link" href="/guides/cape-town-retreat-venues-vs-villas/">Venues vs villas</a>'
        : entry.kind === 'guides-hub'
          ? '<a class="secondary-link" href="/corporate-retreats/">Corporate retreats</a>'
          : '';
  const targetId = entry.kind === 'home' ? '#overview' : '#overview';
  const cueText = entry.kind === 'home' ? 'Explore retreats' : 'Read on';
  return `<section class="hero">${renderPicture(shots[0], { isHero: true, cls: 'cover', fallbackAlt: p.h1 })}
  <div class="wrap first">
    ${labelTag(entry.eyebrow)}
    ${renderHeadline(entry)}
    <p class="lead">${inline(p.intro?.[0] || p.description)}</p>
    <div class="actions">${ctaButton(p.cta || 'Get in touch', contactUrlFor(entry))}${secondary}</div>
  </div>
  <div class="wrap edge">
    <a href="${targetId}" aria-label="${esc(cueText)}">${arrow}<span class="edge-label">${esc(cueText)}</span></a>
    <span>Cape Town, South Africa &nbsp;·&nbsp; <time id="clock">SAST</time></span>
  </div>
</section>`;
}

function renderSubbar(entry, jumpItems = []) {
  const crumb = renderBreadcrumb(entry);
  const jumps = jumpItems.length
    ? `<nav class="jump-nav" aria-label="On this page">${jumpItems
        .map(it => `<a href="#${esc(it.id)}">${esc(it.label)}</a>`)
        .join('')}</nav>`
    : '';
  if (!crumb && !jumps) return '';
  return `<div class="subbar" id="overview"><div class="wrap">${crumb || '<span class="crumb">Retreat Partners · Cape Town</span>'}${jumps}</div></div>`;
}

function renderFaq(entry) {
  const items = entry.data.faq || [];
  if (!items.length) return '';
  return `<section id="questions" class="faq surface-mist pad"><div class="wrap split">
  <div class="side">${labelTag('Frequently asked questions')}<h2>Good to <em>know.</em></h2></div>
  <div>${items.map(f => `<details><summary>${inline(f.q)}</summary><p>${inline(f.a)}</p></details>`).join('')}</div>
</div></section>`;
}

function renderClosing(entry) {
  const closing = entry.data.closing;
  if (!closing) return '';
  return `<section class="closing ink-band pad"><div class="wrap">${mark}<h2>${esc(closing.title)}</h2><p>${inline(closing.text)}</p>${ctaButton(entry.data.cta || 'Plan your retreat', contactUrlFor(entry))}</div></section>`;
}

function renderRelatedCards(title, headingLabel, items, bandCls = 'surface-mist') {
  if (!items || !items.length) return '';
  const colCls = items.length === 2 ? 'two-col' : items.length >= 3 ? 'three-col' : '';
  return `<section class="${bandCls} pad"><div class="wrap">
  <div class="section-head"><div>${labelTag(headingLabel)}<h2>${esc(title)}</h2></div></div>
  <div class="card-grid ${colCls}">${items
    .map(
      it => `<a class="related-card" href="${esc(it.href)}"><div class="card-body">
        ${it.label ? `<span class="badge">${esc(it.label)}</span>` : ''}
        <h3>${esc(it.title)}</h3>
        ${it.description ? `<p>${inline(it.description)}</p>` : ''}
        <span class="card-link">${esc(it.linkText || 'Explore')} ${arrow}</span>
      </div></a>`,
    )
    .join('')}</div>
</div></section>`;
}

function renderAreaCard(area) {
  const shots = getShots({ kind: 'location', route: `/locations/${area.slug}/` });
  const badgeCls = area.isOutsideCoct ? 'badge warn' : 'badge';
  const badgeTxt = area.isOutsideCoct ? 'Outside CoCT' : 'City of Cape Town';
  return `<a class="area-card" href="/locations/${esc(area.slug)}/">
    ${shots[0] ? `<div class="card-media">${renderPicture(shots[0], { isHero: false, fallbackAlt: area.name })}</div>` : ''}
    <div class="card-body">
      <div class="card-top"><span class="${badgeCls}">${esc(badgeTxt)}</span><span class="meta-small">${esc(area.airportDrive || '')}</span></div>
      <h3>${esc(area.name)}</h3>
      <p>${inline(area.summary || area.description || '')}</p>
      <dl class="card-facts">
        <div><dt>Best season</dt><dd>${esc(area.seasonBest || 'Year-round')}</dd></div>
        <div><dt>Setting</dt><dd>${esc(area.villaProfile || 'Curated venues')}</dd></div>
      </dl>
      <span class="card-link">View area guide ${arrow}</span>
    </div>
  </a>`;
}

function renderGuideCard(article) {
  const shots = getShots({ kind: 'guide', route: `/guides/${article.slug}/` });
  return `<a class="guide-card" href="/guides/${esc(article.slug)}/">
    ${shots[0] ? `<div class="card-media">${renderPicture(shots[0], { isHero: false, fallbackAlt: article.h1 })}</div>` : ''}
    <div class="card-body">
      <div class="card-top"><span class="badge">${esc(article.category || 'Guide')}</span><span class="meta-small">${esc(article.readTime || '6 min read')}</span></div>
      <h3>${esc(article.h1 || article.title)}</h3>
      <p>${inline(article.summary || article.description || '')}</p>
      <span class="card-link">Read guide ${arrow}</span>
    </div>
  </a>`;
}

function renderForm() {
  return `<div class="formbox">
  <noscript><div class="noscript-box"><strong>JavaScript is turned off.</strong> You can message our Cape Town desk directly on WhatsApp at <a href="${WA_DEFAULT}" rel="noreferrer">${phone}</a> or call <a href="tel:+${digits}">${phone}</a>. Share your dates, group size, Cape Town area, and budget range in rand.</div></noscript>
  <form id="brief-form" data-wa="${digits}" hidden>
    <label>What are you planning?<select id="type"><option>General enquiry</option><option>Villa partnership</option><option>Corporate offsite</option><option>Private wellness retreat</option><option>Facilitated team day</option></select></label>
    <label>Your name<input id="name" autocomplete="name" maxlength="75" required pattern=".*\\S.*" placeholder="Your full name"></label>
    <label><span id="area-label">Venue or Cape Town area</span><input id="place" required maxlength="140" pattern=".*\\S.*" placeholder="e.g. Constantia, City Bowl, or still deciding"></label>
    <div class="fields">
      <label>Preferred dates<input id="dates" maxlength="80" placeholder="Dates or month"></label>
      <label>Expected guests<input type="number" inputmode="numeric" min="1" id="guests" placeholder="If known"></label>
    </div>
    <label>Budget range in rand (optional)<input id="budget" maxlength="70" placeholder="Total or per person (ZAR)"></label>
    <label>What matters most to you?<textarea id="notes" rows="3" maxlength="500" placeholder="Tell us about the space and your plans"></textarea></label>
    <p class="form-hint">Your draft stays in this browser until you open WhatsApp. You choose when to send it. Under POPIA, keep health conditions, IDs, and sensitive details out of this first brief.</p>
    <button class="button dark" type="submit">Prepare my message ${arrow}</button>
  </form>
  <div id="draft" hidden>
    <strong>Review your message</strong>
    <p id="message"></p>
    <a id="send" class="button dark" rel="noreferrer">Open WhatsApp ${arrow}</a>
    <button type="button" id="copy">Copy brief</button>
    <span id="copied" role="status"></span>
  </div>
  <div class="direct"><span>${esc(contactLabel)}</span>${directWa}<a href="tel:+${digits}">${phone}</a></div>
</div>`;
}

function renderStorySection(sec, idx, shot, anchorId, { isOffsiteDay = false, band = '' } = {}) {
  const body = isOffsiteDay
    ? renderOffsiteTabs(sec.blocks, anchorId)
    : (sec.blocks || []).map(renderBlock).join('');
  const reverse = idx % 2 === 1 && shot ? ' reverse' : '';
  return `<section id="${esc(anchorId)}" class="story ${band} pad"><div class="wrap split${reverse}">
  <div class="side">${labelTag(sec.label || '')}<h2>${esc(sec.title)}</h2>${shot ? renderPicture(shot, { isHero: false }) : ''}</div>
  <div class="prose">${body}</div>
</div></section>`;
}

function renderHome(entry) {
  const p = entry.data;
  const shots = getShots(entry);
  const sections = p.sections || [];
  const anchors = sections.map((s, idx) => s.id || slugify(s.title) || `section-${idx}`);
  const jumps = [
    ...sections.map((s, idx) => ({ id: anchors[idx], label: s.label || s.title.split(' ').slice(0, 3).join(' ') })),
    ...(areas.length ? [{ id: 'areas-preview', label: 'Areas' }] : []),
    ...(articles.length ? [{ id: 'guides-preview', label: 'Guides' }] : []),
    ...(p.faq?.length ? [{ id: 'questions', label: 'FAQ' }] : []),
  ];

  // Home 3-path showcase (from section index 1 per legacy structure, or fallback gracefully)
  const pathSection = sections[1];
  let pathHtml = '';
  if (pathSection) {
    const [lead, ...choices] = groupByH3(pathSection.blocks);
    const tileOrder = choices.length >= 3 ? [1, 0, 2] : choices.map((_, i) => i);
    const routeTargets = ['/villa-partners/', '/corporate-retreats/', '/private-wellness-retreats/'];
    const tileLabels = ['Villa partners', 'Corporate retreats', 'Private retreats'];
    pathHtml = `<section id="${esc(anchors[1])}" class="pad"><div class="wrap">
      <div class="section-head"><div>${labelTag('Choose your route')}<h2>${esc(pathSection.title)}</h2></div>${(lead || []).map(renderBlock).join('')}</div>
      <div class="tiles">${tileOrder
        .map((k, pos) => {
          const grp = choices[k] || [];
          const [heading, ...rest] = grp;
          const tileShot = shots[k + 1] || shots[1] || null;
          return `<article><a href="${routeTargets[k] || '/contact/'}" class="tile">${tileShot ? renderPicture(tileShot, { isHero: false }) : ''}<span class="tilelink">0${pos + 1} &nbsp;/&nbsp; ${esc(tileLabels[k] || 'Explore')}${arrow}</span></a>${heading ? renderBlock(heading) : ''}${rest.map(renderBlock).join('')}</article>`;
        })
        .join('')}</div>
    </div></section>`;
  }

  const areasPreview = areas.length
    ? `<section id="areas-preview" class="surface-mist pad"><div class="wrap">
        <div class="section-head"><div>${labelTag('Where we work')}<h2>Four distinct Cape Town <em>settings.</em></h2></div><p>Compare airport drive times, wind shelter, and municipal boundaries before shortlisting a venue. <a href="/locations/">Compare all areas</a>.</p></div>
        <div class="card-grid two-col">${areas.map(renderAreaCard).join('')}</div>
      </div></section>`
    : '';

  const featuredSlugs = [
    'corporate-retreat-cost-cape-town',
    'cape-town-retreat-venues-vs-villas',
    'small-group-indoor-team-building-cape-town',
  ];
  const featuredGuides = featuredSlugs.map(s => articleBySlug.get(s)).filter(Boolean);
  const guidesToDisplay = featuredGuides.length ? featuredGuides : articles.slice(0, 3);
  const guidesPreview = guidesToDisplay.length
    ? `<section id="guides-preview" class="pad"><div class="wrap">
        <div class="section-head"><div>${labelTag('Planning guides')}<h2>Practical notes before you <em>book.</em></h2></div><p>Illustrative budgets in rand, municipal rules, and indoor winter ideas. <a href="/guides/">Browse all ${articles.length} guides</a>.</p></div>
        <div class="card-grid three-col">${guidesToDisplay.map(renderGuideCard).join('')}</div>
      </div></section>`
    : '';

  return (
    renderHero(entry) +
    renderSubbar(entry, jumps) +
    renderStatsBand(p.quickStats) +
    pathHtml +
    (p.intro?.length > 1
      ? `<section class="surface-mist"><div class="wrap lede pad"><div class="lede-mark">${mark}${labelTag('A calm alternative to juggling suppliers')}</div><div class="lede-copy">${p.intro.slice(1).map(t => `<p>${inline(t)}</p>`).join('')}</div></div></section>`
      : '') +
    (sections[0] ? renderStorySection(sections[0], 0, shots[4] || null, anchors[0], { band: '' }) : '') +
    (sections[2] ? renderStorySection(sections[2], 2, null, anchors[2], { band: 'ink-band' }) : '') +
    areasPreview +
    (sections[3] ? renderStorySection(sections[3], 3, null, anchors[3], { band: 'surface-paper' }) : '') +
    guidesPreview +
    renderFaq(entry) +
    renderClosing(entry)
  );
}

function renderCore(entry) {
  const p = entry.data;
  const shots = getShots(entry);
  const sections = p.sections || [];
  const anchors = sections.map((s, idx) => s.id || slugify(s.title) || `section-${idx}`);
  const jumps = [
    ...sections.map((s, idx) => ({ id: anchors[idx], label: s.label || s.title.split(' ').slice(0, 3).join(' ') })),
    ...(p.faq?.length ? [{ id: 'questions', label: 'FAQ' }] : []),
  ];

  return (
    renderHero(entry) +
    renderSubbar(entry, jumps) +
    renderStatsBand(p.quickStats) +
    (p.intro?.length > 1
      ? `<section><div class="wrap lede pad"><div class="lede-mark">${mark}${labelTag('Retreat Partners · Cape Town')}</div><div class="lede-copy">${p.intro.slice(1).map(t => `<p>${inline(t)}</p>`).join('')}</div></div></section>`
      : '') +
    sections
      .map((sec, idx) => {
        const band = idx === 1 ? 'ink-band' : idx % 2 === 0 ? 'surface-mist' : '';
        const shotIdx = idx === 0 ? 1 : idx === 2 ? 2 : -1;
        const shot = shotIdx > 0 && shots[shotIdx] ? shots[shotIdx] : null;
        const isOffsite = entry.slug === 'corporate-retreats' && idx === 1;
        return renderStorySection(sec, idx, shot, anchors[idx], { isOffsiteDay: isOffsite, band });
      })
      .join('') +
    (p.related?.length ? renderRelatedCards('Continue planning', 'Related pages', p.related, '') : '') +
    renderFaq(entry) +
    renderClosing(entry)
  );
}

function renderContact(entry) {
  const p = entry.data;
  const shots = getShots(entry);
  const sections = p.sections || [];
  const anchors = sections.map((s, idx) => s.id || slugify(s.title) || `section-${idx}`);
  const jumps = [
    { id: 'brief', label: 'Brief builder' },
    ...sections.map((s, idx) => ({ id: anchors[idx], label: s.label || s.title.split(' ').slice(0, 3).join(' ') })),
    ...(p.faq?.length ? [{ id: 'questions', label: 'FAQ' }] : []),
  ];

  return (
    renderSubbar(entry, jumps) +
    `<section class="wrap enquiry" id="brief">
      <div class="welcome">
        ${labelTag(entry.eyebrow)}
        ${renderHeadline(entry)}
        <p>${inline(p.intro?.[0] || p.description)}</p>
        ${renderPicture(shots[0], { isHero: true, fallbackAlt: p.h1 })}
      </div>
      ${renderForm()}
    </section>` +
    (p.intro?.length > 1
      ? `<section class="surface-mist"><div class="wrap lede pad"><div class="lede-mark">${mark}${labelTag('Before you message')}</div><div class="lede-copy">${p.intro.slice(1).map(t => `<p>${inline(t)}</p>`).join('')}</div></div></section>`
      : '') +
    sections
      .map((sec, idx) => {
        const band = idx === 1 ? 'ink-band' : idx % 2 === 0 ? '' : 'surface-mist';
        const shot = idx === 1 && shots[1] ? shots[1] : null;
        return renderStorySection(sec, idx, shot, anchors[idx], { band });
      })
      .join('') +
    renderFaq(entry) +
    renderClosing(entry)
  );
}

function renderLocationsHub(entry) {
  const p = entry.data;
  const sections = p.sections || [];
  const anchors = sections.map((s, idx) => s.id || slugify(s.title) || `section-${idx}`);
  const jumps = [
    { id: 'areas-grid', label: 'All areas' },
    ...(p.comparisonTable ? [{ id: 'comparison', label: 'Compare' }] : []),
    ...sections.map((s, idx) => ({ id: anchors[idx], label: s.label || s.title.split(' ').slice(0, 3).join(' ') })),
    ...(p.faq?.length ? [{ id: 'questions', label: 'FAQ' }] : []),
  ];

  return (
    renderHero(entry) +
    renderSubbar(entry, jumps) +
    renderStatsBand(p.quickStats) +
    (p.intro?.length > 1
      ? `<section><div class="wrap lede pad"><div class="lede-mark">${mark}${labelTag('Regional overview')}</div><div class="lede-copy">${p.intro.slice(1).map(t => `<p>${inline(t)}</p>`).join('')}</div></div></section>`
      : '') +
    `<section id="areas-grid" class="surface-mist pad"><div class="wrap">
      <div class="section-head"><div>${labelTag('Explore by region')}<h2>Cape Town &amp; Winelands <em>areas.</em></h2></div><p>Each region carries distinct drive times, wind shelter, and municipal venue rules.</p></div>
      <div class="card-grid two-col">${areas.map(renderAreaCard).join('')}</div>
    </div></section>` +
    (p.comparisonTable
      ? `<section id="comparison" class="pad"><div class="wrap"><div class="section-head"><div>${labelTag('Side-by-side comparison')}<h2>Suburb suitability <em>matrix.</em></h2></div><p>Scroll horizontally on smaller screens to compare municipal status, drive times, and fallback options.</p></div>${renderTable(p.comparisonTable)}</div></section>`
      : '') +
    sections
      .map((sec, idx) => renderStorySection(sec, idx, null, anchors[idx], { band: idx % 2 === 0 ? 'ink-band' : 'surface-mist' }))
      .join('') +
    renderFaq(entry) +
    renderClosing(entry)
  );
}

function renderLocationPage(entry) {
  const a = entry.data;
  const shots = getShots(entry);
  const sections = a.sections || [];
  const anchors = sections.map((s, idx) => s.id || slugify(s.title) || `section-${idx}`);
  const jumps = [
    ...sections.map((s, idx) => ({ id: anchors[idx], label: s.label || s.title.split(' ').slice(0, 3).join(' ') })),
    ...(a.nearby?.length ? [{ id: 'nearby-areas', label: 'Nearby areas' }] : []),
    ...(a.faq?.length ? [{ id: 'questions', label: 'FAQ' }] : []),
  ];

  const factItems = a.quickStats?.length
    ? a.quickStats
    : [
        { value: a.airportDrive || '—', label: 'From CPT airport' },
        { value: a.isOutsideCoct ? 'Outside CoCT' : 'City of Cape Town', label: 'Municipality', note: a.municipality },
        { value: a.seasonBest || 'Year-round', label: 'Best season' },
        { value: a.villaProfile || 'Curated venues', label: 'Typical profile' },
      ];

  const municipalityNotice = a.isOutsideCoct
    ? `<div class="wrap notice-wrap">${renderCallout({
        tone: 'warn',
        label: 'Municipal boundary notice',
        title: `${a.name} sits outside the City of Cape Town`,
        text: `${a.municipality || 'Stellenbosch and Drakenstein'} municipal rules, transport transfers, and supplier call-out rates apply. We quote Winelands programmes separately from Cape Town city itineraries.`,
      })}</div>`
    : '';

  const guideItems = (a.guides || [])
    .map(g => {
      const full = articleBySlug.get(g.slug);
      return {
        label: full?.category || 'Guide',
        title: g.title || full?.h1 || g.slug,
        description: g.note || full?.summary || '',
        href: `/guides/${g.slug}/`,
        linkText: 'Read guide',
      };
    });

  const serviceItems = (a.moneyLinks || []).map(m => ({
    label: 'Service',
    title: m.label,
    description: m.text,
    href: m.href,
    linkText: 'Explore service',
  }));

  const nearbyHtml = a.nearby?.length
    ? `<section id="nearby-areas" class="surface-mist pad"><div class="wrap">
        <div class="section-head"><div>${labelTag('Compare nearby areas')}<h2>Consider these <em>alternatives.</em></h2></div><p><a href="/locations/">View all Cape Town &amp; Winelands areas</a>.</p></div>
        <div class="card-grid ${a.nearby.length >= 3 ? 'three-col' : 'two-col'}">${a.nearby
          .map(n => {
            const target = areaBySlug.get(n.slug);
            return `<a class="nearby-card" href="/locations/${esc(n.slug)}/"><div class="card-body">
              <span class="badge${target?.isOutsideCoct ? ' warn' : ''}">${esc(target?.airportDrive || 'Area guide')}</span>
              <h3>${esc(n.label || target?.name || n.slug)}</h3>
              <p>${inline(n.note || target?.summary || '')}</p>
              <span class="card-link">Explore area ${arrow}</span>
            </div></a>`;
          })
          .join('')}</div>
      </div></section>`
    : '';

  return (
    renderHero(entry) +
    renderSubbar(entry, jumps) +
    renderStatsBand(factItems) +
    municipalityNotice +
    (a.intro?.length > 1
      ? `<section><div class="wrap lede pad"><div class="lede-mark">${mark}${labelTag(a.municipality || 'Area briefing')}</div><div class="lede-copy">${a.intro.slice(1).map(t => `<p>${inline(t)}</p>`).join('')}</div></div></section>`
      : '') +
    sections
      .map((sec, idx) =>
        renderStorySection(sec, idx, idx === 0 ? shots[1] || null : null, anchors[idx], {
          band: idx === 1 ? 'ink-band' : idx % 2 === 0 ? 'surface-mist' : '',
        }),
      )
      .join('') +
    (serviceItems.length ? renderRelatedCards('Plan in ' + (a.name || 'this area'), 'Services', serviceItems, '') : '') +
    (guideItems.length ? renderRelatedCards('Helpful planning guides', 'Further reading', guideItems, 'surface-paper') : '') +
    nearbyHtml +
    renderFaq(entry) +
    renderClosing(entry)
  );
}

function renderGuidesHub(entry) {
  const p = entry.data;
  const groups = p.groups?.length
    ? p.groups
    : [{ title: 'All Cape Town planning guides', description: '', slugs: articles.map(a => a.slug) }];
  const jumps = [
    ...groups.map((g, i) => ({ id: `group-${i}`, label: g.title })),
    ...(p.faq?.length ? [{ id: 'questions', label: 'FAQ' }] : []),
  ];
  const serviceRouting = [
    { label: 'Commercial', title: 'Corporate retreats', description: 'Turnkey 1–3 day offsites with hybrid AV checks and fallback rooms.', href: '/corporate-retreats/' },
    { label: 'Weekday', title: 'Team days', description: 'Single-day facilitated programmes for local Cape Town teams.', href: '/programmes/' },
    { label: 'B2B Partners', title: 'Villa partners', description: 'White-label wellness and guest services for managed properties.', href: '/villa-partners/' },
    { label: 'Private', title: 'Private wellness retreats', description: 'Private yoga, movement, and shared meals at approved venues.', href: '/private-wellness-retreats/' },
  ];

  return (
    renderHero(entry) +
    renderSubbar(entry, jumps) +
    (p.intro?.length > 1
      ? `<section><div class="wrap lede pad"><div class="lede-mark">${mark}${labelTag('Editorial library')}</div><div class="lede-copy">${p.intro.slice(1).map(t => `<p>${inline(t)}</p>`).join('')}</div></div></section>`
      : '') +
    `<section class="surface-mist pad"><div class="wrap">${groups
      .map((g, idx) => {
        const list = (g.slugs || []).map(s => articleBySlug.get(s)).filter(Boolean);
        return `<div class="guide-group" id="group-${idx}">
          <div class="guide-group-head">${labelTag(`0${idx + 1} · Stage`)}<h2>${esc(g.title)}</h2>${g.description ? `<p>${inline(g.description)}</p>` : ''}</div>
          <div class="card-grid two-col">${list.map(renderGuideCard).join('')}</div>
        </div>`;
      })
      .join('')}</div></section>` +
    renderRelatedCards('Turn research into a Cape Town plan', 'Core services', serviceRouting, '') +
    renderFaq(entry) +
    renderClosing(entry)
  );
}

function renderGuideArticle(entry) {
  const g = entry.data;
  const shots = getShots(entry);
  const sections = g.sections || [];
  const anchors = sections.map((s, idx) => s.id || slugify(s.title) || `section-${idx}`);
  const midIdx = Math.max(0, Math.floor(sections.length / 2) - 1);
  const metaOverride = seoMeta[entry.route] || {};
  const authorName = metaOverride.author || g.author || 'Retreat Partners Cape Town Planning Desk';
  const updatedDate = metaOverride.dateModified || g.updated || DEFAULT_MODIFIED;

  const tocHtml = `<nav class="toc" aria-label="On this page"><span class="toc-label">In this guide</span><ol>${sections
    .map((s, idx) => `<li><a href="#${esc(anchors[idx])}">${esc(s.label || s.title)}</a></li>`)
    .join('')}${g.faq?.length ? '<li><a href="#questions">Frequently asked questions</a></li>' : ''}</ol></nav>`;

  const relatedGuideItems = (g.relatedGuides || [])
    .map(slug => articleBySlug.get(slug))
    .filter(Boolean)
    .map(a => ({
      label: a.category || 'Guide',
      title: a.h1 || a.title,
      description: a.summary || a.description,
      href: `/guides/${a.slug}/`,
      linkText: 'Read guide',
    }));

  const relatedLocItems = (g.relatedLocations || [])
    .map(slug => areaBySlug.get(slug))
    .filter(Boolean)
    .map(a => ({
      label: a.isOutsideCoct ? 'Outside CoCT' : 'Cape Town',
      title: a.name,
      description: a.summary || a.description,
      href: `/locations/${a.slug}/`,
      linkText: 'View area',
    }));

  return (
    renderSubbar(entry, []) +
    `<article>
      <header class="article-hero"><div class="wrap article-head">
        <div>
          <div class="article-meta"><span class="badge">${esc(g.category || 'Guide')}</span><span class="meta-small">${esc(g.readTime || '7 min read')}</span></div>
          ${renderHeadline(entry)}
          <p class="article-lead">${inline(g.intro?.[0] || g.description)}</p>
          <div class="author-row"><span>By <strong>${esc(authorName)}</strong></span><span>Updated <time datetime="${esc(updatedDate)}">${esc(updatedDate)}</time></span></div>
        </div>
        ${shots[0] ? `<div class="article-cover">${renderPicture(shots[0], { isHero: true, fallbackAlt: g.h1 })}</div>` : ''}
      </div></header>
      <div class="wrap pad article-layout">
        ${tocHtml}
        <div class="article-body prose">
          ${g.keyTakeaway ? renderCallout({ label: 'Key takeaway', text: g.keyTakeaway }, 'takeaway') : ''}
          ${(g.intro || []).slice(1).map(t => `<p>${inline(t)}</p>`).join('')}
          ${sections
            .map(
              (sec, idx) =>
                `<section id="${esc(anchors[idx])}"><h2>${esc(sec.title)}</h2>${(sec.blocks || []).map(renderBlock).join('')}</section>` +
                (idx === midIdx && g.midCallout
                  ? `<div class="mid-cta">${renderCallout({ ...g.midCallout, tone: 'cta' })}</div>`
                  : ''),
            )
            .join('')}
        </div>
      </div>
    </article>` +
    (relatedGuideItems.length ? renderRelatedCards('Related planning guides', 'Keep reading', relatedGuideItems, 'surface-mist') : '') +
    (relatedLocItems.length ? renderRelatedCards('Explore matching Cape Town areas', 'Areas', relatedLocItems, '') : '') +
    renderFaq(entry) +
    renderClosing(entry)
  );
}

const cleanTitle = s => plain(s).replace(/\.\s*$/, '').trim();

const countWords = text => plain(text).split(/\s+/).filter(Boolean).length;

function guideWordCount(g) {
  const parts = [g.keyTakeaway || '', ...(g.intro || [])];
  for (const sec of g.sections || []) {
    parts.push(sec.title || '');
    for (const b of sec.blocks || []) {
      if (b.text) parts.push(b.text);
      if (Array.isArray(b.items)) parts.push(...b.items);
      if (Array.isArray(b.rows)) parts.push(...b.rows.flat());
    }
  }
  for (const f of g.faq || []) parts.push(f.q || '', f.a || '');
  return countWords(parts.join(' '));
}

function renderMetadata(entry, base, versions, live, inlineCss) {
  const override = seoMeta[entry.route] || {};
  const p = entry.data;
  const title = override.title || p.title;
  const description = override.description || p.description;
  const canonical = override.canonical || base + entry.route;
  const robots = !live ? 'noindex,nofollow' : override.robots || '';
  const shots = getShots(entry);
  const heroShot = shots[0] || null;
  const heroFile = override.ogImage || (heroShot ? `${base}/assets/${heroShot.file}` : `${base}/assets/mark.svg`);
  const heroAlt = heroShot?.alt || p.h1 || 'Retreat Partners Cape Town';
  const heroImageObj = heroShot
    ? {
        '@type': 'ImageObject',
        url: heroFile,
        width: heroShot.width || 1200,
        height: heroShot.height || 800,
        caption: heroAlt,
      }
    : { '@type': 'ImageObject', url: heroFile };
  const datePublished = override.datePublished || DEFAULT_PUBLISHED;
  const dateModified = override.dateModified || p.updated || DEFAULT_MODIFIED;
  const defaultAuthor = override.author || p.author || seoMeta._defaults?.author || 'Retreat Partners Cape Town Planning Desk';

  const org = {
    '@type': 'Organization',
    '@id': base + '/#company',
    name: 'Retreat Partners',
    url: base + '/',
    logo: {
      '@type': 'ImageObject',
      url: base + '/assets/mark.svg',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      telephone: phone,
      availableLanguage: ['en-ZA', 'en'],
      description: 'Interim International WhatsApp desk until a local +27 South Africa line is issued.',
    },
    areaServed: [
      {
        '@type': 'City',
        name: 'Cape Town',
        containedInPlace: { '@type': 'Country', name: 'South Africa' },
      },
      {
        '@type': 'AdministrativeArea',
        name: 'Cape Winelands (Stellenbosch & Drakenstein Municipalities — outside City of Cape Town)',
        containedInPlace: { '@type': 'AdministrativeArea', name: 'Western Cape, South Africa' },
      },
    ],
  };
  const identity = { '@id': org['@id'] };
  const websiteNode = {
    '@type': 'WebSite',
    '@id': base + '/#website',
    name: org.name,
    url: base + '/',
    inLanguage: 'en-ZA',
    publisher: identity,
  };
  const pageType =
    entry.kind === 'contact'
      ? 'ContactPage'
      : entry.slug === 'our-team'
        ? 'AboutPage'
        : entry.kind === 'locations-hub' || entry.kind === 'guides-hub'
          ? 'CollectionPage'
          : 'WebPage';

  const pageNode = {
    '@type': pageType,
    '@id': canonical + '#page',
    name: title,
    description,
    url: canonical,
    inLanguage: 'en-ZA',
    isPartOf: { '@id': websiteNode['@id'] },
    publisher: identity,
    primaryImageOfPage: heroImageObj,
    datePublished,
    dateModified,
  };
  const graph = [org, websiteNode, pageNode];

  const trail = breadcrumbsFor(entry);
  if (trail.length) {
    pageNode.breadcrumb = { '@id': canonical + '#trail' };
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': canonical + '#trail',
      itemListElement: trail.map((t, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: t.name,
        item: base + t.url,
      })),
    });
  }

  if (['corporate-retreats', 'villa-partners', 'private-wellness-retreats', 'programmes'].includes(entry.slug) || entry.kind === 'location') {
    pageNode.mainEntity = { '@id': canonical + '#service' };
    const defaultAreaServed =
      entry.kind === 'location'
        ? {
            '@type': 'AdministrativeArea',
            name: entry.data.isOutsideCoct
              ? `${entry.data.name} (outside City of Cape Town)`
              : `${entry.data.name}, City of Cape Town`,
            containedInPlace: {
              '@type': 'AdministrativeArea',
              name: 'Western Cape, South Africa',
            },
          }
        : org.areaServed;
    graph.push({
      '@type': 'Service',
      '@id': canonical + '#service',
      name: title.split(' |')[0],
      ...(override.serviceType ? { serviceType: override.serviceType } : {}),
      provider: identity,
      areaServed: override.areaServed || defaultAreaServed,
      url: canonical,
      description,
    });
  }

  if (entry.kind === 'locations-hub' && areas.length) {
    pageNode.mainEntity = { '@id': canonical + '#list' };
    graph.push({
      '@type': 'ItemList',
      '@id': canonical + '#list',
      numberOfItems: areas.length,
      itemListElement: areas.map((a, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: cleanTitle(a.name),
        url: `${base}/locations/${a.slug}/`,
      })),
    });
  }

  if (entry.kind === 'guides-hub' && articles.length) {
    pageNode.mainEntity = { '@id': canonical + '#list' };
    graph.push({
      '@type': 'ItemList',
      '@id': canonical + '#list',
      numberOfItems: articles.length,
      itemListElement: articles.map((a, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: cleanTitle(a.h1 || a.title),
        url: `${base}/guides/${a.slug}/`,
      })),
    });
  }

  if (entry.kind === 'guide') {
    pageNode.mainEntity = { '@id': canonical + '#article' };
    graph.push({
      '@type': 'Article',
      '@id': canonical + '#article',
      headline: cleanTitle(p.h1 || title),
      description,
      image: heroImageObj,
      inLanguage: 'en-ZA',
      articleSection: override.articleSection || p.category || 'Planning Guides',
      wordCount: guideWordCount(p),
      datePublished,
      dateModified,
      author: { '@type': 'Organization', name: defaultAuthor, url: base + '/our-team/' },
      publisher: identity,
      mainEntityOfPage: { '@id': canonical + '#page' },
      ...(Array.isArray(override.about) && override.about.length ? { about: override.about } : {}),
    });
  }

  if (Array.isArray(p.faq) && p.faq.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': canonical + '#questions',
      mainEntity: p.faq.map(({ q, a }) => ({
        '@type': 'Question',
        name: plain(q),
        acceptedAnswer: { '@type': 'Answer', text: plain(a) },
      })),
    });
  }

  if (Array.isArray(override.schemaExtra)) {
    graph.push(...override.schemaExtra);
  }

  const structured = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');
  const fontPreloads = ['newsreader', 'italic', 'dm-sans']
    .map(f => `<link rel="preload" href="/assets/${f}.woff2" as="font" type="font/woff2" crossorigin>`)
    .join('');

  return `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0c2125">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${esc(canonical)}">${robots ? `<meta name="robots" content="${esc(robots)}">` : ''}
<meta property="og:site_name" content="Retreat Partners"><meta property="og:type" content="${entry.kind === 'guide' ? 'article' : 'website'}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${esc(heroFile)}"><meta property="og:image:alt" content="${esc(heroAlt)}"><meta property="og:url" content="${esc(canonical)}"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${structured}</script><link rel="icon" href="/assets/mark.svg">${fontPreloads}<style>${inlineCss}</style><script src="/assets/site.js?v=${versions['site.js']}" defer></script>
<noscript><style>.mast{position:relative;background:var(--ink)}.bar{flex-wrap:wrap}.bar nav{display:flex;position:static;flex-wrap:wrap;gap:0 16px;background:transparent;color:inherit;padding:0;width:100%}.bar .button.small{display:none}</style></noscript>`;
}

function renderFooter() {
  const locationLinks = areas.length
    ? `<a href="/locations/">All areas</a>${areas.map(a => `<a href="/locations/${esc(a.slug)}/">${esc(a.name)}</a>`).join('')}`
    : '';
  const guideLinks = articles.length
    ? `<a href="/guides/">All planning guides</a>${articles.map(g => `<a href="/guides/${esc(g.slug)}/">${esc(g.navLabel || g.h1)}</a>`).join('')}`
    : '';

  return `<footer><div class="wrap">
  <div class="foot">
    <div>
      <div class="foot-brand">${logo}</div>
      <p class="foot-tag">Single-lead corporate offsites, team days, villa wellness &amp; private retreats in Cape Town.</p>
      <span class="label">Services</span>
      <nav aria-label="Services">
        <a href="/corporate-retreats/">Corporate retreats</a>
        <a href="/programmes/">Team days</a>
        <a href="/villa-partners/">Villa partners</a>
        <a href="/private-wellness-retreats/">Private retreats</a>
      </nav>
    </div>
    <div>
      <span class="label">Locations</span>
      <nav aria-label="Locations">${locationLinks}</nav>
    </div>
    <div>
      <span class="label">Planning guides</span>
      <nav aria-label="Guides">${guideLinks}</nav>
    </div>
    <div>
      <span class="label">Company &amp; desk</span>
      <nav aria-label="Company"><a href="/our-team/">How we work</a><a href="/contact/">Contact &amp; enquiry</a></nav>
      <address>${DESK}</address>
      <div class="desk-links"><a href="tel:+${digits}">${phone}</a>${directWa}</div>
    </div>
  </div>
  <div class="fine">
    <span>© Retreat Partners</span>
    <details><summary>Privacy &amp; imagery</summary><p>Our enquiry tool prepares a draft on this device. Opening WhatsApp shares that draft with WhatsApp under its <a href="https://www.whatsapp.com/legal/privacy-policy" rel="noreferrer">privacy policy</a>. Only messages you choose to send reach us. Under POPIA, keep sensitive or health details out of initial briefs. Our international desk may process messages outside South Africa. Use our enquiry number for access or deletion requests. Editorial visuals are illustrations of settings and activities, separate from any confirmed venue or supplier. Guests arrange accommodation directly unless a written scope states otherwise.</p></details>
    <a class="top-link" href="#top">Back to top <span class="up">${arrow}</span></a>
  </div>
</div></footer>`;
}

export function getLastMod(route) {
  return seoMeta[route]?.lastmod || seoMeta[route]?.dateModified || DEFAULT_DATE;
}

export function renderLlmsTxt(base) {
  const custom = seoMeta._llms || {};
  const lines = [
    '# Retreat Partners — Cape Town, South Africa',
    '',
    `> ${custom.summary || 'Single-lead retreat and offsite planning house in Cape Town, South Africa. Coordinates corporate offsites, weekday team days, white-label villa concierge wellness and private group retreats.'}`,
    '',
    '## Key Scope & Fact Boundaries',
    '- Primary locale: en-ZA (British English). Currency: ZAR primary (indicative USD/EUR conversions labeled illustrative). Timezone: SAST (UTC+2).',
    `- Current enquiry desk: ${contactLabel} ${phone} (interim international desk until a local +27 line is issued).`,
    '- Municipal split: City of Cape Town (Camps Bay/Atlantic Seaboard, Constantia, City Bowl/Waterfront) vs outside City of Cape Town (Cape Winelands — Stellenbosch & Franschhoek — quoted separately under Stellenbosch/Drakenstein rules).',
    '- Accommodation & flights: Guests arrange accommodation directly unless a written scope explicitly includes them. Retreat Partners does not claim ownership or exclusive management of Cape Town villas or venues.',
    '- No public ticketed retreats: Private groups and company teams only.',
    '- Editorial imagery: Editorial illustrations of settings and activities, not photographs of named client properties or staff.',
    ...(custom.notes || []).map(n => `- ${n}`),
  ];

  if (Array.isArray(custom.facts) && custom.facts.length) {
    lines.push('', '## Key Quotable Facts', ...custom.facts.map(f => `- ${f}`));
  }

  lines.push(
    '',
    '## Core Services & Pages',
    ...entries
      .filter(e => ['home', 'core', 'contact'].includes(e.kind))
      .map(e => `- [${cleanTitle(e.navName)}](${base}${e.route}): ${plain(e.data.description)}`),
  );

  if (locationsData.hub) {
    lines.push('', '## Locations');
    lines.push(`- [Cape Town & Winelands Areas](${base}/locations/): ${plain(locationsData.hub.description)}`);
    for (const a of areas) {
      lines.push(
        `- [${cleanTitle(a.name)}](${base}/locations/${a.slug}/): ${a.isOutsideCoct ? '(Outside CoCT) ' : ''}${plain(a.summary || a.description)}`,
      );
    }
  }

  if (guidesData.hub) {
    lines.push('', '## Planning Guides');
    lines.push(`- [Planning Guides Hub](${base}/guides/): ${plain(guidesData.hub.description)}`);
    for (const g of articles) {
      lines.push(`- [${cleanTitle(g.h1 || g.title)}](${base}/guides/${g.slug}/): ${plain(g.summary || g.description)}`);
    }
  }

  lines.push(
    '',
    '## Contact & Technical',
    `- Website: ${base}/`,
    `- Enquiry builder (local-only, POPIA-aware): ${base}/contact/`,
    `- ${contactLabel}: ${phone}`,
    `- [XML Sitemap](${base}/sitemap.xml)`,
    `- [Robots](${base}/robots.txt)`,
  );
  return lines.join('\n') + '\n';
}

export function render(index, origin, versions, live, inlineCss = '') {
  const entry = entries[index];
  if (!entry) throw Error(`Unknown route index ${index}`);
  let body;
  switch (entry.kind) {
    case 'home':
      body = renderHome(entry);
      break;
    case 'contact':
      body = renderContact(entry);
      break;
    case 'locations-hub':
      body = renderLocationsHub(entry);
      break;
    case 'location':
      body = renderLocationPage(entry);
      break;
    case 'guides-hub':
      body = renderGuidesHub(entry);
      break;
    case 'guide':
      body = renderGuideArticle(entry);
      break;
    default:
      body = renderCore(entry);
  }
  const bodyCls = `page-${entry.kind} slug-${entry.slug || 'home'}`;
  const floatLabel = entry.kind === 'contact' ? 'Prepare brief' : 'Enquire';
  return `<!doctype html>
<html lang="en-ZA"><head>${renderMetadata(entry, origin, versions, live, inlineCss)}</head>
<body id="top" class="${bodyCls}">${renderHeader(entry)}<main id="main">${body}</main>${renderFooter()}<a class="float" href="${contactUrlFor(entry)}" hidden>${floatLabel} ${arrow}</a></body></html>`;
}
