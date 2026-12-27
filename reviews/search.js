(function () {
  var search = document.querySelector(".guest-search");
  var input = search.querySelector("input");
  var status = search.querySelector('[role="status"]');
  var groups = Array.from(document.querySelectorAll(".guest-group"));
  function update() {
    var term = input.value.trim().toLowerCase();
    var total = 0;
    groups.forEach(function (section) {
      var matches = 0;
      section.querySelectorAll(".guest-note").forEach(function (note) {
        note.hidden = !note.textContent.toLowerCase().includes(term);
        if (!note.hidden) matches++;
      });
      section.hidden = matches === 0;
      total += matches;
    });
    status.textContent = total ? total + (total === 1 ? " review" : " reviews") : "No matches. Try another flavor.";
  }
  // Following a topic link should always show that complete section.
  document.getElementById("topics").addEventListener("click", function (event) {
    if (event.target.closest("a")) { input.value = ""; update(); }
  });
  search.hidden = false;
  input.addEventListener("input", update);
  update();
})();
