import { sourceChecks } from './source-checks.mjs';
import { buyerDecisions } from './decisions.mjs';
import { icon } from './icons.mjs';
import { notes } from './planning-notes.mjs';
import { renderFooter } from './footer.mjs';

const pages = {
  '/guides/cape-town-corporate-offsite-planning-checklist/': [
    "boardroom",
    "A boardroom with a clear view of the presentation wall",
    "case"
  ],
  '/guides/cape-town-retreat-planning-checklist/': [
    "mats",
    "An instructor preparing the room for a group practice",
    "yoga"
  ],
  '/': ['courtyard', 'A quiet courtyard beneath the mountain', 'sunrise'],
  '/corporate-retreats/': ['cape-city-1024', 'A speaker leading a small workshop', 'case'],
  '/villa-partners/': ['villa', 'A private villa and its garden entrance', 'hotel'],
  '/private-wellness-retreats/': ['studio', 'Mats set out in a quiet practice room', 'yoga'],
  '/programmes/': ['cape-handover-1024', 'A coordinator discussing lunch service with a chef', 'plan'],
  '/our-team/': ['cape-chefs-1024', 'The kitchen team reviewing a menu together', 'team'],
  '/contact/': ['brief', 'An organiser reviewing plans at a vineyard', 'notes'],
  '/locations/': ['coast', 'The sweep of the Atlantic coast below the Twelve Apostles', 'map'],
  '/locations/constantia/': ['garden', 'A quiet shaded corner in a garden', 'valley'],
  '/locations/cape-winelands/': ['winelands', 'Vineyard rows at golden hour', 'wine'],
  '/locations/city-bowl-waterfront/': ['city', 'Table Mountain rising behind the harbour', 'city'],
  '/locations/camps-bay-atlantic-seaboard/': ['cape-setting-1024', 'A sunlit terrace with an Atlantic view', 'coast'],
  '/guides/': ['planning', 'A host laying out a table for a workshop', 'book'],
  '/guides/corporate-retreat-cost-cape-town/': ['boardroom', 'A private meeting space beside the harbour', 'time'],
  '/guides/cape-town-retreat-venues-vs-villas/': ['lounge', 'A villa lounge with views across the bay', 'hotel'],
  '/guides/cape-town-offsite-itinerary/': ['cape-arrival-1024', 'Colleagues arriving for a morning session', 'route'],
  '/guides/small-group-indoor-team-building-cape-town/': ['workshop', 'A team collaborating at a table', 'work'],
  '/guides/villa-retreat-compliance-checklist-cape-town/': ['indoor', 'A sheltered gathering space overlooking the garden', 'check'],
  '/guides/private-chef-in-villa-wellness-cape-town/': ['cape-pass-1024', 'A private chef preparing the next course', 'chef'],
};

const esc = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

function planningNotes(route) {
  const {title, intro, items, link} = notes[route];
  const [image, alt, mark] = pages[route];
  return `<section class="local-notes" id="planning-desk" aria-labelledby="notes-title">
    <div class="wrap note-spread">
      <figure><img src="/media/${image}.webp" alt="${alt}" loading="lazy" decoding="async" width="720" height="810"></figure>
      <div class="note-copy">
        <p class="section-tag">${icon(mark, 25)} Planning notes</p>
        <h2 id="notes-title">${esc(title)}</h2><p>${esc(intro)}</p>
        <div class="note-list">${items.map(([question, answer], index) =>
          `<details name="planning-notes"${index === 0 ? ' open' : ''}>
             <summary>${esc(question)}${icon('down', 20)}</summary><p>${esc(answer)}</p>
           </details>`).join('')}</div>
        <a class="text-link" href="${esc(link[1])}">${esc(link[0])}${icon('upRight', 19)}</a>
      </div>
    </div>
  </section>`;
}

