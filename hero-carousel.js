/* The featured shelf links to the matching flavor in the picker below. */
(function () {
  var root = document.getElementById("hero-carousel");
  var track = document.getElementById("hero-carousel-track");
  var counter = document.getElementById("hero-counter");
  var toggle = document.getElementById("hero-toggle");
  var caption = document.getElementById("hero-carousel-caption");
  if (!root || !track || !caption || !window.LLB) return;

  var flavors = window.LLB.flavors;
  if (!flavors.length) return;

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var AUTOPLAY_MS = 5000;
  var SHELF_REACH = 5;          // cells shown either side of the active one (desktop shelf)
  var active = 0;
  var timer = null;
  var paused = reduce;
  var inView = true;
  var hovering = false;

  var slides = flavors.map(function (f, i) {
    var slide = document.createElement("a");
    slide.href = "#menu";
    slide.setAttribute("aria-label", "Explore " + f.name);
    slide.className = "hero-flavor" + (f.gf ? " is-gf" : "");
    slide.style.cssText = window.LLB.flavorVars(f);
    slide.innerHTML =
      '<div class="hero-flavor__stage">' + window.LLB.donutArt(f) + window.LLB.gfBadge(f, true) + "</div>" +
      '<span class="hero-flavor__name">' + f.name + "</span>" +
      '<span class="hero-flavor__tag">' + f.tag + "</span>";
    slide.addEventListener("click", function () {
      document.dispatchEvent(new CustomEvent("llb:preview", { detail: i }));
    });
    track.appendChild(slide);
    return slide;
  });

  track.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") next();
    else if (e.key === "ArrowLeft") prev();
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(slides.length - 1);
    else return;
    e.preventDefault();
    slides[active].focus({ preventScroll: true });
  });

  function render() {
    var n = slides.length;
    slides.forEach(function (slide, i) {
      var rel = i - active;
      // wrap to nearest direction so neighbors animate the short way
      if (rel > n / 2) rel -= n;
      if (rel < -n / 2) rel += n;

      // Desktop shelf: cells sit at rel * cell width; anything past the
      // visible run is parked without a transition so it never ghosts across.
      slide.style.setProperty("--rel", rel);
      slide.tabIndex = rel === 0 ? 0 : -1;
      slide.setAttribute("aria-hidden", String(rel !== 0));
      slide.classList.toggle("is-off", Math.abs(rel) > SHELF_REACH);

      slide.classList.remove("is-active", "is-prev", "is-next", "is-far-prev", "is-far-next");
      if (rel === 0) slide.classList.add("is-active");
      else if (rel === -1) slide.classList.add("is-prev");
      else if (rel === 1) slide.classList.add("is-next");
      else if (rel < -1) slide.classList.add("is-far-prev");
      else slide.classList.add("is-far-next");
    });
    counter.textContent = (active + 1) + " / " + n;
    var f = flavors[active];
    caption.innerHTML =
      '<span class="hero-carousel__name">' + f.name + "</span>" +
      '<span class="hero-carousel__caption-tag' + (f.gf ? " is-gf" : "") + '">' + f.tag + "</span>";
  }

  function go(i) {
    var n = slides.length;
    active = ((i % n) + n) % n;
    render();
  }

  function next() { go(active + 1); }
  function prev() { go(active - 1); }

  function syncPlayback() {
    window.clearInterval(timer);
    var playing = !paused && !hovering && inView && !document.hidden;
    if (playing) timer = window.setInterval(next, AUTOPLAY_MS);
    caption.setAttribute("aria-live", playing ? "off" : "polite");
    toggle.textContent = paused ? "Play" : "Pause";
  }

  toggle.addEventListener("click", function () {
    paused = !paused;
    hovering = false;
    syncPlayback();
  });
  function manual(step) {
    paused = true;
    syncPlayback();
    step();
  }
  root.querySelector(".hero-carousel__nav--prev").addEventListener("click", function () { manual(prev); });
  root.querySelector(".hero-carousel__nav--next").addEventListener("click", function () { manual(next); });
  root.addEventListener("mouseenter", function () { hovering = true; syncPlayback(); });
  root.addEventListener("mouseleave", function () { hovering = false; syncPlayback(); });
  root.addEventListener("focusin", function (event) {
    if (event.target !== toggle) { paused = true; syncPlayback(); }
  });
  document.addEventListener("visibilitychange", syncPlayback);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      inView = entries[0].isIntersecting;
      syncPlayback();
    }).observe(root);
  }
  render();
  syncPlayback();
})();
