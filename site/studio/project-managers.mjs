import { icon } from './icons.mjs';

// Keep the public role, base and enquiry brief together across the site.
// The WhatsApp number is injected from contact.json at build time.
export const managers = {
  lauren: {
    name: 'Lauren McInulty', region: 'Cape Town', anchor: 'lauren-mcinulty', icon: 'hotel',
    role: 'Villa Partners & Wellness Retreat Project Manager',
    scene: 'Two people checking a villa terrace set with yoga mats and towels.', caption: 'Villa walk-through',
    profile: 'Lauren helps villa owners turn properties into welcoming wellness retreats, coordinating venues, practitioners, hospitality teams and guest arrangements around the experience you want to create.',
    enquiry: 'I’d like to discuss a villa partnership or wellness retreat with Lauren McInulty. Can we check the property, programme and local support we’ll need?',
  },
  david: {
    name: 'David Dandanell', region: 'Bali', anchor: 'david', icon: 'case',
    role: 'Corporate Retreats & Workshops Project Manager',
    scene: 'A workshop leader talking to colleagues around a meeting table.', caption: 'Corporate workshop',
    profile: 'David turns corporate objectives into retreat programmes, coordinating workshops, meeting spaces, catering and schedules so your team can focus on meaningful discussions and shared outcomes.',
    enquiry: 'Please pass my corporate retreat enquiry to David Dandanell. Can we plan the workshops, meeting setup and catering around our business objectives?',
  },
  greg: {
    name: 'Greg', region: 'Dubai', anchor: 'greg', icon: 'bags',
    role: 'Travel Agencies & DMC Partnerships Project Manager',
    scene: 'A planner and a colleague checking a route map beside a vineyard.', caption: 'Winelands route planning',
    profile: 'Greg helps travel agencies create distinctive retreat experiences under their own brand, coordinating itineraries, local suppliers and guest logistics while protecting the agency’s client relationships.',
    enquiry: 'Could Greg help our agency or DMC with a white-label itinerary? We’d like to discuss supplier coordination and how guest communication stays with us.',
  },
  theo: {
    name: 'Theo', region: 'Dubai', anchor: 'theo', icon: 'plan',
    role: 'Operations & Services Project Manager',
    scene: 'A chef checking a list beside kitchen equipment and a catering van.', caption: 'Kitchen and delivery check',
    profile: 'Theo brings every detail together, coordinating chefs, service teams, equipment, menus, transport and on-site schedules so all the moving parts work together for your guests.',
    enquiry: 'Could Theo help plan our retreat operations? We need to coordinate the menu, drinks, staff and equipment with transport and supplier deliveries.',
  },
};

function escape(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
}

function whatsapp(key, request = managers[key].enquiry) {
  const person = managers[key];
  const message = encodeURIComponent(`Hello Retreat Partners Cape Town, ${request}`);
  return `<a class="manager-chat" data-manager="${key}" href="https://wa.me/{{digits}}?text=${message}" aria-label="WhatsApp the team about ${escape(person.name)}’s services via the shared line">WhatsApp the team ${icon('upRight', 19)}</a>`;
}

function scene(key, sizes) {
  const path = `/media/team-${key}`;
  return `<img src="${path}-616.webp?v=roles2" srcset="${path}-374.webp?v=roles2 374w, ${path}-616.webp?v=roles2 616w" sizes="${sizes}" width="616" height="620" alt="${managers[key].scene}" loading="lazy" decoding="async">`;
}

function example(key, sizes) {
  return `<figure class="manager-help-photo">${scene(key, sizes)}<figcaption>${managers[key].caption} · Example scene</figcaption></figure>`;
}

export function directory() {
  return Object.entries(managers).map(([key, person]) => `<a class="manager-profile" href="/our-team/#${person.anchor}"><figure>
    ${scene(key,'(max-width:850px) 43vw, 25vw')}
    <figcaption><strong>${person.name}</strong><span class="manager-region">${person.region}</span><span class="manager-role">${escape(person.role)}</span></figcaption>
  </figure></a>`).join('');
}

export function teamCards() {
  return Object.entries(managers).map(([key, person]) => `<li class="pm-card" id="${person.anchor}">
    <figure class="pm-scene">
      ${scene(key, '(max-width:550px) 90vw, (max-width:760px) 37vw, (max-width:1119px) 43vw, (max-width:1510px) 19vw, 280px')}
    </figure>
    <div class="pm-copy">
      <div class="pm-role">${icon(person.icon)}<span>${escape(person.role)}</span></div>
      <h3>${person.name}</h3>
      <p class="pm-place">${person.region} · ${key === 'lauren' ? 'Local coordination' : 'Group support'}</p>
      <p class="pm-scope">${person.profile}</p>
      ${whatsapp(key)}
    </div>
  </li>`).join('');
}

const buyer = {
  '/villa-partners/': {
    key: 'lauren', title: 'Can your villa host the day your guests have in mind?',
    action: 'Discuss a villa partnership', brief: 'from=villas&amp;audience=villas',
    enquiry: 'Could Lauren McInulty help assess our villa for retreats? We’d like to check the spaces, house rules and staffing with our villa team.',
  },
  '/private-wellness-retreats/': {
    key: 'lauren', title: 'Keep your focus on the session',
    action: 'Plan your hosted retreat', brief: 'from=hosts&amp;audience=hosts',
    enquiry: 'Could Lauren McInulty help with my wellness retreat? I’d like to discuss the venue, session spaces, meals and local suppliers around my programme.',
  },
  '/corporate-retreats/': {
    key: 'david', title: 'Start with the decision your team needs to make',
    action: 'Plan your team offsite', brief: 'from=corporate&amp;audience=corporate',
  },
  '/programmes/': {
    key: 'theo', title: 'Bring the kitchen and the drivers onto one schedule',
    action: 'Plan retreat services', brief: 'from=services',
  },
};

export function managerSpotlight(route) {
  const {key, title, action, brief, enquiry} = buyer[route];
  const person = managers[key];
  return `<section class="wrap manager-help" aria-labelledby="manager-help-title">
    ${example(key, '(max-width:540px) 89vw, (max-width:850px) 34vw, 340px')}
    <div class="manager-help-copy">
      <p class="section-tag"><a href="/our-team/#${person.anchor}">${person.name}</a> · ${person.region}${key === 'lauren' ? '' : ' · Group support'}</p>
      <p class="manager-title">${escape(person.role)}</p>
      <h2 id="manager-help-title"><span id="lauren-help-title"></span>${title}</h2><p class="manager-summary">${person.profile}</p>
      <div class="manager-actions">${whatsapp(key, enquiry)}<a class="text-link" href="/contact/?${brief}#brief">${action} ${icon('upRight',18)}</a></div>
      <small>Shared WhatsApp line. ${key === 'lauren' ? 'Ask for Lauren in Cape Town.' : 'Lauren coordinates with local suppliers in Cape Town.'}</small>
    </div>
  </section>`;
}

export function agencyContact() {
  const {name, role, region, anchor} = managers.greg;
  return `<div class="agency-manager">
    ${example('greg', '(max-width:850px) 88vw, 370px')}
    <a class="agency-lead" href="/our-team/#${anchor}"><strong>${name} · ${region} · Group support</strong>${escape(role)}</a>
    <p>${managers.greg.profile}</p>
    ${whatsapp('greg')}<small>Shared WhatsApp line. Lauren coordinates the local handover in Cape Town.</small>
  </div>`;
}