// Keep the heading, photograph and two routes for each service together.
const slides = [
  {
    label: 'Planning', icon: 'coast', audience: 'Your retreat. Your brand. We make it happen.',
    title: 'Retreat planning', emphasis: 'in Cape Town.',
    lead: 'You lead the programme and keep the guest relationship. We coordinate Cape Town venues, local teams, private chefs and transfers under your name.',
    action: ['Get my retreat plan', '/contact/?from=home#brief'], more: ['See how we work', '#run-sheet'],
    image: 'reveal', alt: 'A retreat terrace overlooking the Cape Town coastline and mountains.',
  },
  {
    label: 'Design', icon: 'plan', audience: 'Retreat design for hosts',
    title: 'Your practice', emphasis: 'sets the pace.',
    lead: 'A quiet room before sunrise. Breakfast when practice ends. We plan the space, equipment and meals around the way you teach.',
    action: ['Design a retreat', '/private-wellness-retreats/'], more: ['Find a setting', '/locations/'],
    image: 'cape-setting',
    alt: 'Yoga mats arranged on a villa terrace overlooking the coast.',
  },
  {
    label: 'Operations', icon: 'route', audience: 'Turnkey retreat management',
    title: 'Global arrivals.', emphasis: 'One local team.',
    lead: 'A guest lands late as dinner begins. We coordinate the airport pickup and a meal on arrival, so you can stay at the table.',
    action: ['See our services', '/programmes/'], more: ['Discuss support', '/contact/?from=home#brief'],
    image: 'cape-arrival',
    alt: 'A group arriving for a workshop in a prepared meeting room.',
  },
  {
    label: 'Brand growth', icon: 'sunrise', audience: 'Hospitality brand strategy',
    title: 'More retreats.', emphasis: 'Still your brand.',
    lead: 'Turn one retreat into a series. From the first welcome to the closing dinner, local suppliers work to your brief under your name.',
    action: ['Plan a series', '/contact/?from=services&audience=agencies&plan=series#brief'], more: ['How it works', '/programmes/#agency-handover'],
    image: 'cape-buffet',
    alt: 'A hospitality team preparing a shared buffet for a retreat.',
  },
];

function scenePhoto({ image, alt }, first) {
  // The initial portrait and landscape candidates match the preloads in the page head.
  const src = '/media/' + image;
  const assets = first
    ? `<source media="(max-aspect-ratio: 4/5)" srcset="${src}-mobile.webp" width="720" height="1280">
       <img alt="${esc(alt)}" src="${src}-desktop.webp" width="1280" height="720" fetchpriority="high" loading="eager">`
    : `<img alt="${esc(alt)}" src="${src}-1024.webp"
        srcset="${src}-640.webp 640w, ${src}-1024.webp 1024w, ${src}-1600.webp 1600w"
        sizes="(max-aspect-ratio: 4/5) 110vh, 100vw" width="1600" height="900"
        fetchpriority="low" decoding="async" loading="lazy">`;
  return `<div class="scene-photo"><picture>${assets}</picture></div>`;
}

function scenes() {
  const panels = slides.map((slide, i) => {
    const tag = i === 0 ? 'h1' : 'h2';
    const [action, href] = slide.action;
    const [more, next] = slide.more;
    return `<div class="showcase-slide" role="group" aria-roledescription="slide"
        aria-label="${i + 1} of ${slides.length}, ${slide.label}" ${i === 0 ? 'data-active' : 'inert aria-hidden="true"'}>
      ${scenePhoto(slide, i === 0)}
      <div class="intro">
        <p class="hero-audience">${icon(slide.icon, 24)}${slide.audience}</p>
        <${tag} class="display"><span>${slide.title}</span> <em>${slide.emphasis}</em></${tag}>
        <p class="lead">${slide.lead}</p>
        <div class="actions">
          <a href="${esc(href)}" class="button">${action}${icon('upRight', 19)}</a>
          <a href="${esc(next)}" class="day-link">${more}${icon(next.startsWith('#') ? 'down' : 'upRight', 18)}</a>
        </div>
      </div>
    </div>`;
  });
  return `<section class="hero showcase" aria-label="Retreat services in Cape Town" aria-roledescription="carousel">
    <div class="showcase-stage">
      ${panels.join('\n')}
      <div class="showcase-proof">
        <a href="/locations/#area-comparison">${icon('map', 19)}Compare 4 areas</a>
        <a href="/our-team/#source-check">${icon('check', 19)}myCHEF vetting</a>
      </div>
    </div>
    <div class="cape-scenes" hidden>
      <button class="rotation" type="button" aria-label="Pause film and automatic slides">
        <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" fill="currentColor">
          <path class="pause" d="M5 3h3v14H5zM12 3h3v14h-3z"/><path class="play" d="M5 2l12 8-12 8Z"/>
        </svg>
      </button>
      <div class="scene-steps" role="group" aria-label="Choose a retreat service">
        ${slides.map(({label}, i) => `<button type="button" aria-pressed="${i === 0}">
          <span class="sr">Show </span><span class="step-caption"><span>0${i + 1}</span> ${label}</span>
          <span class="step-track"><span></span></span>
        </button>`).join('\n')}
      </div>
      <div class="scene-controls">
        <button type="button" data-step="-1" aria-label="Previous slide">${icon('prev')}</button>
        <button type="button" data-step="1" aria-label="Next slide">${icon('next')}</button>
      </div>
      <span class="sr" role="status" aria-atomic="true"></span>
    </div>
  </section>`;
}

