import { icon } from './icons.mjs';

const date = '<time datetime="2026-12-22">22 December 2026</time>';
const info = {
  garden: ['SANBI visitor map and access notes', 'https://www.sanbi.org/gardens/kirstenboch/visitor-information/information/'],
  parking: ['CTICC parking guide', 'https://www.cticc.co.za/visitor-parking-and-fees/'],
  taxi: ['CTICC arrival directions', 'https://www.cticc.co.za/maps-directions/'],
  fees: ['myCHEF published prices', 'https://mychefs.co.za/pricing/'],
  villas: ['myCHEF villa chef terms', 'https://mychefs.co.za/villa-chef/'],
  vetting: ['myCHEF selection process', 'https://mychefs.co.za/how-we-vet-our-chefs/'],
};
function cite(key) {
  const [name, url] = info[key];
  return `<a class="decision-link" href="${url}">${name}${icon('upRight', 17)}</a>`;
}

const checks = {
  '/corporate-retreats/': [
    '24 lunches or 25?',
    'A headcount change can make less difference than finance expects. We checked myCHEF’s staffed corporate lunch against its published minimum. At 24 people the minimum still applies. At 25, the per-person calculation is higher. Dropping from 24 to 18 would leave that minimum unchanged.',
    'Keep lunch separate from overnight costs. Recheck the current minimum, staffing and travel before approving the meal. This calculation covers one supplier line only.', ['fees'],
  ],
  '/programmes/': [
    'What should the agency put on the pickup card?',
    '“Meet at the convention centre” leaves two possible entrances. The Cape Town International Convention Centre lists taxi pickup points at both CTICC 1 and CTICC 2. Its parking guide places P3 under CTICC 1 and P5 under CTICC 2.',
    'For a CTICC 2 meeting, draft the guest message with the building number and agreed entrance. Send the driver a separate instruction to confirm the vehicle can stop there. Your agency approves the wording and decides who sends it.', ['taxi','parking'],
  ],
  '/private-wellness-retreats/': [
    'A garden walk that works for the whole group',
    'For a proposed break at Kirstenbosch, we checked the garden’s access notes. SANBI identifies a wheelchair-friendly area between Gates 1 and 2. The upper slopes, including the route to the Tree Canopy Walkway, may require assistance.',
    'Start with a lower-garden route. Check the gradient, resting places and return time with the garden and participants. Ask separately about permission for any guided activity. Leave that activity off the published timetable until confirmed.', ['garden'],
  ],
  '/villa-partners/': [
    'Where does the chef’s handover end?',
    'We checked myCHEF’s villa service terms against a house changeover. The service covers clearing the kitchen areas agreed with the chef. Extra waiting staff and hired crockery are separate items. A cleared kitchen alone does not settle the hire collection.',
    'List three handovers. The chef releases the kitchen, the assigned hire contact counts the returns, and the manager accepts the house. Add an agreed collection time and who will stay if the driver is late.', ['villas'],
  ],
  '/guides/private-chef-in-villa-wellness-cape-town/': [
    'When does the dinner minimum apply?',
    'For three people on myCHEF’s standard dinner menu, the published minimum is higher than three individual places. With four diners, the per-person total is higher. That makes the fourth place cheaper to add than a simple multiplication suggests.',
    'Check the separate grocery allowance. If you need meals across two or more service days, compare the villa service terms before multiplying the dinner figure.', ['fees','villas'],
  ],
  '/guides/corporate-retreat-cost-cape-town/': [
    'Try a real supplier minimum',
    'Find the staffed corporate lunch row in myCHEF’s published prices. Multiply its per-person figure by 24 and compare that result with the minimum. The minimum wins. At 25 guests the calculation switches to the per-person total.',
    'If both scenarios are below 25, include the quoted minimum once under fixed costs. If one crosses the threshold, put each scenario in its own quote column and check the figure for that headcount. Reconfirm the supplier’s terms before relying on the result.', ['fees'],
  ],
  '/our-team/': [
    'How far does a chef check go?',
    'The hospitality partner describes checks on identity and work eligibility, references, practical cooking, food safety training and feedback. Those checks apply to its chefs. They do not tell you which chef can cover a particular date.',
    'Ask for the name of the proposed chef and confirm who will work in your kitchen. Verify any specialist facilitator’s experience and qualifications separately.', ['vetting'],
  ],
};
function evidence(route) {
  const [title, finding, step, sources] = checks[route];
  return `<section class="source-check" aria-labelledby="source-title" id="source-check"><div class="wrap source-layout">
    <div><p class="section-tag">${icon('book',22)}From the planning desk</p>
    <h2 id="source-title">${title}</h2></div>
    <div><p>${finding}</p><p>${step}</p>
    <p class="source-note">Planning example based on public information checked ${date}. Confirm current terms for your dates.</p>
    <div class="decision-links">${sources.map(cite).join('')}</div></div>
  </div></section>`;
}

function accessComparison() {
  return `<section id="access-comparison" class="source-check" aria-labelledby="comparison-title">
    <div class="wrap venue-study"><p class="section-tag">${icon('route',24)}Worked comparison</p>
    <h2 id="comparison-title">Two arrival plans for a mixed group</h2>
    <p>A manager needs a meeting space and a garden break that colleagues can reach without stairs. We checked two Cape Town sites against that brief. These are public access notes, not a site inspection or a booking.</p>
    <div class="comparison-pair">
      <section><h3>CTICC 2</h3>
      <p><strong>What we could verify</strong> The Cape Town International Convention Centre identifies accessible bays in P5 under CTICC 2. P3 serves CTICC 1. Each building has its own taxi pickup point.</p>
      <p><strong>What stays open</strong> Check the route from P5 to the specific meeting room and whether a group vehicle can stop at the chosen entrance. Accessible bays are limited.</p>
      <div class="decision-links">${cite('parking')}${cite('taxi')}</div></section>
      <section><h3>Kirstenbosch</h3>
      <p><strong>What we could verify</strong> SANBI identifies accessible parking and drop-off areas at Gates 1 and 2. Some higher paths are steep. The lower area between these gates offers a more practical starting point.</p>
      <p><strong>What stays open</strong> Check the selected path, the distance to seating, group permissions and the pickup point for the return. An accessible entrance says little about the path to a particular viewpoint.</p>
      <div class="decision-links">${cite('garden')}</div></section>
    </div>
    <p class="venue-verdict"><strong>Recommendation for this brief</strong> Keep the meeting in one building. Add the garden visit only if the lower route and both vehicle stops work for the group. Otherwise keep the break on site.</p>
    <p class="source-note">Source check on ${date}. No availability, affiliation or access for a specific visit is implied.</p>
    <a class="decision-link" href="/contact/?from=locations&amp;plan=access#brief">Request a comparison for my group${icon('upRight',18)}</a>
    </div></section>`;
}

export function sourceChecks(html, route) {
  if (route === '/locations/') return html.replace('{{fieldwork}}', accessComparison() + '{{fieldwork}}');
  if (!Object.hasOwn(checks, route)) return html;
  const slot = route === '/programmes/' ? '<section class="work-note"' :
    route === '/our-team/' ? '{{fieldwork}}' : '<section class="working-choice"';
  if (!html.includes(slot)) throw Error('Review source example on ' + route);
  return html.replace(slot, () => evidence(route) + slot);
}
