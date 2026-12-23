// The final invitation picks up the decision the reader has just been weighing.
const invitations = {
  '/guides/cape-town-corporate-offsite-planning-checklist/': [
    "What does your <em>sponsor need?</em>",
    "Start with the attendance split and approval date. We can discuss the supplier details your company needs to make a decision."
  ],
  '/guides/cape-town-retreat-planning-checklist/': [
    "Ready to check <em>your dates?</em>",
    "Bring your programme, room needs and first supplier deadline. We can discuss which commitments to make before opening bookings."
  ],
  '/': [
    'Tell us what you <em>want to create.</em>',
    'Share your group type, rough dates, guest count and the one decision holding you back. We’ll discuss feasibility and what belongs in your plan.',
  ],
  '/corporate-retreats/': [
    'What’s on <em>the agenda?</em>',
    'Share the meeting that matters most, how many people are flying in and where they’ll stay. We’ll plan the day around it.',
  ],
  '/private-wellness-retreats/': [
    'Make room for <em>your practice.</em>',
    'Tell us when you teach and what each session needs. We’ll plan room changes, meals and arrivals around your timetable.',
  ],
  '/villa-partners/': [
    'What could <em>your villa host?</em>',
    'Send the property details, guest limits and house rules. We’ll look at which retreat formats could work in the space.',
  ],
  '/programmes/': [
    'Where could we <em>lend a hand?</em>',
    'Tell us what you’ve booked and which parts you’d like us to run, from a single dinner to the whole stay.',
  ],
  '/our-team/': [
    'Introduce us to <em>your group.</em>',
    'Share your programme and tell us who’s leading it. We’ll agree who handles each part of the stay on the ground.',
  ],
  '/locations/': [
    'Where will your <em>days unfold?</em>',
    'Tell us where your group needs to be each day. We’ll compare settings, travel times and space for your sessions.',
  ],
  '/locations/camps-bay-atlantic-seaboard/': [
    'Planning a stay <em>by the sea?</em>',
    'Share your villa shortlist and the sessions you’d like to hold outside. We’ll check access, shelter and indoor alternatives.',
  ],
  '/locations/cape-winelands/': [
    'A day <em>on the estate.</em>',
    'Tell us where guests will sleep and when you’d like to gather. We’ll check the journey out and the last transfer home.',
  ],
  '/locations/city-bowl-waterfront/': [
    'Bring the team <em>into town.</em>',
    'Send the meeting address, arrival times and dinner plans. We’ll check how everyone moves between them.',
  ],
  '/locations/constantia/': [
    'Gather in <em>the gardens.</em>',
    'Tell us how you’d like to use the grounds. We’ll check seating, privacy and a sheltered space for the same group.',
  ],
  '/guides/': [
    'What’s still <em>undecided?</em>',
    'Bring the questions left on your list. We’ll work through the venue, timetable or budget with you.',
  ],
  '/guides/cape-town-offsite-itinerary/': [
    'Make these three <em>days yours.</em>',
    'Send the arrival window, the one session everyone must attend and the earliest flight home. We’ll map out the time in between.',
  ],
  '/guides/cape-town-retreat-venues-vs-villas/': [
    'Down to <em>two venues?</em>',
    'Share both options and a typical day’s programme. We’ll compare how each space would work for your group.',
  ],
  '/guides/corporate-retreat-cost-cape-town/': [
    'Put a figure to <em>your plans.</em>',
    'Share two likely headcounts and what the budget needs to cover. We’ll separate fixed costs from the cost of each extra guest.',
  ],
  '/guides/private-chef-in-villa-wellness-cape-town/': [
    'Who’s at <em>the table?</em>',
    'Tell us how many people are eating, when sessions end and what the kitchen offers. We’ll help you brief the chef.',
  ],
  '/guides/small-group-indoor-team-building-cape-town/': [
    'How will you use <em>the room?</em>',
    'Share the room layout, group size and what you want the team to practise. We’ll help you choose a format that fits.',
  ],
  '/guides/villa-retreat-compliance-checklist-cape-town/': [
    'Still waiting on <em>a few answers?</em>',
    'Send the villa details and the checks you’ve marked. We’ll help you identify what to confirm with the property manager.',
  ],
  '/contact/': [
    'Ready to share <em>your plans?</em>',
    'Review your details and open WhatsApp when you’re ready. You choose when to send the message.',
  ],
};

const terrace = `<picture class="cape-terrace">
  <source media="(max-width: 680px)" type="image/avif" srcset="/media/mobile.avif" width="820" height="795">
  <source media="(max-width: 680px)" srcset="/media/mobile.webp" width="820" height="795">
  <img src="/media/terrace-1440.webp" srcset="/media/terrace-1080.webp 1080w, /media/terrace-1440.webp 1440w, /media/terrace-1774.webp 1774w"
    sizes="(max-width:680px) 86vw, (max-width:1600px) 39vw, 590px" alt="" width="1440" height="720" loading="lazy" decoding="async" fetchpriority="low">
</picture>`;

const localTime = `<div class="cape-time">
  <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
    <circle cx="12" cy="12" r="9"/><path d="M12 6.5V12l3.75 2.25"/>
  </svg>
  Cape Town time <span data-cape-clock>UTC+2</span>
</div>`;

const returnToBrief = `<a class="button" href="#brief">Return to your brief
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 20V4m-7 7 7-7 7 7"/>
  </svg>
</a>`;

export function renderFooter(footer, route) {
  // Keep the original campaign link, contact tokens, logo, credits and disclosures.
  const [title, body] = invitations[route] || invitations['/'];
  const action = route === '/contact/' ? returnToBrief
    : footer.match(/<section class="closing">[\s\S]*?(<a\b[^>]*class="button"[^>]*>[\s\S]*?<\/a>)/)?.[1];
  const directory = footer.match(/(<div class="foot">[\s\S]+)<\/div><\/footer>$/)?.[1];
  if (!action || !directory?.includes('<div class="foot-brand">')) {
    throw Error('Missing footer navigation or enquiry link on ' + route);
  }
  // Let the existing home link sign the directory, in the same order as keyboard focus.
  const signature = directory.match(/<a [^>]*class="brand"[^>]*>[\s\S]*?<\/a>/)?.[0];
  if (!signature) throw Error('Missing footer signature on ' + route);
  const links = directory
    .replace(signature, '')
    .replace('<div class="foot-meta">', '<div class="cape-signature">' + signature + '</div><div class="foot-meta">')
    .replace(/(<div class="foot-brand">[\s\S]*?<\/p>)/, '$1' + localTime)
    .replaceAll(`<a class="" href="${route}">`, `<a aria-current="page" href="${route}">`);
  return `<footer class="cape-footer">
    <section class="closing" aria-labelledby="cape-invitation">
      <div class="wrap">
        <div class="invitation-copy">
          <h2 id="cape-invitation">${title}</h2>
          <p>${body}</p>
          ${action.replace(/href="(\/contact\/\?[^"#]+)"/, 'href="$1#brief"')}
        </div>
        <div class="terrace-view">${terrace}</div>
      </div>
    </section>
    <div class="wrap">${links}</div>
  </footer>`;
}
