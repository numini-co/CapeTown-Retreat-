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
const DESK = 'Cape Town, South Africa';
const waUrlFor = pageUrl =>
  'https://wa.me/' +
  digits +
  '?text=' +
  encodeURIComponent(
    "Hi Retreat Partners, I'd like to discuss a Cape Town retreat operation.\n\nPage: " + pageUrl,
  );
const WA_DEFAULT = waUrlFor('https://www.retreatpartners.co.za/');

const mark = readFileSync('web/assets/mark.svg', 'utf8')
  .replace('#173d32', 'currentColor')
  .replace('<svg ', '<svg aria-hidden="true" ');

const loadIcon = (name, cls = 'np-icon') => {
  const file = `web/assets/icons/${name}.svg`;
  if (!existsSync(file)) return '';
  return readFileSync(file, 'utf8')
    .replace(/<\?xml[^>]*\?>\s*/g, '')
    .replace(/<svg\b[^>]*>/, `<svg class="${cls}" viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">`);
};

const CAP_ICONS = ['food', 'wellness', 'venues', 'transport', 'staffing', 'operations'];
const PARTNER_ICONS = ['organizers', 'companies', 'agencies', 'coaches', 'villas'];
const CONCEPT_ICONS = ['concept-wellness', 'concept-corporate', 'concept-fitness'];

const pickPageIcon = text => {
  const s = String(text || '').toLowerCase();
  if (/food|chef|dining|coffee|hospitality|kitchen|meal|menu/.test(s)) return 'food';
  if (/fitness|training|strength|camp|performance/.test(s)) return 'concept-fitness';
  if (/wellness|yoga|breath|recovery|spa|rest|retreat leader/.test(s)) return 'wellness';
  if (/villa|property|estate|accommodation|venue|host|home|preparing/.test(s)) return 'venues';
  if (/transport|transfer|logistic|driver|arrival|movement/.test(s)) return 'transport';
  if (/staff|guest|concierge|service|bell/.test(s)) return 'staffing';
  if (/corporate|offsite|executive|leadership|company|business|team|indoor/.test(s)) return 'companies';
  if (/agenc|partner|global|international/.test(s)) return 'agencies';
  if (/schedule|rhythm|itinerary|multi-day|day|stage|process|how we work|calendar|dates/.test(s)) return 'calendar';
  if (/location|area|camps bay|constantia|winelands|city bowl|waterfront|stellenbosch|franschhoek|cape town|setting/.test(s)) return 'location';
  if (/guide|note|read|scope|scoping|proposal|factor|comparison|vs/.test(s)) return 'book';
  if (/contact|discuss|conversation|enquiry|chat|next step|mind/.test(s)) return 'chat';
  if (/about|principle|approach|vision|organizer/.test(s)) return 'organizers';
  return 'operations';
};
const waIcon =
  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.82 11.82 0 0 0 12.06 0C5.5 0 .16 5.33.16 11.9c0 2.1.55 4.15 1.6 5.95L0 24l6.33-1.66a11.86 11.86 0 0 0 5.73 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42Zm-8.46 18.3h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.76.98 1-3.66-.24-.38a9.84 9.84 0 0 1-1.51-5.23c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.89 7c0 5.45-4.44 9.88-9.88 9.88Zm5.42-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z"/></svg>';
const logo = '<a class="brand" href="/">' + mark + '<span>Retreat Partners</span></a>';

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

const coreBySlug = new Map(corePages.map(p => [p.slug, p]));
const areas = Array.isArray(locationsData.areas) ? locationsData.areas : [];
const articles = Array.isArray(guidesData.articles) ? guidesData.articles : [];
const areaBySlug = new Map(areas.map(a => [a.slug, a]));
const articleBySlug = new Map(articles.map(g => [g.slug, g]));

const entries = [];
const CORE_NAMES = {
  '': 'Home',
  'corporate-retreats': 'Corporate retreats',
  'programmes': 'What We Do',
  'villa-partners': 'Partners',
  'private-wellness-retreats': 'Wellness & fitness',
  'our-team': 'About Us',
  'contact': 'Contact',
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
    data: page,
  });
}

if (locationsData.hub) {
  entries.push({
    kind: 'locations-hub',
    slug: 'locations',
    route: '/locations/',
    navName: locationsData.hub.navLabel || 'Locations',
    data: locationsData.hub,
  });
}
for (const area of areas) {
  entries.push({
    kind: 'location',
    slug: area.slug,
    route: `/locations/${area.slug}/`,
    navName: area.navLabel || area.name || area.slug,
    data: area,
  });
}

if (guidesData.hub) {
  entries.push({
    kind: 'guides-hub',
    slug: 'guides',
    route: '/guides/',
    navName: guidesData.hub.navLabel || 'Guides',
    data: guidesData.hub,
  });
}
for (const article of articles) {
  entries.push({
    kind: 'guide',
    slug: article.slug,
    route: `/guides/${article.slug}/`,
    navName: article.navLabel || article.h1 || article.slug,
    data: article,
  });
}

