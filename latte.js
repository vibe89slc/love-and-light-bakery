// The donut and straw are rendered together so the straw passes through the
// pastry. Only the moving upper portion needs a separate frame for each pose.
(function () {
  var cup = document.querySelector(".latte-drop");
  var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!cup || motion.matches || !("IntersectionObserver" in window)) return;

  var poster = cup.querySelector("img");
  var canvas = document.createElement("canvas");
  canvas.width = 448;
  canvas.height = 960;
  canvas.setAttribute("aria-hidden", "true");
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var poses = new Image();
  var ready = false, visible = false, armed = false, playing = false;
  var frameId, start;
  function draw(frame) {
    ctx.clearRect(0, 0, 448, 576);
    ctx.drawImage(poses, (frame % 8) * 448, Math.floor(frame / 8) * 576,
      448, 576, 0, 0, 448, 576);
  }
  function tick(now) {
    if (!start) start = now;
    var frame = Math.min(31, Math.floor((now - start) * 32 / 1000));
    draw(frame);
    if (frame < 31) frameId = requestAnimationFrame(tick);
  }
  function update() {
    if (!ready || motion.matches || !armed) {
      cancelAnimationFrame(frameId);
      cup.classList.remove("is-ready");
      playing = false;
      return;
    }
    if (playing) return;
    draw(0);
    cup.classList.add("is-ready");
    if (visible) {
      playing = true;
      start = 0;
      frameId = requestAnimationFrame(tick);
    }
  }

  var preload = new IntersectionObserver(function (entries) {
    if (!entries[0].isIntersecting) return;
    preload.disconnect();
    poses.src = "images/latte-drop.webp?v=2";
    poster.loading = "eager";
    Promise.all([poster.decode(), poses.decode()]).then(function () {
      ctx.drawImage(poster, 0, 448, 560, 480, 0, 576, 448, 384);
      cup.appendChild(canvas);
      ready = true;
      update();
    }).catch(function () { /* The ordinary illustration remains available. */ });
  }, { rootMargin: "700px 0px" });
  preload.observe(cup);

  // Play on entry. Reset only after the whole cup leaves the viewport.
  new IntersectionObserver(function (entries) {
    var entry = entries[entries.length - 1];
    armed = entry.isIntersecting;
    visible = entry.intersectionRatio >= .42;
    update();
  }, { threshold: [0, .42] }).observe(cup);
  motion.addEventListener("change", update);
})();
