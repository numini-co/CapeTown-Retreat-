function setupNavigation(nav) {
  const desktop = window.matchMedia("(min-width:1081px)");
  const reduce = window.matchMedia("(prefers-reduced-motion:reduce)");
  const controls = new AbortController();
  const config = { signal: controls.signal };
  const mobile = nav.querySelector(".mobile-links");
  const layer = nav.querySelector(".handset");
  const toggle = mobile.querySelector("summary");
  const neighbors = Array.from(
    document.querySelectorAll(
      "body > main, body > footer, .skip, .bar > .brand, .bar > .button",
    ),
  );
  const saved = new Set();
  let locked = false;
  function sync() {
    const shown = mobile.open && !desktop.matches;
    if (locked === shown) return;
    locked = shown;
    document.documentElement.classList.toggle("drawer-visible", shown);
    if (shown) {
      layer.setAttribute("role", "dialog");
      layer.setAttribute("aria-modal", "true");
      layer.setAttribute("aria-label", "Cape Town navigation");
      toggle.setAttribute("aria-label", "Close navigation");
      for (const n of neighbors)
        if (!n.inert) {
          saved.add(n);
          n.inert = true;
        }
      mobile.querySelector(".menu").scrollTop = 0;
      toggle.focus({ preventScroll: true });
    } else {
      layer.removeAttribute("role");
      layer.removeAttribute("aria-modal");
      layer.removeAttribute("aria-label");
      toggle.setAttribute("aria-label", "Navigation menu");
      for (const n of saved) n.inert = false;
      saved.clear();
      for (const nested of mobile.querySelectorAll("details"))
        nested.open = false;
    }
  }
  const close = (restore = false) => {
    for (const panel of nav.querySelectorAll("details[open]"))
      panel.open = false;
    sync();
    if (restore) toggle.focus({ preventScroll: true });
  };
  mobile.addEventListener("toggle", sync, config);
  const outside = (e) => {
    if (!(e.target instanceof Node)) return;
    if (mobile.open && !mobile.contains(e.target)) {
      if (e.type === "pointerdown") e.preventDefault();
      if (e.type === "focusin") toggle.focus({ preventScroll: true });
      return;
    }
    for (const panel of nav.querySelectorAll(".buyers[open]"))
      if (!panel.contains(e.target)) panel.open = false;
  };
  document.addEventListener("pointerdown", outside, config);
  document.addEventListener(
    "click",
    (e) => {
      if (
        mobile.open &&
        e.target instanceof Node &&
        !mobile.contains(e.target)
      ) {
        e.preventDefault();
        close(true);
      }
    },
    config,
  );
  document.addEventListener("focusin", outside, config);
  nav.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Tab" && mobile.open) {
        const focusable = Array.from(
          mobile.querySelectorAll("summary,a[href],button"),
        ).filter((n) =>
          n.checkVisibility
            ? n.checkVisibility()
            : n.getClientRects().length > 0,
        );
        const first = focusable[0],
          last = focusable.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
      if (e.key !== "Escape" || !(e.target instanceof Element)) return;
      const panel = e.target.closest("details[open]");
      if (!panel) return;
      e.preventDefault();
      panel.open = false;
      sync();
      panel.querySelector("summary")?.focus({ preventScroll: true });
    },
    config,
  );
  desktop.addEventListener("change", () => close(), config);
  window.addEventListener("pagehide", () => close(), config);
  document.addEventListener(
    "click",
    (e) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.shiftKey ||
        !(e.target instanceof Element)
      )
        return;
      const a = e.target.closest("a[href]");
      if (!a || a.hasAttribute("download")) return;
      if (nav.contains(a)) close(mobile.open);
      if (
        a.target ||
        a.origin !== location.origin ||
        a.pathname !== location.pathname ||
        a.search !== location.search ||
        a.hash
      )
        return;
      e.preventDefault();
      if (location.hash) history.replaceState(history.state, "", a.href);
      document
        .querySelector("header .bar > .brand")
        ?.focus({ preventScroll: true });
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: reduce.matches ? "instant" : "smooth",
      });
    },
    config,
  );
  return () => {
    controls.abort();
    close();
  };
}
/* Self-hosted progressive enhancement. No telemetry, form endpoint or persistence. */
(() => {
  setupNavigation(document.querySelector('nav[aria-label="Primary"]'));
  const printSheet = document.querySelector("#print-sheet");
  if (printSheet) {
    printSheet.hidden = false;
    printSheet.addEventListener("click", () => window.print());
  }
  const form = document.querySelector("#brief");
  if (!form) return;
  const field = (name) => form.elements.namedItem(name);
  const first = form.querySelector("fieldset");
  const review = document.querySelector("#draft");
  const message = document.querySelector("#message");
  const copyStatus = document.querySelector("#copied");
  const open = document.querySelector("#open-chat");
  const source = document.querySelector("#direct-chat").href;
  const audience = field("audience");
  const params = new URLSearchParams(location.search);
  const suggested = params.get("audience");
  if (
    suggested &&
    [...audience.options].some((option) => option.value === suggested)
  ) {
    audience.value = suggested;
  }
  if (params.get("from") === "chef") {
    form.querySelector('input[value="Chefs and catering"]').checked = true;
  }
  function scopeSummary() {
    const selection = document.querySelector("#selection");
    selection.hidden = selection.disabled = field("scope").value !== "selected";
    const ready = Array.from(
      form.querySelectorAll("[name=ready]:checked"),
      (n) => n.value,
    );
    const tasks = Array.from(
      form.querySelectorAll("[name=services]:checked"),
      (n) => n.value,
    );
    const request = selection.hidden
      ? field("scope").selectedOptions[0].textContent
      : tasks.join(", ") || "Still to decide";
    return (
      "Already arranged: " +
      (ready.join(", ") || "Open for discussion") +
      ".\nSupport needed: " +
      request +
      "."
    );
  }
  function invalidate() {
    const summary = document.querySelector("#brief-summary");
    const current = scopeSummary();
    if (summary.textContent !== current) summary.textContent = current;
    review.hidden = true;
    message.textContent = "";
    copyStatus.textContent = "";
    open.removeAttribute("href");
    const agency = audience.value === "agencies";
    field("brand").disabled = !agency;
    field("brand").closest("label").hidden = !agency;
  }
  form.addEventListener("input", invalidate);
  form.addEventListener("change", invalidate);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    const lines = [
      "Hello Retreat Partners Cape Town, I’d like to discuss a group retreat.",
    ];
    const add = (label, value) => {
      const text = (value || "").trim();
      if (text) lines.push(label + ": " + text);
    };
    add("Planning for", audience.selectedOptions[0].textContent);
    for (const [key, label] of Object.entries({
      name: "Contact",
      company: "Company",
      email: "Email",
      phone: "Phone",
      guests: "Group size",
      dates: "Dates",
      brand: "Guest communications",
      budget: "Budget",
      notes: "Notes",
    }))
      add(label, values.get(key));
    lines.push(scopeSummary());
    message.textContent = lines.join("\n");
    const url = new URL(source);
    url.searchParams.set("text", message.textContent);
    const long = url.href.length > 2000;
    open.href = long ? source : url.href;
    document.querySelector("#long-message").hidden = !long;
    review.hidden = false;
    document.querySelector("#review-title").focus();
  });
  document.querySelector("#copy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(message.textContent);
      copyStatus.textContent = "Brief copied.";
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(message);
      selection.removeAllRanges();
      selection.addRange(range);
      copyStatus.textContent =
        "Select Copy on your device, or press Ctrl+C or Command+C.";
    }
  });
  document.querySelector("#edit").addEventListener("click", () => {
    invalidate();
    audience.focus();
  });
  invalidate();
  first.disabled = false;
  first.hidden = false;
})();

