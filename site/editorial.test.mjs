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
  assert.equal(Object.keys(chapters).length, 6);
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

test('The launch stays within the 25-page cap, with video confined to two heroes', () => {
  assert.equal(routes.length, 19);
  assert.ok(routes.length <= 25);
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
