const $ = selector => document.querySelector(selector);
const nav = $('#menu'), menu = $('.menu');
function toggleMenu(on){
 nav.classList.toggle('open',on);
 menu.setAttribute('aria-expanded',String(on));
 menu.setAttribute('aria-label',on?'Close menu':'Open menu');
}
menu.hidden=false;
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
matchMedia('(max-width:1100px)').addEventListener('change',()=>toggleMenu(false));
for(const type of ['focusin','click']){
 document.addEventListener(type,e=>{if(!e.target.closest('header'))toggleMenu(false)});
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&nav.classList.contains('open')){toggleMenu(false);menu.focus()}
});
const clock=$('#clock');
if(clock){
 const local=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Johannesburg',hour:'2-digit',minute:'2-digit'});
 function tick(){clock.textContent=local.format(new Date())+' SAST'}
 tick();setInterval(tick,15000);
}
const floating=$('.float');
if('IntersectionObserver' in window){
 const header=$('.hero')||$('.enquiry');
 let atTop=true,atEnd=false;
 const update = () => { floating.hidden = atTop || atEnd };
 new IntersectionObserver(([entry])=>{
  atTop=entry.isIntersecting;
  update();
 }).observe(header);
 new IntersectionObserver(([entry])=>{
  atEnd=entry.isIntersecting || entry.boundingClientRect.top<0;
  update();
 },{rootMargin:'0px 0px 120px'}).observe($('.closing'));
}
const tabs=$('.switch');
if(tabs){
 const days=Array.from(tabs.children);
 function show(n){
  days.forEach((tab,i)=>{
   tab.setAttribute('aria-selected',n===i?'true':'false');
   tab.tabIndex=n===i?0:-1;
   const day=document.getElementById(tab.getAttribute('aria-controls'));
   day.hidden=n!==i;
   day.setAttribute('role','tabpanel');
   day.setAttribute('aria-labelledby',tab.id);
   day.tabIndex=0;
  });
 }
 tabs.hidden=false;
 days.forEach((button,i)=>{
  button.onclick=()=>show(i);
  button.onkeydown=e=>{
   const to={ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[e.key];
   if(to!==undefined){e.preventDefault();show(to);days[to].focus()}
  };
 });
 show(0);
}
const form=$('form');
if(form){
 const type=$('#type'), panel=$('#draft'), send=$('#send'), message=$('#message');
 function clearDraft(){$('#copied').textContent='';panel.hidden=true;send.removeAttribute('href');message.textContent=''}
 function update(){
  $('#area-label').textContent=type.selectedIndex===1?'Property or suburb':'Venue or Cape Town area';
  $('#notes').placeholder=['What would make this work for you?','How many villas? Tell us about the pilot property.','Workshop goals, timing and activity preferences','Yoga, movement, privacy or time to rest','Working hours, team challenge and room needs'][type.selectedIndex];
  clearDraft();
 }
 function pick(){
  const selected={'#villa-partners':1,'#corporate-retreats':2,'#private-wellness-retreats':3,'#programmes':4}[location.hash];
  if(selected){type.selectedIndex=selected;update()}
 }
 form.hidden=false;update();pick();window.addEventListener('hashchange',pick);
 $('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(message.textContent);$('#copied').textContent='Copied'}
  catch{const range=document.createRange();range.selectNodeContents(message);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);$('#copied').textContent='Select Copy to save this text.'}
 };
 form.oninput=clearDraft;type.onchange=update;
 form.onsubmit=e=>{
  e.preventDefault();
  const val=id=>$('#'+id).value.trim();
  const lines=['Cape Town enquiry — I’m '+val('name')+'.','Enquiry — '+type.value,'Venue or area — '+val('place')];
  if(val('dates'))lines.push('Dates — '+val('dates'));
  if(val('guests'))lines.push('Guests — '+val('guests'));
  if(val('budget'))lines.push('Budget (ZAR) — '+val('budget'));
  if(val('notes'))lines.push('Priorities — '+val('notes'));
  message.textContent=lines.join('\n');
  send.href='https://wa.me/'+form.dataset.wa+'?text='+encodeURIComponent(message.textContent);
  panel.hidden=false;send.focus({preventScroll:true});panel.scrollIntoView({block:'nearest'});
 };
}
