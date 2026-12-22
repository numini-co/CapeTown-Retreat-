import { icon } from './icons.mjs';

const venueSheet = ['Download the comparison sheet (PDF)', '/media/cape-town-retreat-brief.pdf'];
const shiftSheet = ['Download the handover sheet (PDF)', venueSheet[1]];
const priceList = ['Check myCHEF dining prices', 'https://mychefs.co.za/pricing/'];
const checks = ['How myCHEF checks its chefs', 'https://mychefs.co.za/how-we-vet-our-chefs/'];
const team = ['See who does what', '/our-team/#people'];
const budget = ['Compare two quotes', '/guides/corporate-retreat-cost-cape-town/#compare-budgets'];
const matrix = ['Compare venue types', '/guides/cape-town-retreat-venues-vs-villas/#page-content'];
const request = (label, from, audience) => [label, '/contact/?from=' + from + (audience ? '&amp;audience=' + audience : '') + '#brief'];

// Keep evidence next to the decision it supports. A partner's rates only describe its own services.
const briefs = {
  '/corporate-retreats/': [
    'case', 'For finance', 'One agenda, two headcounts',
    'Ask for a version with everyone staying over and another with day guests. Keep the room, coordination fee and transport separate from meals and beds. David handles operations. Ask who will be on site, who can approve overtime and when each supplier’s quote expires.',
    budget, team,
  ],
  '/private-wellness-retreats/': [
    'yoga', 'While you teach', 'Who takes the call during class?',
    'Greg helps shape host-led programmes. David works on delivery. If a driver calls while guests are arriving, one person may need to stay at the gate. Ask for the names, hours and cost of a second person before you promise an uninterrupted session.',
    ['Meet Greg and David', team[1]], shiftSheet,
  ],
  '/villa-partners/': [
    'hotel', 'Protect the next check-in', 'The keys are back. The chairs are still here.',
    'Put a collection deadline and a named contact in the house instructions. If the van misses its slot, the manager decides whether storage is possible. Agree who waits, who approves another vehicle and who pays before the first delivery.',
    shiftSheet, ['Meet the operations team', team[1]],
  ],
  '/programmes/': [
    'chef', 'Private groups', 'Just dinner, or help with the whole stay?',
    'For a meal alone, check myCHEF’s published dining fees, minimums and grocery terms. If you also need help with the house, arrivals or staff, send us one brief. We can coordinate those bookings and show the hospitality and planning costs separately.',
    priceList, request('Discuss a private stay', 'chef', 'private'),
  ],
  '/our-team/': [
    'team', 'First conversation', 'Check the team for your dates',
    'Ask to meet the proposed lead and to see the supplier names, working hours and cover in writing. Our team profiles describe areas of responsibility. The actual assignment depends on availability and the services you choose.',
    request('Ask about staffing', 'about'), ['Meet the myCHEF team', 'https://mychefs.co.za/about/'],
  ],
  '/locations/': [
    'map', 'Your shortlist', 'Send two places and your tightest connection',
    'We can ask each property about the step-free route, check where a driver can wait and work back from the next session. Ask for the answers, any unresolved access questions and the cost of the return trip side by side. The property and transport provider must confirm suitability.',
    request('Ask us to check two venues', 'locations'), ['See a worked comparison', '#access-comparison'], venueSheet,
  ],
  '/locations/camps-bay-atlantic-seaboard/': [
    'coast', 'Arrival check', 'Where can the vehicle actually stop?',
    'Send the property link and the largest item coming through the gate. We can compare the driver’s stopping point with the route the house manager allows. Ask who meets the first vehicle and where the second one waits.',
    request('Check my arrival plan', 'coast'), ['Walk the villa with a checklist', '/guides/villa-retreat-compliance-checklist-cape-town/'],
  ],
  '/locations/constantia/': [
    'valley', 'Two layouts', 'Book the room behind the garden',
    'A sheltered room may have a separate fee or an earlier closing time. Ask us to check the quiet hours, the indoor layout and the route between the two spaces with the manager before you issue invitations.',
    matrix, request('Discuss indoor cover', 'valley'),
  ],
  '/locations/cape-winelands/': [
    'wine', 'Dinner and travel', 'What does the evening add to the bill?',
    'Check the final service time against the last shuttle. If you bring in a chef, request travel, staff hours and any late finish costs separately. The hospitality partner’s published rates cover its own work. Vehicle hire, venue fees and our coordination need a separate quote.',
    priceList, request('Plan the return journey', 'winelands'),
  ],
  '/locations/city-bowl-waterfront/': [
    'city', 'Meeting-day logistics', 'Give the driver a second meeting point',
    'We can check the accessible entrance with the hotel and ask the driver where to regroup if the loading bay is busy. Your brief should name the person who waits for a late guest and who can authorise another trip.',
    ['Check the CTICC entrances', '/locations/#access-comparison'], ['Plan a corporate offsite', '/corporate-retreats/'],
  ],
  '/guides/': [
    'book', 'Free planning worksheet', 'Two venues, one set of questions',
    'Print the two-page sheet for your site visits. Compare costs, access and permissions on the first page. Use the second to assign pickups, changes and the final handover. Bring back any unresolved points for our operations team to check.',
    venueSheet, ['See a worked access comparison', '/locations/#access-comparison'],
  ],
  '/guides/corporate-retreat-cost-cape-town/': [
    'notes', 'Check your assumptions', '24 at lunch, 18 staying overnight',
    'For this example, add the room, transport, coordination and 24 lunches to the shared total. Enter dinner, the bed and breakfast as the cost per overnight guest. Compare 18 with 24. If adding six beds also changes the vehicle or the property, get a revised fixed quote.',
    ['Use the calculator', '#compare-budgets'], ['Check catering costs with myCHEF', priceList[1]],
  ],
  '/guides/cape-town-retreat-venues-vs-villas/': [
    'hotel', 'Shortlist review', 'Which property needs fewer changes?',
    'Take the same two-page brief to both managers. Ask each to mark what is included, what costs extra and what they still need to approve. Ask us to source both options or compare two you already have. Agree the checks, fee and delivery date first.',
    ['See a worked comparison', '/locations/#access-comparison'], request('Send a shortlist for review', 'compare'),
  ],
  '/guides/cape-town-offsite-itinerary/': [
    'time', 'From agenda to staffing', 'Give each handover a name',
    'For every change of room, record who releases the space, who checks the next setup and who tells guests where to go. Take the second page of the worksheet to your supplier meeting and fill in the names together.',
    shiftSheet, request('Discuss the three-day plan', 'itinerary', 'corporate'),
  ],
  '/guides/small-group-indoor-team-building-cape-town/': [
    'work', 'Room brief', 'Can your facilitator see every group?',
    'Sketch where each team will work and which conversations need privacy. Test one change of layout with the facilitator. If everyone has to move tables, put that time into the agenda and agree who restores the room.',
    ['Try the group exercise', '#planning-desk'], request('Discuss a workshop setup', 'indoor', 'corporate'),
  ],
  '/guides/villa-retreat-compliance-checklist-cape-town/': [
    'check', 'At the walkthrough', 'Which answer needs written permission?',
    'Record who can authorise extra visitors, outside suppliers or a later collection. Leave a question open until the property confirms it. Keep the written permission with your booking documents.',
    venueSheet, ['Discuss a villa partnership', '/villa-partners/'],
  ],
  '/guides/private-chef-in-villa-wellness-cape-town/': [
    'chef', 'Before you choose a menu', 'Check the dinner minimum first',
    'Compare your table size with myCHEF’s published dinner minimums. For several days, check the villa chef schedule instead. Ask which groceries, servers, travel and clearing hours are extra. These are the partner’s food service terms. Ask us separately for the cost of coordinating your stay.',
    priceList, checks,
  ],
};

