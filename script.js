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
        const card = el("article", "", { className: "card" });
        const title = el("h3");
        title.append(el("a", r.name, { href: r.html_url }));
        card.append(title, el("p", [r.language, r.description].filter(Boolean).join(" · ")));
        return card;
      });
    if (cards.length) document.getElementById("repos").replaceChildren(...cards);
  })
  .catch(() => {});