(() => {
  const film = document.querySelector(".hero, .rc-commercial");
  if (film) {
    const control = film.querySelector(".rc-motion");
    control.addEventListener("click", () => {
      control.setAttribute(
        "aria-pressed",
        String(control.getAttribute("aria-pressed") !== "true"),
      );
    });
    film.classList.add("rc-film");
  }
  const launch = document.getElementById("retreat-chat");
  const dialog = document.getElementById("retreat-concierge");
  if (!dialog || !dialog.showModal) return;
  const choose = dialog.querySelector("#rc-choose");
  const write = dialog.querySelector("#rc-write");
  const close = dialog.querySelector(".rc-close");
  const back = dialog.querySelector(".rc-back");
  const message = dialog.querySelector("#rc-message");
  const send = dialog.querySelector(".rc-send");
  const error = dialog.querySelector("#rc-error");
  const viewport = dialog.querySelector(".rc-scroll");
  const introductions = {
    host: "I’m hosting a retreat and would like local support while I lead the programme. Can we discuss the arrangements?",
    company:
      "We’re planning a corporate retreat or team offsite. Could we discuss venues, meeting setup and the schedule?",
    agency:
      "I’m planning a group retreat for a travel client. Can we discuss white-label support and who will manage guest communication?",
    private:
      "I’m exploring a private group retreat in Cape Town. Could we discuss the dates, group size and what’s possible?",
    villa:
      "I’d like to discuss hosting a retreat at our property. Can we review guest services, supplier access and venue requirements?",
    other:
      "I have a question about planning a retreat in Cape Town. Could you help me with the details?",
  };
  const drafts = new Map();
  let current;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const compact = matchMedia("(max-width: 680px), (max-height: 520px)");
  const invitationKey = "rp-concierge-invited";
  let invite = compact.matches && !reduce.matches && Boolean(film);
  try {
    if (sessionStorage.getItem(invitationKey)) invite = false;
  } catch {
    invite = false;
  }
  let collapsed = false;
  function seen() {
    if (invite) {
      try {
        sessionStorage.setItem(invitationKey, "1");
      } catch {
        /* Private browsing. */
      }
      invite = false;
    }
  }

  // Shrink before covering reading or navigation controls. The drawer always wins.
  launch.hidden = false;
  const protectedItems = [
    ...document.querySelectorAll(
      "header,main a,main button,main summary,main input,main select,main textarea,main h1,.lead,.display,footer a",
    ),
  ];
  const visible = new Set(protectedItems);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      schedule();
    });
    for (const item of protectedItems) observer.observe(item);
  }
  const label = launch.querySelector(".rc-invite>span");
  const portrait = launch.querySelector(".rc-photo");
  let scheduled = false;
  function layout() {
    scheduled = false;
    if (dialog.open) return;
    const rect = portrait.getBoundingClientRect();
    const focused = document.activeElement;
    const right = launch.getBoundingClientRect().right;
    const compactLeft = right - rect.width - 10;
    const width = label.scrollWidth;
    let small =
      collapsed ||
      invite ||
      (compact.matches && window.scrollY > 36) ||
      compactLeft - width < 12;
    let away = Boolean(
      focused?.closest("form input,form textarea,form select"),
    );
    for (const item of visible) {
      const r = item.getBoundingClientRect();
      if (
        !r.width ||
        !r.height ||
        r.bottom < rect.top - 11 ||
        r.top > rect.bottom + 11
      )
        continue;
      if (r.right > compactLeft - width - 7) small = true;
      if (r.right > compactLeft - 7 && r.left < right + 7) away = true;
    }
    launch.toggleAttribute("data-away", away && focused !== launch);
    launch.toggleAttribute("data-small", small);
  }
  function schedule() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(layout);
    }
  }
  layout();
  document.fonts.ready.then(schedule);
  for (const type of ["scroll", "resize", "pageshow"])
    addEventListener(type, schedule, { passive: true });
  for (const type of ["focusin", "focusout", "toggle"])
    document.addEventListener(type, schedule, true);
  if (invite)
    setTimeout(() => {
      if (
        !invite ||
        dialog.open ||
        document.hidden ||
        scrollY > 36 ||
        launch.hasAttribute("data-away") ||
        document.querySelector("nav details[open]")
      )
        return;
      seen();
      if (!reduce.matches) launch.setAttribute("data-inviting", "");
      layout();
      setTimeout(() => launch.removeAttribute("data-inviting"), 400);
    }, 5200);

  function url() {
    const link = new URL("https://wa.me/" + dialog.dataset.digits);
    link.searchParams.set("text", message.value.trim());
    return link.href;
  }
  function validateDraft() {
    const invalid = !message.value.trim()
      ? "Enter your question to continue."
      : url().length > 2000
        ? "Please shorten the message for WhatsApp."
        : "";
    error.textContent = invalid;
    message.setAttribute("aria-invalid", String(Boolean(invalid)));
    send.disabled = Boolean(invalid);
    return !invalid;
  }
  function restoreChoices() {
    write.hidden = true;
    choose.hidden = false;
    viewport.scrollTop = 0;
  }
  launch.addEventListener("click", () => {
    seen();
    restoreChoices();
    document.documentElement.classList.add("rc-lock");
    dialog.showModal();
    launch.setAttribute("aria-expanded", "true");
    close.focus({ preventScroll: true });
    resizeForKeyboard();
  });
  launch.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      seen();
      collapsed = true;
      layout();
    }
  });
  function dismiss() {
    if (dialog.open) dialog.close();
  }
  close.addEventListener("click", dismiss);
  dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("rc-lock");
    launch.setAttribute("aria-expanded", "false");
    dialog.style.removeProperty("--rc-max");
    dialog.style.removeProperty("bottom");
    launch.focus({ preventScroll: true });
    schedule();
  });
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dismiss();
  });
  dialog.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const last = choose.hidden
      ? send.disabled
        ? message
        : send
      : choose.querySelector("button:last-child");
    if (e.shiftKey && document.activeElement === close) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      close.focus();
    }
  });
  choose.addEventListener("click", (e) => {
    const option = e.target.closest("button[data-topic]");
    if (!option) return;
    current = option;
    const topic = option.dataset.topic;
    dialog.querySelector("#rc-topic").textContent = option.textContent.trim();
    message.value =
      drafts.get(topic) ??
      "Hello Retreat Partners Cape Town, " + introductions[topic];
    validateDraft();
    choose.hidden = true;
    write.hidden = false;
    viewport.scrollTop = 0;
    back.focus({ preventScroll: true });
  });
  message.addEventListener("input", () => {
    drafts.set(current.dataset.topic, message.value);
    validateDraft();
  });
  back.addEventListener("click", () => {
    restoreChoices();
    current.focus();
  });
  send.addEventListener("click", () => {
    if (validateDraft()) window.open(url(), "_blank", "noopener,noreferrer");
  });
  // Keep the dialog in the visual viewport when an on-screen keyboard reduces it.
  function resizeForKeyboard() {
    const vv = window.visualViewport;
    if (!dialog.open || !vv || vv.scale !== 1) return;
    const occluded = window.innerHeight - vv.height;
    if (occluded > 80) {
      dialog.style.bottom = Math.max(0, occluded - vv.offsetTop) + 8 + "px";
      dialog.style.setProperty(
        "--rc-max",
        Math.max(100, vv.height - 16) + "px",
      );
    } else {
      dialog.style.removeProperty("--rc-max");
      dialog.style.removeProperty("bottom");
    }
  }
  window.visualViewport?.addEventListener("resize", resizeForKeyboard);
  window.visualViewport?.addEventListener("scroll", resizeForKeyboard);
  addEventListener("pagehide", dismiss);
})();