function link([label, href]) {
  const file = href.endsWith('.pdf');
  return `<a href="${href}"${file ? ' download' : ''} class="decision-link">${label}${icon(file ? 'down' : 'upRight', 18)}</a>`;
}

function buyerTool(route) {
  const [symbol, label, title, copy, ...links] = briefs[route];
  return `<section class="working-choice" aria-labelledby="choice-title"><div class="wrap choice-layout">
    <div><p class="section-tag">${icon(symbol, 25)}${label}</p><h2 id="choice-title">${title}</h2></div>
    <div><p>${copy}</p><div class="decision-links">${links.map(link).join('')}</div></div>
  </div></section>`;
}

function clientRoutes() {
  return `<div class="other-clients">
    <a href="/programmes/#agency-handover">${icon('bags',26)}<span>Travel agencies &amp; DMCs<small>Keep the client relationship. Hand over local bookings under your brand.</small></span>${icon('upRight')}</a>
    <a href="/contact/?from=home&amp;audience=private#brief">${icon('dining',26)}<span>Private groups<small>Bring us a villa, a guest count or a dinner you’d like to plan.</small></span>${icon('upRight')}</a>
  </div>`;
}

function peopleIndex() {
  const people = [['David','Operations'],['Greg','Wellness programmes'],['Theo','Menus and service']];
  return `<section class="team-intro wrap" aria-labelledby="local-team">
    <div><p class="section-tag">${icon('team',25)}Retreat Partners</p><h2 id="local-team">Who’s behind the plan?</h2>
    <p>Start with the people who plan the work. For your dates, ask who will be on site and who takes over when a shift ends.</p>
    ${link(['Meet the team and our hospitality partner', team[1]])}</div>
    <div class="team-images">${people.map(([name,role]) => `<figure><img alt="" width="360" height="450" src="/media/portrait-${name.toLowerCase()}-360.webp" loading="lazy" decoding="async"><figcaption><strong>${name}</strong>${role}</figcaption></figure>`).join('')}</div>
  </section>`;
}

function contactCheck() {
  return `<div class="shared-contact"><p>Ask for Retreat Partners on the shared line. David works on operations, Greg on wellness programmes and Theo on menus. Before you book, check the name of the contracting party, each supplier’s terms and who is assigned to your dates.</p>
    ${link(['Check the shared line on myCHEF’s site', 'https://mychefs.co.za/contact/'])}
    ${link(shiftSheet)}</div>`;
}

export function buyerDecisions(template, route) {
  if (route === '/') return template.replace('{{clientRoutes}}', clientRoutes)
    .replace('{{peopleIndex}}', peopleIndex);
  if (route === '/contact/') return template.replace('{{contactCheck}}', contactCheck);
  return template.replace('{{buyerTool}}', () => buyerTool(route));
}
