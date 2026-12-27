(function () {
  var topBar = document.querySelector(".top-bar");
  if (!topBar) return;

  var scrollThreshold = 10;
  function updateHeaderScrolled() {
    topBar.classList.toggle("top-bar--scrolled", window.scrollY > scrollThreshold);
  }

  updateHeaderScrolled();
  window.addEventListener("scroll", updateHeaderScrolled, { passive: true });
  window.addEventListener("resize", updateHeaderScrolled);
  window.addEventListener("pageshow", function (ev) {
    if (ev.persisted) {
      updateHeaderScrolled();
    }
  });
  var toggle = document.getElementById("nav-toggle");
  var nav = document.getElementById("site-menu");
  var scrim = document.querySelector(".site-nav__scrim");

  if (!toggle || !nav) return;

  var mq = window.matchMedia("(min-width: 900px)");
  var open = false;

  function setOpen(v) {
    if (mq.matches) return;
    open = v;
    toggle.querySelector(".nav-bun__label").textContent = v ? "Close" : "Menu";
    nav.classList.toggle("site-nav--open", v);
    topBar.classList.toggle("top-bar--open", v);
    toggle.setAttribute("aria-expanded", String(v));
    toggle.setAttribute("aria-label", v ? "Close menu" : "Open menu");
    document.body.classList.toggle("nav-open", v);
    if (v) {
      var first = nav.querySelector(".site-nav__link");
      if (first) first.focus({ preventScroll: true });
    } else {
      toggle.focus({ preventScroll: true });
    }
  }

  function close() {
    if (open) setOpen(false);
  }

  toggle.addEventListener("click", function () {
    setOpen(!open);
  });

  nav.querySelectorAll("a[href]").forEach(function (a) {
    a.addEventListener("click", close);
  });

  if (scrim) {
    scrim.addEventListener("click", close);
  }

  document.addEventListener("keydown", function (e) {
    if (!open) return;
    if (e.key === "Escape") close();
    // Keep keyboard focus in the visible header while the mobile menu covers the page.
    if (e.key !== "Tab") return;
    var links = topBar.querySelectorAll("a[href], button");
    var first = links[0], last = links[links.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  function onMqChange() {
    if (mq.matches) {
      nav.classList.remove("site-nav--open");
      topBar.classList.remove("top-bar--open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
      document.body.classList.remove("nav-open");
      toggle.querySelector(".nav-bun__label").textContent = "Menu";
      open = false;
    }
  }

  if (typeof mq.addEventListener === "function") {
    mq.addEventListener("change", onMqChange);
  } else if (typeof mq.addListener === "function") {
    mq.addListener(onMqChange);
  }
})();
