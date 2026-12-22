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
