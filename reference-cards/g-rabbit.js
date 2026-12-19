/* The link graph: for each card, up to RABBIT_MAX neighbors as { j: index, s: strength, why: reason }, strongest first.
   Links come from cards naming each other (the full title, or a distinctive name from it such as "Warhol"),
   then the next card earlier and later in the same topic, then other topics in the same years. Links are made two-way where there is room. */
const RABBIT_MAX = 8;
const RABBIT_COMMON = new Set("Thomas David Michael Alfred Catherine Matthew Lewis James John George William Charles Henry Robert Mary Elizabeth Peter Paul Joseph Richard Edward Louis Frank Martin Arthur Oscar Alexander Benjamin Samuel Daniel Andrew Stephen Steve Victoria Anne Marie Maria Jean Jack Harry Great First Second World American British English French German Roman Greek Monday Tuesday Wednesday Thursday Friday Saturday Sunday January February March April June July August September October November December".split(" "));
function rabbitGraph(all) {
  const N = all.length, words = s => s.match(/[\p{L}\p{N}]+/gu) || [];
  const name = all.map(c => c.t.toLowerCase().replace(/[“”"]/g, "").replace(/^(the|a|an) /, "").replace(/[!?.…]+$/, ""));
  const raw = all.map(c => ` ${c.gist} ${c.why} `), text = raw.map(s => s.toLowerCase());
  // Which cards use each word (lowercase), which use it capitalized in the middle of a sentence (so it may be a name),
  // and which words also turn up uncapitalized (so they are not names).
  const uses = new Map(), proper = new Map(), plain = new Set(), add = (m, k, i) => { let s = m.get(k); if (!s) m.set(k, s = new Set()); s.add(i); };
  raw.forEach((s, i) => {
    for (const w of words(s)) { add(uses, w.toLowerCase(), i); if (w === w.toLowerCase()) plain.add(w); }
    for (const m of s.matchAll(/[\p{Ll},;] (\p{Lu}[\p{L}]{4,})/gu)) add(proper, m[1], i);
  });
  const edge = /[\p{L}\p{N}]/u, whole = (s, t) => { for (let p = s.indexOf(t); p >= 0; p = s.indexOf(t, p + 1)) if (!edge.test(s[p - 1]) && !edge.test(s[p + t.length] || " ")) return true; return false; };
  // says[i].get(j) = how strongly card i's text points at card j ({ s: 6 } = the full title, { s: 4, k } = a distinctive name k from the title).
  const says = all.map(() => new Map());
  const inTitles = new Map(); all.forEach((c, j) => new Set(words(c.t)).forEach(w => add(inTitles, w, j)));
  for (let j = 0; j < N; j++) {
    const t = name[j], w0 = words(t)[0];
    if (t.length > 4 && w0) for (const i of uses.get(w0) || []) if (i !== j && whole(text[i], t)) says[i].set(j, { s: 6 });
    const tw = words(all[j].t), person = tw.length > 1 && tw.every(w => /^\p{Lu}/u.test(w)); // for a person's name only the surname counts
    for (const w of new Set(person ? tw.slice(-1) : tw)) {
      if (w.length < 5 || !/^\p{Lu}/u.test(w) || !proper.has(w) || inTitles.get(w).size > 2 || plain.has(w.toLowerCase()) || RABBIT_COMMON.has(w)) continue;
      for (const i of proper.get(w)) if (i !== j && !says[i].has(j)) says[i].set(j, { s: 4, k: w });
    }
  }
  const saidBy = all.map(() => []); says.forEach((m, i) => m.forEach((v, j) => saidBy[j].push(i)));
  const gap = (i, j) => all[i].y != null && all[j].y != null ? Math.abs(all[i].y - all[j].y) : 400 + Math.abs(i - j);
  const era = (i, j) => all[i].y != null && all[j].y != null && Math.abs(all[i].y - all[j].y) <= 12;
  const score = (i, j) => (says[i].get(j)?.s || 0) + (says[j].get(i)?.s || 0) + (all[i].cat === all[j].cat ? 1 : 0) + (era(i, j) ? 2 : 0);
  const why = (i, j) => { const a = says[i].get(j), b = says[j].get(i); return a && !a.k ? "Named in this card" : b && !b.k ? "Names this card" : a || b ? `Linked by “${(a || b).k}”`
    : all[i].cat !== all[j].cat ? "Same years, another topic"
    : all[i].y == null || all[j].y == null || all[i].y === all[j].y ? "Same topic" : all[j].y < all[i].y ? "Same topic, earlier" : "Same topic, later"; };
  const byStrength = i => (a, b) => b.s - a.s || gap(i, a.j) - gap(i, b.j) || a.j - b.j;
  // Per topic, cards in date order (undated ones keep their place in the deck at the end).
  const topics = new Map(); all.forEach((c, i) => { if (!topics.has(c.cat)) topics.set(c.cat, []); topics.get(c.cat).push(i); });
  const place = new Array(N);
  for (const list of topics.values()) { list.sort((a, b) => (all[a].y ?? 1e6) - (all[b].y ?? 1e6) || a - b); list.forEach((i, k) => place[i] = k); }
  const dated = all.map((c, i) => i).filter(i => all[i].y != null).sort((a, b) => all[a].y - all[b].y || a - b), at = new Array(N); dated.forEach((i, k) => at[i] = k);
  const first = all.map((c, i) => {
    const list = [...new Set([...says[i].keys(), ...saidBy[i]])].map(j => ({ j, s: score(i, j) })).sort(byStrength(i)).slice(0, 5);
    const have = j => j == null || j === i || list.some(x => x.j === j), put = j => { if (!have(j) && list.length < 6) list.push({ j, s: score(i, j) }); };
    const line = topics.get(c.cat), k = place[i];
    put(line[k - 1]); put(line[k + 1]);
    // Sideways: the nearest cards in time from two other topics.
    if (c.y != null) {
      const seen = new Set([c.cat]); let n = 0;
      for (let d = 1; d < 40 && n < 2; d++) for (const j of [dated[at[i] + d], dated[at[i] - d]]) {
        if (j == null || !era(i, j) || seen.has(all[j].cat) || have(j) || n === 2) continue;
        seen.add(all[j].cat); put(j); n++;
      }
    }
    put(line[k - 2]); put(line[k + 2]); put(line[k - 3]); put(line[k + 3]);
    return list;
  });
  // Make links two-way where there is room, strongest first.
  const back = all.map(() => []);
  first.forEach((list, i) => list.forEach(({ j, s }) => { if (!first[j].some(x => x.j === i)) back[j].push({ j: i, s }); }));
  return first.map((list, i) => [...list, ...back[i].sort(byStrength(i))].slice(0, RABBIT_MAX).sort(byStrength(i)).map(x => ({ j: x.j, s: x.s, why: why(i, x.j) })));
}
/* Hops from one card to every other (breadth-first); prev lets us read a shortest path back. */
function rabbitBfs(g, from) {
  const dist = new Int16Array(g.length).fill(-1), prev = new Int16Array(g.length).fill(-1), q = [from]; dist[from] = 0;
  for (let h = 0; h < q.length; h++) { const i = q[h]; for (const { j } of g[i]) if (dist[j] < 0) { dist[j] = dist[i] + 1; prev[j] = i; q.push(j); } }
  return { dist, prev };
}

/* ---------- Rabbit hole: hop from a start card to a target card through linked cards ---------- */
function startRabbit() {
  const root = document.getElementById("rabbit"), N = ALL.length;
  const t0 = performance.now(), g = rabbitGraph.cache?.n === N ? rabbitGraph.cache.g : rabbitGraph(ALL);
  if (rabbitGraph.cache?.g !== g) rabbitGraph.cache = { n: N, g, ms: performance.now() - t0 };
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const firstLine = c => c.gist.split(/(?<=[.!?”])\s+(?=[A-Z“"])/)[0];
  const when = c => esc(c.cat) + (c.y != null ? ` · ${fmtYear(c.y)}` : "");
  const dateLabel = long => new Date().toLocaleDateString("en-US", { month: long ? "long" : "short", day: "numeric" });
  let daily = true, start, target, par, trail, hops, busy, over, giveArmed;

  // A fair puzzle: the target is 3 to 5 hops away, in another topic, and both ends are cards most people can place.
  function choose(rnd) {
    for (let tries = 0; tries < 400; tries++) {
      const s = Math.floor(rnd() * N), want = 3 + Math.floor(rnd() * 3), loose = tries > 200;
      if (!loose && ALL[s].d > 3) continue;
      const { dist } = rabbitBfs(g, s), ends = [];
      for (let j = 0; j < N; j++) if ((loose ? dist[j] >= 3 && dist[j] <= 5 : dist[j] === want && ALL[j].d <= 3) && ALL[j].cat !== ALL[s].cat) ends.push(j);
      if (ends.length) return [s, ends[Math.floor(rnd() * ends.length)]];
    }
    return null;
  }
  const shortest = (a, b) => { const { dist, prev } = rabbitBfs(g, a), path = []; if (dist[b] < 0) return null; for (let j = b; j >= 0; j = prev[j]) path.unshift(j); return path; };

  function load() {
    const pair = choose(daily ? seeded(+dayKey().replace(/-/g, "")) : Math.random);
    if (!pair) { root.innerHTML = `<p class="hint" style="text-align:center;margin-top:40px">No rabbit holes to dig today.</p>`; return; }
    [start, target] = pair; par = shortest(start, target).length - 1;
    trail = [start]; hops = 0; busy = false; over = false; giveArmed = false;
    const saved = daily && stats.rabbit?.[dayKey()];
    if (saved) { over = true; return done({ won: !!saved.w, hops: saved.h, again: true }); }
    draw();
    scrollTo(0, 0);
  }

  const crumbs = (list, cls = "") => `<ol class="rb-trail ${cls}">${list.map((i, n) => `<li><button class="rb-crumb${i === target ? " goal" : ""}" data-i="${i}" style="--tint:${tint(ALL[i].cat)}"><span>${ALL[i].t}</span></button></li>`).join("")}</ol>`;
  const wireCards = el => el.querySelectorAll("[data-i]").forEach(b => b.onclick = () => openCard(ALL[b.dataset.i]));

  function draw(hopped) {
    const here = trail.at(-1), c = ALL[here], T = ALL[target], links = g[here];
    root.innerHTML = `<div class="tl-game rb">
      <div class="bar"><span>${daily ? `Today's rabbit hole · ${dateLabel(true)}` : "A fresh rabbit hole"}</span><span class="rb-count" aria-live="polite"><b>${hops}</b> ${hops === 1 ? "hop" : "hops"} · par ${par}</span></div>
      ${hops ? "" : `<p class="hint rb-how">Hop from card to linked card until you land on the target. Par is the fewest hops it can take. Every card can be read along the way.</p>`}
      <div class="rb-target" style="--tint:${tint(T.cat)}"><span class="rb-ic">${svg("target")}</span>
        <div class="rb-tt"><div class="label">Get to</div><b>${T.t}</b><small>${when(T)}</small><p>${firstLine(T)}</p></div>
        <button class="rb-read" data-i="${target}" aria-label="Read the target card">${svg("book-open")}</button></div>
      ${crumbs(trail)}
      <div class="rb-now${hopped ? " arrive" : ""}"><span class="rb-ic big" style="background:${tint(c.cat)}">${svg(emo(c.cat))}</span>
        <div class="rb-nt"><div class="label">You are here · ${when(c)}</div><h2>${c.t}</h2><p>${c.gist}</p>
        <button class="rb-more" data-i="${here}">${svg("book-open")}Read the whole card</button></div></div>
      <div class="label rb-lab">Hop to</div>
      <div class="rb-links">${links.map(({ j, why }, n) => { const o = ALL[j]; return `<div class="rb-link${j === target ? " goal" : ""}${trail.includes(j) ? " seen" : ""}" style="--tint:${tint(o.cat)};animation-delay:${(hopped ? 160 : 0) + n * 45}ms">
          <button class="rb-go" data-n="${n}"><span class="rb-ic">${svg(j === target ? "target" : emo(o.cat))}</span>
            <span class="rb-lt"><b>${o.t}</b><small>${j === target ? "The target. " : ""}${esc(why)} · ${when(o)}</small></span><span class="k">${n + 1}</span></button>
          <button class="rb-read" data-i="${j}" aria-label="Read this card first">${svg("book-open")}</button></div>`; }).join("")}</div>
      <div class="rb-foot"><button class="btn" data-a="undo" ${trail.length > 1 ? "" : "disabled"}>${svg("rotate-ccw")}Undo last hop</button><button class="btn" data-a="give">Give up</button></div>
      <div class="tl-keys"><kbd>1</kbd>–<kbd>${links.length}</kbd> to hop · <kbd>Backspace</kbd> to undo (it costs a hop)</div></div>`;
    wireCards(root);
    root.querySelectorAll(".rb-go").forEach(b => b.onclick = () => hop(+b.dataset.n));
    root.querySelector('[data-a="undo"]').onclick = undo;
    root.querySelector('[data-a="give"]').onclick = e => {
      if (!giveArmed) { giveArmed = true; e.currentTarget.textContent = "Sure? Tap again to give up"; setTimeout(() => { giveArmed = false; const b = root.querySelector('[data-a="give"]'); if (b && mode === "rabbit" && !over) b.textContent = "Give up"; }, 3500); return; }
      over = true; logGame(false); save(false); done({ won: false, hops });
    };
    if (hopped) {
      root.querySelector(".rb-trail li:last-child").classList.add("new");
      root.querySelector(".rb-count b").classList.add("tick");
      if (scrollY > 8) scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
    }
  }

  function hop(n) {
    const link = g[trail.at(-1)][n], tile = root.querySelectorAll(".rb-link")[n];
    if (busy || over || !link || !tile) return;
    busy = true;
    const land = () => {
      if (mode !== "rabbit") return;
      busy = false; trail.push(link.j); hops++;
      if (link.j === target) { over = true; logGame(true); save(true); done({ won: true, hops }); } else draw(true);
    };
    if (calm) return land();
    // The chosen card slides up to take the place of the current one; the rest fall away.
    const now = root.querySelector(".rb-now"), a = tile.getBoundingClientRect(), b = now.getBoundingClientRect();
    root.querySelector(".rb").classList.add("hopping"); tile.classList.add("going");
    tile.animate([{ transform: "none" }, { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px)` }], { duration: 340, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" });
    setTimeout(land, 330);
  }
  function undo() {
    if (busy || over || trail.length < 2) return;
    trail.pop(); hops++; draw(true);
  }
  function save(won) {
    if (!daily) return;
    (stats.rabbit ||= {})[dayKey()] = { h: hops, p: par, w: won ? 1 : 0 };
    const keys = Object.keys(stats.rabbit).sort(); while (keys.length > 60) delete stats.rabbit[keys.shift()];
    saveStats();
  }

  function done({ won, hops: n, again }) {
    const extra = n - par, best = shortest(start, target), fresh = !again;
    if (won && extra <= 0 && fresh) party();
    const line = !won ? "This one got away. Here is a shortest way through." : extra <= 0 ? "Right on par. Nobody gets there faster." : extra === 1 ? "One over par. So close to the shortest way." : `${extra} over par. The scenic route counts too.`;
    const walked = fresh && trail.length > 1;
    root.innerHTML = `<div class="tl-game rb"><div class="qcard done rb-done"><div class="label">${daily ? `Today's rabbit hole · ${dateLabel(true)}` : "Rabbit hole"}</div>
      <div class="rb-ends"><button data-i="${start}">${ALL[start].t}</button><span aria-label="to">→</span><button data-i="${target}">${ALL[target].t}</button></div>
      <div class="big">${won ? `${n} ${n === 1 ? "hop" : "hops"}` : "Gave up"}</div>
      <p>${won ? `Par ${par}. ` : ""}${line}${again ? " Come back tomorrow for a new one." : ""}</p>
      ${walked ? `<div class="rb-route"><div class="label">Your trail</div>${crumbs(trail, "flow")}</div>` : ""}
      ${!won || extra > 0 || !walked ? `<div class="rb-route"><div class="label">${won && extra <= 0 ? "The way through" : `A shortest way · ${par} hops`}</div>${crumbs(best, "flow")}</div>` : ""}
      <p class="hint rb-tip">Tap any card to read it.</p>
      <div class="done-btns"><button class="btn primary" data-a="more">Another one</button><button class="btn" data-a="share">Share</button></div><p class="hint share-note" hidden></p></div></div>`;
    wireCards(root);
    root.querySelector('[data-a="more"]').onclick = () => { daily = false; load(); };
    root.querySelector('[data-a="share"]').onclick = async () => {
      const text = `Reference Cards · Rabbit hole${daily ? `, ${dateLabel()}` : ""}\n${ALL[start].t} → ${ALL[target].t}\n${won ? `${n} ${n === 1 ? "hop" : "hops"}, par ${par}` : `Gave up, par ${par}`}\n`;
      const url = `${location.origin}${location.pathname}#/go/rabbit`, note = root.querySelector(".share-note");
      try { if (navigator.share) await navigator.share({ text, url }); else { await navigator.clipboard.writeText(text + url); note.textContent = "Copied. Paste it to a friend."; note.hidden = false; } } catch { note.textContent = text + url; note.hidden = false; }
    };
    scrollTo(0, 0);
  }

  gameKeys.rabbit = e => {
    if (over || (typeof sheetOpen !== "undefined" && sheetOpen) || e.target.closest?.("input, textarea")) return;
    const n = +e.key;
    if (n >= 1 && n <= RABBIT_MAX) hop(n - 1);
    else if (e.key === "Backspace") { e.preventDefault(); undo(); }
  };
  load();
}
