// Static rendering only. Zero third-party runtime dependencies or external network requests.
import { readFile, writeFile, mkdir, copyFile, rm, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { render, routes, pages, getReferencedAssets, getLastMod, renderLlmsTxt } from './render.mjs';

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

const versions = {};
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
  versions[name] = createHash('sha256').update(data).digest('hex').slice(0, 10);
  if (name === 'style.css') inlineCss = minifyCss(data.toString('utf8'));
}

// Dynamic validation across all loaded routes (zero hardcoded 7/22 lock)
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
  const html = render(i, base, versions, live, inlineCss);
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
  if (titleText.length > 60) {
    warnings.push(`Title length (${titleText.length} > 60) on ${route}: ${titleText}`);
  }
  await mkdir(folder + route, { recursive: true });
  await writeFile(folder + route + 'index.html', html);
}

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
await writeFile(folder + '/robots.txt', robotsTxt);

const sitemapXml =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
  routes
    .map(path => `<url><loc>${base}${path}</loc><lastmod>${getLastMod(path)}</lastmod></url>`)
    .join('') +
  '</urlset>\n';
await writeFile(folder + '/sitemap.xml', sitemapXml);

await writeFile(folder + '/llms.txt', renderLlmsTxt(base));

const errorPage = await readFile('web/404.html', 'utf8');
const errorHtml = errorPage.replace(
  '<link rel="stylesheet" href="/assets/style.css">',
  `<style>${inlineCss}</style>`,
);
await writeFile(folder + '/404.html', errorHtml);

console.log(
  `Built ${pages.length} static routes + robots.txt + sitemap.xml + llms.txt + 404.html for ${base} ${live ? '(production)' : '(noindex)'}`,
);
if (warnings.length) {
  console.log('Warnings:\n' + warnings.map(w => '  - ' + w).join('\n'));
}
