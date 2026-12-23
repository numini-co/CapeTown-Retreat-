import { library } from './guide-library.mjs';
import { renderFooter } from './footer.mjs';

export const shellPath = '/guides/cape-town-offsite-itinerary/';
const link = g => `<p><a class="text-link" href="${g.path}">${g.title}</a></p>`;
const groups = [...new Set(library.map(g=>g.group))];

export function appendLibrary(html,path) {
  if(path==='/contact/') {
    const extra = Object.fromEntries(library.map(g=>[g.id,g.checks]));
    return html.replace(/(id="brief-goals"[^>]*data-options=")([^"]+)"/,(_,prefix,data)=>
      prefix+data.slice(0,-1)+','+JSON.stringify(extra).slice(1).replaceAll('"','&quot;')+'"');
  }
  const list = library.filter(g=>path==='/guides/' || g.service===path ||
    (path==='/villa-partners/' && ['villa-hire','villa-dinner','mobile-massage'].includes(g.slug)));
  if(!list.length) return html;
  const sections = groups.map(name=>{
    const rows=list.filter(g=>g.group===name);
    return rows.length ? `<div><h3>${name}</h3>${rows.map(link).join('')}</div>` : '';
  }).join('');
  return html.replaceAll('Use eight Cape Town','Use Cape Town').replaceAll('Our eight practical','Our practical')
    .replace('{{fieldwork}}',`<section class="wrap section split body-copy" id="more-guides"><div><p class="eyebrow">Planning library</p><h2>What are you organising?</h2></div><div>${sections}</div></section>{{fieldwork}}`);
}

// Share the established site header, contact widget and footer. Replace all article-specific content.
export function renderLibrary(shell,g) {
  const {path,id,title,chapter,checks,audience,group}=g;
  const description = chapter.intro;
  const contact = '/contact/?from='+id+'&amp;audience='+audience;
  const oldTitle=shell.match(/<title>(.*?)<\/title>/)[1];
  const oldDescription=shell.match(/name="description" content="([^"]+)"/)[1];
  const related=library.filter(row=>row.group===group && row!==g);
  const requests=checks.map((q,i)=>`<li><h3><label><span class="item-no" aria-hidden="true">0${i+1}</span><span>${q}</span><input type="checkbox" hidden value="${i+1}"></label></h3></li>`).join('');
  const main=`<main id="main" tabindex="-1" class="print-guide">
    <section class="wrap split mast opening-offsite"><div>
    <nav aria-label="Breadcrumb"><ol class="crumbs"><li><a href="/">Home</a></li><li><a href="/guides/">Planning guides</a></li><li><span aria-current="page">${group}</span></li></ol></nav>
    <h1>${title}</h1><p class="lead">${description}</p><p class="hint">By Retreat Partners · Cape Town</p>
    <button type="button" hidden id="print-sheet">Print or save this guide</button><a href="#plan-list" class="chapter-link">Prepare my enquiry ↓</a></div>
    ${shell.match(/<figure class="scene scene-arrival">.*?<\/figure>/s)[0]}</section>
    {{fieldwork}}
    <section id="plan-list" class="priorities guide-priorities" data-choice-page="${id}" aria-labelledby="plan-list-title">
    <div class="wrap priority-grid"><div class="priority-focus"><p class="priority-tag">${group}</p><h2 id="plan-list-title">What should we check for you?</h2>
    <p>Include your preferred dates, group size and any confirmed bookings. You can edit the questions in your brief before sharing it with Retreat Partners.</p></div>
    <div class="priority-paper"><p class="priority-help" hidden>Select questions to add to your enquiry.</p><ol>${requests}</ol>
    <div class="priority-next"><a class="button" href="${contact}#brief"><span>Start my brief</span></a><span class="priority-status" role="status"></span></div></div></div></section>
    <section class="wrap section split body-copy" id="planning-desk"><div><p class="eyebrow">Related guides</p><h2 >More on ${group.toLowerCase()}</h2></div><div>${related.map(link).join('')}</div></section>
    </main>`;
  return shell.replace(/<main .*?<\/main>/s,()=>main)
    .replaceAll(shellPath,path).replaceAll(oldTitle,title).replaceAll(oldDescription,description)
    .replaceAll('A three-day Cape Town corporate offsite itinerary',title)
    .replaceAll('A three-day offsite itinerary',title)
    .replaceAll('/contact/?from=itinerary&amp;audience=corporate',contact)
    .replaceAll('Adapt this itinerary for my team','Discuss my plans')
    .replace(/<footer>.*?<\/footer>/s,footer=>renderFooter(footer,path));
}
