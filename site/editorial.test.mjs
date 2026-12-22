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
