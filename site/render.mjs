import {readFileSync} from 'node:fs';
const data=file=>JSON.parse(readFileSync(file,'utf8'));
export const pages=data('content.json'), images=data('photography.json');
export const routes=pages.map(p=>p.slug?'/'+p.slug+'/':'/');
const names=['Home','Villa partners','Corporate retreats','Private retreats','Team days','How we work','Contact'];
const tags=['Retreat planning in South Africa','Villa partnerships','Team offsites','Private wellness retreats','Cape Town programmes','How we work','Cape Town enquiries'];
const titles=pages.map(p=>p.headline);
const order=i=>i===0?[1,0,2,3]:pages[i].sections.map((_,j)=>j);
const jumps=[
 ['The setting','Ways to retreat','How we work','Areas'],
 ['The pilot','Guest services','White label','First bookings'],
 ['The venue','Three-day agenda','Formats','Costs'],
 ['A private morning','Activities','Privacy','Day or stay'],
 ['Team day','Activities','Weather plan'],
 ['Your team','Our standards','Villa staff'],
 ['What to share','Next steps','Areas']
];
const anchors=[['setting','experiences','operations','locations'],['white-label','services','management','pilot'],['venue','agenda','formats','planning'],['setting','groups','privacy','options'],['schedule','activities','weather'],['roles','standards','staff'],['guide','next','areas']];
const mark=readFileSync('web/assets/mark.svg','utf8').replace('#173d32','currentColor').replace('<svg ','<svg aria-hidden="true" ');
const arrow='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 12h19m-7-7 7 7-7 7"/></svg>';
const logo='<a class="brand" href="/">'+mark+'Retreat Partners</a>';
const {phone,label:contactLabel}=data('contact.json');
const digits=phone.replace(/[^0-9]/g,'');
if(!/^\+[0-9 -]+$/.test(phone)||digits.length<9||digits.length>15)throw Error('Use an international number in contact.json');
const desk='Cape Town, South Africa · UTC+2';
const wa='https://wa.me/'+digits+'?text='+encodeURIComponent('Hello Retreat Partners, I’d like to plan a retreat in Cape Town.');
const direct='<a href="'+wa+'" rel="noreferrer">Chat on WhatsApp <span class="out">'+arrow+'</span></a>';
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const plain=s=>s.replace(/\*\*/g,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1');
const links=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\[([^\]]+)\]\((\/[a-z-]*\/?(?:#[a-z-]+)?)\)/g,'<a href="$2">$1</a>');
const label=t=>'<span class="label">'+t+'</span>';
const urlFor=i=>i===6?'#brief':'/contact/'+(i>0&&i<5?'#'+pages[i].slug:'');
const button=(i,cls='')=>'<a class="button '+cls+'" href="'+urlFor(i)+'">'+esc(pages[i].cta)+arrow+'</a>';
function shot(i,j,cls=''){
 const {file,alt,width,height,mobile}=images[i][j];
 const attr=j?'loading="lazy" decoding="async"':'loading="eager" fetchpriority="high"';
 return `<!-- REPLACE WITH VERIFIED PROPERTY PHOTO --><picture class="${cls}">${mobile?'<source media="(max-width:650px) and (orientation:portrait)" srcset="/assets/'+mobile+'">':''}<img src="/assets/${file}" alt="${esc(alt)}" width="${width}" height="${height}" ${attr}></picture>`;
}
function metadata(i,base,v,live){
 const p=pages[i], url=base+routes[i], image=base+'/assets/'+images[i][0].file;
 const org={'@type':'Organization','@id':base+'/#company',name:'Retreat Partners',url:base+'/',telephone:phone,image,logo:base+'/assets/mark.svg',areaServed:{'@type':'City',name:'Cape Town',containedInPlace:{'@type':'Country',name:'South Africa'}}};
 const identity={'@id':org['@id']};
 const page={'@type':i===6?'ContactPage':i===5?'AboutPage':'WebPage','@id':url+'#page',name:p.title,description:p.description,url,inLanguage:'en-ZA',publisher:identity};
 const graph=[org,page];
 if(!i)graph.push({'@type':'WebSite','@id':base+'/#website',name:org.name,url,publisher:identity});
 if(i){
  page.breadcrumb={'@id':url+'#trail'};
  graph.push({'@type':'BreadcrumbList',...page.breadcrumb,itemListElement:[0,i].map((n,j)=>({'@type':'ListItem',position:j+1,name:names[n],item:base+routes[n]}))});
 }
 if(i>0&&i<5){
  page.mainEntity={'@id':url+'#service'};
  graph.push({'@type':'Service',...page.mainEntity,name:p.title.split(' |')[0],provider:identity,areaServed:'Cape Town, South Africa',url,description:p.description});
  graph.push({'@type':'FAQPage','@id':url+'#questions',mainEntity:p.faq.map(({q,a})=>({'@type':'Question',name:plain(q),acceptedAnswer:{'@type':'Answer',text:plain(a)}}))});
 }
 const structured=JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c');
 return `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#12392f">
<title>${esc(p.title)}</title><meta name="description" content="${esc(p.description)}"><link rel="canonical" href="${url}">${live?'':'<meta name="robots" content="noindex,nofollow">'}
<meta property="og:site_name" content="Retreat Partners"><meta property="og:type" content="website"><meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.description)}"><meta property="og:image" content="${image}"><meta property="og:image:alt" content="${esc(images[i][0].alt)}"><meta property="og:url" content="${url}"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${structured}</script><link rel="icon" href="/assets/mark.svg">
${['newsreader','italic','dm-sans'].map(f=>'<link rel="preload" href="/assets/'+f+'.woff2" as="font" type="font/woff2" crossorigin>').join('')}
<link rel="stylesheet" href="/assets/style.css?v=${v['style.css']}"><script src="/assets/site.js?v=${v['site.js']}" defer></script>
<noscript><style>.mast{position:relative;background:var(--ink)}.bar{flex-wrap:wrap}.bar nav{display:flex;position:static;flex-wrap:wrap;gap:0 18px;background:transparent;color:inherit;padding:0;width:100%}.bar nav a{font-size:15px}.bar>.button{display:none}</style></noscript>`;
}
const nav=i=>[0,2,1,3,4,5,6].map(k=>'<a href="'+routes[k]+'" '+(k===i?'aria-current="page"':'')+'>'+names[k]+'</a>').join('');
function header(i){
 return `<a class="skip" href="#main">Skip to content</a><header class="mast"><div class="bar">${logo}<button hidden class="menu" aria-expanded="false" aria-controls="menu" aria-label="Open menu"><span></span><span></span></button><nav aria-label="Main" id="menu">${nav(i)}</nav><a class="button small" href="${urlFor(i)}">Get in touch ${arrow}</a></div></header>`;
}
function banner(i){
 const p=pages[i], [a,b]=titles[i];
 if(a+' '+b!==p.h1)throw Error('Unexpected H1 on '+p.slug);
 const title=`<h1>${a} <em>${b}</em></h1>`;
 if(i===6)return `<div class="wrap enquiry" id="brief"><div class="welcome">${label(tags[i])}${title}<p>${links(p.intro[0])}</p>${shot(6,0)}</div>${form()}</div>`;
 return `<div class="hero">${shot(i,0,'cover')}<div class="wrap first">
 ${label(tags[i])}${title}<p>${links(p.intro[0])}</p><div class="actions">${button(i)}${!i?'<a class="secondary" href="/corporate-retreats/">For companies</a>':''}</div>
 </div><div class="wrap edge"><a href="#overview">${arrow} <span>Explore ${i?'this guide':'retreats'}</span></a><span>Cape Town, South Africa &nbsp; · &nbsp; <time id="clock">SAST</time></span></div></div>`;
}
function contents(i){
 return `<div class="guide" id="overview"><div class="wrap"><div class="crumb">${i?'<a href="/">Home</a> &nbsp; / &nbsp; '+names[i]:'Retreat Partners'}</div><nav aria-label="On this page">${order(i).map(j=>'<a href="#'+anchors[i][j]+'">'+jumps[i][j]+'</a>').join('')}<a href="#questions">FAQ</a></nav></div></div>`;
}
function form(){
 return `<div class="formbox"><form data-wa="${digits}" hidden>
 <label>What are you planning?<select id="type"><option>General enquiry</option><option>Villa partnership</option><option>Corporate offsite</option><option>Private wellness retreat</option><option>Facilitated team day</option></select></label>
 <label>Your name<input id="name" autocomplete="name" maxlength="75" required pattern=".*\\S.*"></label>
 <label><span id="area-label">Venue or Cape Town area</span><input id="place" required maxlength="140" pattern=".*\\S.*" placeholder="e.g. Constantia or still deciding"></label>
 <div class="fields"><label>Preferred dates<input id="dates" maxlength="80" placeholder="Dates or month"></label>
 <label>Expected guests<input type="number" inputmode="numeric" min="1" id="guests" placeholder="If known"></label></div>
 <label>Budget range in rand (optional)<input id="budget" maxlength="70" placeholder="Total or per person"></label>
 <label>What matters most to you?<textarea id="notes" rows="3" maxlength="500" placeholder="Tell us about the space and your plans"></textarea></label>
 <small>Your draft stays in this browser until you open WhatsApp. You choose when to send it. Please keep health information and sensitive details out of the brief.</small>
 <button class="button dark" type="submit">Prepare my message ${arrow}</button></form>
 <div id="draft" hidden><strong>Review your message</strong><p id="message"></p><a id="send" class="button dark" rel="noreferrer">Open WhatsApp ${arrow}</a><button type="button" id="copy">Copy brief</button><span id="copied" role="status"></span></div>
 <div class="direct"><span>${esc(contactLabel)}</span> ${direct} <a href="tel:+${digits}">${phone}</a></div></div>`;
}
function block(b,id=''){
 if (b.type==='p')return '<p>'+links(b.text)+'</p>';
 if (b.type==='h3')return '<h3'+(id?' id="'+id+'"':'')+'>'+links(b.text)+'</h3>';
 if (b.type==='ol'||b.type==='ul')return '<'+b.type+'>'+b.items.map(s=>'<li>'+links(s)+'</li>').join('')+'</'+b.type+'>';
 throw Error(b.type);
}
function groups(blocks){
 const sections=[[]];
 for(const b of blocks){if(b.type==='h3')sections.push([]);sections.at(-1).push(b)}
 return sections;
}
function day(items,ids={}){
 return '<ol class="timeline">'+items.map((s,k)=>{
 const match=s.match(/^\*\*(.+?) · (.+?)\.\*\* (.+)$/);
 if(!match)throw Error('Check the time and title for '+s);
 return '<li'+(ids[k]?' id="'+ids[k]+'"':'')+'><span>'+esc(match[1])+'</span><div><strong>'+esc(match[2])+'</strong><p>'+links(match[3])+'</p></div></li>';
 }).join('')+'</ol>';
}
function offsite(b){
 const [lead,...days]=groups(b);
 return lead.map(k=>block(k)).join('')+'<div class="switch" role="tablist" aria-label="Itinerary days" hidden>'+days.map((_,i)=>`<button id="pick${i}" role="tab" aria-controls="day${i}">Day ${i+1}</button>`).join('')+'</div>'+
 days.map(([title,list],i)=>`<div class="day" id="day${i}">${block(title)}${day(list.items)}</div>`).join('');
}
function paths(s){
 const [lead,...choices]=groups(s.blocks);
 return `<section id="experiences" class="wrap paths"><div class="pathhead"><div>${label('Find your retreat')}<h2>${s.title}</h2></div>${lead.map(b=>block(b)).join('')}</div>
 <div class="tiles">${[1,0,2].map(k=>{const [title,...bs]=choices[k];return `<article><a href="${routes[k+1]}" class="tile">${shot(0,k+1)}<span class="tilelink">0${[2,1,3][k]} &nbsp; / &nbsp; ${names[k+1]}${arrow}</span></a>${block(title)}${bs.map(b=>block(b)).join('')}</article>`}).join('')}</div></section>`;
}
function story(i,j){
 const s=pages[i].sections[j];
 if(!i&&j===1)return paths(s);
 const index=[[4,0,0,0],[1,0,2,0],[1,0,2,0],[1,0,2,0],[1,2,0],[1,0,2],[0,1,0]][i][j];
 let n=0;
 let body=s.blocks.map(b=>{
  if(i===4&&j===0&&b.type==='ul'||i===3&&j===0&&b.type==='ul')return day(b.items);
  if(i===4&&j===1&&b.type==='h3')return block(b,['wellness','fitness','team-building','dining'][n++]);
  return block(b);
 }).join('');
 if(i===2&&j===1)body=offsite(s.blocks);

 const heading=label(jumps[i][j])+'<h2>'+esc(s.title)+'</h2>';
 return `<section id="${anchors[i][j]}" class="story ${j===1||(!i&&j===2)?'fern':j%2?'linen':''}"><div class="wrap split ${index===2?'reverse':''}">
 <div class="side">${heading}${index?shot(i,index):''}</div><div class="prose">${body}</div></div></section>`;
}
function main(i){
 const p=pages[i];
 const intro=`<div class="wrap lede"><div>${mark}${label(i?'Retreat Partners':'A different way to gather')}</div><div>${p.intro.slice(1).map(t=>'<p>'+links(t)+'</p>').join('')}</div></div>`;
 const faq=`<section id="questions" class="faq"><div class="wrap split"><div class="side">${label('Frequently asked questions')}<h2>Good to <em>know.</em></h2></div><div>${p.faq.map(f=>'<details><summary>'+links(f.q)+'</summary><p>'+links(f.a)+'</p></details>').join('')}</div></div></section>`;
 const content=order(i).map(j=>story(i,j));
 return banner(i)+contents(i)+(i===0?content.shift()+intro:intro)+content.join('')+faq+
 `<section class="closing fern"><div class="wrap">${mark}<h2>${esc(p.closing.title)}</h2><p>${links(p.closing.text)}</p>${button(i)}</div></section>`;
}
function footer(i){
 return `<footer><div class="wrap">
 <div class="foot"><div>${logo}<p>Retreats &amp; offsites in Cape Town.</p></div>
 <nav aria-label="Footer">${nav(i)}</nav><div>${label(esc(contactLabel))}<address>${desk}</address><a href="tel:+${digits}">${phone}</a>${direct}</div></div>
 <div class="fine"><span>© Retreat Partners</span><details><summary>Privacy &amp; imagery</summary><p>Our enquiry tool prepares a draft on this device. Opening WhatsApp shares the draft with WhatsApp under its <a href="https://www.whatsapp.com/legal/privacy-policy" rel="noreferrer">privacy policy</a>. Only messages you send reach us. We use them to discuss your retreat. Use our enquiry number for access or deletion requests. Our international desk may handle your message outside South Africa. Images are AI-generated illustrations of places, activities and people, separate from any confirmed venue or supplier. Guests arrange their own accommodation.</p></details><a href="#top">Back to top <span class="up">${arrow}</span></a></div></div></footer>`;
}
export function render(i,origin,versions,live){
 return `<!doctype html>
<html lang="en-ZA"><head>${metadata(i,origin,versions,live)}</head>
<body id="top" class="page-${i}">${header(i)}<main id="main">${main(i).replaceAll('href="/contact/"','href="'+urlFor(i)+'"')}</main>${footer(i)}<a class="float" href="${urlFor(i)}" hidden>${i===6?'Prepare brief':'Enquire'} ${arrow}</a></body></html>`;
}
