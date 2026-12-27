/* ===== Shared flavor data + 3D renders =====
   Used by the Menu "Hall of Fame" grid and the home hero carousel.
   Art is rendered from the same 3D model as the hero. Add a corresponding
   WebP in images/flavors when adding a new flavor. Use art to override its filename.
   Each entry: name, tag (small label), desc (one fun line),
   shape ("ring" | "twist" | "holes" | "bun"),
   topping ("none" | "sprinkles" | "crumb" | "drizzle" | "buttercream" | "smores" | "beans" | "zigzag"),
   gf: true marks a gluten-free flavor (green card + "Gluten-free" badge),
   and colors: dough, glaze, plus optional drizzle/crumb accents. */
(function () {
  var DOUGH = "#cb9d61"; // standard fried-dough tone

  // Order is intentional — a colorful, high-contrast opener, classics at the end.
  var FLAVORS = [
    { name: "Homer", tag: "Yeast", shape: "ring", topping: "sprinkles",
      glaze: "#f6a6cf",
      desc: "Pink glaze and rainbow sprinkles. The pink's from beet — cartoon icon, real ingredients." },
    { name: "Maple Cinnamon Crumb", tag: "Yeast", shape: "ring", topping: "crumb",
      glaze: "#e3a55c", crumb: "#794a23",
      desc: "Glossy maple glaze under a blanket of buttery cinnamon streusel. Cozy pancake mornings meet crunchy crumb." },
    { name: "Lemon Poppyseed", tag: "Yeast", shape: "ring", topping: "crumb",
      glaze: "#f4d86a", crumb: "#2c2336",
      desc: "Zippy lemon glaze flecked with poppyseeds. Bright, buttery, and wide awake." },
    { name: "Boston Cream", tag: "Filled", shape: "filled", topping: "none",
      dough: "#e9c896", glaze: "#5a3620", fill: "#f7e4a0",
      desc: "Pastry cream tucked inside, glossy chocolate on top. The weekend hero." },
    { name: "Blueberry Buttercream", tag: "Filled", shape: "filled", topping: "buttercream",
      glaze: "#fffaf0", fill: "#fffaf0", artVersion: 4, price: "Ask the shop for today’s price",
      desc: "White buttercream in the center and a little more on top, finished with blueberries." },
    { name: "Cookie Butter", tag: "Yeast", shape: "ring", topping: "drizzle",
      glaze: "#c98a52", drizzle: "#8c5526",
      desc: "Spiced speculoos drizzle over a fluffy ring. A cookie's cooler cousin." },
    { name: "Vanilla Twist", tag: "Yeast", shape: "twist", topping: "none",
      glaze: "#f3ead8",
      desc: "The twist, dialed up with dreamy vanilla glaze. Dangerously good." },
    { name: "Strawberry Cinnamon Crumb", tag: "Yeast", shape: "ring", topping: "crumb",
      glaze: "#f2a0bd", crumb: "#b06a30",
      desc: "Strawberry glaze meets cinnamon streusel. Sweet-and-spiced in every bite." },
    { name: "S’mores", tag: "Yeast", shape: "ring", topping: "smores",
      glaze: "#6b4327",
      desc: "Toasted marshmallow, graham crunch, and chocolate — campfire, no firewood needed." },
    { name: "Raspberry Jelly Bismarck", tag: "Filled", shape: "filled", topping: "none",
      capped: false, glaze: "#cb9d61", fill: "#c0264b",
      desc: "Pillowy yeast donut loaded with raspberry jam and dusted in sugar. Napkin required." },
    { name: "Apple Fritter", tag: "Fridays", shape: "fritter", topping: "none",
      dough: "#cf9a52", glaze: "#a8632f",
      desc: "Craggy, caramelized, and packed with apple and cinnamon. Available Fridays or by special order." },
    { name: "Peach Fritter", tag: "Fridays", shape: "fritter", topping: "none",
      dough: "#dca35a", glaze: "#dc8651",
      desc: "Sweet peach tucked into golden, craggy folds. Look for it in our Fritter Friday rotation." },
    { name: "Classic Donut Holes", tag: "Bites", shape: "holes", topping: "none",
      glaze: "#f4e3cf",
      desc: "Two-bite glazed gems. Pop one… okay, pop six." },
    { name: "Strawberry Glazed", tag: "Yeast", shape: "ring", topping: "none",
      glaze: "#f08bb0",
      desc: "Bright strawberry glaze, no artificial dyes — just real berry blush." },
    { name: "Maple", tag: "Yeast", shape: "ring", topping: "drizzle",
      glaze: "#e3a55c", drizzle: "#7a4a23",
      desc: "Glossy maple glaze with that cozy pancake-morning sweetness. Pure Sugar House comfort." },
    { name: "Old-Fashioned Donut Holes", tag: "Bites", shape: "holes", topping: "none",
      dough: "#d2a05a", glaze: "#e0ad68",
      desc: "Mini old-fashioneds with crispy edges. The whole donut, bite-sized." },
    { name: "Chocolate Old-Fashioned", tag: "Cake", shape: "ring", topping: "none",
      dough: "#7a4a30", glaze: "#4a2c1a",
      desc: "Deep chocolate cake donut with crisp, craggy edges. For the cocoa devotees." },
    { name: "Chocolate Coconut", tag: "Yeast", shape: "ring", topping: "crumb",
      glaze: "#5a3620", crumb: "#fdf3e3",
      desc: "Rich chocolate glaze under a flurry of toasted coconut. Beachy and decadent." },
    { name: "Old-Fashioned Churro", tag: "Cake", shape: "ring", topping: "crumb",
      dough: "#d2a05a", glaze: "#d49a52", crumb: "#f1e2c4",
      desc: "A craggy old-fashioned rolled in cinnamon sugar. Churro energy, donut form." },
    { name: "Classic Twist", tag: "Yeast", shape: "twist", topping: "none",
      glaze: "#ecc187",
      desc: "Hand-twisted and golden — fluffy spirals with a classic glaze hug." },
    { name: "Vanilla Glazed", tag: "Yeast", shape: "ring", topping: "none",
      glaze: "#f6efe1",
      desc: "Vanilla-bean glaze with a soft snow-white finish. A quiet showstopper." },
    { name: "Classic Glazed", tag: "Yeast", shape: "ring", topping: "none",
      glaze: "#f4e3cf",
      desc: "The one that started it all. Light, airy, melt-on-your-tongue glaze." },
    { name: "Old-Fashioned", tag: "Cake", shape: "ring", topping: "none",
      dough: "#d2a05a", glaze: "#e0ad68",
      desc: "Craggy, golden, and big as your hopes. Crisp edges, tender crumb." },
    { name: "Sugar", tag: "Yeast", shape: "ring", topping: "crumb",
      glaze: "#efe0c6", crumb: "#fffdf6",
      desc: "A pillowy yeast donut tumbled in fine sugar. Simple, snowy, irresistible." },
    { name: "Sugar Twist", tag: "Yeast", shape: "twist", topping: "none",
      glaze: "#efe0c6",
      desc: "Our hand-twisted spiral dusted in sugar. Twice the edges to love." },
    // Gluten-free lineup. The name says it too, since Maple and Vanilla have regular versions.
    { name: "Gluten-Free Vanilla", tag: "Gluten-free", gf: true, shape: "ring", topping: "beans",
      dough: "#d9b27a", glaze: "#fbf3dc", crumb: "#4a3426",
      desc: "Creamy vanilla glaze on a gluten-free donut. Simple, sweet, and all yours." },
    { name: "Gluten-Free Maple", tag: "Gluten-free", gf: true, shape: "ring", topping: "zigzag",
      dough: "#d9b27a", glaze: "#d8924a", drizzle: "#fbe7c8",
      desc: "Our cozy maple glaze, now on a gluten-free donut. Pancake mornings for everybody." },
    { name: "Gluten-Free Chocolate", tag: "Gluten-free", gf: true, shape: "ring", topping: "zigzag",
      dough: "#d9b27a", glaze: "#4f2d1b", drizzle: "#a8693f",
      desc: "Rich chocolate glaze on a gluten-free donut. Deep cocoa, glossy finish." }
  ];

  function donutArt(f) {
    var file = f.art || f.name.toLowerCase().replace(/[’']/g, "").replace(/ /g, "-");
    return '<img class="llb-donut" alt="" width="384" height="384" decoding="async" src="images/flavors/' + file + '.webp' + (f.artVersion ? '?v=' + f.artVersion : '') + '" />';
  }

  /* Inline CSS custom properties that theme one donut/card. */
  function flavorVars(f) {
    return "--dough:" + (f.dough || DOUGH) +
      ";--glaze-a:" + f.glaze +
      ";--drizzle:" + (f.drizzle || f.glaze) +
      ";--crumb:" + (f.crumb || f.drizzle || "#9c5f2c") +
      ";--fill:" + (f.fill || "#f7e4a0");
  }

  /* Small badge for gluten-free flavors; empty for everything else. */
  function gfBadge(f, short) {
    if (!f.gf) return "";
    return '<span class="gf-badge"' + (short ? ' aria-hidden="true"' : "") + ">" + (short ? "GF" : "Gluten-free") + "</span>";
  }

  // Both flavor galleries use the same categories and keep the original flavor order.
  function setupFilters(grid, onChange) {
    var group = document.querySelector(".flavor-filters");
    var items = Array.from(grid.children);
    var status = document.createElement("span");
    status.className = "visually-hidden";
    status.setAttribute("role", "status");
    var labels = { Yeast: "Yeast-raised", Cake: "Old-fashioned", Bites: "Donut holes", Fridays: "Fritters" };
    var tags = ["", ...new Set(FLAVORS.map(function (f) { return f.tag; }))];
    var controls = tags.map(function (tag) {
      var button = document.createElement("button");
      button.type = "button";
      button.textContent = labels[tag] || tag || "All flavors";
      button.setAttribute("aria-pressed", String(!tag));
      button.setAttribute("aria-controls", grid.id);
      button.addEventListener("click", function () {
        controls.forEach(function (control) {
          control.setAttribute("aria-pressed", String(control === button));
        });
        var visible = [];
        items.forEach(function (item, index) {
          item.hidden = !!tag && FLAVORS[index].tag !== tag;
          if (!item.hidden) visible.push(index);
        });
        grid.classList.toggle("is-filtered", !!tag);
        status.textContent = visible.length + (visible.length === 1 ? " flavor" : " flavors");
        if (onChange) onChange(visible);
      });
      group.appendChild(button);
      return button;
    });
    group.appendChild(status);
    return function reset() { controls[0].click(); };
  }

  window.LLB = { setupFilters: setupFilters, gfBadge: gfBadge, flavors: FLAVORS, donutArt: donutArt, flavorVars: flavorVars, DOUGH: DOUGH };
})();
