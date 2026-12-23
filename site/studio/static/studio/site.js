function setupNavigation(nav) {
  const desktop = window.matchMedia("(min-width:1081px)");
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
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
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
  const budget = document.querySelector("[data-comparison]");
  if (budget) {
    const counts = [...budget.querySelectorAll(".headcounts input")];
    const quotes = [...budget.querySelectorAll(".offers fieldset")];
    const results = budget.querySelector(".totals");
    const format = new Intl.NumberFormat("en-ZA", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    function calculate() {
      const entries = [];
      const valid = (input) =>
        input.validity.valid && Number.isFinite(input.valueAsNumber);
      for (const [index, quote] of quotes.entries()) {
        const fields = [...quote.querySelectorAll("input")];
        if (!fields.every(valid)) continue;
        const [fixed, rate, separate] = fields.map((input) =>
          Math.round(input.valueAsNumber * 100),
        );
        for (const count of counts) {
          if (!valid(count)) continue;
          const people = count.valueAsNumber;
          const total = (fixed + separate + rate * people) / 100;
          const row = document.createElement("p");
          row.textContent =
            "Quote " +
            (index === 0 ? "A" : "B") +
            " · " +
            people +
            (people === 1 ? " guest" : " guests") +
            " · Total " +
            format.format(total) +
            " · Per guest " +
            format.format(total / people);
          entries.push(row);
        }
      }
      if (budget.querySelector("input:invalid")) {
        const hint = document.createElement("p");
        hint.textContent =
          "Use whole guest counts from 1 to 10,000 and non-negative amounts with up to two decimal places. Check the highlighted fields.";
        entries.push(hint);
      }
      results.replaceChildren(...entries);
    }
    budget.addEventListener("input", calculate);
    window.addEventListener("pageshow", calculate);
    calculate();
  }
  // Use text nodes for paper copies so long notes cannot be clipped by a text box.
  const localNotes = document.querySelectorAll(".print-guide textarea");
  window.addEventListener("beforeprint", () => {
    for (const field of localNotes) {
      if (
        !field.value ||
        field.nextElementSibling?.classList.contains("paper-value")
      )
        continue;
      const value = document.createElement("span");
      value.className = "paper-value";
      value.textContent = field.value;
      field.after(value);
    }
  });
  window.addEventListener("afterprint", () => {
    for (const el of document.querySelectorAll(".paper-value")) el.remove();
  });
  // Only the numbers of checked options travel between pages. The contact
  // page maps them to authored requests. Do not echo text from the URL.
  const panel = document.querySelector("[data-choice-page]");
  if (panel) {
    const checks = Array.from(panel.querySelectorAll("input[type=checkbox]"));
    const cta = panel.querySelector(".priority-next a");
    const base = new URL(cta.href);
    const idle = cta.querySelector("span").textContent;
    const source = panel.dataset.choicePage;
    const selected = () =>
      checks
        .filter((c) => c.checked)
        .map((c) => c.value)
        .join("");
    function update() {
      const codes = selected();
      const url = new URL(base);
      if (codes && source !== "contact") url.searchParams.set("items", codes);
      cta.href = url.pathname + url.search + url.hash;
      cta.querySelector("span").textContent = codes
        ? "Add to my brief"
        : idle;
      panel.querySelector(".priority-status").textContent = codes.length
        ? codes.length +
          (codes.length === 1 ? " priority selected" : " priorities selected")
        : "";
    }
    for (const input of checks) input.hidden = false;
    panel.querySelector(".priority-help").hidden = false;
    panel.classList.add("is-interactive");
    panel.addEventListener("change", update);
    window.addEventListener("pageshow", update);
    update();
    if (source === "contact")
      cta.addEventListener("click", (event) => {
        const codes = selected();
        if (
          !codes ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        )
          return;
        event.preventDefault();
        seedGoals("contact", codes, true);
      });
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
  function seedGoals(id, codes, local = false) {
    if (!id || !codes || !/^(?:1|2|3|12|13|23|123)$/.test(codes)) return;
    const target = field("goals");
    const data = JSON.parse(target.dataset.options);
    if (!Object.hasOwn(data, id) || !Array.isArray(data[id])) return;
    const selected = Array.from(codes, (n) => data[id][Number(n) - 1]);
    const prior = target.value.trim();
    const text = [prior, ...selected.filter((item) => !prior.includes(item))]
      .filter(Boolean)
      .join("\n");
    target.closest("label").hidden = false;
    if (text.length <= target.maxLength) target.value = text;
    else
      target.setCustomValidity(
        "Please shorten your priorities to add more, or keep the current ones.",
      );
    if (local) {
      invalidate();
      target.focus();
      target.scrollIntoView({ block: "center" });
      if (!target.validity.valid) {
        target.reportValidity();
        target.setCustomValidity("");
      }
    }
  }
  seedGoals(params.get("from"), params.get("items"));
  const suggested = params.get("audience");
  if (
    suggested &&
    [...audience.options].some((option) => option.value === suggested)
  ) {
    audience.value = suggested;
  }
  // Deep links select fixed prompts. No text or guest details come from the URL.
  const plan = params.get("plan");
  if (plan === "series" && audience.value === "agencies") {
    field("frequency").value = "Several departures";
  }
  if (plan === "access" && params.get("from") === "locations" && !field("goals").value) {
    field("goals").value = "Please compare step-free access from the vehicle to the meeting room and toilet. Flag any unconfirmed parts of the route.\nFirst venue link (optional):\nSecond venue link (optional):";
    field("goals").closest("label").hidden = false;
  }
  const locationPrompts = {
    coast: "I’m considering a villa in Camps Bay or on the Atlantic Seaboard. Can we check access and a sheltered alternative?",
    valley: "I’m considering a retreat in Constantia. Could we compare garden privacy and an indoor option?",
    winelands: "I’m planning a day in the Cape Winelands. Can we check estate access and the return transfer?",
    city: "I’m planning a City Bowl or Waterfront offsite. Can we check meeting space and pickup points?",
  };
  const origin = params.get("from");
  // Each project enquiry is routed to the same Cape Town brief.
  // Only fixed service options and editable prompts can be preselected.
  if (origin === "about" && !field("goals").value) {
    const projects = {
      event: ["People and staffing", "Please help plan event coordination in Cape Town, including venue access, setup and the on-site lead."],
      menu: ["Chefs and catering", "Please help plan a chef-led menu around our session times and venue kitchen."],
      itinerary: ["Programme design", "Please help plan the timing and transfers for a wedding weekend or a group tour in Cape Town."],
      catering: ["Chefs and catering", "Please help plan catering, service staff, deliveries and the kitchen handover."],
    };
    if (Object.hasOwn(projects, plan)) {
      const [service, prompt] = projects[plan];
      const choice = Array.from(form.querySelectorAll('[name="services"]')).find(item => item.value === service);
      if (choice) {
        field("scope").value = "selected";
        choice.checked = true;
      }
      field("goals").value = prompt;
      field("goals").closest("label").hidden = false;
    }
  }
  if (Object.hasOwn(locationPrompts, origin) && !field("goals").value) {
    field("goals").value = locationPrompts[origin];
    field("goals").closest("label").hidden = false;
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
      : tasks.join(", ") ||
        (field("goals").value.trim()
          ? "As described in my priorities"
          : "Still to decide");
    return (
      "Already arranged: " +
      (ready.join(", ") || "Open for discussion") +
      ".\nSupport needed: " +
      request +
      "."
    );
  }
  const guidance = {
    private:
      "Share your group size and dates, any existing villa booking and the meals, movement or transfers you’d like. We can discuss house rules, alternatives and who pays each supplier.",
    agencies:
      "Tell us which bookings your agency holds, whose name guests should see and when you need the trade proposal. Leave passenger lists out of this brief.",
    villas:
      "Start with the proposed use, day and overnight numbers, and the owner’s access rules. We can discuss staffing and who will invoice the guest.",
    hosts:
      "Tell us which sessions you lead and which tasks you need covered while you teach. Include any venue commitment or minimum group decision date.",
    corporate:
      "Include the decision your offsite needs to reach, who is attending and any finance approval deadline. Flag confidential sessions without naming attendees.",
  };
  const hint = document.getElementById("buyer-guidance");
  function invalidate() {
    const summary = document.querySelector("#brief-summary");
    const current = scopeSummary();
    if (summary.textContent !== current) summary.textContent = current;
    review.hidden = true;
    message.textContent = "";
    copyStatus.textContent = "";
    open.removeAttribute("href");
    const agency = audience.value === "agencies";
    const series = agency && ["Several departures", "Seasonal programme"].includes(field("frequency").value);
    const prompt = series
      ? "List each date or window and guest count. The draft will ask for the status, quote expiry, lead and backup for each departure. Leave out passenger names."
      : Object.hasOwn(guidance, audience.value)
      ? guidance[audience.value]
      : "";
    if (hint.textContent !== prompt) hint.textContent = prompt;
    hint.hidden = !prompt;
    const villa = audience.value === "villas";
    document.getElementById("villa-details").hidden = !villa;
    field("propertyCount").disabled = !villa;
    field("dayLimit").disabled = !villa;
    field("nightLimit").disabled = !villa;
    field("propertyListing").disabled = !villa;
    document.getElementById("agency-details").hidden = !agency;
    field("frequency").disabled = !agency;
    field("agency").disabled = !agency;
    field("company").disabled = agency;
    field("company").closest("label").hidden = agency;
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
      agency: "Agency",
      frequency: "Departures",
      propertyCount: "Properties",
      dayLimit: "Daytime limit including staff",
      nightLimit: "Overnight limit",
      propertyListing: "Villa listing",
      email: "Email",
      phone: "Phone",
      guests: "Group size",
      dates: "Dates",
      brand: "Guest communications",
      budget: "Budget",
      goals: "Priorities",
      notes: "Notes",
    }))
      add(label, values.get(key));
    if (values.get("audience") === "agencies" &&
        ["Several departures", "Seasonal programme"].includes(values.get("frequency"))) {
      lines.push("Please show supplier holds, rate validity, release dates, proposed lead and backup for each departure.");
    }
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

// Open the linked service before scrolling, including direct and history visits.
function openServiceAnchor() {
  if (!["#transport", "#experiences"].includes(location.hash)) return;
  const section = document.getElementById(location.hash.slice(1));
  if (!section?.matches(".directory details")) return;
  section.open = true;
  section.scrollIntoView({ block: "start", behavior: "instant" });
}
openServiceAnchor();
window.addEventListener("hashchange", openServiceAnchor);

(() => {
  const film = document.querySelector(".rc-commercial");
  if (film) {
    const control = film.querySelector(".rc-motion");
    control.addEventListener("click", () => {
      control.setAttribute(
        "aria-pressed",
        String(control.getAttribute("aria-pressed") !== "true"),
      );
    });
    film.classList.add("rc-film");
    if (film.matches(".hero, .rc-services")) startHeroFilm(film, control);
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
  const enquiryContext = {
    "/locations/camps-bay-atlantic-seaboard/":
      "We’re considering Camps Bay or the Atlantic Seaboard.",
    "/locations/constantia/": "We’re looking at a retreat in Constantia.",
    "/locations/cape-winelands/":
      "We’re interested in a Cape Winelands retreat.",
    "/locations/city-bowl-waterfront/":
      "We’re considering the City Bowl or Waterfront.",
    "/guides/private-chef-in-villa-wellness-cape-town/":
      "I’d like to include private chef service.",
    "/guides/corporate-retreat-cost-cape-town/":
      "I’d like help comparing costs.",
    "/guides/cape-town-retreat-venues-vs-villas/":
      "I’d like help choosing between a venue and a villa.",
    "/guides/cape-town-offsite-itinerary/":
      "I’d like help with an offsite itinerary.",
    "/guides/small-group-indoor-team-building-cape-town/":
      "I’m interested in indoor workshops.",
    "/guides/villa-retreat-compliance-checklist-cape-town/":
      "I’d like to discuss villa readiness.",
  }[location.pathname];
  const drafts = new Map();
  let current;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const invitationKey = "rp-concierge-invited";
  let invite = !reduce.matches && Boolean(film) && !document.querySelector(".cape-scenes");
  try {
    if (sessionStorage.getItem(invitationKey)) invite = false;
  } catch {
    invite = false;
  }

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

  // Keep the round launcher clear of navigation and actions. The drawer always wins.
  launch.hidden = false;
  const protectedItems = [
    ...document.querySelectorAll(
      "header,main a,main button,main summary,main input,main select,main textarea,main h1,main h2,main h3,main p,main dd,main dt,main th,main td,main figcaption,main label,main address,.lead,.display,footer a,footer p,footer [data-address],footer [data-cape-clock],footer h2,footer h3,footer small",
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

  let scheduled = false;
  function layout() {
    scheduled = false;
    if (dialog.open) return;
    const focused = document.activeElement;
    if (focused === launch) return;
    const rect = launch.getBoundingClientRect();
    const top = rect.top + Number(launch.dataset.lift || 0);
    const obstacles = Array.from(visible, (item) =>
      item.getBoundingClientRect(),
    ).filter(
      (r) =>
        r.width &&
        r.height &&
        r.right > rect.left - 8 &&
        r.left < rect.right + 8,
    );
    // Move above a control in the first view. Keep the button steady while reading.
    const offsets = [0];
    if (!scrollY) {
      for (const r of obstacles) {
        const space = Math.ceil(top + rect.height - r.top + 12);
        if (space > 0 && space < innerHeight * 0.46) offsets.push(space);
      }
      offsets.sort((a, b) => a - b);
    }
    const lift = offsets.find(
      (n) =>
        top - n > 72 &&
        obstacles.every(
          (r) => r.bottom < top - n - 11 || r.top > top - n + rect.height + 11,
        ),
    );
    if (lift !== undefined && lift !== Number(launch.dataset.lift || 0)) {
      launch.dataset.lift = String(lift);
      launch.style.setProperty("--lift", lift + "px");
    }
    const editing = focused?.closest("form input,form textarea,form select");
    launch.toggleAttribute("data-away", Boolean(editing) || lift === undefined);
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
      setTimeout(() => launch.removeAttribute("data-inviting"), 2900);
    }, 3200);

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
    launch.removeAttribute("data-inviting");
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
      launch.removeAttribute("data-inviting");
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
      "Hello Retreat Partners Cape Town, " +
        introductions[topic] +
        (enquiryContext ? " " + enquiryContext : "");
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

// The responsive picture is always present and paints before any movie request.
function startHeroFilm(hero, control) {
  const service = hero.matches(".rc-services");
  const showcase = hero.matches(".showcase");
  const frame = service ? hero.querySelector("figure") : showcase ? hero.querySelector(".scene-photo") : hero;
  const forced = matchMedia("(forced-colors: active)");
  const portrait = matchMedia("(max-aspect-ratio: 4/5)");
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const savings = matchMedia("(prefers-reduced-data: reduce)");
  const connection = navigator.connection;
  const movie = document.createElement("video");
  movie.muted = true;
  movie.defaultMuted = true;
  movie.playsInline = true;
  movie.loop = true;
  movie.disablePictureInPicture = true;
  movie.setAttribute("aria-hidden", "true");
  movie.preload = "auto";
  movie.className = "terrace-film";
  let warm = false,
    visible = false,
    failed = false;
  const allowed = () =>
    motion.matches && !forced.matches &&
    !savings.matches &&
    !connection?.saveData &&
    !/2g|3g/.test(connection?.effectiveType || "");
  function sync() {
    const use = allowed() && !failed;
    hero.classList.toggle("still", !use);
    const stopped =
      (showcase && (!frame.parentElement.hasAttribute("data-active") || hero.hasAttribute("data-paused"))) ||
      control.getAttribute("aria-pressed") === "true" ||
      document.hidden ||
      hero.hasAttribute("data-area") ||
      !visible ||
      document.querySelector("html.drawer-visible,#retreat-concierge[open]");
    if (!use || stopped) {
      movie.autoplay = false;
      movie.pause();
      if (!use) {
        hero.classList.remove("has-film");
        movie.classList.remove("is-playing");
        if (movie.hasAttribute("src")) {
          movie.removeAttribute("src");
          movie.load();
          movie.remove();
        }
      }
      return;
    }
    if (!warm || !movie.paused) return;
    if (!movie.hasAttribute("src")) {
      frame.querySelector(service ? "img" : "picture").after(movie);
      movie.poster = frame.querySelector("img").currentSrc;
      movie.autoplay = true;
      movie.src = service
        ? portrait.matches
          ? "/media/terrace-mobile.mp4"
          : "/media/cape-terrace-loop.mp4"
        : portrait.matches
          ? "/media/reveal-mobile.mp4"
          : "/media/reveal-desktop.mp4";
    }
    movie.play().catch((e) => {
      if (e.name !== "AbortError") fail();
    });
  }
  function fail() {
    failed = true;
    sync();
  }
  movie.addEventListener("error", fail);
  movie.addEventListener("playing", () => {
    if (!movie.paused && allowed()) {
      movie.classList.add("is-playing");
      hero.classList.add("has-film");
    }
  });
  if (!("IntersectionObserver" in window) || !movie.canPlayType("video/mp4")) {
    hero.classList.add("still");
    return;
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(hero);
  new MutationObserver(sync).observe(
    document.getElementById("retreat-concierge"),
    { attributes: true, attributeFilter: ["open"] },
  );
  new MutationObserver(sync).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  portrait.addEventListener("change", () => {
    failed = false;
    movie.pause();
    hero.classList.remove("has-film");
    movie.classList.remove("is-playing");
    movie.removeAttribute("src");
    movie.load();
    sync();
  });
  for (const item of [motion, savings, connection, forced])
    item?.addEventListener?.("change", sync);
  hero.addEventListener("scenechange", sync);
  control.addEventListener("click", sync);
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("pagehide", () => movie.pause());
  window.addEventListener("pageshow", sync);
  // Give the priority poster the first paint, without holding playback for the rest of the page.
  frame
    .querySelector("img")
    .decode()
    .catch(() => {})
    .then(() => {
      requestAnimationFrame(() => {
        warm = true;
        sync();
      });
    });
}
