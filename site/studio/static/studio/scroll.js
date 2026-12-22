(() => {
  let current;
  function enterPage() {
    current = location.href;
    // Leave fragment scrolling and its history restoration to the browser.
    history.scrollRestoration = location.hash ? "auto" : "manual";
    if (!location.hash) window.scrollTo({ left: 0, top: 0, behavior: "instant" });
  }
  function routeChanged() {
    if (location.href !== current) enterPage();
  }

  enterPage();
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) enterPage();
  });
  window.addEventListener("popstate", routeChanged);
  window.addEventListener("hashchange", routeChanged);
  window.navigation?.addEventListener("currententrychange", routeChanged);

  // History API writes do not emit popstate, or reliably emit currententrychange.
  for (const name of ["pushState", "replaceState"]) {
    const write = history[name];
    history[name] = function (...args) {
      const result = write.apply(this, args);
      routeChanged();
      return result;
    };
  }
})();
