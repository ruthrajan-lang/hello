/* ================= App shell: navigation, screens, sheets, progress ================= */
const view = document.getElementById("view"), gameEl = document.getElementById("game");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const CAT_N = ALL.reduce((m, c) => (m[c.cat] = (m[c.cat] || 0) + 1, m), {});
const CATS = Object.keys(CAT_N).sort((a, b) => CAT_N[b] - CAT_N[a]);
const topicName = k => k === "All" ? "Everything" : k === "Missed" ? "Review pile" : k;

/* Progress: answers, accuracy by topic and the days you played, kept in this browser. */
const STATS_KEY = "refcards.stats";
let stats;
try { stats = JSON.parse(localStorage.getItem(STATS_KEY)) || null; } catch {}
stats ||= { answered: 0, right: 0, cats: {}, days: [] };
const saveStats = () => { try { localStorage.setItem(STATS_KEY, JSON.stringify(stats)); } catch {} };
const dayKey = (d = new Date()) => d.toLocaleDateString("en-CA");
function logDay() { const d = dayKey(); if (stats.days.at(-1) !== d) { stats.days.push(d); stats.days = stats.days.slice(-400); saveStats(); } }
function logAnswer(c, ok) {
  stats.answered++; if (ok) stats.right++;
  const k = stats.cats[c.cat] ||= [0, 0]; k[1]++; if (ok) k[0]++;
  logDay(); saveStats();
}
function streak() {
  const set = new Set(stats.days); let n = 0; const d = new Date();
  if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1); // yesterday still counts until today ends
  while (set.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
// The old category chips are gone; the review pile count now lives on the You tab.
function updateMissedChip() { document.querySelectorAll("[data-badge=missed]").forEach(b => b.textContent = missedSet.size || ""); }

/* Activities: everything that opens full screen */
const ACTS = {
  quiz:     { name: "Quiz", sub: "10 mixed questions", icon: "❓", color: "#f3c5b6", topic: true, panel: "quiz" },
  myths:    { name: "Myth or fact", sub: "Things you were told", icon: "🧐", color: "#bcdbe6", panel: "myths" },
  quotes:   { name: "Who said it?", sub: "Famous lines", icon: "💬", color: "#f3dfae", panel: "quotes" },
  first:    { name: "Which came first?", sub: "Put two events in order", icon: "⚖️", color: "#cfe0c3", topic: true, panel: "timeline", tl: "game" },
  guess:    { name: "Guess the year", sub: "Slide to the date", icon: "📅", color: "#dccfea", topic: true, panel: "timeline", tl: "guess" },
  map:      { name: "Where did it happen?", sub: "Tap the spot on a map", icon: "🗺️", color: "#bfe3dd", topic: true, panel: "map" },
  chains:   { name: "Cause & effect", sub: "What happened next?", icon: "🔗", color: "#ecd2b8", panel: "chains" },
  truths:   { name: "Two truths and a lie", sub: "Spot the lie", icon: "🕵️", color: "#ecc8d6", panel: "truths" },
  story:    { name: "Story", sub: "Walk through time, card by card", icon: "📖", color: "#c9d6ea", topic: true, panel: "story" },
  flip:     { name: "Flip cards", sub: "Answer in your head, then flip", icon: "🔄", color: "#ddd8e6", topic: true, panel: "flip" },
  deck:     { name: "Know it or not", sub: "Sort what you know from what's new", icon: "🗂️", color: "#e8d5c8", topic: true, panel: "deck" },
  timeline: { name: "Timeline", sub: "Every dated card, by era", icon: "⏳", color: "#cbd8ec", topic: true, panel: "timeline", tl: "list" },
};
const icon = (a, lg) => `<span class="ic${lg ? " lg" : ""}" style="background:${a.color}">${a.icon}</span>`;
const go = (id, topic) => location.hash = `#/go/${id}${topic ? `?t=${encodeURIComponent(topic)}` : ""}`;
function launch(id) { ACTS[id].topic ? topicSheet(id) : go(id); }

/* Sheets */
const sheetWrap = document.getElementById("sheet");
let sheetOpen = false;
function openSheet(html) {
  sheetWrap.innerHTML = `<div class="scrim"></div><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div><button class="sheet-x" aria-label="Close">✕</button>${html}</div>`;
  sheetWrap.hidden = false; sheetOpen = true;
  sheetWrap.querySelector(".scrim").onclick = closeSheet;
  sheetWrap.querySelector(".sheet-x").onclick = closeSheet;
  return sheetWrap.querySelector(".sheet");
}
function closeSheet(now) {
  if (!sheetOpen) return; sheetOpen = false;
  if (now === true) { sheetWrap.hidden = true; sheetWrap.innerHTML = ""; return; }
  sheetWrap.classList.add("closing"); sheetWrap.querySelector(".sheet").classList.add("closing");
  setTimeout(() => { sheetWrap.hidden = true; sheetWrap.classList.remove("closing"); sheetWrap.innerHTML = ""; }, 200);
}
document.addEventListener("keydown", e => { if (e.key === "Escape") { if (sheetOpen) closeSheet(); else if (!gameEl.hidden) closeGame(true); } });

function topicSheet(id) {
  const a = ACTS[id], last = localStorage.getItem("refcards.topic") || "All";
  const opts = ["All", ...(missedSet.size ? ["Missed"] : []), ...CATS];
  const s = openSheet(`<div class="sheet-head">${icon(a, true)}<div><h2>${a.name}</h2><small>${a.sub}</small></div></div>
    <div class="eyebrow" style="margin:0 0 8px 4px">Choose a topic</div>
    <div class="group">${opts.map(k => `<label class="row pick"><input type="radio" name="topic" value="${esc(k)}" ${k === (opts.includes(last) ? last : "All") ? "checked" : ""}><span class="dot"></span>
      <span class="rt"><b>${esc(topicName(k))}</b></span><span class="end">${k === "All" ? ALL.length : k === "Missed" ? missedSet.size : CAT_N[k]}</span></label>`).join("")}</div>
    <div class="sheet-foot"><button class="btn-block">Start</button></div>`);
  s.querySelector(".btn-block").onclick = () => {
    const t = s.querySelector("input:checked").value;
    localStorage.setItem("refcards.topic", t);
    closeSheet(true); go(id, t);
  };
  setTimeout(() => s.querySelector("input:checked")?.scrollIntoView({ block: "center" }), 50);
}

function openCard(c) {
  const s = openSheet(`<div class="cs-pic"></div>
    <div class="cs-body"><span class="chip">${c.cat}</span><h2>${c.t}</h2><div class="meta">${c.m}</div>
      ${details(c)}
      <div class="cs-acts"><a class="btn" href="https://en.wikipedia.org/wiki/${c.w}" target="_blank" rel="noopener">Read more on Wikipedia</a>
      <button class="btn" id="cs-review">${missedSet.has(c.t) ? "Remove from review" : "Add to review pile"}</button></div></div>`);
  s.classList.add("card-sheet");
  const pic = s.querySelector(".cs-pic");
  paint(pic, cardImg(c)).then(ok => ok || pic.remove());
  s.querySelector("#cs-review").onclick = e => {
    const add = !missedSet.has(c.t);
    if (add) missedSet.add(c.t); else missedSet.delete(c.t);
    try { localStorage.setItem(MISSED_KEY, JSON.stringify([...missedSet])); } catch {}
    updateMissedChip();
    e.target.textContent = add ? "Remove from review" : "Add to review pile";
  };
}

/* Full-screen activities */
let returnTo = "#/play", inApp = false;
function openGame(id, topic) {
  const a = ACTS[id];
  cat = topic && (topic === "All" || topic === "Missed" || CAT_N[topic]) ? topic : "All";
  document.body.classList.add("in-game");
  view.hidden = true; gameEl.hidden = false;
  gameEl.querySelector(".g-title").textContent = a.name;
  const tb = gameEl.querySelector(".g-topic");
  tb.hidden = !a.topic; tb.textContent = topicName(cat); tb.onclick = () => topicSheet(id);
  gameEl.querySelectorAll(".panel").forEach(p => { p.hidden = p.id !== a.panel; if (p.id !== a.panel) p.innerHTML = ""; });
  mode = a.panel;
  logDay(); scrollTo(0, 0);
  if (a.tl) { tlView = a.tl; START.timeline(); } else START[a.panel]();
}
function closeGame(nav) {
  if (gameEl.hidden) return;
  document.body.classList.remove("in-game");
  gameEl.hidden = true; view.hidden = false; mode = "";
  gameEl.querySelectorAll(".panel").forEach(p => p.innerHTML = "");
  if (nav) inApp ? history.back() : (location.hash = returnTo);
}
gameEl.querySelector(".g-x").onclick = () => closeGame(true);

/* ---------- Screens ---------- */
const todayCard = () => {
  const list = [...ALL].sort((a, b) => a.t.localeCompare(b.t));
  const day = Math.floor((new Date() - new Date(2026, 0, 1)) / 864e5);
  return list[((day * 7919) % list.length + list.length) % list.length];
};
const oneLine = c => c.gist.split(/(?<=[.!?])\s+(?=[A-Z“"])/)[0];
const tiles = ids => `<div class="tiles">${ids.map(id => `<button class="tile" data-go="${id}">${icon(ACTS[id], true)}<span><b>${ACTS[id].name}</b><small>${ACTS[id].sub}</small></span></button>`).join("")}</div>`;
const rows = ids => `<div class="group">${ids.map(id => `<button class="row" data-go="${id}">${icon(ACTS[id])}<span class="rt"><b>${ACTS[id].name}</b><small>${ACTS[id].sub}</small></span><span class="chev">›</span></button>`).join("")}</div>`;
const wire = root => root.querySelectorAll("[data-go]").forEach(b => b.onclick = () => launch(b.dataset.go));

function storyPlace() {
  const i = +localStorage.getItem("refcards.story.All");
  if (!localStorage.getItem("refcards.story.All")) return null;
  const list = ALL.filter(c => c.y != null).sort((a, b) => a.y - b.y);
  return list[Math.min(i, list.length - 1)] && { c: list[Math.min(i, list.length - 1)], i, n: list.length };
}

const SCREENS = {
  home(root) {
    const c = todayCard(), sp = storyPlace(), st = streak();
    root.innerHTML = `<div class="screen">
      <div class="eyebrow">${new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</div>
      <h1 class="lt">Today</h1>
      <button class="hero" id="today-card"><div class="pic"></div><div class="hb">
        <div class="eyebrow">Card of the day · ${esc(c.cat)}</div><h2>${c.t}</h2>
        <p class="line">${oneLine(c)}</p><span class="more">Open card</span></div></button>
      <div class="section-h"><h2>Keep going</h2></div>
      <div class="group">
        ${missedSet.size ? `<button class="row" data-act="review"><span class="ic" style="background:#f3c5b6">🔁</span><span class="rt"><b>Review pile</b><small>${missedSet.size} card${missedSet.size === 1 ? "" : "s"} you missed or marked new</small></span><span class="chev">›</span></button>` : ""}
        <button class="row" data-act="story">${icon(ACTS.story)}<span class="rt"><b>${sp ? "Continue the story" : "Start the story"}</b><small>${sp ? `${fmtYear(sp.c.y)} · ${esc(sp.c.t)} · ${sp.i + 1} of ${sp.n}` : "Every dated card in order, from the ancient world on"}</small></span><span class="chev">›</span></button>
        <button class="row" data-go="quiz">${icon(ACTS.quiz)}<span class="rt"><b>Daily quiz</b><small>${st ? `${st}-day streak. Keep it going` : "10 questions, a couple of minutes"}</small></span><span class="chev">›</span></button>
      </div>
      <div class="section-h"><h2>Quick play</h2><a href="#/play">All games</a></div>
      ${tiles(["myths", "quotes", "truths"])}
      <div style="margin-top:12px"><a class="banner-tile" href="party"><span class="ic lg" style="background:#f3dfae">🎉</span><span><b>Play with friends</b><small>Start a room. Everyone joins on their phone.</small></span><span class="chev">›</span></a></div>
    </div>`;
    const pic = root.querySelector(".hero .pic");
    lazy(pic, cardImg(c), () => pic.remove());
    root.querySelector("#today-card").onclick = () => openCard(c);
    root.querySelector('[data-act="story"]').onclick = () => go("story", "All");
    root.querySelector('[data-act="review"]')?.addEventListener("click", () => go("quiz", "Missed"));
    wire(root);
  },
  learn(root) {
    root.innerHTML = `<div class="screen">
      <h1 class="lt">Learn</h1>
      <a class="search" href="#/library?focus=1">${SEARCH_ICON}<span>Search ${ALL.length} cards</span></a>
      <div class="section-h"><h2>Study</h2></div>
      ${rows(["story", "flip", "deck", "timeline"])}
      <div class="section-h"><h2>Topics</h2><a href="#/library">See all cards</a></div>
      <div class="topics">${CATS.map(k => `<a class="topic" href="#/library?t=${encodeURIComponent(k)}"><b>${esc(k)}</b><small>${CAT_N[k]} cards</small></a>`).join("")}</div>
    </div>`;
    wire(root);
  },
  library(root, q) {
    let topic = q.get("t") && (CAT_N[q.get("t")] || q.get("t") === "Missed") ? q.get("t") : "All", text = "";
    root.innerHTML = `<div class="screen">
      <a class="back" href="#/learn">‹ Learn</a>
      <h1 class="lt">Library</h1>
      <label class="search">${SEARCH_ICON}<input type="search" placeholder="Search ${ALL.length} cards" aria-label="Search cards"></label>
      <div class="filters lib-chips">${["All", ...(missedSet.size ? ["Missed"] : []), ...CATS].map(k => `<button class="filter" data-k="${esc(k)}" aria-pressed="${k === topic}">${esc(topicName(k))}</button>`).join("")}</div>
      <div class="note" id="lib-count"></div>
      <div class="group lib" id="lib"></div>
    </div>`;
    const list = root.querySelector("#lib"), input = root.querySelector("input"), countEl = root.querySelector("#lib-count");
    let items = [], shown = 0;
    const sentinel = new IntersectionObserver(es => es[0].isIntersecting && more(), { rootMargin: "600px" });
    function more() {
      const next = items.slice(shown, shown + 60); shown += next.length;
      for (const c of next) {
        const b = h(`<button class="row lib-row"><span class="thumb"></span><span class="rt"><b>${c.t}</b><small>${c.m}</small></span><span class="chip">${c.cat}</span></button>`);
        lazy(b.querySelector(".thumb"), cardImg(c));
        b.onclick = () => openCard(c);
        list.append(b);
      }
      sentinel.disconnect(); if (shown < items.length) sentinel.observe(list.lastElementChild);
    }
    function render() {
      const t = text.trim().toLowerCase();
      items = (topic === "All" ? ALL : topic === "Missed" ? ALL.filter(c => missedSet.has(c.t)) : ALL.filter(c => c.cat === topic))
        .filter(c => !t || `${c.t} ${c.m} ${c.gist} ${c.cat}`.toLowerCase().includes(t))
        .sort((a, b) => a.t.replace(/^(The|A|An) /, "").localeCompare(b.t.replace(/^(The|A|An) /, "")));
      list.innerHTML = ""; shown = 0;
      countEl.textContent = items.length ? `${items.length} card${items.length === 1 ? "" : "s"}` : "No cards match.";
      list.hidden = !items.length;
      more();
    }
    root.querySelectorAll(".lib-chips .filter").forEach(b => b.onclick = () => {
      topic = b.dataset.k; root.querySelectorAll(".lib-chips .filter").forEach(x => x.setAttribute("aria-pressed", x === b));
      history.replaceState(null, "", `#/library${topic === "All" ? "" : `?t=${encodeURIComponent(topic)}`}`); render();
    });
    root.querySelector('.lib-chips [aria-pressed="true"]')?.scrollIntoView({ inline: "center", block: "nearest" });
    input.oninput = () => { text = input.value; render(); };
    if (q.get("focus")) setTimeout(() => input.focus(), 50);
    render();
  },
  play(root) {
    root.innerHTML = `<div class="screen">
      <h1 class="lt">Play</h1>
      <a class="banner-tile" href="party"><span class="ic lg" style="background:#f3dfae">🎉</span><span><b>Play with friends</b><small>Start a room. Everyone joins on their phone.</small></span><span class="chev">›</span></a>
      <div class="section-h"><h2>Quick rounds</h2></div>${tiles(["quiz", "myths", "quotes"])}
      <div class="section-h"><h2>Time and place</h2></div>${tiles(["first", "guess", "map"])}
      <div class="section-h"><h2>Think it through</h2></div>${tiles(["chains", "truths"])}
    </div>`;
    wire(root);
  },
  you(root) {
    const acc = stats.answered ? Math.round(stats.right / stats.answered * 100) : null;
    const byCat = Object.entries(stats.cats).filter(([, [, n]]) => n).sort((a, b) => b[1][1] - a[1][1]);
    root.innerHTML = `<div class="screen">
      <h1 class="lt">You</h1>
      <div class="stats">
        <div class="stat"><b>${streak()}</b><small>day streak</small></div>
        <div class="stat"><b>${stats.answered.toLocaleString()}</b><small>cards answered</small></div>
        <div class="stat"><b>${acc == null ? "–" : acc + "%"}</b><small>right</small></div>
        <div class="stat"><b>${stats.days.length}</b><small>days played</small></div>
      </div>
      <div class="section-h"><h2>Review pile</h2>${missedSet.size ? `<a href="#/library?t=Missed">See cards</a>` : ""}</div>
      ${missedSet.size
        ? `<div class="group"><button class="row" id="rev">${icon({ color: "#f3c5b6", icon: "🔁" })}<span class="rt"><b>Review ${missedSet.size} card${missedSet.size === 1 ? "" : "s"}</b><small>Quiz yourself on what you missed. Get one right and it leaves the pile.</small></span><span class="chev">›</span></button></div>`
        : `<div class="group"><div class="row" style="cursor:default"><span class="rt"><b>Nothing to review</b><small>Cards you miss, or mark “New to me”, collect here.</small></span></div></div>`}
      <div class="section-h"><h2>By topic</h2></div>
      ${byCat.length ? `<div class="group">${byCat.map(([k, [r, n]]) => `<div class="row bar-row"><span class="rt"><b>${esc(k)}</b>
          <span class="bar"><i style="width:${Math.round(r / n * 100)}%"></i></span></span><span class="end">${r}/${n}</span></div>`).join("")}</div>`
        : `<p class="note">Play a quiz and your results by topic show up here.</p>`}
      <div class="section-h"><h2>More</h2></div>
      <div class="group">
        <a class="row" href="variations"><span class="rt"><b>Card design experiments</b><small>Four early takes on the quiz card</small></span><span class="chev">›</span></a>
        <button class="row danger" id="reset">Reset my progress</button>
      </div>
      <p class="note">Progress is saved in this browser only.</p>
    </div>`;
    root.querySelector("#rev")?.addEventListener("click", () => go("quiz", "Missed"));
    root.querySelector("#reset").onclick = () => {
      if (!confirm("Clear your streak, stats and review pile on this device?")) return;
      stats = { answered: 0, right: 0, cats: {}, days: [] }; saveStats();
      missedSet.clear(); try { localStorage.setItem(MISSED_KEY, "[]"); } catch {}
      Object.keys(localStorage).filter(k => k.startsWith("refcards.story.")).forEach(k => localStorage.removeItem(k));
      updateMissedChip(); route();
    };
  },
};
const SEARCH_ICON = `<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`;
const TAB_OF = { home: "home", learn: "learn", library: "learn", play: "play", you: "you" };

/* Router: #/home, #/learn, #/library?t=History, #/play, #/you, #/go/quiz?t=History */
function route() {
  const [path, qs] = location.hash.replace(/^#\/?/, "").split("?");
  const parts = (path || "home").split("/"), q = new URLSearchParams(qs || "");
  closeSheet(true);
  if (parts[0] === "go" && ACTS[parts[1]]) return openGame(parts[1], q.get("t"));
  closeGame(false);
  const name = SCREENS[parts[0]] ? parts[0] : "home";
  returnTo = "#/" + name + (qs ? "?" + qs : "");
  document.querySelectorAll(".tab-link").forEach(a => a.toggleAttribute("aria-current", a.dataset.tab === TAB_OF[name]) || a.setAttribute("aria-current", a.dataset.tab === TAB_OF[name] ? "page" : ""));
  document.querySelectorAll(".tab-link").forEach(a => a.dataset.tab === TAB_OF[name] ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  document.title = `Reference Cards: ${name[0].toUpperCase() + name.slice(1)}`;
  SCREENS[name](view, q);
  scrollTo(0, 0);
}
addEventListener("hashchange", () => { inApp = true; route(); });
updateMissedChip();
// Challenge links (?c=…) open straight into that quiz.
if (challenge && !location.hash.startsWith("#/go/")) history.replaceState(null, "", `#/go/quiz${cat !== "All" ? `?t=${encodeURIComponent(cat)}` : ""}`);
route();
