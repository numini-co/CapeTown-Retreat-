(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clock = document.querySelector('[data-cape-clock]');
  if (clock) {
    const time = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Johannesburg',
    });
    const update = () => { clock.textContent = time.format(new Date()); };
    update();
    setInterval(update, 30000);
  }

  const gallery = document.querySelector('.cape-scenes');
  if (gallery) {
    const hero = gallery.closest('.hero');
    const toolbar = gallery.querySelector('.scene-controls');
    const labels = gallery.querySelectorAll('.scene-label a');
    const frames = [...toolbar.querySelectorAll('[data-source]')];
    const film = hero.querySelector('.rc-motion');
    const cover = hero.querySelector('picture');
    let current = 0;
    let requested = 0;
    let revision = 0;
    const message = gallery.querySelector('.scene-feedback');
    let previous;
    const choose = async (index, keyboard) => {
      const request = ++revision;
      index = (index + frames.length) % frames.length;
      requested = index;
      message.textContent = '';
      const { source, alt } = frames[index].dataset;
      let picture;
      if (source) {
        picture = document.createElement('picture');
        picture.className = 'location-layer';
        const mobile = document.createElement('source');
        mobile.media = '(max-aspect-ratio: 4/5)';
        mobile.srcset = '/assets/' + source + '-mobile.webp';
        const img = new Image();
        img.alt = alt;
        picture.append(mobile, img);
        img.src = '/assets/' + source + '.webp';
        try { await img.decode(); } catch {
          if (request === revision) {
            requested = current;
            message.textContent = 'Photo unavailable. ';
            const link = labels[index].cloneNode(true);
            link.hidden = false;
            link.textContent = 'Explore ' + labels[index].textContent.trim();
            message.append(link);
          }
          return;
        }
      }
      if (request !== revision || index === current) return;
      const old = previous;
      previous = picture;
      current = index;
      if (picture) hero.insertBefore(picture, hero.querySelector('.intro'));
      hero.toggleAttribute('data-area', !!index);
      film.hidden = !!index;
      cover.setAttribute('aria-hidden', String(!!index));
      frames.forEach((frame, i) => {
        frame.setAttribute('aria-pressed', String(index === i));
        labels[i].hidden = index !== i;
      });
      hero.dispatchEvent(new Event('scenechange'));
      if (!reduced.matches && !keyboard) {
        const fade = {duration: 680, easing: 'cubic-bezier(.22,.68,.24,1)'};
        picture?.animate([{opacity: 0, transform: 'scale(1.04)'}, {opacity: 1, transform: 'scale(1)'}], fade);
        if (old) {
          old.setAttribute('aria-hidden','true');
          old.animate([{opacity: 1},{opacity: 0}], fade).onfinish = () => old.remove();
        }
      } else old?.remove();
    };
    toolbar.hidden = false;
    toolbar.addEventListener('click', e => {
      const button = e.target.closest('button');
      if (!button) return;
      const step = Number(button.dataset.step);
      choose(step ? requested + step : frames.indexOf(button), e.detail === 0);
    });
    toolbar.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const i = (requested + (e.key === 'ArrowRight' ? 1 : -1) + frames.length) % frames.length;
      frames[i].focus({preventScroll: true});
      choose(i, true);
    });
  }

  const day = document.querySelector('.day-layout');
  if (day) {
    const rows = [...day.querySelectorAll('li[data-photo]')];
    const figure = day.querySelector('.day-photo');
    let active = rows[0];
    const setScene = (row, animate) => {
      active = row;
      const {photo, alt} = row.dataset;
      const image = new Image();
      image.alt = alt;
      image.src = photo;
      image.decode().then(() => {
        if (active !== row) return;
        figure.querySelector('img').replaceWith(image);
        const [time, label] = figure.querySelectorAll('figcaption span');
        time.textContent = row.querySelector('time').textContent;
        label.textContent = row.querySelector('button').textContent;
        if (animate && !reduced.matches) image.animate(
          [{opacity: .55, transform: 'scale(1.045)'},{opacity: 1, transform: 'scale(1)'}],
          {duration: 620, easing: 'cubic-bezier(.2,.75,.22,1)'}
        );
      }).catch(() => { if (active === row) figure.hidden = true; });
      figure.hidden = false;
    };
    const mode = day.querySelector('.day-mode');
    const showRow = (row, open) => {
      row.classList.toggle('day-open', open);
      row.querySelector('button').setAttribute('aria-expanded', String(open));
    };
    const syncMode = () => {
      const all = rows.every(row => row.classList.contains('day-open'));
      mode.setAttribute('aria-expanded', String(all));
      mode.querySelector('span').textContent = all ? 'Collapse the schedule' : 'Show the full schedule';
    };
    rows.forEach((row, i) => {
      const title = row.querySelector('h3');
      const detail = row.querySelector('p');
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = title.lastChild.textContent.trim();
      detail.id = 'day-part-' + i;
      button.setAttribute('aria-controls', detail.id);
      button.setAttribute('aria-label', row.querySelector('time').textContent + ' ' + button.textContent);
      title.replaceChildren(button);
      showRow(row, true);
      button.addEventListener('click', e => {
        const expand = button.getAttribute('aria-expanded') !== 'true';
        showRow(row, expand);
        if (expand) setScene(row, e.detail > 0);
        syncMode();
      });
      row.addEventListener('pointerenter', e => {
        if (e.pointerType === 'mouse' && active !== row) setScene(row, true);
      });
      row.addEventListener('focusin', () => { if (active !== row) setScene(row, false); });
    });
    mode.hidden = false;
    mode.setAttribute('aria-controls', rows.map(row => row.querySelector('p').id).join(' '));
    syncMode();
    mode.addEventListener('click', () => {
      const expand = mode.getAttribute('aria-expanded') !== 'true';
      rows.forEach(row => showRow(row, expand || row === active));
      syncMode();
    });
    day.classList.add('day-live');
  }

  const audience = document.querySelector('.audience');
  if (audience) {
    const portrait = audience.querySelector('figure');
    const original = portrait.firstElementChild;
    const images = ['/media/cape-city-1024.webp', original.src, '/media/villa.webp'];
    const alts = ['A team workshop in Cape Town', original.alt, 'A villa set among trees'];
    let wanted;
    const swap = i => {
      wanted = i;
      if (portrait.firstElementChild.src.endsWith(images[i])) return;
      const image = new Image();
      image.src = images[i];
      image.alt = alts[i];
      image.decode().then(() => {
        if (wanted !== i) return;
        portrait.replaceChildren(image);
        if (!reduced.matches) image.animate([{opacity:.6,transform:'scale(1.05)'},{opacity:1,transform:'scale(1)'}],{duration:550,easing:'ease-out'});
      }).catch(() => { /* Keep the current portrait if a preview is unavailable. */ });
    };
    const rows = audience.querySelector('.rows');
    rows.querySelectorAll('a').forEach((link, i) => {
      link.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') swap(i); });
      link.addEventListener('focus', () => { if (matchMedia('(min-width: 851px)').matches) swap(i); });
    });
    rows.addEventListener('pointerleave', () => swap(1));
    rows.addEventListener('focusout', e => { if (!rows.contains(e.relatedTarget)) swap(1); });
  }

  // The content is in place before motion starts and remains readable without script.
  if ('IntersectionObserver' in window && !reduced.matches) {
    const observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (reduced.matches || target.matches(':focus-within')) continue;
        const photo = target.matches('figure');
        target.animate(
          photo ? [{transform:'scale(.978)',opacity:.68},{transform:'none',opacity:1}]
                : [{transform:'translateY(10px)',opacity:.7},{transform:'none',opacity:1}],
          {duration:photo ? 820 : 500,easing:'cubic-bezier(.17,.75,.23,1)'}
        );
      }
    }, {rootMargin:'0px 0px -4% 0px', threshold:.04});
    document.querySelectorAll('main section:not(.hero):not(.mast) > figure, .network-photo figure, .note-spread figure, .day-photo, .assurances > div, .field-columns > div:first-child, .network-marks, .people figure, .decision-brief h2, .work-note h2').forEach(node => observer.observe(node));
  }
})();
