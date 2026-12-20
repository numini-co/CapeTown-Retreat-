const $ = selector => document.querySelector(selector);
const nav = $('#menu');
const menu = $('.menu');

if (nav && menu) {
  const toggleMenu = on => {
    nav.classList.toggle('open', on);
    menu.setAttribute('aria-expanded', String(on));
    menu.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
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

const clock = $('#clock');
if (clock) {
  const local = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Johannesburg',
    hour: '2-digit',
    minute: '2-digit',
  });
  const tick = () => {
    clock.textContent = local.format(new Date()) + ' SAST';
  };
  tick();
  setInterval(tick, 15000);
}

const floating = $('.float');
if (floating && 'IntersectionObserver' in window) {
  const topAnchor = $('.hero') || $('.article-hero') || $('.enquiry');
  const endAnchor = $('.closing') || $('footer');
  if (topAnchor && endAnchor) {
    let atTop = true;
    let atEnd = false;
    const update = () => {
      floating.hidden = atTop || atEnd;
    };
    new IntersectionObserver(([entry]) => {
      atTop = entry.isIntersecting;
      update();
    }).observe(topAnchor);
    new IntersectionObserver(
      ([entry]) => {
        atEnd = entry.isIntersecting || entry.boundingClientRect.top < 0;
        update();
      },
      { rootMargin: '0px 0px 100px' },
    ).observe(endAnchor);
  }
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
  const type = $('#type');
  const panel = $('#draft');
  const send = $('#send');
  const message = $('#message');
  const copied = $('#copied');
  const copyBtn = $('#copy');
  const areaLabel = $('#area-label');
  const notes = $('#notes');
  const placeholders = [
    'What would make this Cape Town plan worthwhile?',
    'How many villas do you manage? Tell us about the pilot property.',
    'Workshop goals, timing, hybrid AV needs, and activity preferences.',
    'Movement, yoga, privacy, or time to rest.',
    'Working hours, team challenge, and indoor fallback preferences.',
  ];
  const clearDraft = () => {
    if (copied) copied.textContent = '';
    panel.hidden = true;
    send.removeAttribute('href');
    message.textContent = '';
  };
  const update = () => {
    if (areaLabel) {
      areaLabel.textContent =
        type.selectedIndex === 1 ? 'Property or suburb' : 'Venue or Cape Town area';
    }
    if (notes) notes.placeholder = placeholders[type.selectedIndex] || placeholders[0];
    clearDraft();
  };
  const pick = () => {
    const map = {
      '#villa-partners': 1,
      '#corporate-retreats': 2,
      '#private-wellness-retreats': 3,
      '#programmes': 4,
    };
    const selected = map[location.hash];
    if (selected !== undefined) {
      type.selectedIndex = selected;
      update();
    }
  };
  form.hidden = false;
  update();
  pick();
  window.addEventListener('hashchange', pick);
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
  type.addEventListener('change', update);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const val = id => ($('#' + id)?.value || '').trim();
    const lines = [
      'Cape Town enquiry — I’m ' + val('name') + '.',
      'Enquiry — ' + type.value,
      'Venue or area — ' + val('place'),
    ];
    if (val('dates')) lines.push('Dates — ' + val('dates'));
    if (val('guests')) lines.push('Guests — ' + val('guests'));
    if (val('budget')) lines.push('Budget (ZAR) — ' + val('budget'));
    if (val('notes')) lines.push('Priorities — ' + val('notes'));
    message.textContent = lines.join('\n');
    send.href =
      'https://wa.me/' + form.dataset.wa + '?text=' + encodeURIComponent(message.textContent);
    panel.hidden = false;
    send.focus({ preventScroll: true });
    panel.scrollIntoView({ block: 'nearest' });
  });
}
