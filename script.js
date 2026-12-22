// Lists own (non-fork, non-empty) public repos. The static link stays if the API call fails.
const USER = "kumarayush08740-rgb";
const HIDE = [USER, `${USER}.github.io`, "todo", "todo-1"];

function el(tag, text, props = {}) {
  const node = Object.assign(document.createElement(tag), props);
  if (text) node.textContent = text;
  return node;
}

fetch(`https://api.github.com/users/${USER}/repos?per_page=100&sort=pushed`)
  .then(res => (res.ok ? res.json() : Promise.reject(res.status)))
  .then(repos => {
    const cards = repos
      .filter(r => !r.fork && r.size > 0 && !HIDE.includes(r.name))
      .slice(0, 6)
      .map(r => {
        const item = el("li");
        item.append(el("a", r.name, { href: r.html_url }));
        const note = [r.language, r.description].filter(Boolean).join(" · ");
        if (note) item.append(el("span", note));
        return item;
      });
    if (cards.length) document.getElementById("repos").replaceChildren(...cards);
  })
  .catch(() => {});

// Numbers and merged PRs are refreshed by a scheduled job in the profile repo.
// If this request fails, the numbers already in the page stay.
fetch(`https://raw.githubusercontent.com/${USER}/${USER}/main/data/stats.json`)
  .then(res => (res.ok ? res.json() : Promise.reject(res.status)))
  .then(stats => {
    stats.updated = new Date(stats.updated).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    document.querySelectorAll("[data-stat]").forEach(node => {
      const value = stats[node.dataset.stat];
      if (value !== undefined) node.textContent = value;
    });
    const box = document.getElementById("all-prs");
    box.querySelector("summary").textContent = `All ${stats.prs.length} merged pull requests`;
    box.querySelector("ul").replaceChildren(...stats.prs.map(pr => {
      const item = el("li");
      item.append(el("a", pr.title, { href: pr.url }), el("span", pr.repo));
      return item;
    }));
    box.hidden = false;
  })
  .catch(() => {});
