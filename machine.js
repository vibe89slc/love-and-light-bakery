/* ===== Flavor machine (home, chapter 2) =====
   A wall of flavor buttons and one big "pick" card, like choosing a flavor
   on a soda machine. Reuses the shared flavor list + donut builder (flavors.js). */
(function () {
  var grid = document.getElementById("machine-grid");
  var pick = document.getElementById("machine-pick");
  if (!grid || !pick || !window.LLB) return;

  var flavors = window.LLB.flavors;
  var stage = document.getElementById("machine-pick-stage");
  var tag = document.getElementById("machine-pick-tag");
  var name = document.getElementById("machine-pick-name");
  var desc = document.getElementById("machine-pick-desc");
  var price = document.getElementById("machine-pick-price");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var active = -1;

  /* Prices mirror menu.html; only the shop should edit them. */
  function priceFor(f) {
    if (f.price) return f.price;
    if (f.gf) return "Pre-order with the shop · made in a kitchen that also uses flour";
    switch (f.tag) {
      case "Filled": return f.name === "Boston Cream" ? "$5 each" : "$4.75 each";
      case "Fridays": return "$5.25 · Fritter Friday rotation";
      case "Bites": return "6 for $4.44 · 12 for $7.77";
      default: return "$5.25 each · half dozen $31.50 · dozen $59.85";
    }
  }

  var buttons = flavors.map(function (f, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "machine__btn" + (f.gf ? " is-gf" : "");
    b.style.cssText = window.LLB.flavorVars(f);
    b.setAttribute("role", "radio");
    b.setAttribute("aria-checked", "false");
    b.tabIndex = -1; // the checked flavor is the group's single tab stop
    b.innerHTML = window.LLB.gfBadge(f, true) + window.LLB.donutArt(f) + '<span class="machine__btn-name">' + f.name + "</span>";
    b.addEventListener("click", function () { select(i); });
    grid.appendChild(b);
    return b;
  });

  function select(i) {
    var changed = i !== active;
    active = i;
    paginate();
    if (!changed) return;
    var f = flavors[i];
    buttons.forEach(function (b, k) {
      b.setAttribute("aria-checked", k === i ? "true" : "false");
      b.tabIndex = k === i ? 0 : -1;
    });
    pick.style.cssText = window.LLB.flavorVars(f);
    stage.innerHTML = window.LLB.donutArt(f);
    if (!reduce) {
      stage.classList.remove("is-swapping");
      void stage.offsetWidth; // restart the pop
      stage.classList.add("is-swapping");
    }
    pick.classList.toggle("is-gf", !!f.gf);
    tag.textContent = f.tag;
    name.textContent = f.name;
    desc.textContent = f.desc;
    price.textContent = priceFor(f);
    try {
      document.dispatchEvent(new CustomEvent("llb:flavor", { detail: { index: i, name: f.name } }));
    } catch (err) { /* very old browsers: the card simply keeps its own art */ }
  }

  /* Title reveal: fires once, when the section header has scrolled into view. */
  var head = document.getElementById("machine-head");
  if (head) {
    if (reduce || !("IntersectionObserver" in window)) {
      head.classList.add("is-in");
    } else {
      var headIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { head.classList.add("is-in"); headIo.disconnect(); }
        });
      }, { rootMargin: "0px 0px -18% 0px", threshold: 0.5 });
      headIo.observe(head);
    }
  }

  // The grid and the keyboard share the current CSS layout. Keep the checked
  // radio on the visible page when a filter, shelf link or resize changes it.
  var visible = buttons.map(function (_, i) { return i; });
  var range = document.getElementById("flavor-range");
  var prev = document.getElementById("flavor-prev");
  var nextPage = document.getElementById("flavor-next");
  var filter = document.getElementById("flavor-select");
  var columns, size, start;

  function paginate() {
    var style = getComputedStyle(grid);
    columns = Number(style.getPropertyValue("--columns")) || 3;
    size = columns * (Number(style.getPropertyValue("--rows")) || 2);
    start = Math.floor(visible.indexOf(active) / size) * size;
    var page = visible.slice(start, start + size);
    grid.classList.toggle("is-short", page.length <= columns);
    grid.style.setProperty("--items", page.length);
    buttons.forEach(function (button, i) {
      button.hidden = !page.includes(i);
    });
    prev.disabled = start === 0;
    nextPage.disabled = start + size >= visible.length;
    var count = visible.length;
    var positions = page.length === 1 ? (start + 1) : (start + 1) + "–" + (start + page.length);
    range.textContent = count <= size ? count + (count === 1 ? " flavor" : " flavors") :
      positions + " of " + count;
  }

  prev.addEventListener("click", function () { select(visible[start - size]); });
  nextPage.addEventListener("click", function () { select(visible[start + size]); });
  window.addEventListener("resize", paginate);

  var resetFilters = window.LLB.setupFilters(grid, function (indices) {
    visible = indices;
    filter.selectedIndex = filters.findIndex(function (b) { return b.getAttribute("aria-pressed") === "true"; });
    select(visible[0]);
  });
  var filters = Array.from(head.querySelectorAll(".flavor-filters button"));
  filters.forEach(function (b) { filter.add(new Option(b.textContent)); });
  filter.addEventListener("change", function () { filters[filter.selectedIndex].click(); });

  document.addEventListener("llb:preview", function (e) {
    if (!visible.includes(e.detail)) resetFilters();
    select(e.detail);
  });

  /* Navigate visible flavors only, using the actual column count at this width. */
  grid.addEventListener("keydown", function (e) {
    var idx = visible.indexOf(buttons.indexOf(document.activeElement));
    if (idx < 0) return;
    var next = null;
    if (e.key === "ArrowRight") next = idx + 1;
    else if (e.key === "ArrowLeft") next = idx - 1;
    else if (e.key === "ArrowDown") next = idx + columns;
    else if (e.key === "ArrowUp") next = idx - columns;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = visible.length - 1;
    if (next === null) return;
    e.preventDefault();
    var index = visible[Math.max(0, Math.min(visible.length - 1, next))];
    select(index);
    buttons[index].focus();
  });

  select(0);
  /* Announce later changes only, not the first render. */
  pick.setAttribute("aria-live", "polite");
  pick.setAttribute("aria-atomic", "true");
})();
