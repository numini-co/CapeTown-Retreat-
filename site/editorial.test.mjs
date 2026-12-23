import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { routes } from './render.mjs';
import { chapters } from './studio/guide-chapters.mjs';
import { fieldwork } from './studio/fieldwork.mjs';

test('Every live route has one distinct planning section', () => {
  const entries = [...Object.entries(chapters), ...Object.entries(fieldwork)];
  assert.deepEqual(entries.map(([path]) => path).sort(), [...routes].sort());
  assert.equal(new Set(entries.map(([, entry]) => entry.title)).size, routes.length);
  assert.equal(Object.keys(chapters).length, 28);
});

for (const path of routes) {
  test(path + ' renders local imagery and valid guide data', () => {
    const html = readFileSync('dist' + path + 'index.html', 'utf8');
    assert.equal(html.match(/id="fieldwork"/g)?.length, 1);
    assert.ok(!html.includes('{{'));
    for (const [, src] of html.matchAll(/(?:src|href)="(\/(?:media|studio|assets)\/[^"?]+)/g)) {
      assert.ok(existsSync('dist' + src), src);
    }
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])['@graph'];
    const articles = graph.filter(item => item['@type'] === 'Article');
    assert.equal(articles.length, chapters[path] ? 1 : 0);
    if (chapters[path]) {
      const page = graph.find(item => item['@type'] === 'WebPage');
      assert.equal(articles[0].mainEntityOfPage, page.url);
      assert.equal(articles[0].headline, page.name);
      assert.ok(existsSync('dist' + new URL(articles[0].image).pathname));
      assert.equal(html.match(/<fieldset class="takeaway">(.+?)<\/fieldset>/s)[1].match(/type="checkbox"/g).length, 3);
    }
  });
}

test('Every route hands off three distinct decisions to the editable brief', () => {
  const contact = readFileSync('dist/contact/index.html', 'utf8');
  const data = contact.match(/id="brief-goals"[^>]*data-options="([^"]+)"/)[1];
  const available = JSON.parse(data.replaceAll('&quot;', '"').replaceAll('&amp;', '&'));
  const ids = new Set();
  const prompts = new Set();
  for (const path of routes) {
    const html = readFileSync('dist' + path + 'index.html', 'utf8');
    const section = html.match(/<section id="plan-list"[^>]*data-choice-page="([^"]+)"(.*?)<\/section>/s);
    assert.ok(section, path);
    const [, id, body] = section;
    assert.ok(!ids.has(id), id);
    ids.add(id);
    assert.deepEqual(Array.from(body.matchAll(/type="checkbox"[^>]*value="([123])"/g), m => m[1]), ['1','2','3']);
    assert.equal(available[id].length, 3);
    assert.ok(available[id].join('\n').length < 800, id);
    for (const prompt of available[id]) {
      assert.ok(prompt.trim() && !prompts.has(prompt), id);
      prompts.add(prompt);
    }
    const target = body.match(/class="priority-next"><a [^>]*href="([^"]+)"/)[1];
    const link = new URL(target.replaceAll('&amp;', '&'), 'https://www.retreatpartners.co.za' + path);
    assert.equal(link.pathname, '/contact/');
    assert.equal(link.hash, '#brief');
    if (id !== 'contact') assert.equal(link.searchParams.get('from'), id);
  }
  assert.equal(Object.keys(available).length, ids.size);
});