import { library } from './studio/guide-library.mjs';
for (const data of library) entries.push({kind:'guide',slug:data.slug,route:data.path,navName:data.title,data});
export const pages = entries;
export const routes = entries.map(e => e.route);

function getShots(entry) {
  if (rawPhotos[entry.route] && rawPhotos[entry.route].length) return rawPhotos[entry.route];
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

// Section 10: Simplified navigation
const HEADER_NAV = [
  { href: '/#what-we-do', label: 'What We Do', icon: 'operations', match: ['/programmes/'] },
  { href: '/#who-we-work-with', label: 'Who We Work With', icon: 'coaches', match: ['/corporate-retreats/', '/villa-partners/', '/private-wellness-retreats/'] },
  { href: '/#how-we-work', label: 'How We Work', icon: 'calendar', match: [] },
  { href: '/locations/', label: 'Locations', icon: 'location', match: ['location'] },
  { href: '/our-team/', label: 'About Us', icon: 'organizers', match: ['/our-team/'] },
  { href: '/contact/', label: 'Contact', icon: 'chat', match: ['/contact/'] },
];

const contactUrlFor = entry => (entry.kind === 'contact' ? '#enquiry' : '/contact/');

const ctaButton = (label, href, cls = '') =>
  `<a class="button${cls ? ' ' + cls : ''}" href="${href}"><span>${esc(label)}</span>${loadIcon('arrow-right', 'np-icon btn-icon')}</a>`;

function renderHeader(entry) {
  const navHtml = HEADER_NAV.map(item => {
    const isCurrent =
      entry.route === item.href ||
      item.match.includes(entry.route) ||
      item.match.includes(entry.kind);
    return `<a href="${item.href}"${isCurrent ? ' aria-current="page"' : ''}>${loadIcon(item.icon, 'np-icon nav-icon')}<span>${esc(item.label)}</span></a>`;
  }).join('');
  return `<a class="skip" href="#main">Skip to content</a><header class="mast"><div class="bar">${logo}<button hidden class="menu" aria-expanded="false" aria-controls="menu" aria-label="Open menu"><span></span><span></span></button><nav aria-label="Main" id="menu">${navHtml}</nav><a class="button small" href="${contactUrlFor(entry)}"><span>Plan Your Retreat</span>${loadIcon('arrow-right', 'np-icon btn-icon')}</a></div><span class="scroll-progress" aria-hidden="true"></span></header>`;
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
  return `<div class="subbar"><div class="wrap"><nav class="crumb-nav" aria-label="Breadcrumb"><ol class="crumb-list">${trail
    .map((item, idx) =>
      idx === trail.length - 1
        ? `<li aria-current="page">${esc(item.name)}</li>`
        : `<li><a href="${item.url}">${esc(item.name)}</a></li>`,
    )
    .join('')}</ol></nav></div></div>`;
}

function renderBlock(b) {
  if (!b || !b.type) return '';
  if (b.type === 'p') return `<p>${inline(b.text)}</p>`;
  if (b.type === 'h3') {
    const idAttr = b.id ? ` id="${esc(b.id)}"` : '';
    return `<h3${idAttr}>${inline(b.text)}</h3>`;
  }
  if (b.type === 'ul') {
    return `<ul class="editorial-list">${(b.items || []).map(s => `<li>${inline(s)}</li>`).join('')}</ul>`;
  }
  if (b.type === 'ol') {
    return `<ol class="step-list">${(b.items || []).map(s => `<li>${inline(s)}</li>`).join('')}</ol>`;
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

function renderDayTabs(blocks, idPrefix = 'day') {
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
    `<div class="switch" role="tablist" aria-label="Example schedule" hidden>${tabBtns}</div>` +
    panels
  );
}

function renderHero(entry, pageWaUrl, opts = {}) {
  const shots = getShots(entry);
  const p = entry.data;
  const primaryLabel = opts.primaryLabel || p.cta || 'Tell Us About Your Retreat';
  const secondary =
    opts.secondary !== undefined
      ? opts.secondary
      : p.secondaryCta
        ? `<a class="secondary-link" href="${esc(p.secondaryCta.href)}">${esc(p.secondaryCta.label)}</a>`
        : `<a class="secondary-link" href="${pageWaUrl}" data-wa-direct target="_blank" rel="noopener noreferrer">Contact Us</a>`;
  const metaHtml = opts.metaHtml || '';
  const scrollCue =
    entry.kind === 'home'
      ? '<a class="hero-scroll" href="#what-we-do" aria-label="Scroll to overview"><span>Scroll</span><span class="hero-scroll-line" aria-hidden="true"></span></a>'
      : '';

  return `<section class="hero">${renderPicture(shots[0], { isHero: true, cls: 'cover', fallbackAlt: p.h1 })}
  <div class="wrap first">
    <h1>${esc(p.h1)}</h1>
    <p class="lead">${inline(p.intro?.[0] || p.description)}</p>
    ${metaHtml}
    <div class="actions">${ctaButton(primaryLabel, contactUrlFor(entry))}${secondary}</div>
  </div>
  ${scrollCue}
</section>`;
}

function renderFaq(entry) {
  const items = entry.data.faq || [];
  if (!items.length) return '';
  return `<section id="questions" class="faq surface-linen pad" aria-labelledby="faq-heading"><div class="wrap split">
  <div class="side"><h2 id="faq-heading">Common questions</h2></div>
  <div>${items.map(f => `<details><summary>${inline(f.q)}</summary><p>${inline(f.a)}</p></details>`).join('')}</div>
</div></section>`;
}

function renderClosing(entry, pageWaUrl) {
  const closing = entry.data.closing;
  if (!closing) return '';
  const primaryLabel = closing.primaryLabel || 'Discuss Your Retreat';
  const secondaryLabel = closing.secondaryLabel || 'Contact Us';
  const secondaryHref = entry.kind === 'contact' ? pageWaUrl : pageWaUrl;
  return `<section class="closing surface-forest pad"><div class="wrap">
  <h2>${esc(closing.title)}</h2>
  <p>${inline(closing.text)}</p>
  <div class="actions">${ctaButton(primaryLabel, contactUrlFor(entry))}<a class="secondary-link light icon-link" href="${secondaryHref}" data-wa-direct target="_blank" rel="noopener noreferrer">${loadIcon('chat', 'np-icon sm')}<span>${esc(secondaryLabel)}</span></a></div>
</div></section>`;
}

function renderRelatedLinks(title, items, bandCls = '') {
  if (!items || !items.length) return '';
  return `<section class="${bandCls} pad"><div class="wrap">
  <h2 class="section-title">${esc(title)}</h2>
  <div class="related-grid">${items
    .map(
      it => `<a class="related-item" href="${esc(it.href)}">
        <div class="icon-row">${loadIcon(pickPageIcon(it.title + ' ' + (it.label || '')), 'np-icon sm')}<h3>${esc(it.title)}</h3></div>
        ${it.description ? `<p>${inline(it.description)}</p>` : ''}
        <span class="text-link">Explore</span>
      </a>`,
    )
    .join('')}</div>
</div></section>`;
}

function renderHome(entry, pageWaUrl) {
  const p = entry.data;
  const shots = getShots(entry);

  // Section 1: Hero
  const heroHtml = renderHero(entry, pageWaUrl);

  // Section 2: What we do
  const whatWeDo = p.whatWeDo;
  const whatHtml = `<section id="${esc(whatWeDo.id)}" class="surface-paper pad"><div class="wrap split">
    <div class="side"><h2>${esc(whatWeDo.title)}</h2></div>
    <div class="prose">
      ${(whatWeDo.paragraphs || []).map(t => `<p>${inline(t)}</p>`).join('')}
      <div class="distinction-grid" aria-label="Operational partnership model">
        <div class="distinction-col">
          <span class="distinction-label">You bring</span>
          <p>Your retreat concept, audience, schedule, brand and customer relationships.</p>
        </div>
        <div class="distinction-col is-ours">
          <span class="distinction-label">We operate</span>
          <p>The local team, hospitality, food, venue sourcing, transport and daily ground execution.</p>
        </div>
      </div>
      <p><a class="text-link icon-link" href="/programmes/">${loadIcon('operations', 'np-icon sm')}<span>See how our capabilities connect</span></a></p>
    </div>
  </div></section>`;

  // Section 3: One partner. Everything connected. (6 integrated capabilities + photography)
  const caps = p.capabilities;
  const capHtml = `<section id="${esc(caps.id)}" class="pad"><div class="wrap">
    <div class="cap-intro">
      <h2>${esc(caps.title)}</h2>
      <p class="section-lead">${esc(caps.lead)}</p>
    </div>
    <div class="cap-layout">
      <div class="cap-media">
        ${shots[1] ? `<figure class="photo-frame">${renderPicture(shots[1], { isHero: false })}<figcaption class="photo-caption">Private chef preparation and daily dining service</figcaption></figure>` : ''}
        ${shots[2] ? `<figure class="photo-frame secondary-frame">${renderPicture(shots[2], { isHero: false })}<figcaption class="photo-caption">Venue readiness and coordinated guest spaces</figcaption></figure>` : ''}
      </div>
      <div class="cap-list">
        ${(caps.items || [])
          .map(
            (item, idx) => `<article class="cap-item">
              <div class="icon-row">${loadIcon(CAP_ICONS[idx] || 'operations')}<h3>${esc(item.title)}</h3></div>
              <p>${esc(item.text)}</p>
            </article>`,
          )
          .join('')}
      </div>
    </div>
  </div></section>`;

  // Section 4: Who we work with
  const who = p.whoWeWorkWith;
  const whoHtml = `<section id="${esc(who.id)}" class="surface-paper pad"><div class="wrap">
    <div class="split">
      <div class="side">
        <h2>${esc(who.title)}</h2>
        <p class="side-lead">${esc(who.lead)}</p>
        ${shots[3] ? `<figure class="side-photo">${renderPicture(shots[3], { isHero: false })}</figure>` : ''}
      </div>
      <div class="partner-list">
        ${(who.groups || [])
          .map((g, idx) => {
            const href =
              idx === 1
                ? '/corporate-retreats/'
                : idx === 2 || idx === 4
                  ? '/villa-partners/'
                  : '/private-wellness-retreats/';
            return `<a class="partner-row partner-row-link" href="${href}">
              <div class="icon-row">${loadIcon(PARTNER_ICONS[idx] || 'organizers')}<h3>${esc(g.title)}</h3>${loadIcon('arrow-right', 'np-icon sm partner-arrow')}</div>
              <p>${esc(g.text)}</p>
            </a>`;
          })
          .join('')}
        <div class="partner-links">
          <a class="text-link" href="/corporate-retreats/">Corporate operations</a>
          <a class="text-link" href="/villa-partners/">Agencies &amp; villa partners</a>
          <a class="text-link" href="/private-wellness-retreats/">Wellness &amp; fitness leaders</a>
        </div>
      </div>
    </div>
  </div></section>`;

  // Section 5: Your concept, your way
  const concepts = p.concepts;
  const conceptsHtml = `<section id="${esc(concepts.id)}" class="surface-linen pad"><div class="wrap">
    <div class="cap-intro">
      <h2>${esc(concepts.title)}</h2>
      <p class="section-lead">${esc(concepts.lead)}</p>
    </div>
    <div class="concept-grid">
      ${(concepts.items || [])
        .map(
          (it, idx) => `<div class="concept-item">
            <div class="icon-row">${loadIcon(CONCEPT_ICONS[idx] || 'wellness', 'np-icon lg')}</div>
            <h3>${esc(it.title)}</h3>
            <p>${esc(it.text)}</p>
          </div>`,
        )
        .join('')}
    </div>
    <p class="concept-note">${esc(concepts.note)}</p>
  </div></section>`;

  // Section 6: How we work (4-stage sequence)
  const how = p.howWeWork;
  const howHtml = `<section id="${esc(how.id)}" class="surface-paper pad"><div class="wrap">
    <h2 class="section-title">${esc(how.title)}</h2>
    <ol class="process-grid">
      ${(how.steps || [])
        .map(
          (st, idx) => `<li class="process-step">
            <span class="step-num" aria-hidden="true">0${idx + 1}</span>
            <h3>${esc(st.title)}</h3>
            <p>${esc(st.text)}</p>
          </li>`,
        )
        .join('')}
    </ol>
  </div></section>`;

  // Section 7: Your local partner in Cape Town
  const ct = p.capeTown;
  const areaChips = areas.length
    ? `<div class="area-links" aria-label="Operating areas">${areas
        .map(a => `<a class="area-chip" href="/locations/${esc(a.slug)}/">${loadIcon('location', 'np-icon sm')}<span>${esc(a.navLabel || a.name)}</span></a>`)
        .join('')}</div>`
    : '';
  const ctHtml = `<section id="${esc(ct.id)}" class="pad"><div class="wrap split">
    <div class="side">
      <h2>${esc(ct.title)}</h2>
      ${shots[4] ? `<figure class="side-photo">${renderPicture(shots[4], { isHero: false })}</figure>` : ''}
    </div>
    <div class="prose">
      <p class="large-lead">${esc(ct.text)}</p>
      ${areaChips}
      <div class="inline-links">${(ct.links || []).map((l, idx) => `<a class="text-link icon-link" href="${esc(l.href)}">${loadIcon(idx === 0 ? 'location' : 'book', 'np-icon sm')}<span>${esc(l.label)}</span></a>`).join('')}</div>
    </div>
  </div></section>`;

  // Section 8: Final contact section
  const closingHtml = renderClosing(entry, pageWaUrl);

  return heroHtml + whatHtml + capHtml + whoHtml + conceptsHtml + howHtml + ctHtml + closingHtml;
}

function renderStorySection(sec, idx, shot, anchorId, { isDayTabs = false, band = '' } = {}) {
  const blocks = sec.blocks || [];
  const body = isDayTabs ? renderDayTabs(blocks, anchorId) : blocks.map(renderBlock).join('');
  const icon = loadIcon(pickPageIcon((sec.label || '') + ' ' + sec.title));
  return `<section id="${esc(anchorId)}" class="${band} pad"><div class="wrap split">
  <div class="side"><div class="icon-row heading-icon">${icon}<h2>${esc(sec.title)}</h2></div>${shot ? `<figure class="side-photo">${renderPicture(shot, { isHero: false })}</figure>` : ''}</div>
  <div class="prose">${body}</div>
</div></section>`;
}

function renderCore(entry, pageWaUrl) {
  const p = entry.data;
  const shots = getShots(entry);
  const sections = p.sections || [];
  const anchors = sections.map((s, idx) => s.id || slugify(s.title) || `section-${idx}`);

  return (
    renderHero(entry, pageWaUrl) +
    renderBreadcrumb(entry) +
    (p.intro?.length > 1
      ? `<section class="surface-paper pad"><div class="wrap split"><div class="side"><h2>Overview</h2></div><div class="prose">${p.intro.slice(1).map(t => `<p class="large-lead">${inline(t)}</p>`).join('')}</div></div></section>`
      : '') +
    sections
      .map((sec, idx) => {
        const band = idx % 2 === 0 ? '' : 'surface-paper';
        const shot = shots[idx + 1] || null;
        const isTabs = entry.slug === 'corporate-retreats' && idx === 1;
        return renderStorySection(sec, idx, shot, anchors[idx], { isDayTabs: isTabs, band });
      })
      .join('') +
    (p.related?.length ? renderRelatedLinks('Related pages', p.related, 'surface-paper') : '') +
    renderFaq(entry) +
    renderClosing(entry, pageWaUrl)
  );
}

// Section 11: Simple professional enquiry form
function renderForm(pageWaUrl) {
  return `<div class="formbox">
  <noscript><div class="noscript-box"><strong>JavaScript is off.</strong> Message our Cape Town team on WhatsApp at <a href="${pageWaUrl}" target="_blank" rel="noopener noreferrer">${phone}</a> or call <a href="tel:+${digits}">${phone}</a> with your retreat concept, group size and dates.</div></noscript>
  <form id="brief-form" data-wa="${digits}" hidden>
    <div class="fields">
      <label>Name<input id="name" autocomplete="name" maxlength="80" required pattern=".*\\S.*" placeholder="Your full name"></label>
      <label>Company or organization<input id="company" autocomplete="organization" maxlength="100" placeholder="Company, agency or brand"></label>
    </div>
    <div class="fields">
      <label>Email<input id="email" type="email" autocomplete="email" maxlength="120" required placeholder="you@company.com"></label>
      <label>Retreat type<select id="type"><option>Wellness retreat</option><option>Corporate retreat / offsite</option><option>Fitness / performance retreat</option><option>Leadership / strategy gathering</option><option>Agency / hosted group</option><option>Villa / hospitality partnership</option><option>Other customized retreat</option></select></label>
    </div>
    <div class="fields">
      <label>Estimated group size<input id="guests" type="number" inputmode="numeric" min="1" placeholder="e.g. 16"></label>
      <label>Preferred dates<input id="dates" maxlength="80" placeholder="Dates or target month"></label>
    </div>
    <label>Accommodation status<select id="accommodation"><option>Still deciding</option><option>Bringing our own accommodation</option><option>Need venue or villa sourcing</option></select></label>
    <label>General operational requirements<input id="requirements" maxlength="200" placeholder="e.g. private chefs, coffee bar, transport, trainers, on-site team"></label>
    <label>Additional information<textarea id="notes" rows="4" maxlength="700" placeholder="Tell us about your retreat concept, schedule and priorities in your own words."></textarea></label>
    <p class="form-hint">Your enquiry prepares a structured message locally in your browser so you can send it via WhatsApp or copy it to email.</p>
    <div class="actions"><button class="button dark" type="submit"><span>Prepare Enquiry</span>${loadIcon('arrow-right', 'np-icon btn-icon')}</button><a class="secondary-link icon-link" href="${pageWaUrl}" data-wa-direct target="_blank" rel="noopener noreferrer">${loadIcon('chat', 'np-icon sm')}<span>Message on WhatsApp</span></a></div>
  </form>
  <div id="draft" hidden>
    <strong>Review your enquiry</strong>
    <p id="message"></p>
    <div class="actions">
      <a id="send" class="button dark" rel="noreferrer"><span>Send via WhatsApp</span>${loadIcon('arrow-right', 'np-icon btn-icon')}</a>
      <button type="button" id="copy" class="secondary-link">Copy text</button>
    </div>
    <span id="copied" role="status"></span>
  </div>
  <div class="direct"><span>Direct line:</span><a class="icon-link" href="tel:+${digits}">${loadIcon('phone', 'np-icon sm')}<span>${phone}</span></a></div>
</div>`;
}

function renderContact(entry, pageWaUrl) {
  const p = entry.data;
  const shots = getShots(entry);
  const sections = p.sections || [];
  const anchors = sections.map((s, idx) => s.id || slugify(s.title) || `section-${idx}`);

  return (
    renderHero(entry, pageWaUrl) +
    renderBreadcrumb(entry) +
    `<section class="wrap enquiry" id="enquiry">
      <div class="welcome">
        <div class="icon-row heading-icon">${loadIcon('chat')}<h2>Share what you are planning</h2></div>
        <p>${inline(p.intro?.[1] || p.description)}</p>
        ${shots[1] ? `<figure class="side-photo">${renderPicture(shots[1], { isHero: false, fallbackAlt: p.h1 })}</figure>` : ''}
      </div>
      ${renderForm(pageWaUrl)}
    </section>` +
    sections
      .map((sec, idx) => renderStorySection(sec, idx, null, anchors[idx], { band: 'surface-paper' }))
      .join('') +
    renderFaq(entry) +
    renderClosing(entry, pageWaUrl)
  );
}

function renderAreaCard(area) {
  const shots = getShots({ kind: 'location', route: `/locations/${area.slug}/` });
  return `<a class="area-card" href="/locations/${esc(area.slug)}/">
    ${shots[0] ? `<div class="card-media">${renderPicture(shots[0], { isHero: false, fallbackAlt: area.name })}</div>` : ''}
    <div class="card-body">
      <div class="icon-row">${loadIcon('location', 'np-icon sm')}<h3>${esc(area.name)}</h3></div>
      <p>${inline(area.summary || area.description || '')}</p>
      <span class="text-link">Explore area</span>
    </div>
  </a>`;
}

function renderLocationsHub(entry, pageWaUrl) {
  const p = entry.data;
  const sections = p.sections || [];
  const anchors = sections.map((s, idx) => s.id || slugify(s.title) || `section-${idx}`);

  return (
    renderHero(entry, pageWaUrl) +
    renderBreadcrumb(entry) +
    `<section id="areas-grid" class="surface-paper pad"><div class="wrap">
      <h2 class="section-title">Operating areas in Cape Town &amp; the Winelands</h2>
      <div class="card-grid two-col">${areas.map(renderAreaCard).join('')}</div>
    </div></section>` +
    sections
      .map((sec, idx) => renderStorySection(sec, idx, null, anchors[idx], { band: '' }))
      .join('') +
    renderFaq(entry) +
    renderClosing(entry, pageWaUrl)
  );
}

function renderLocationPage(entry, pageWaUrl) {
  const a = entry.data;
  const shots = getShots(entry);
  const sections = a.sections || [];
  const anchors = sections.map((s, idx) => s.id || slugify(s.title) || `section-${idx}`);

  const relatedServices = (a.moneyLinks || []).map(m => ({
    title: m.label,
    description: m.text,
    href: m.href,
  }));

  const nearbyHtml = a.nearby?.length
    ? `<section class="surface-linen pad"><div class="wrap">
        <h2 class="section-title">Other operating areas</h2>
        <div class="related-grid">${a.nearby
          .map(n => {
            const target = areaBySlug.get(n.slug);
            return `<a class="related-item" href="/locations/${esc(n.slug)}/">
              <h3>${esc(n.label || target?.name || n.slug)}</h3>
              <p>${inline(n.note || target?.summary || '')}</p>
              <span class="text-link">Explore area</span>
            </a>`;
          })
          .join('')}</div>
      </div></section>`
    : '';

  return (
    renderHero(entry, pageWaUrl) +
    renderBreadcrumb(entry) +
    (a.intro?.length > 1
      ? `<section class="surface-paper pad"><div class="wrap split"><div class="side"><h2>Setting &amp; scope</h2></div><div class="prose">${a.intro.slice(1).map(t => `<p class="large-lead">${inline(t)}</p>`).join('')}</div></div></section>`
      : '') +
    sections
      .map((sec, idx) => renderStorySection(sec, idx, idx === 0 ? shots[1] || null : null, anchors[idx], { band: '' }))
      .join('') +
    (relatedServices.length ? renderRelatedLinks('Related services', relatedServices, 'surface-paper') : '') +
    nearbyHtml +
    renderFaq(entry) +
    renderClosing(entry, pageWaUrl)
  );
}

function renderGuideCard(article) {
  const shots = getShots({ kind: 'guide', route: `/guides/${article.slug}/` });
  return `<a class="guide-card" href="/guides/${esc(article.slug)}/">
    ${shots[0] ? `<div class="card-media">${renderPicture(shots[0], { isHero: false, fallbackAlt: article.h1 })}</div>` : ''}
    <div class="card-body">
      <div class="icon-row">${loadIcon(pickPageIcon((article.category || '') + ' ' + (article.h1 || '')), 'np-icon sm')}<h3>${esc(article.h1 || article.title)}</h3></div>
      <p>${inline(article.summary || article.description || '')}</p>
      <span class="text-link">Read note</span>
    </div>
  </a>`;
}

function renderGuidesHub(entry, pageWaUrl) {
  const p = entry.data;
  const groups = p.groups?.length
    ? p.groups
    : [{ title: 'Operational notes', description: '', slugs: articles.map(a => a.slug) }];

  return (
    renderHero(entry, pageWaUrl) +
    renderBreadcrumb(entry) +
    `<section class="surface-paper pad"><div class="wrap">${groups
      .map(g => {
        const list = (g.slugs || []).map(s => articleBySlug.get(s)).filter(Boolean);
        return `<div class="guide-group">
          <div class="guide-group-head"><h2>${esc(g.title)}</h2>${g.description ? `<p>${inline(g.description)}</p>` : ''}</div>
          <div class="card-grid two-col">${list.map(renderGuideCard).join('')}</div>
        </div>`;
      })
      .join('')}</div></section>` +
    renderFaq(entry) +
    renderClosing(entry, pageWaUrl)
  );
}

function renderGuideArticle(entry, pageWaUrl) {
  const g = entry.data;
  const sections = g.sections || [];
  const anchors = sections.map((s, idx) => s.id || slugify(s.title) || `section-${idx}`);

  const tocHtml = `<nav class="toc" aria-label="On this page"><span class="toc-label">Contents</span><ol>${sections
    .map((s, idx) => `<li><a href="#${esc(anchors[idx])}">${esc(s.title)}</a></li>`)
    .join('')}${g.faq?.length ? '<li><a href="#questions">Common questions</a></li>' : ''}</ol></nav>`;

  const relatedGuideItems = (g.relatedGuides || [])
    .map(slug => articleBySlug.get(slug))
    .filter(Boolean)
    .map(a => ({
      title: a.h1 || a.title,
      description: a.summary || a.description,
      href: `/guides/${a.slug}/`,
    }));

  const relatedLocItems = (g.relatedLocations || [])
    .map(slug => areaBySlug.get(slug))
    .filter(Boolean)
    .map(a => ({
      title: a.name,
      description: a.summary || a.description,
      href: `/locations/${a.slug}/`,
    }));

  return (
    renderHero(entry, pageWaUrl, { secondary: '<a class="secondary-link" href="/guides/">All guides</a>' }) +
    renderBreadcrumb(entry) +
    `<article class="surface-paper pad">
      <div class="wrap article-layout">
        ${tocHtml}
        <div class="article-body prose">
          ${g.keyTakeaway ? `<aside class="callout"><p>${inline(g.keyTakeaway)}</p></aside>` : ''}
          ${(g.intro || []).slice(1).map(t => `<p>${inline(t)}</p>`).join('')}
          ${sections
            .map(
              (sec, idx) =>
                `<section id="${esc(anchors[idx])}"><div class="icon-row heading-icon">${loadIcon(pickPageIcon((sec.label || '') + ' ' + sec.title), 'np-icon sm')}<h2>${esc(sec.title)}</h2></div>${(sec.blocks || []).map(renderBlock).join('')}</section>`,
            )
            .join('')}
        </div>
      </div>
    </article>` +
    (relatedGuideItems.length ? renderRelatedLinks('Related operational notes', relatedGuideItems, '') : '') +
    (relatedLocItems.length ? renderRelatedLinks('Operating areas', relatedLocItems, 'surface-linen') : '') +
    renderFaq(entry) +
    renderClosing(entry, pageWaUrl)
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
  const defaultAuthor = override.author || p.author || seoMeta._defaults?.author || 'Retreat Partners Cape Town';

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
    },
    areaServed: [
      {
        '@type': 'City',
        name: 'Cape Town',
        containedInPlace: { '@type': 'Country', name: 'South Africa' },
      },
      {
        '@type': 'AdministrativeArea',
        name: 'Cape Winelands (Stellenbosch & Franschhoek)',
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
            name: `${entry.data.name}, Western Cape`,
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
      articleSection: override.articleSection || p.category || 'Operations',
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

  const structured = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');
  const fontPreloads = ['newsreader', 'italic', 'dm-sans']
    .map(f => `<link rel="preload" href="/assets/${f}.woff2" as="font" type="font/woff2" crossorigin>`)
    .join('');

  return `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#13251f">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${esc(canonical)}">${robots ? `<meta name="robots" content="${esc(robots)}">` : ''}
<meta property="og:site_name" content="Retreat Partners"><meta property="og:type" content="${entry.kind === 'guide' ? 'article' : 'website'}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${esc(heroFile)}"><meta property="og:image:alt" content="${esc(heroAlt)}"><meta property="og:url" content="${esc(canonical)}"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${structured}</script><link rel="icon" href="/assets/mark.svg">${fontPreloads}<style>${inlineCss}</style><script src="/assets/site.js?v=${versions['site.js']}" defer></script>
<noscript><style>.mast{position:relative;background:var(--forest)}.bar{flex-wrap:wrap}.bar nav{display:flex;position:static;flex-wrap:wrap;gap:0 16px;background:transparent;color:inherit;padding:0;width:100%}.bar .button.small{display:none}</style></noscript>`;
}

function renderFooter(pageWaUrl) {
  const locationLinks = areas.length
    ? `<a href="/locations/">All areas</a>${areas.map(a => `<a href="/locations/${esc(a.slug)}/">${esc(a.navLabel || a.name)}</a>`).join('')}`
    : '';
  const guideLinks = articles.length
    ? `<a href="/guides/">All notes</a>${articles.map(g => `<a href="/guides/${esc(g.slug)}/">${esc(g.navLabel || g.h1)}</a>`).join('')}`
    : '';

  return `<footer><div class="wrap">
  <div class="foot">
    <div>
      <div class="foot-brand">${logo}</div>
      <p class="foot-tag">Your Retreat. Our Operation. Customized ground operations in Cape Town for retreat organizers, companies, coaches and hospitality partners.</p>
      <span class="foot-heading">Capabilities &amp; Audiences</span>
      <nav aria-label="Services">
        <a href="/programmes/">What We Do</a>
        <a href="/corporate-retreats/">Corporate retreats</a>
        <a href="/villa-partners/">Agencies &amp; villa partners</a>
        <a href="/private-wellness-retreats/">Wellness &amp; fitness leaders</a>
      </nav>
    </div>
    <div>
      <span class="foot-heading">Locations</span>
      <nav aria-label="Locations">${locationLinks}</nav>
    </div>
    <div>
      <span class="foot-heading">Operational Notes</span>
      <nav aria-label="Guides">${guideLinks}</nav>
    </div>
    <div>
      <span class="foot-heading">Company</span>
      <nav aria-label="Company"><a href="/our-team/">About Us</a><a href="/contact/">Contact</a></nav>
      <address class="icon-link">${loadIcon('location', 'np-icon sm')}<span>${DESK}</span></address>
      <div class="desk-links"><a class="icon-link" href="tel:+${digits}">${loadIcon('phone', 'np-icon sm')}<span>${phone}</span></a><a href="${pageWaUrl}" data-wa-direct target="_blank" rel="noopener noreferrer">WhatsApp</a></div>
    </div>
  </div>
  <div class="fine">
    <span>© Retreat Partners</span>
    <details><summary>Privacy &amp; terms</summary><p>Our enquiry form prepares a message locally in your browser. Opening WhatsApp shares that draft with WhatsApp under its <a href="https://www.whatsapp.com/legal/privacy-policy" rel="noreferrer">privacy policy</a>. Only messages you choose to send reach us. Retreat Partners provides customized operational services; we do not claim ownership of client venues or sell public retreat tickets.</p></details>
    <a class="top-link" href="#top">Back to top</a>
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
    `> ${custom.summary || 'Your Retreat. Our Operation. Customized retreat planning, staffing, hospitality and ground operations in Cape Town.'}`,
    '',
    '## Positioning',
    ...(custom.notes || []).map(n => `- ${n}`),
  ];

  if (Array.isArray(custom.facts) && custom.facts.length) {
    lines.push('', '## Key Facts', ...custom.facts.map(f => `- ${f}`));
  }

  lines.push(
    '',
    '## Core Pages',
    ...entries
      .filter(e => ['home', 'core', 'contact'].includes(e.kind))
      .map(e => `- [${cleanTitle(e.navName)}](${base}${e.route}): ${plain(e.data.description)}`),
  );

  if (locationsData.hub) {
    lines.push('', '## Locations');
    lines.push(`- [Cape Town & Winelands](${base}/locations/): ${plain(locationsData.hub.description)}`);
    for (const a of areas) {
      lines.push(`- [${cleanTitle(a.name)}](${base}/locations/${a.slug}/): ${plain(a.summary || a.description)}`);
    }
  }

  if (guidesData.hub) {
    lines.push('', '## Operational Notes');
    lines.push(`- [Operational Notes Hub](${base}/guides/): ${plain(guidesData.hub.description)}`);
    for (const g of articles) {
      lines.push(`- [${cleanTitle(g.h1 || g.title)}](${base}/guides/${g.slug}/): ${plain(g.summary || g.description)}`);
    }
  }

  lines.push(
    '',
    '## Contact & Technical',
    `- Website: ${base}/`,
    `- Enquiry: ${base}/contact/`,
    `- ${contactLabel}: ${phone}`,
    `- [XML Sitemap](${base}/sitemap.xml)`,
    `- [Robots](${base}/robots.txt)`,
  );
  return lines.join('\n') + '\n';
}

export function render(index, origin, versions, live, inlineCss = '') {
  const entry = entries[index];
  if (!entry) throw Error(`Unknown route index ${index}`);
  const pageWaUrl = waUrlFor(origin + entry.route);
  let body;
  switch (entry.kind) {
    case 'home':
      body = renderHome(entry, pageWaUrl);
      break;
    case 'contact':
      body = renderContact(entry, pageWaUrl);
      break;
    case 'locations-hub':
      body = renderLocationsHub(entry, pageWaUrl);
      break;
    case 'location':
      body = renderLocationPage(entry, pageWaUrl);
      break;
    case 'guides-hub':
      body = renderGuidesHub(entry, pageWaUrl);
      break;
    case 'guide':
      body = renderGuideArticle(entry, pageWaUrl);
      break;
    default:
      body = renderCore(entry, pageWaUrl);
  }
  const bodyCls = `page-${entry.kind} slug-${entry.slug || 'home'}`;
  return `<!doctype html>
<html lang="en-ZA"><head>${renderMetadata(entry, origin, versions, live, inlineCss)}</head>
<body id="top" class="${bodyCls}">${renderHeader(entry)}<main id="main">${body}</main>${renderFooter(pageWaUrl)}<a class="wa-float" href="${pageWaUrl}" data-wa-float data-wa-digits="${digits}" target="_blank" rel="noopener noreferrer" aria-label="Message Retreat Partners on WhatsApp">${waIcon}<span>WhatsApp</span></a></body></html>`;
}
