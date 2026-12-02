const grid = document.getElementById("apps-grid");
const searchInput = document.getElementById("search");
const categorySelect = document.getElementById("category");
const featuredRow = document.getElementById("featured-row");
const emptyState = document.getElementById("empty-state");
let apps = [];

const icons = {
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1z"/><path d="M16 5.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 4.5V20"/>',
  dna: '<path d="M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9M8 6h8M7 12h10M8 18h8"/>',
  landmark: '<path d="m3 9 9-6 9 6M4 10h16M5 10v9m4-9v9m6-9v9m4-9v9M3 21h18M2 19h20"/>',
  move: '<path d="M12 2v20M2 12h20M12 2l-3 3m3-3 3 3M12 22l-3-3m3 3 3-3M2 12l3-3m-3 3 3 3m16-3-3-3m3 3-3 3"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 5.5v16.5M8 7h8m-8 4h8"/>',
  flask: '<path d="M9 3h6m-5 0v7l-5.5 9.5A1.7 1.7 0 0 0 6 22h12a1.7 1.7 0 0 0 1.5-2.5L14 10V3M8 16h8"/>',
  puzzle: '<path d="M8 3h3a2 2 0 1 1 4 0h3v6a2 2 0 1 1 0 4v6h-6a2 2 0 1 0-4 0H3v-6a2 2 0 1 1 0-4V3z"/>',
  monitor: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
  star: '<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'
};
function icon(name) { return `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.book}</svg>`; }
function safeUrl(url) {
  try { const parsed = new URL(url); return ["http:", "https:"].includes(parsed.protocol) && !url.includes("REPLACE-WITH-YOUR-") ? parsed.href : ""; }
  catch { return ""; }
}
function render() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categorySelect.value;
  const filtered = apps.filter(app => {
    const matchesCategory = category === "All" || app.category === category;
    const haystack = [app.title, app.description, app.category, ...(app.tags || [])].join(" ").toLowerCase();
    return matchesCategory && haystack.includes(query);
  });
  grid.innerHTML = filtered.map(app => {
    const url = safeUrl(app.url);
    const tags = (app.tags || []).slice(0, 3).map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join("");
    return `<article class="app-card">
      <div class="card-top"><div class="app-icon accent-${escapeHtml(app.accent || "blue")}">${icon(app.icon)}</div><span class="card-status">${escapeHtml(app.status || "Available")}</span></div>
      <div class="card-category">${escapeHtml(app.category || "Other")}</div>
      <h3>${escapeHtml(app.title)}</h3><p>${escapeHtml(app.description)}</p>
      <div class="card-bottom"><div class="tag-list">${tags}</div>
      ${url ? `<a class="open-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">Open tool <span>→</span></a>` : `<span class="open-link" title="Add the app URL in data/apps.json">Add link <span>↗</span></span>`}
      </div></article>`;
  }).join("");
  emptyState.hidden = filtered.length !== 0;
  document.getElementById("result-count").textContent = `${filtered.length} ${filtered.length === 1 ? "tool" : "tools"}`;
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
}
function setupFilters() {
  const categories = [...new Set(apps.map(app => app.category).filter(Boolean))].sort();
  categorySelect.innerHTML = '<option value="All">All categories</option>' + categories.map(cat => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`).join("");
  const featured = apps.filter(app => app.featured);
  featuredRow.innerHTML = featured.length ? '<span class="featured-label">Featured</span>' + featured.map(app => `<button class="featured-chip" type="button" data-title="${escapeHtml(app.title)}">✦ ${escapeHtml(app.title)}</button>`).join("") : "";
  featuredRow.querySelectorAll("button").forEach(button => button.addEventListener("click", () => {
    searchInput.value = button.dataset.title; categorySelect.value = "All"; render(); grid.scrollIntoView({behavior:"smooth", block:"start"});
  }));
}
async function init() {
  try {
    const response = await fetch("/.netlify/functions/catalog", {cache:"no-store"});
    if (!response.ok) throw new Error("Could not load app list");
    apps = await response.json();
    document.getElementById("tool-count").textContent = `${apps.length} tools in the library`;
    setupFilters(); render();
  } catch (error) {
    document.getElementById("tool-count").textContent = "App library unavailable";
    grid.innerHTML = '<p class="load-error">Could not load data/apps.json. Check that the data folder was deployed with the site.</p>';
  }
}
searchInput.addEventListener("input", render);
categorySelect.addEventListener("change", render);
document.getElementById("clear-filters").addEventListener("click", () => { searchInput.value = ""; categorySelect.value = "All"; render(); });
document.addEventListener("keydown", event => { if (event.key === "/" && !["INPUT","TEXTAREA"].includes(document.activeElement.tagName)) { event.preventDefault(); searchInput.focus(); } });
init();