test('The launch includes all 41 pages and scripts control film loading', () => {
  assert.equal(routes.length, 41);
  assert.equal(new Set(routes).size, 41);
  for (const route of routes) {
    const html = readFileSync('dist' + route + 'index.html', 'utf8');
    assert.equal((html.match(/<h1\b/g) || []).length, 1);
    assert.doesNotMatch(html, /<video\b|class="terrace-feature"/);
    assert.equal((html.match(/id="retreat-chat"/g) || []).length, 1);
    assert.equal((html.match(/data-topic="/g) || []).length, 6);
    assert.equal(html.includes('id="fieldwork"'), true);
  }
  for(const clip of ['reveal-mobile','reveal-desktop','terrace-mobile','cape-terrace-loop']) {
    assert.ok(existsSync('dist/media/' + clip + '.mp4'));
  }
});

test('The guide, the worksheet and the contact draft work without external scripts', () => {
  for (const sheet of ['retreat-brief','host-sheet','approval-sheet']) {
  const pdf = readFileSync('dist/media/cape-town-' + sheet + '.pdf');
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  assert.doesNotMatch(pdf.toString('latin1'), /\/(?:JavaScript|SubmitForm)\b/);
  }
  const contact = readFileSync('dist/contact/index.html', 'utf8');
  assert.match(contact, /<option value="private">Private group/);
  assert.doesNotMatch(contact, /name="email"[^>]*required/);
  for (const name of ['agency','brand','dayLimit','nightLimit']) {
    assert.match(contact, new RegExp('<(?:input|select) (?=[^>]*disabled)[^>]*name="' + name + '"'));
  }
  const distinctNotes = new Set();
  for (const route of routes) {
    const html = readFileSync('dist' + route + 'index.html', 'utf8');
    const titles = [...html.matchAll(/<h2 id="notes-title">([^<]+)<\/h2>/g)];
    assert.equal(titles.length, 1, route);
    distinctNotes.add(titles[0][1]);
    assert.equal(html.match(/<footer class="cape-footer">/g)?.length, 1, route);
    assert.equal(html.match(/<script [^>]*src=/g)?.length, 1, route);
    assert.match(html, /src="\/studio\/site\.js\?v=[a-z0-9]+"/, route);
    assert.doesNotMatch(html, /\{\{|\}\}\s*<\/main>/);
  }
  assert.equal(distinctNotes.size, routes.length);
});

test('All photo transitions have a local image and there is an itinerary without JavaScript', () => {
  const home = readFileSync('dist/index.html', 'utf8');
  const hero = home.match(/<section class="hero showcase"[\s\S]+?<\/section>/)?.[0];
  assert.ok(hero);
  const slides = hero.split('class="showcase-slide"').slice(1);
  assert.equal(slides.length, 4);
  assert.equal((home.match(/<h1\b/g) || []).length, 1);
  for (const [i, slide] of slides.entries()) {
    assert.match(slide, i === 0 ? /<h1 class="display">/ : /<h2 class="display">/);
    assert.match(slide, i === 0 ? /fetchpriority="high" loading="eager"/ : /fetchpriority="low" decoding="async" loading="lazy"/);
    assert.match(slide, /<img alt="[^"]{15,}"/);
    assert.match(slide, /<p class="lead">[^<]+<\/p>/);
    assert.match(slide, /<a href="[^"]+" class="button">/);
    for (const [, path] of slide.matchAll(/(\/media\/[\w-]+\.webp)/g)) {
      assert.ok(existsSync('dist' + path), path);
      if (!i) assert.ok(home.includes('rel="preload" href="' + path + '" as="image"'));
    }
  }
  assert.equal((hero.match(/data-active/g) || []).length, 1);
  assert.equal((hero.match(/inert aria-hidden="true"/g) || []).length, 3);
  const timeline = [...home.matchAll(/<li data-photo="([^"]+)" data-alt="[^"]+">([\s\S]*?)<\/li>/g)];
  assert.equal(timeline.length, 6);
  for (const [, photo, body] of timeline) {
    assert.ok(existsSync('dist' + photo));
    assert.match(body, /<time>.+<\/time>/);
    assert.match(body, /<h3>.*<\/h3><p>.+<\/p>/);
  }
});

test('Public source comparisons retain the underlying references', () => {
  const html = readFileSync('dist/locations/index.html', 'utf8');
  assert.ok(html.includes('id="access-comparison"'));
  assert.ok(html.includes('https://www.sanbi.org/gardens/'));
  assert.ok(html.includes('https://www.cticc.co.za/visitor-parking-and-fees/'));
  const costs = readFileSync('dist/guides/corporate-retreat-cost-cape-town/index.html', 'utf8');
  assert.ok(costs.includes('https://mychefs.co.za/pricing/'));
});

test('The Cape Town showcase retains the right regional posters and motion controls', () => {
  const home = readFileSync('dist/index.html', 'utf8');
  assert.doesNotMatch(home, /Bali design study|\/media\/bali-/i);
  for (const asset of ['reveal-desktop.webp','reveal-mobile.webp']) assert.ok(home.includes('/media/' + asset));
  assert.match(home, /Pause film and automatic slides/);
  assert.equal((home.match(/<h3><span>Day [1-7]<\/span>/g) || []).length, 7);
  assert.ok(home.includes('Get my retreat plan'));
  assert.ok(home.includes('id="sample-week"'));
  const js = readFileSync('dist/studio/site.js','utf8');
  assert.ok(js.includes('startHeroFilm(hero, rotation)'));
  assert.ok(js.includes('hero.hasAttribute("data-paused")'));
  assert.ok(js.includes('const idle = cta.querySelector'));
});

test('The guide collection and counterpart pages link to both new worksheets', () => {
  const hub = readFileSync('dist/guides/index.html','utf8');
  const expectations = [
    ['cape-town-retreat-planning-checklist','private-wellness-retreats','hosts','host'],
    ['cape-town-corporate-offsite-planning-checklist','corporate-retreats','corporate','approval']
  ];
  for (const [slug,pillar,audience,key] of expectations) {
    const route = '/guides/' + slug + '/';
    const guide = readFileSync('dist' + route + 'index.html','utf8');
    assert.ok(hub.includes('href="' + route + '"'));
    assert.ok(readFileSync('dist/' + pillar + '/index.html','utf8').includes('href="' + route + '"'));
    assert.ok(guide.includes('href="/' + pillar + '/"'));
    assert.ok(guide.includes('audience=' + audience + '#brief'));
    assert.ok(guide.includes('cape-town-' + key + '-sheet.pdf'));
  }
});

test('Each planner has a 25-word profile, a location and a separate shared WhatsApp draft', async () => {
  const { managers } = await import('./studio/project-managers.mjs');
  const { phone } = JSON.parse(readFileSync('contact.json', 'utf8'));
  const site = path => readFileSync('dist' + path + 'index.html', 'utf8');
  const team = site('/our-team/');
  const drafts = new Set();
  const places = { lauren: 'Cape Town', david: 'Bali', greg: 'Dubai', theo: 'Dubai' };
  assert.equal(team.match(/class="pm-card"/g)?.length, 4);
  for (const [key, region] of Object.entries(places)) {
    const person = managers[key];
    assert.equal(person.region, region);
    const card = team.split('class="pm-card" id="' + person.anchor + '">')[1].split('</li>')[0];
    assert.ok(card.includes(person.role.replaceAll('&', '&amp;')));
    assert.ok(card.includes('<h3>' + person.name + '</h3>'));
    assert.ok(card.includes('class="pm-place">' + region));
    assert.equal(person.profile.split(/\s+/).length, 25);
    assert.ok(card.includes('<p class="pm-scope">' + person.profile + '</p>'));
    assert.ok(card.includes('/media/team-' + key + '-374.webp'));
    assert.ok(card.includes('/media/team-' + key + '-616.webp'));
    const href = card.match(/data-manager="(\w+)" href="([^"]+)"/);
    assert.equal(href[1], key);
    const chat = new URL(href[2]);
    assert.equal(chat.origin + chat.pathname, 'https://wa.me/' + phone.replace(/\D/g, ''));
    const message = chat.searchParams.get('text');
    assert.ok(message.startsWith('Hello Retreat Partners Cape Town, ') && message.includes(person.name));
    drafts.add(message);
    assert.ok(site('/').includes('/our-team/#' + person.anchor));
    assert.ok(site('/contact/').includes('/our-team/#' + person.anchor));
  }
  assert.equal(drafts.size, 4);
});

test('Buyer handovers and public team descriptions agree across the site', async () => {
  const { managers } = await import('./studio/project-managers.mjs');
  const placements = {
    '/villa-partners/': ['lauren'],
    '/private-wellness-retreats/': ['lauren'],
    '/corporate-retreats/': ['david'],
    '/programmes/': ['theo', 'greg'],
  };
  for (const path of routes) {
    const html = readFileSync('dist' + path + 'index.html', 'utf8');
    assert.doesNotMatch(html, /\b(?:co[- ]?)?founders?\b/i);
    if (!placements[path]) continue;
    assert.deepEqual(Array.from(html.matchAll(/data-manager="(\w+)"/g), m => m[1]), placements[path]);
    for (const key of placements[path]) {
      const manager = managers[key];
      assert.ok(html.includes(manager.role.replaceAll('&', '&amp;')));
      assert.ok(html.includes(manager.profile));
      assert.ok(html.includes('/our-team/#' + manager.anchor));
      assert.ok(html.includes('/media/team-' + key + '-616.webp'));
    }
  }
});

test('All new guides have direct discovery links, independent tasks and matching brief questions', async () => {
  const {library} = await import('./studio/guide-library.mjs');
  const page = path => readFileSync('dist'+path+'index.html','utf8');
  const hub = page('/guides/');
  assert.equal(library.length,20);
  for (const g of library) {
    const html = page(g.path);
    assert.ok(hub.includes('href="'+g.path+'"'));
    assert.ok(page(g.service).includes('href="'+g.path+'"'));
    assert.ok(html.includes('audience='+g.audience+'#brief'));
    assert.ok(!html.includes('from=itinerary'));
    for (const q of g.checks) {
      assert.ok(html.includes(q) && page('/contact/').includes(q));
      assert.ok(!chapters[g.path].checks.includes(q));
    }
    assert.equal(chapters[g.path].checks.length,3);
  }
});
