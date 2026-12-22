/* Self-hosted progressive enhancement. No telemetry, form endpoint or persistence. */
(() => {
  const nav = document.querySelector('nav[aria-label="Primary"]');
  const closeOutside = event => {
    for (const item of nav.querySelectorAll('details[open]')) {
      if (!item.contains(event.target)) item.open = false;
    }
  };
  document.addEventListener('pointerdown', closeOutside);
  document.addEventListener('focusin', closeOutside);
  nav.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const item = event.target.closest('details[open]');
    if (item) {
      item.open = false;
      item.querySelector('summary').focus();
    }
  });

  const form = document.querySelector('#brief');
  if (!form) return;
  const field = name => form.elements.namedItem(name);
  const first = form.querySelector('fieldset');
  const review = document.querySelector('#draft');
  const message = document.querySelector('#message');
  const copyStatus = document.querySelector('#copied');
  const open = document.querySelector('#open-chat');
  const source = document.querySelector('#direct-chat').href;
  const audience = field('audience');
  const params = new URLSearchParams(location.search);
  const suggested = params.get('audience');
  if (suggested && [...audience.options].some(option => option.value === suggested)) {
    audience.value = suggested;
  }
  if (params.get('from') === 'chef') {
    form.querySelector('input[value="Chefs and catering"]').checked = true;
  }
  function invalidate() {
    review.hidden = true;
    message.textContent = '';
    copyStatus.textContent = '';
    open.removeAttribute('href');
    const agency = audience.value === 'agencies';
    field('brand').disabled = !agency;
    field('brand').closest('label').hidden = !agency;
  }
  form.addEventListener('input', invalidate);
  form.addEventListener('change', invalidate);
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    const lines = ['Hello Retreat Partners, I’d like to discuss a Cape Town retreat.'];
    const add = (label, value) => {
      const text = (value || '').trim();
      if (text) lines.push(label + ': ' + text);
    };
    add('Planning for', audience.selectedOptions[0].textContent);
    for (const [key,label] of Object.entries({
      name:'Contact', company:'Company', email:'Email', phone:'Phone',
      guests:'Group size', dates:'Dates', venue:'Venue', brand:'Guest communications',
      budget:'Budget', notes:'Notes'
    })) add(label, values.get(key));
    add('Support needed', values.getAll('services').join(', '));
    message.textContent = lines.join('\n');
    const url = new URL(source);
    url.searchParams.set('text', message.textContent);
    const long = url.href.length > 2000;
    open.href = long ? source : url.href;
    document.querySelector('#long-message').hidden = !long;
    review.hidden = false;
    document.querySelector('#review-title').focus();
  });
  document.querySelector('#copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(message.textContent);
      copyStatus.textContent = 'Brief copied.';
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(message);
      selection.removeAllRanges();
      selection.addRange(range);
      copyStatus.textContent = 'Select Copy on your device, or press Ctrl+C or Command+C.';
    }
  });
  document.querySelector('#edit').addEventListener('click', () => {
    invalidate();
    audience.focus();
  });
  invalidate();
  first.disabled = false;
  first.hidden = false;
})();
