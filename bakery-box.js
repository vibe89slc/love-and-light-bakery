(function () {
  var box = document.querySelector(".bakery-box");
  if (!box) return;
  var sheet = box.querySelector(".box-frames");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var progress = 0, target = 0, lastTime, raf;

  function animate(time) {
    var delta = (time - lastTime) / 850;
    lastTime = time;
    progress = reduce.matches ? target : Math.max(0, Math.min(1, progress + (target ? delta : -delta)));
    var frame = Math.round(29 * progress * progress * (3 - 2 * progress));
    sheet.style.transform = "translate(" + (-(frame % 6) * 100 / 6) + "%," + (-Math.floor(frame / 6) * 20) + "%)";
    if (progress !== target) raf = requestAnimationFrame(animate);
  }

  box.addEventListener("click", function () {
    target = 1 - target;
    box.setAttribute("aria-expanded", String(!!target));
    box.setAttribute("aria-label", target ? "Close the box of six classic glazed donuts" : "Open the pink donut box");
    box.querySelector(".box-caption").textContent = target ? "Close the box" : "Open the box";
    cancelAnimationFrame(raf);
    lastTime = performance.now();
    animate(lastTime);
  });
})();