const timeline = [
  ['coffee','cape-arrival-1024','The team arriving at the meeting room'],
  ['work','cape-city-1024','A workshop against a backdrop of Table Mountain'],
  ['dining','lunch-1024','Lunch served outdoors overlooking the coast'],
  ['yoga','cape-setting-1024','Mats ready on the terrace for a movement break'],
  ['chef','cape-pass-1024','Chefs preparing the evening meal'],
  ['bags','plating','A breakfast table being laid before departure'],
];

function sampleDay(html) {
  let index = 0;
  const output = html
    .replace('{{dayPhoto}}', `<figure class="day-photo"><img src="/media/${timeline[0][1]}.webp" alt="${timeline[0][2]}" loading="lazy" decoding="async" width="1024" height="820"><figcaption aria-hidden="true"><span>09:00</span><span>Coffee and a welcome</span></figcaption></figure>`)
    .replace(/<li><span class="run-time">/g, () => {
      const [glyph, name, alt] = timeline[index++];
      return `<li data-photo="/media/${name}.webp" data-alt="${alt}"><span class="run-time">${icon(glyph, 21)}`;
    });
  if(index !== timeline.length) throw Error('Review sample day scenes');
  return output;
}

const labels = {
  'Finance review': 'case', 'Food &amp; hospitality': 'chef', 'From brief to arrival': 'route',
  'How we work': 'plan', 'On the site visit': 'pin', 'Our departments': 'team',
  'Our operating standards': 'check', 'Planning example': 'book', 'Planning exercise': 'notes',
  'Planning notes': 'notes', 'Private dining': 'dining', 'Proposal worksheet': 'notes',
  'Sample handover': 'team', 'Sample timings': 'time', 'Shortlisting venues': 'hotel',
  'Side by side': 'case', 'Site visit': 'map', 'Specialist roles': 'team',
  'The brief': 'notes', 'The operating brief': 'plan', 'Try this in your plan': 'check',
  'Who we help': 'team', 'Your planning conversation': 'time',
};

export function renderEdition(template, route) {
  let html = sourceChecks(buyerDecisions(template, route), route)
    .replace('{{planningNotes}}', () => planningNotes(route))
    .replace(/<footer>[\s\S]*?<\/footer>/, footer => renderFooter(footer, route))
    .replace(/<p class="eyebrow">([^<]+)<\/p>/g, (tag, text) => labels[text]
      ? `<p class="eyebrow signed">${icon(labels[text], 24)}${text}</p>` : tag)
    .replace(/\{\{icon:(\w+)\}\}/g, (_, name) => icon(name))
    .replaceAll('<nav aria-label="Breadcrumb">', `<nav aria-label="Breadcrumb">${icon(pages[route][2], 23)}`);
  if (route === '/') {
    html = sampleDay(html.replace('{{capeScenes}}', scenes()));
  }
  if (!html.includes('id="planning-desk"') || !html.includes('class="cape-footer"')) {
    throw Error('Missing planning notes or footer on ' + route);
  }
  return html;
}
