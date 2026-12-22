import { sourceChecks } from './source-checks.mjs';
import { buyerDecisions } from './decisions.mjs';
import { icon } from './icons.mjs';
import { notes } from './planning-notes.mjs';
import { renderFooter } from './footer.mjs';

const places = [
  ['Camps Bay', 'camps-bay-atlantic-seaboard', '', ''],
  ['Constantia', 'constantia', 'constantia-valley-estate-pavilion-hero', 'A garden pavilion in the Constantia valley'],
  ['Cape Winelands', 'cape-winelands', 'cape-winelands-vineyard-courtyard-hero', 'Vineyards and the open courtyard of a Cape Winelands estate'],
  ['City Bowl', 'city-bowl-waterfront', 'city-bowl-waterfront-lounge-hero', 'A lounge overlooking the Cape Town waterfront'],
];

const pages = {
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

function scenes() {
  return `<div class="cape-scenes" aria-label="Cape Town locations" role="group">
    <div class="scene-label">${icon('pin', 20)}
      <span aria-live="polite" aria-atomic="true">${places.map(([name, slug], i) =>
        `<a href="/locations/${slug}/"${i ? ' hidden' : ''}>${name}${icon('upRight', 16)}</a>`).join('')}</span>
    </div>
    <span class="scene-feedback" role="status"></span>
    <div class="scene-controls" hidden>
      <button type="button" data-step="-1" aria-label="Previous location">${icon('prev')}</button>
      <div class="scene-steps">${places.map(([name, , source, alt], i) =>
        `<button type="button" aria-label="Show ${name}" data-source="${source}" data-alt="${alt}" aria-pressed="${!i}"><span></span></button>`).join('')}</div>
      <button type="button" data-step="1" aria-label="Next location">${icon('next')}</button>
    </div>
  </div>`;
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
