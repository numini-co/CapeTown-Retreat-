// Static rendering only. Zero third-party runtime dependencies or external network requests.
import { readFile, writeFile, mkdir, copyFile, cp, rm, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { renderEdition } from './studio/edition.mjs';
import { renderFieldwork, articleSchema } from './studio/sections.mjs';
import { routes, pages, getReferencedAssets } from './render.mjs';

const { VERCEL_ENV, SITE_URL } = process.env;
const live = VERCEL_ENV === 'production';
const domain = SITE_URL || 'www.retreatpartners.co.za';
if (live && !/^((https:\/\/)?www\.retreatpartners\.co\.za\/?)$/.test(domain)) {
  throw Error('Review the production domain');
}
const host = (domain || 'localhost').replace(/^https:\/\//, '').replace(/\/$/, '').toLowerCase();
if (!/^[a-z0-9-]+(?:\.[a-z0-9-]+)*$/.test(host)) throw Error('Invalid public host');
const base = 'https://' + host;
const folder = 'dist';

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,>~])\s*/g, '$1')
    .replace(/:\s+/g, ':')
    .replace(/;}/g, '}')
    .trim();
}

await rm(folder, { recursive: true, force: true });
await mkdir(folder + '/assets', { recursive: true });

const {phone, address} = JSON.parse(await readFile('contact.json', 'utf8'));
if (!/^\+[0-9 ]+$/.test(phone)) throw Error('Invalid public contact number');
const digits = phone.replace(/\D/g, '');
const addressLines = [address.streetAddress, address.addressLocality, address.postalCode];
if (address.addressCountry !== 'ZA' || ![...addressLines, address.addressRegion].every(v => typeof v === 'string' && /^[a-zA-Z0-9 -]+$/.test(v))) {
  throw Error('Review the Cape Town contact address');
}
const addressLabel = [...addressLines, 'South Africa'].join(', ');
const titles = new Map();
const descriptions = new Set();
const fragments = new Map();
const links = new Map();
await cp('studio/static', folder, {recursive: true});
await cp('web/assets/icons', folder + '/assets/icons', {recursive: true});
const revision = createHash('sha256');
for (const asset of ['site.css', 'site.js', 'edition.css', 'edition.js', 'hero.css', 'collection.css', 'reading.css', 'footer.css', 'scroll.js']) {
  revision.update(await readFile('studio/static/studio/' + asset));
}
const version = revision.digest('hex').slice(0, 12);
// Serve one stylesheet and one deferred script per page while keeping sources modular.
for (const [target, parts] of [
  ['site.css', ['site.css', 'edition.css', 'hero.css', 'collection.css', 'reading.css', 'footer.css']],
  ['site.js', ['scroll.js', 'site.js', 'edition.js']],
]) {
  const files = await Promise.all(parts.map(file => readFile('studio/static/studio/' + file, 'utf8')));
  const body = files.join(target.endsWith('js') ? '\n;\n' : '\n');
  await writeFile(folder + '/studio/' + target, body);
}
let inlineCss = '';

for (const name of [
  'style.css',
  'site.js',
  'mark.svg',
  'dm-sans.woff2',
  'newsreader.woff2',
  'italic.woff2',
  'dm-sans-OFL.txt',
  'newsreader-OFL.txt',
]) {
  const data = await readFile('web/assets/' + name);
  await writeFile(folder + '/assets/' + name, data);
  if (name === 'style.css') inlineCss = minifyCss(data.toString('utf8'));
}

