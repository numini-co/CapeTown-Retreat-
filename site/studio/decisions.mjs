import { icon } from './icons.mjs';
import { directory, managerSpotlight, agencyContact, teamCards } from './project-managers.mjs';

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
    'Ask for a version with everyone staying over and another with day guests. Keep the room, coordination fee and transport separate from meals and beds. David helps prepare the workshop brief. Lauren coordinates local arrangements in Cape Town. Ask who will be on site, who can approve overtime and when each supplier’s quote expires.',
    budget, team,
  ],
  '/private-wellness-retreats/': [
    'yoga', 'While you teach', 'Who takes the call during class?',
    'Say a driver arrives at 11:45 while you teach until noon. One person meets the car. A second person cues the kitchen when you finish. Ask us to quote those 15 minutes of overlap, check any minimum shift and agree who can approve extra time.',
    ['Meet Lauren', '/our-team/#lauren-mcinulty'], shiftSheet,
  ],
  '/villa-partners/': [
    'hotel', 'Protect the next check-in', 'The keys are back. The chairs are still here.',
    'For example, the hire van is due by 10:00. At 10:15 the named hire contact calls the backup driver. Before delivery, agree who may approve that cost, who pays for waiting and where chairs can go. Record the outstanding items separately when the manager accepts the keys.',
    shiftSheet, ['Meet the operations team', team[1]],
  ],
  '/programmes/': [
    'chef', 'Private groups', 'Just dinner, or help with the whole stay?',
    'For dinner alone, ask myCHEF for a quote covering food, service and clearing. If guests also need transfers, extra staff or help with the villa, send Retreat Partners one brief. Ask for our coordination fee and the chef’s costs on separate lines.',
    ['Dinner only · myCHEF prices', priceList[1]], request('Help with the stay', 'chef', 'private'),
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
    'chef', 'Choosing a supplier', 'One dinner or a managed stay?',
    'For a single dinner, ask myCHEF to confirm the minimum, groceries, staff and clearing time. Already have a chef? We can arrange arrivals, table hire and the villa handover around that booking. Ask us to quote just those tasks so you can compare the extra cost.',
    ['Dinner only · myCHEF prices', priceList[1]], request('Plan the rest of the stay', 'chef', 'private'), checks,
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
    <a href="/programmes/#agency-handover">${icon('bags',26)}<span>Travel agencies &amp; DMCs<small>Keep your client relationship. Bring in local support for supplier bookings and a guest itinerary under your brand.</small><span class="route-outcome">Explore a white-label partnership</span></span>${icon('upRight')}</a>
    <a href="/contact/?from=home&amp;audience=private#brief">${icon('dining',26)}<span>Private groups<small>Already booked your villa? Choose meals, movement and transfers around your stay, or ask us to shortlist a setting.</small><span class="route-outcome">Plan our private retreat</span></span>${icon('upRight')}</a>
  </div>`;
}

function peopleIndex() {
  return `<section class="team-intro wrap" aria-labelledby="local-team">
    <div><p class="section-tag">${icon('team',25)}Project management</p><h2 id="local-team">Who will plan<br>your retreat?</h2>
    <p>Lauren coordinates venues, villa teams and suppliers in Cape Town. David supports corporate groups from Bali. Based in Dubai, Greg works with travel partners and Theo plans day-to-day services. We confirm the local team for your dates.</p>
    ${link(['Meet the project managers', team[1]])}
    <p class="manager-note">Planning scenes adapted from team portraits.</p></div>
    <div class="team-images manager-grid">${directory()}</div>
  </section>`;
}

function contactCheck() {
  return `<div class="shared-contact">
    <p>Our shared WhatsApp line serves Retreat Partners and myCHEF. Mention Retreat Partners Cape Town and the part of your retreat you need help with.</p>
    <p><a href="/our-team/#lauren-mcinulty">Lauren</a> coordinates local arrangements, villa partnerships and wellness retreats in Cape Town. <a href="/our-team/#david">David</a> in Bali supports corporate retreats and workshops. In Dubai, <a href="/our-team/#greg">Greg</a> supports agencies and DMCs, and <a href="/our-team/#theo">Theo</a> coordinates operations and services.</p>
    <p>Before booking, check the contracting party, supplier terms and who is assigned to your dates.</p>
    ${link(['Check the shared line on myCHEF’s site', 'https://mychefs.co.za/contact/'])}
    ${link(shiftSheet)}</div>`;
}

export function buyerDecisions(template, route) {
  if (route === '/') return template.replace('{{clientRoutes}}', clientRoutes)
    .replace('{{peopleIndex}}', peopleIndex);
  if (route === '/contact/') return template.replace('{{contactCheck}}', contactCheck);
  return template.replace('{{buyerTool}}', () => buyerTool(route))
    .replace('{{teamCards}}', teamCards)
    .replace('{{managerSpotlight}}', () => managerSpotlight(route))
    .replace('{{agencyContact}}', agencyContact);
}
