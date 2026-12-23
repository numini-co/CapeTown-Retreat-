import { chapters } from './guide-chapters.mjs';
import { fieldwork } from './fieldwork.mjs';

const icons = {
  '/': 'staffing',
  '/corporate-retreats/': 'companies',
  '/private-wellness-retreats/': 'concept-wellness',
  '/our-team/': 'food',
  '/villa-partners/': 'villas',
  '/programmes/': 'food',
  '/contact/': 'calendar',
  '/guides/': 'book',
};
const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.6"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>';
function action([label, url]) {
  return `<a class="text-link" href="${url}" referrerpolicy="no-referrer">${label} ${arrow}</a>`;
}
function paragraphs(lines) {
  return lines.map(text => `<p>${text}</p>`).join('');
}
function photo([name, alt]) {
  const wide = ['cape-winelands', 'cape-coast', 'cape-city'].includes(name);
  const max = wide ? 1536 : 1600;
  const srcset = [640, 1024, max].map(w => `/media/${name}-${w}.webp ${w}w`).join(', ');
  return `<figure><img src="/media/${name}-1024.webp" srcset="${srcset}" sizes="(max-width: 820px) 89vw, (max-width: 1500px) 36vw, 540px" width="1024" height="${wide ? 683 : 576}" loading="lazy" decoding="async" alt="${alt}"></figure>`;
}

export function renderFieldwork(route) {
  const chapter = chapters[route];
  const copy = chapter || fieldwork[route];
  if (!copy) throw Error('Missing planning content for ' + route);
  const icon = icons[route] || (chapter ? 'book' : 'location');
  const heading = `<p class="eyebrow"><img src="/assets/icons/${icon}.svg" width="32" height="32" alt="" loading="lazy">${copy.label}</p><h2 id="${chapter?.library ? 'notes-title' : 'fieldwork-title'}">${copy.title}</h2>`;
  if (!chapter) {
    return `<section class="fieldwork" aria-labelledby="fieldwork-title" id="fieldwork">
      <div class="wrap field-columns"><div>${heading}</div><div>${paragraphs(copy.paragraphs)}${action(copy.action)}</div></div>
    </section>`;
  }
  const details = chapter.sections.map(([title, ...lines]) =>
    `<section><h3>${title}</h3>${paragraphs(lines)}</section>`).join('');
  const tasks = chapter.checks.map(task => `<label><input type="checkbox" autocomplete="off">${task}</label>`).join('');
  return `<section class="fieldwork field-chapter" id="fieldwork" aria-labelledby="${chapter.library ? 'notes-title' : 'fieldwork-title'}">
    <div class="wrap field-columns">
      <div>${heading}<p>${chapter.intro}</p>${photo(chapter.photo)}</div>
      <div class="chapter-body">${details}
        <fieldset class="takeaway"><legend>Practical checklist</legend>${tasks}
          <p class="note">Print this guide to keep your ticks. Nothing is sent to us.</p>
        </fieldset>
        ${action(chapter.action)}
      </div>
    </div>
  </section>`;
}

// Structured data only for the full editorial articles, using their own canonical URL and photo.
export function articleSchema(route, html, base) {
  if (!chapters[route]) return html;
  return html.replace(/<script type="application\/ld\+json">(.+?)<\/script>/, (_, json) => {
    const data = JSON.parse(json);
    const page = data['@graph'].find(item => item['@type'] === 'WebPage');
    data['@graph'].push({
      '@type': 'Article',
      '@id': base + route + '#article',
      headline: page.name, description: page.description,
      image: html.match(/<meta property="og:image" content="([^"]+)"/)[1],
      mainEntityOfPage: base + route, inLanguage: 'en-ZA',
      author: { '@id': base + '/#organisation' },
      publisher: { '@id': base + '/#organisation' },
      articleSection: 'Cape Town retreat planning guides',
    });
    return '<script type="application/ld+json">' + JSON.stringify(data) + '</script>';
  });
}