import { library } from './studio/guide-library.mjs';
import { appendLibrary, renderLibrary, shellPath } from './studio/library-render.mjs';
const owners = JSON.parse(await readFile('studio/ownership.json', 'utf8'));
owners.push(...library.map(g=>g.owner));
const byPath = new Map(owners.map(entry => [entry.path, entry]));
const normalize = term => term.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const ownerTerms = new Set(owners.map(entry => normalize(entry.keyword)));
const candidates = ['/guides/cape-town-retreat-planning-checklist/', '/guides/cape-town-corporate-offsite-planning-checklist/'];
if (owners.length !== 41 || byPath.size !== owners.length || ownerTerms.size !== owners.length ||
    ownerTerms.has('') || new Set(owners.map(o => o.id)).size !== owners.length ||
    routes.some(path => !byPath.has(path)) ||
    owners.some(o => !o.id || o.state !== (candidates.includes(o.path) ? 'editorial candidate' : 'established'))) {
  throw Error('Review the guide library and existing page owners');
}
const worksheets = new Set(['/media/cape-town-retreat-brief.pdf', '/media/cape-town-host-sheet.pdf', '/media/cape-town-approval-sheet.pdf']);

if (routes.length !== owners.length) throw Error('Unexpected published route count');
if (pages.length < 1 || new Set(routes).size !== routes.length) {
  throw Error(`Duplicate or empty route registry (${pages.length} routes, ${new Set(routes).size} unique)`);
}

for (const r of routes) {
  if (!r.startsWith('/') || !r.endsWith('/')) {
    throw Error(`Route must start and end with '/': ${r}`);
  }
}

const referencedAssets = getReferencedAssets();
const warnings = [];
for (const [file, meta] of referencedAssets.entries()) {
  const source = 'web/assets/' + file;
  if (!existsSync(source)) {
    throw Error(`Missing referenced image asset: ${source} (used on ${meta.route})`);
  }
  const bytes = (await stat(source)).size;
  const maxBytes = meta.isHero ? (meta.kind === 'mobile' ? 95000 : 185000) : 110000;
  if (bytes > maxBytes) {
    warnings.push(`Weight advisory: ${file} is ${(bytes / 1024).toFixed(1)} KB (budget ${Math.round(maxBytes / 1024)} KB)`);
  }
  await copyFile(source, folder + '/assets/' + file);
}

