const $ = selector => document.querySelector(selector);
const nav = $('#menu');
const menu = $('.menu');

if (nav && menu) {
  const toggleMenu = on => {
    nav.classList.toggle('open', on);
    menu.setAttribute('aria-expanded', String(on));
    menu.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
    document.querySelector('.mast')?.classList.toggle('menu-open', on);
  };
  menu.hidden = false;
  menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
  matchMedia('(max-width:1160px)').addEventListener('change', () => toggleMenu(false));
  for (const type of ['focusin', 'click']) {
    document.addEventListener(type, e => {
      if (!e.target.closest('header')) toggleMenu(false);
    });
  }
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      toggleMenu(false);
      menu.focus();
    }
  });
}

const mast = $('.mast');
if (
  mast &&
  !document.body.classList.contains('page-error') &&
  !(window.CSS && CSS.supports && CSS.supports('(animation-timeline: scroll()) and (animation-range: 0% 100%)'))
) {
  const syncHeader = () => mast.classList.toggle('is-scrolled', window.scrollY > 40);
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });
}

const waFloat = document.querySelector('[data-wa-float]');
const waDigits = waFloat?.dataset.waDigits;
if (waDigits) {
  const liveWa =
    'https://wa.me/' +
    waDigits +
    '?text=' +
    encodeURIComponent(
      "Hi Retreat Partners, I'd like to discuss a Cape Town retreat operation.\n\nPage: " +
        window.location.href,
    );
  document.querySelectorAll('[data-wa-float], [data-wa-direct]').forEach(link => {
    link.href = liveWa;
  });
}

const heroEl = $('.hero');
if (waFloat && heroEl && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('has-hero-observer');
  const heroIo = new IntersectionObserver(
    entries => {
      waFloat.classList.toggle('is-visible', !entries[0].isIntersecting);
    },
    { threshold: 0.12 },
  );
  heroIo.observe(heroEl);
}

document.querySelectorAll('.switch').forEach(tabs => {
  const items = Array.from(tabs.querySelectorAll('[role="tab"]'));
  if (!items.length) return;
  const show = index => {
    items.forEach((tab, i) => {
      const active = i === index;
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.tabIndex = active ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      if (panel) {
        panel.hidden = !active;
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', tab.id);
        panel.tabIndex = 0;
      }
    });
  };
  tabs.hidden = false;
  items.forEach((button, i) => {
    button.addEventListener('click', () => show(i));
    button.addEventListener('keydown', e => {
      const to = {
        ArrowLeft: (i + items.length - 1) % items.length,
        ArrowRight: (i + 1) % items.length,
        Home: 0,
        End: items.length - 1,
      }[e.key];
      if (to !== undefined) {
        e.preventDefault();
        show(to);
        items[to].focus();
      }
    });
  });
  show(0);
});

const form = $('#brief-form');
if (form) {
  const panel = $('#draft');
  const send = $('#send');
  const message = $('#message');
  const copied = $('#copied');
  const copyBtn = $('#copy');

  const clearDraft = () => {
    if (copied) copied.textContent = '';
    panel.hidden = true;
    send.removeAttribute('href');
    message.textContent = '';
  };

  form.hidden = false;
  clearDraft();

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(message.textContent);
        copied.textContent = 'Copied to clipboard.';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(message);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        copied.textContent = 'Press Ctrl+C or Cmd+C to copy.';
      }
    });
  }

  form.addEventListener('input', clearDraft);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const val = id => ($('#' + id)?.value || '').trim();
    const lines = [
      'Cape Town Retreat Enquiry — ' + val('name'),
      ...(val('company') ? ['Company / Organization: ' + val('company')] : []),
      'Email: ' + val('email'),
      'Retreat type: ' + val('type'),
      ...(val('guests') ? ['Estimated group size: ' + val('guests')] : []),
      ...(val('dates') ? ['Preferred dates: ' + val('dates')] : []),
      'Accommodation status: ' + val('accommodation'),
      ...(val('requirements') ? ['Operational requirements: ' + val('requirements')] : []),
      ...(val('notes') ? ['Additional information: ' + val('notes')] : []),
    ];
    message.textContent = lines.join('\n');
    send.href =
      'https://wa.me/' + form.dataset.wa + '?text=' + encodeURIComponent(message.textContent);
    panel.hidden = false;
    send.focus({ preventScroll: true });
    panel.scrollIntoView({ block: 'nearest' });
  });
}
