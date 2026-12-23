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

  const week = document.getElementById('sample-week');
  if (week) {
    const showWeek = () => {
      if (location.hash === '#sample-week') week.open = true;
    };
    window.addEventListener('hashchange', showWeek);
    showWeek();
  }

  const hero = document.querySelector('.showcase');
  if (hero) {
    const controls = hero.querySelector('.cape-scenes');
    const slides = [...hero.querySelectorAll('.showcase-slide')];
    const steps = [...controls.querySelectorAll('.scene-steps button')];
    const rotation = controls.querySelector('.rotation');
    const status = controls.querySelector('[role="status"]');
    const duration = 10500;
    let index = 0;
    let paused = false;
    let hovering = false;
    let resumed = false;
    let visible = true;
    let progress;
    let revision = 0;

    function blocked() {
      const reading = hovering || hero.matches(':focus-within');
      return paused || (!resumed && reading) || reduced.matches || document.hidden || !visible ||
        document.documentElement.classList.contains('drawer-visible') ||
        !!document.querySelector('#retreat-concierge[open]');
    }

    // The progress line is the clock. Pausing preserves the time left on the current slide.
    function sync() {
      const hold = blocked();
      hero.toggleAttribute('data-paused', hold);
      hero.dispatchEvent(new Event('scenechange'));
      rotation.hidden = reduced.matches;
      if (reduced.matches) {
        progress?.cancel();
        progress = undefined;
        return;
      }
      if (!progress) {
        progress = steps[index].querySelector('.step-track span').animate(
          [{transform: 'scaleX(0)'}, {transform: 'scaleX(1)'}],
          {duration, fill: 'both'},
        );
        progress.onfinish = () => {
          if (!blocked()) show(index + 1, false);
        };
      }
      if (hold && progress.playState !== 'paused') progress.pause();
      else if (!hold && progress.playState !== 'running') progress.play();
    }

    // Leave the first paint to the cover. A manual selection can bring loading forward.
    const prepare = () => hero.setAttribute('data-ready', '');
    setTimeout(prepare, 2100);

    async function show(next, manual, moveFocus = false) {
      prepare();
      const request = ++revision;
      const direction = next < index ? -1 : 1;
      for (let tried = 0; tried < slides.length; tried++, next += direction) {
        next = (next + slides.length) % slides.length;
        if (next === index) break;
        const image = slides[next].querySelector('img');
        try {
          // Forced colours hide the pictures, so a lazy image may never load.
          if (!matchMedia('(forced-colors: active)').matches) {
            // A selected panel can still be outside the browser's lazy-load threshold.
            image.loading = 'eager';
            await image.decode();
          }
        } catch {
          if (request !== revision) return;
          // A failed photograph must never strand the Previous and Next controls.
          if (manual) status.textContent = 'Photo unavailable. Advancing to the next service.';
          continue;
        }
        if (request !== revision || (!manual && blocked())) return;
        // Hold the outgoing crop in place during the crossfade.
        hero.querySelector('[data-leaving]')?.removeAttribute('data-leaving');
        slides[index].setAttribute('data-leaving', '');
        index = next;
        slides.forEach((panel, i) => {
          const active = i === index;
          panel.toggleAttribute('data-active', active);
          if (i === 0) {
            // Retain the one page heading for assistive technology throughout the cycle.
            panel.querySelectorAll('picture, .intro > :not(h1)').forEach(el => {
              el.toggleAttribute('inert', !active);
            });
          } else {
            panel.toggleAttribute('inert', !active);
            if (active) panel.removeAttribute('aria-hidden');
            else panel.setAttribute('aria-hidden', 'true');
          }
          steps[i].setAttribute('aria-pressed', String(active));
        });
        if (manual) status.textContent = slides[index].getAttribute('aria-label') + '. ' +
          slides[index].querySelector('.display').textContent;
        break;
      }
      if (moveFocus) steps[index].focus({preventScroll: true});
      progress?.cancel();
      progress = undefined;
      sync();
    }

    hero.addEventListener('transitionend', e => {
      if (e.propertyName === 'opacity' && e.target.matches('.scene-photo')) {
        e.target.closest('[data-leaving]')?.removeAttribute('data-leaving');
      }
    });
    controls.hidden = false;
    // The same control governs the moving first scene and the four-panel clock.
    startHeroFilm(hero, rotation);
    controls.addEventListener('click', e => {
      const button = e.target.closest('button');
      if (!button) return;
      if (button === rotation) {
        paused = !paused;
        // A deliberate Resume takes priority over the button's own hover/focus hold.
        resumed = !paused;
        rotation.toggleAttribute('data-stopped', paused);
        rotation.setAttribute('aria-label', paused ? 'Resume film and automatic slides' : 'Pause film and automatic slides');
        status.textContent = paused ? 'Automatic slides paused.' : 'Automatic slides resumed.';
        sync();
        return;
      }
      show(button.hasAttribute('data-step') ? index + Number(button.dataset.step) : steps.indexOf(button), true);
    });
    controls.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      show(index + (e.key === 'ArrowRight' ? 1 : -1), true, true);
    });
    hero.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch' || !e.target.closest('.intro, .cape-scenes, .showcase-proof')) return;
      hovering = true;
      resumed = false;
      sync();
    });
    hero.addEventListener('pointerleave', e => {
      if (e.pointerType === 'touch') return;
      hovering = false;
      sync();
    });
    hero.addEventListener('focusin', () => {
      resumed = false;
      sync();
    });
    hero.addEventListener('pointerover', e => {
      if (e.pointerType !== 'touch') hovering = Boolean(e.target.closest('.actions, .cape-scenes, .showcase-proof'));
      if (!resumed) sync();
      if (resumed && e.pointerType !== 'touch' && !rotation.contains(e.target)) {
        resumed = false;
        sync();
      }
    });
    hero.addEventListener('focusout', () => queueMicrotask(sync));
    reduced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('pageshow', sync);
    const overlays = new MutationObserver(sync);
    overlays.observe(document.documentElement, {attributes:true, attributeFilter:['class']});
    const chat = document.getElementById('retreat-concierge');
    if (chat) overlays.observe(chat, {attributes:true, attributeFilter:['open']});
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      }).observe(hero);
    }
    sync();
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