for (let i = 0; i < pages.length; i++) {
  const route = routes[i];
  const guide = library.find(g=>g.path===route);
  const template = await readFile('studio/pages' + (guide ? shellPath : route) + 'index.html', 'utf8');
  if (template.split('{{fieldwork}}').length !== 2) throw Error('Missing or repeated article slot on ' + route);
  let html = (guide ? renderLibrary(template,guide) : appendLibrary(renderEdition(template, route),route))
    .replace('{{fieldwork}}', renderFieldwork(route))
    .replace(/(\/studio\/site\.(?:js|css)\?v=)[a-z0-9]+/g, (_, asset) => asset + version)
    .replaceAll('{{robots}}', live ? 'index, follow' : 'noindex, nofollow')
    .replaceAll('{{phone}}', phone)
    .replaceAll('{{digits}}', digits)
    .replaceAll('{{address}}', addressLabel)
    .replaceAll('"{{postalAddress}}"', JSON.stringify({'@type':'PostalAddress', ...address}));
  html = articleSchema(route, html, base);
  if (/\{\{|mock|preview|_next|localhost|review pending/i.test(html)) throw Error('Review release content on ' + route);
  if (!html.includes('<link rel="canonical" href="https://www.retreatpartners.co.za' + route + '">') ||
      (html.match(/rel="canonical"/g) || []).length !== 1) throw Error('Canonical mismatch on ' + route);
  if (!html.includes('<meta name="robots" content="' + (live ? 'index, follow' : 'noindex, nofollow') + '">')) throw Error('Robots mismatch on ' + route);
  const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  if (!description || descriptions.has(description)) throw Error('Missing or duplicate description on ' + route);
  descriptions.add(description);
  fragments.set(route, new Set([...html.matchAll(/ id="([^"]+)"/g)].map(match => match[1])));
  links.set(route, [...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map(match => new URL(match[1], base + route)).filter(link => link.origin === base));
  if ((html.match(/id="retreat-chat"/g) || []).length !== 1 ||
      (html.match(/id="retreat-concierge"/g) || []).length !== 1 ||
      (html.match(/data-topic="/g) || []).length !== 6 ||
      !html.includes('data-digits="' + digits + '"')) throw Error('Check shared line and chat options on ' + route);
  if (route === '/contact/' && !html.includes('id="direct-chat" href="https://wa.me/' + digits + '?text=Hello%20Retreat%20Partners%20Cape%20Town')) throw Error('Missing public chat link');
  if (html.includes('INSERT VERIFIED')) throw Error(`Unresolved placeholder on ${route}`);
  if (/>undefined</.test(html) || /"undefined"/.test(html)) throw Error(`Undefined value rendered on ${route}`);
  const h1Count = (html.match(/<h1[ >]/g) || []).length;
  if (h1Count !== 1) throw Error(`Expected 1 <h1> on ${route}, got ${h1Count}`);
  const titleMatch = html.match(/<title>([^<]+)<\/title>/);
  if (!titleMatch) throw Error(`Missing <title> on ${route}`);
  const titleText = titleMatch[1]
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"');
  if ([...titles.values()].includes(titleText)) throw Error('Duplicate title on ' + route);
  const heading = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]*>/g,'').replaceAll('&amp;', '&').replace(/\s+/g,' ').trim();
  const owner = byPath.get(route);
  if (owner.title !== titleText || owner.h1 !== heading || !html.includes('data-choice-page="' + owner.id + '"')) {
    throw Error('Review heading, title or brief owner for ' + route + ' — ' + heading);
  }
  titles.set(route, titleText);
  if (titleText.length > 60) {
    warnings.push(`Title length (${titleText.length} > 60) on ${route}: ${titleText}`);
  }
  await mkdir(folder + route, { recursive: true });
  await writeFile(folder + route + 'index.html', html);
}

const seen = new Set(['/']);
for (const route of seen) {
  for (const {pathname, hash} of links.get(route)) {
    if (worksheets.has(pathname) && existsSync(folder + pathname)) continue;
    if (!links.has(pathname) || (hash && !fragments.get(pathname).has(hash.slice(1)))) {
      throw Error('Invalid link from ' + route + ' to ' + pathname + hash);
    }
    seen.add(pathname);
  }
}
if (seen.size !== routes.length) throw Error('Unreachable release page');
const robotsTxt = [
  'User-agent: *',
  'Allow: /',
  '',
  'User-agent: OAI-SearchBot',
  'Allow: /',
  '',
  'User-agent: GPTBot',
  'Allow: /',
  '',
  'User-agent: ChatGPT-User',
  'Allow: /',
  '',
  'User-agent: PerplexityBot',
  'Allow: /',
  '',
  'User-agent: ClaudeBot',
  'Allow: /',
  '',
  'User-agent: Google-Extended',
  'Allow: /',
  '',
  'Sitemap: ' + base + '/sitemap.xml',
  '',
].join('\n');
await writeFile(folder + '/robots.txt', live ? robotsTxt : 'User-agent: *\nDisallow: /\n');

if (live) {

  const sitemapXml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    routes
      .map(path => `<url><loc>${base}${path}</loc></url>`)
      .join('') +
    '</urlset>\n';
  await writeFile(folder + '/sitemap.xml', sitemapXml);

  const catalogue = routes.map(path => '- [' + titles.get(path) + '](' + base + path + ')');
  await writeFile(folder + '/llms.txt', ['# Retreat Partners Cape Town', '', ...catalogue, ''].join('\n'));
}

const errorPage = await readFile('web/404.html', 'utf8');
const errorHtml = errorPage.replace(
  '<link rel="stylesheet" href="/assets/style.css">',
  `<style>${inlineCss}</style><script defer src="/studio/scroll.js?v=${version}"></script>`,
);
await writeFile(folder + '/404.html', errorHtml);

console.log(
  `Built ${pages.length} static routes + robots.txt + 404.html for ${base} ${live ? '(production, sitemap.xml and llms.txt)' : '(noindex)'}`,
);
if (warnings.length) {
  console.log('Warnings:\n' + warnings.map(w => '  - ' + w).join('\n'));
}
