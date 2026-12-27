// Run "node scripts/build-reviews.cjs" after refreshing reviews-data.js.
// The page stays readable, searchable and linkable without client-side rendering.
const fs = require("node:fs");
const path = require("node:path");
global.window = {};
require("../reviews-data.js");
const {reviews, reviewStats} = window.LLB;
const file = path.join(__dirname, "../reviews/index.html");
const escape = text => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const topics = [
  ["flavors", "Donut flavors", "Maple cinnamon crumb, lemon poppyseed and Boston cream are a few of the picks guests mention by name.", /maple|lemon|fritter|boston|chocolate|peach|cookie butter|glazed|pumpkin/i],
  ["drinks", "Coffee & chai", "Some people come in for the donuts and leave talking about the dirty chai.", /coffee|latte|chai\b|espresso/i],
  ["plant-based", "Vegan baking", "First-time visitors and longtime vegans share what they tried from our plant-based case.", /vegan|plant.based|dairy.free/i],
  ["visits", "Visiting Sugar House", "From finding the shop to meeting the bakers, here’s what guests remember about their visit.", /staff|friendly|service|team|owner|parking|people|shop|sugar house|kindness|humans/i],
  ["bakery", "More bakery reviews", "A few more notes on texture, sweetness and what brings people back.", /./s]
].map(([id, title, intro, test]) => ({id, title, intro, test, items: []}));
for (const review of reviews) {
  topics.find(topic => topic.test.test(review.text)).items.push(review);
}
const groups = topics.filter(topic => topic.items.length);
function card({name, text, rating}) {
  return `          <figure class="guest-note">
            <figcaption><strong>${escape(name)}</strong> <span role="img" aria-label="${rating} out of 5 stars">${"★".repeat(rating)}</span></figcaption>
            <blockquote cite="${escape(reviewStats.url)}"><p>${escape(text)}</p></blockquote>
          </figure>`;
}
const counts = reviewStats.countsByStar;
if (counts.reduce((a,b) => a+b, 0) !== reviewStats.count) throw Error("Rating total mismatch");
const distribution = [5,4,3,2,1].map(n => {
  const count = counts[n-1];
  return `        <li><span>${n} ${n === 1 ? "star" : "stars"}</span><span class="rating-bar" aria-hidden="true"><i style="width:${(count / reviewStats.count * 100).toFixed(2)}%"></i></span><strong>${count}</strong></li>`;
}).join("\n");
const content = `      <div class="guest-score"><strong>${reviewStats.rating}</strong> <span aria-hidden="true">★★★★★</span> <a href="${escape(reviewStats.url)}">${reviewStats.count} reviews on Google ↗</a></div>
      <ul class="guest-ratings" aria-label="Google reviews by star rating">
${distribution}
      </ul>
      <p class="guest-source">Google ratings as of <time datetime="${reviewStats.asOf}">${new Date(reviewStats.asOf).toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric",timeZone:"UTC"})}</time>. Browse ${reviews.length} selected five-star reviews below.</p>
    </header>
    <nav id="topics" class="guest-topics" aria-label="Browse reviews by topic">
${groups.map(g => `      <a href="#${g.id}">${escape(g.title)} <span>${g.items.length}</span></a>`).join("\n")}
    </nav>
    <div class="guest-search" hidden>
      <input id="review-search" type="search" aria-label="Search reviews" placeholder="Search by flavor or keyword" />
      <span role="status"></span>
    </div>
${groups.map(g => `    <section class="guest-group" id="${g.id}" aria-labelledby="${g.id}-title">
      <h2 id="${g.id}-title">${escape(g.title)}</h2>
      <p>${escape(g.intro)}</p>
      <div class="guest-list">
${g.items.map(card).join("\n")}
      </div>
      <a class="guest-back" href="#topics">Back to topics ↑</a>
    </section>`).join("\n")}`;
const page = fs.readFileSync(file, "utf8");
fs.writeFileSync(file, page.replace(/<!-- start reviews -->[\s\S]*?<!-- end reviews -->/, () => "<!-- start reviews -->\n" + content + "\n    <!-- end reviews -->"));
