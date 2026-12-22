// The final invitation picks up the decision the reader has just been weighing.
const invitations = {
  '/': [
    'Who’s coming to Cape Town?',
    'Send your dates, group size and any bookings you’ve made. We’ll help you decide what to arrange locally.',
  ],
  '/corporate-retreats/': [
    'What’s on the agenda?',
    'Share the meeting that matters most, how many people are flying in and where they’ll stay. We’ll plan the day around it.',
  ],
  '/private-wellness-retreats/': [
    'Make room for your practice.',
    'Tell us when you teach and what each session needs. We’ll plan room changes, meals and arrivals around your timetable.',
  ],
  '/villa-partners/': [
    'What could your villa host?',
    'Send the property details, guest limits and house rules. We’ll look at which retreat formats could work in the space.',
  ],
  '/programmes/': [
    'Where could we lend a hand?',
    'Tell us what you’ve booked and which parts you’d like us to run, from a single dinner to the whole stay.',
  ],
  '/our-team/': [
    'Introduce us to your group.',
    'Share your programme and tell us who’s leading it. We’ll agree who handles each part of the stay on the ground.',
  ],
  '/locations/': [
    'Where will your days unfold?',
    'Tell us where your group needs to be each day. We’ll compare settings, travel times and space for your sessions.',
  ],
  '/locations/camps-bay-atlantic-seaboard/': [
    'Planning a stay by the sea?',
    'Share your villa shortlist and the sessions you’d like to hold outside. We’ll check access, shelter and indoor alternatives.',
  ],
  '/locations/cape-winelands/': [
    'A day on the estate.',
    'Tell us where guests will sleep and when you’d like to gather. We’ll check the journey out and the last transfer home.',
  ],
  '/locations/city-bowl-waterfront/': [
    'Bring the team into town.',
    'Send the meeting address, arrival times and dinner plans. We’ll check how everyone moves between them.',
  ],
  '/locations/constantia/': [
    'Gather in the gardens.',
    'Tell us how you’d like to use the grounds. We’ll check seating, privacy and a sheltered space for the same group.',
  ],
  '/guides/': [
    'What’s still undecided?',
    'Bring the questions left on your list. We’ll work through the venue, timetable or budget with you.',
  ],
  '/guides/cape-town-offsite-itinerary/': [
    'Make these three days yours.',
    'Send the arrival window, the one session everyone must attend and the earliest flight home. We’ll map out the time in between.',
  ],
  '/guides/cape-town-retreat-venues-vs-villas/': [
    'Down to two venues?',
    'Share both options and a typical day’s programme. We’ll compare how each space would work for your group.',
  ],
  '/guides/corporate-retreat-cost-cape-town/': [
    'Put a figure to your plans.',
    'Share two likely headcounts and what the budget needs to cover. We’ll separate fixed costs from the cost of each extra guest.',
  ],
  '/guides/private-chef-in-villa-wellness-cape-town/': [
    'Who’s at the table?',
    'Tell us how many people are eating, when sessions end and what the kitchen offers. We’ll help you brief the chef.',
  ],
  '/guides/small-group-indoor-team-building-cape-town/': [
    'How will you use the room?',
    'Share the room layout, group size and what you want the team to practise. We’ll help you choose a format that fits.',
  ],
  '/guides/villa-retreat-compliance-checklist-cape-town/': [
    'Still waiting on a few answers?',
    'Send the villa details and the checks you’ve marked. We’ll help you identify what to confirm with the property manager.',
  ],
  '/contact/': [
    'Ready to share your plans?',
    'Review your details and open WhatsApp when you’re ready. You choose when to send the message.',
  ],
};

const terrace = `<picture class="cape-terrace">
  <source media="(max-width: 680px)" type="image/avif" srcset="/media/mobile.avif" width="820" height="795">
  <source media="(max-width: 680px)" srcset="/media/mobile.webp" width="820" height="795">
  <img src="/media/terrace-1440.webp" srcset="/media/terrace-1080.webp 1080w, /media/terrace-1440.webp 1440w, /media/terrace-1774.webp 1774w"
    sizes="100vw" alt="" width="1440" height="720" loading="lazy" decoding="async" fetchpriority="low">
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
  const links = directory
    .replace(/(<div class="foot-brand">[\s\S]*?<\/p>)/, '$1' + localTime)
    .replaceAll(`<a class="" href="${route}">`, `<a aria-current="page" href="${route}">`);
  return `<footer class="cape-footer">
    <section class="closing" aria-labelledby="cape-invitation">
      ${terrace}
      <div class="wrap">
        <h2 id="cape-invitation">${title}</h2>
        <p>${body}</p>
        ${action}
      </div>
    </section>
    <div class="wrap">${links}</div>
  </footer>`;
}
