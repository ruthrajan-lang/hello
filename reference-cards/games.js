// More games for Reference Cards: Streak run, Put them in order, Picture reveal and Common thread, plus the card collection.
// Loaded before the main script in index.html and uses its helpers (h, shuffle, pool, logGame, toast, …) when a game starts.

const bestOf = (id, n) => { const b = stats.best ||= {}; if (n > (b[id] || 0)) { b[id] = n; saveStats(); return true; } return false; };
const RARITY = ["", "Common", "Familiar", "Well-read", "Deep cut", "Rare find"];

/* ---------- Streak run: keep answering until your first miss ---------- */
function startRun() {
  const root = document.getElementById("run");
  let queue = [], streak = 0, cur, answered, over;
  const refill = () => { queue = pickCards(pool()).slice(0, 60); };
  function draw() {
    if (!queue.length) refill();
    if (!queue.length) { root.innerHTML = `<p class="hint" style="text-align:center;margin-top:40px">No cards here yet.</p>`; return; }
    const c = queue.shift(), q = pick(questionsFor(c).filter(x => !x.pic));
    cur = { c, q, opts: shuffle([q.a, ...q.w]) }; answered = false; over = false;
    const best = stats.best?.run || 0;
    root.innerHTML = `<div class="tl-game mf run">
      <div class="run-top"><span class="run-n" aria-label="Current streak">${svg("flame")}<b>${streak}</b></span><span class="hint">Best ${Math.max(best, streak)}</span></div>
      <div class="mf-card"><div class="label">${esc(c.cat)}${q.quote ? " · someone says" : ""}</div>
        <div class="mf-s">${q.quote ? `“${q.quote}”<small>What do they mean?</small>` : q.prompt}</div>
        <div class="mc-opts${cur.opts.some(o => o.length > 42) ? " one" : ""}">${cur.opts.map((o, n) => `<button class="mf-b" data-n="${n}"><span class="k">${n + 1}</span><span></span></button>`).join("")}</div>
        <div class="mf-slot"></div></div>
      <div class="tl-keys"><kbd>1</kbd>–<kbd>4</kbd> to answer · <kbd>Enter</kbd> for next</div></div>`;
    root.querySelectorAll(".mf-b").forEach((b, n) => { b.lastChild.textContent = cur.opts[n]; b.onclick = () => choose(n); });
  }
  function choose(n) {
    if (answered) return; answered = true;
    const { c, q, opts } = cur, ok = opts[n] === q.a;
    markMissed(c, !ok);
    root.querySelectorAll(".mf-b").forEach((b, k) => { b.disabled = true; if (opts[k] === q.a) b.classList.add("right"); else if (k === n) b.classList.add("wrong"); });
    if (ok) {
      streak++;
      const el = root.querySelector(".run-n"); el.querySelector("b").textContent = streak; el.classList.add("bump");
      root.querySelector(".mf-slot").innerHTML = `<div class="mf-res"><div class="verdict good">Right · ${esc(c.t)}</div><p>${c.why}</p><button class="btn primary">Next →</button></div>`;
      root.querySelector(".mf-res .btn").onclick = draw;
    } else {
      over = true;
      const record = bestOf("run", streak);
      if (record && streak >= 3) party();
      root.querySelector(".mf-slot").innerHTML = `<div class="mf-res"><div class="verdict bad">Run over · it was ${esc(q.a)}</div>
        <p><b>${c.t}.</b> ${c.gist}</p>
        <div class="run-end"><div class="big">${streak}</div><div>${streak === 1 ? "answer" : "answers"} in a row${record && streak ? " · a new best" : ` · best ${stats.best?.run || 0}`}</div></div>
        <div class="done-btns"><button class="btn primary">Run again</button><button class="btn" data-card>Open the card</button></div></div>`;
      root.querySelector(".mf-res .btn.primary").onclick = () => { streak = 0; draw(); };
      root.querySelector("[data-card]").onclick = () => openCard(c);
    }
    const next = root.querySelector(".mf-res .btn");
    setTimeout(() => next.focus({ preventScroll: true }), 0);
    const r = next.getBoundingClientRect();
    if (r.bottom > innerHeight - 24) scrollBy({ top: r.bottom - innerHeight + 40, behavior: "smooth" });
  }
  gameKeys.run = e => {
    const n = +e.key;
    if (!answered && n >= 1 && n <= 4) choose(n - 1);
    else if (answered && (e.key === "ArrowRight" || (e.key === "Enter" && !e.target.closest("button, a")))) { e.preventDefault(); root.querySelector(".mf-res .btn")?.click(); }
  };
  draw();
}

/* ---------- Put them in order: drag five cards into date order ---------- */
function startOrder() {
  const root = document.getElementById("order");
  const dated = pool().filter(c => c.y != null);
  if (dated.length < 5) { root.innerHTML = `<p class="hint" style="text-align:center;margin-top:40px">This topic needs at least five dated cards.</p>`; return; }
  const ROUNDS = 5; let round = 0, score = 0, items, checked;
  function deal() {
    // Five cards with different years, not too close together on recent dates to be fair.
    const picked = [];
    for (const c of shuffle(dated)) { if (!picked.some(p => p.y === c.y)) picked.push(c); if (picked.length === 5) break; }
    items = picked; checked = false; draw();
  }
  function draw() {
    if (round === ROUNDS) {
      const perfect = score === ROUNDS * 5; if (score >= ROUNDS * 4) party(); bestOf("order", score);
      root.innerHTML = `<div class="qcard done" style="max-width:560px;margin:0 auto 64px"><div class="label">Put them in order</div>
        <div class="big">${score}/${ROUNDS * 5}</div><p>${perfect ? "Every card in its place." : score >= ROUNDS * 3 ? "A good feel for when things happened." : "Dates are slippery. The Story walks through them in order."}</p>
        <div><button class="btn primary">New round</button></div></div>`;
      root.querySelector("button").onclick = () => { round = 0; score = 0; deal(); };
      return;
    }
    root.innerHTML = `<div class="tl-game ord">
      <div class="bar"><span>${round + 1} of ${ROUNDS}</span><span>Score ${score}</span></div>
      <div class="progress"><i style="width:${round / ROUNDS * 100}%"></i></div>
      <p class="hint ord-hint">Drag the cards so the earliest is on top.</p>
      <div class="ord-ends"><span>Earliest</span></div>
      <ol class="ord-list">${items.map((c, n) => `<li class="ord-item" data-n="${n}"><span class="grip" aria-hidden="true"></span>
        <span class="thumb" style="background-color:${tint(c.cat)}">${svg(emo(c.cat))}</span>
        <span class="ot"><b>${c.t}</b><small>${esc(undated(c.m))}</small></span>
        <span class="oy"></span>
        <span class="ord-move"><button aria-label="Move up" data-d="-1">↑</button><button aria-label="Move down" data-d="1">↓</button></span></li>`).join("")}</ol>
      <div class="ord-ends"><span>Latest</span></div>
      <div class="ord-foot"><button class="btn primary">Check the order</button></div></div>`;
    const list = root.querySelector(".ord-list");
    list.querySelectorAll(".ord-item").forEach(li => {
      paint(li.querySelector(".thumb"), cardImg(items[li.dataset.n]));
      li.querySelectorAll(".ord-move button").forEach(b => b.onclick = e => { e.stopPropagation(); move(li, +b.dataset.d); });
      li.addEventListener("pointerdown", e => startDrag(e, li));
    });
    root.querySelector(".ord-foot .btn").onclick = check;
  }
  // Rows slide to their new place (FLIP: measure, move, then animate from the old position).
  function reflow(list, change) {
    const before = new Map([...list.children].map(el => [el, el.getBoundingClientRect().top]));
    change();
    for (const el of list.children) {
      const dy = before.get(el) - el.getBoundingClientRect().top;
      if (dy && !el.classList.contains("drag")) el.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: 180, easing: "cubic-bezier(.2,.8,.3,1)" });
    }
  }
  function move(li, d) {
    if (checked) return;
    const list = li.parentNode, sib = d < 0 ? li.previousElementSibling : li.nextElementSibling;
    if (!sib) return;
    reflow(list, () => d < 0 ? list.insertBefore(li, sib) : list.insertBefore(sib, li));
    li.querySelector(`[data-d="${d}"]`).focus();
  }
  function startDrag(e, li) {
    if (checked || e.target.closest("button") || (e.pointerType === "mouse" && e.button)) return;
    const list = li.parentNode, y0 = e.clientY; let moved = false, base = li.getBoundingClientRect().top;
    const onMove = ev => {
      if (!moved && Math.abs(ev.clientY - y0) < 6) return;
      if (!moved) { moved = true; li.classList.add("drag"); li.setPointerCapture(e.pointerId); }
      ev.preventDefault();
      const mid = ev.clientY;
      const prev = li.previousElementSibling, next = li.nextElementSibling;
      if (prev && mid < prev.getBoundingClientRect().top + prev.offsetHeight / 2) reflow(list, () => list.insertBefore(li, prev));
      else if (next && mid > next.getBoundingClientRect().top + next.offsetHeight / 2) reflow(list, () => list.insertBefore(next, li));
      li.style.transform = ""; base = li.getBoundingClientRect().top;
      li.style.transform = `translateY(${ev.clientY - base - li.offsetHeight / 2}px) scale(1.02)`;
    };
    const onUp = () => {
      li.removeEventListener("pointermove", onMove); li.removeEventListener("pointerup", onUp); li.removeEventListener("pointercancel", onUp);
      if (moved) { li.classList.remove("drag"); li.animate([{ transform: li.style.transform }, { transform: "none" }], { duration: 160, easing: "ease-out" }); li.style.transform = ""; }
    };
    li.addEventListener("pointermove", onMove); li.addEventListener("pointerup", onUp); li.addEventListener("pointercancel", onUp);
  }
  function check() {
    if (checked) { round++; return round === ROUNDS ? draw() : deal(); }
    checked = true;
    const list = root.querySelector(".ord-list"), rows = [...list.children], right = [...items].sort((a, b) => a.y - b.y);
    let got = 0;
    rows.forEach((li, pos) => {
      const c = items[li.dataset.n], ok = right[pos] === c; if (ok) got++;
      logGame(ok);
      li.classList.add(ok ? "ok" : "no"); li.querySelector(".oy").textContent = fmtYear(c.y);
      li.style.animationDelay = pos * 90 + "ms";
    });
    score += got;
    root.querySelector(".ord").classList.add("checked");
    root.querySelector(".ord-hint").textContent = got === 5 ? "All five in the right place." : `${got} of 5 in the right place. Here is the true order.`;
    // Slide the cards into the true order so the answer is visible.
    setTimeout(() => reflow(list, () => right.forEach(c => list.append(rows.find(li => items[li.dataset.n] === c)))), 900);
    const btn = root.querySelector(".ord-foot .btn"); btn.textContent = round + 1 === ROUNDS ? "See results" : "Next →";
    root.querySelector(".bar span:last-child").textContent = `Score ${score}`;
    list.querySelectorAll(".ord-item").forEach(li => li.onclick = () => openCard(items[li.dataset.n]));
  }
  gameKeys.order = e => { if (e.key === "Enter" && !e.target.closest("button, a")) { e.preventDefault(); check(); } };
  deal();
}

/* ---------- Picture reveal: a blurred picture sharpens; answer early for more points ---------- */
function startReveal() {
  const root = document.getElementById("reveal");
  const ROUNDS = 8, SECS = 12;
  let order, i, total, cur, answered, t0, raf;
  const candidates = () => shuffle(pool().flatMap(c => c.qs.filter(q => q[5]).map(q => ({ c, prompt: q[0], a: q[1], w: q.slice(2, 5), pic: q[5] }))));
  async function next() {
    cancelAnimationFrame(raf);
    if (i === ROUNDS || !order.length) return finish();
    root.innerHTML = `<p class="hint" style="text-align:center;margin-top:60px">Finding a picture…</p>`;
    let q, src;
    while (order.length && !src) { q = order.shift(); src = await Promise.race([wikiImage(q.pic), new Promise(r => setTimeout(r, 6000, null))]); if (mode !== "reveal") return; }
    if (!src) return finish();
    cur = { ...q, opts: shuffle([q.a, ...q.w]) }; answered = false;
    root.innerHTML = `<div class="tl-game mf rev">
      <div class="bar"><span>${i + 1} of ${ROUNDS}</span><span>${total} points</span></div>
      <div class="progress"><i style="width:${i / ROUNDS * 100}%"></i></div>
      <div class="mf-card"><div class="rev-pic"><div class="rev-img"></div><div class="rev-timer"><i></i></div><span class="rev-pts">100</span></div>
        <div class="mf-s rev-q">${q.prompt}</div>
        <div class="mc-opts">${cur.opts.map((o, n) => `<button class="mf-b" data-n="${n}"><span class="k">${n + 1}</span><span></span></button>`).join("")}</div>
        <div class="mf-slot"></div></div>
      <div class="tl-keys"><kbd>1</kbd>–<kbd>4</kbd> to answer · <kbd>Enter</kbd> for next</div></div>`;
    root.querySelectorAll(".mf-b").forEach((b, n) => { b.lastChild.textContent = cur.opts[n]; b.onclick = () => choose(n); });
    const img = root.querySelector(".rev-img"), bar = root.querySelector(".rev-timer i"), pts = root.querySelector(".rev-pts");
    img.style.backgroundImage = `url("${src}")`;
    t0 = performance.now();
    (function tick(t) {
      const p = Math.min(1, (t - t0) / (SECS * 1000));
      // The picture starts as a soft blur of color and sharpens; the last stretch is nearly clear.
      img.style.filter = `blur(${(30 * (1 - p) ** 1.6).toFixed(1)}px) saturate(${(0.6 + 0.4 * p).toFixed(2)})`;
      img.style.transform = `scale(${(1.25 - 0.25 * p).toFixed(3)})`;
      bar.style.width = (100 - p * 100) + "%"; pts.textContent = Math.round(100 - 80 * p);
      if (!answered && p < 1) raf = requestAnimationFrame(tick);
    })(t0);
  }
  function choose(n) {
    if (answered) return; answered = true; cancelAnimationFrame(raf);
    const p = Math.min(1, (performance.now() - t0) / (SECS * 1000)), ok = cur.opts[n] === cur.a, pts = ok ? Math.round(100 - 80 * p) : 0;
    total += pts; logGame(ok, cur.c);
    const img = root.querySelector(".rev-img"); img.style.transition = "filter .5s, transform .5s"; img.style.filter = "none"; img.style.transform = "none";
    root.querySelector(".rev-pts").textContent = ok ? `+${pts}` : "0"; root.querySelector(".rev-pts").classList.add(ok ? "good" : "bad");
    root.querySelectorAll(".mf-b").forEach((b, k) => { b.disabled = true; if (cur.opts[k] === cur.a) b.classList.add("right"); else if (k === n) b.classList.add("wrong"); });
    root.querySelector(".bar span:last-child").textContent = `${total} points`;
    root.querySelector(".mf-slot").innerHTML = `<div class="mf-res"><div class="verdict ${ok ? "good" : "bad"}">${ok ? `Right · +${pts} points` : `Not quite: ${esc(cur.a)}`}</div>
      <p><b>${cur.c.t}.</b> ${cur.c.gist}</p><button class="btn primary">${i + 1 === ROUNDS ? "See results" : "Next →"}</button></div>`;
    const btn = root.querySelector(".mf-res .btn"); btn.onclick = () => { i++; next(); };
    setTimeout(() => btn.focus({ preventScroll: true }), 0);
    const r = btn.getBoundingClientRect();
    if (r.bottom > innerHeight - 24) scrollBy({ top: r.bottom - innerHeight + 40, behavior: "smooth" });
  }
  function finish() {
    if (!i) { root.innerHTML = `<p class="hint" style="text-align:center;margin-top:40px">${navigator.onLine === false ? "Picture reveal needs a connection to load pictures." : "No pictures to show for this topic yet. Try Everything."}</p>`; return; }
    const record = bestOf("reveal", total); if (total >= i * 70) party();
    root.innerHTML = `<div class="qcard done" style="max-width:560px;margin:0 auto 64px"><div class="label">Picture reveal</div>
      <div class="big">${total}</div><p>points from ${i} picture${i === 1 ? "" : "s"}${record ? " · a new best" : ` · best ${stats.best?.reveal || 0}`}</p>
      <div><button class="btn primary">New round</button></div></div>`;
    root.querySelector("button").onclick = reset;
  }
  const reset = () => { order = candidates(); i = 0; total = 0; next(); };
  gameKeys.reveal = e => {
    const n = +e.key;
    if (cur && !answered && n >= 1 && n <= 4) choose(n - 1);
    else if (answered && (e.key === "ArrowRight" || (e.key === "Enter" && !e.target.closest("button, a")))) { e.preventDefault(); root.querySelector(".mf-res .btn")?.click(); }
  };
  reset();
}

/* ---------- Common thread: sort sixteen cards into four hidden groups ---------- */
function startThread() {
  const root = document.getElementById("thread");
  const all = (window.THREADS || []).filter(p => p.groups.every(g => g.cards.every(t => BY_TITLE[t])));
  if (!all.length) { root.innerHTML = `<p class="hint" style="text-align:center;margin-top:40px">No puzzles yet.</p>`; return; }
  const dayN = Math.floor((new Date(dayKey()) - new Date("2026-01-01")) / 864e5);
  let idx = ((dayN % all.length) + all.length) % all.length, daily = true;
  const COLORS = ["#f6d98f", "#bfe0c4", "#bcd6ea", "#dcc8ec"];
  let puzzle, tiles, picked, solved, lives, guesses, done;
  function load() {
    puzzle = all[idx];
    const rnd = seeded(idx * 7919 + 17), flat = puzzle.groups.flatMap((g, gi) => g.cards.map(t => ({ t, gi })));
    tiles = flat.map(v => [rnd(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
    picked = new Set(); solved = []; lives = 4; guesses = []; done = false;
    const saved = daily && stats.thread?.[dayKey()];
    if (saved) { guesses = saved.g; solved = saved.s; lives = saved.l; done = true; tiles = tiles.filter(x => !solved.includes(x.gi)); }
    draw();
  }
  function draw() {
    const left = tiles.filter(x => !solved.includes(x.gi));
    root.innerHTML = `<div class="tl-game thr">
      <div class="bar"><span>${daily ? `Today's puzzle · ${new Date().toLocaleDateString("en-US", { month: "long", day: "numeric" })}` : `Puzzle ${idx + 1} of ${all.length}`}</span><span class="thr-lives" aria-label="${lives} mistakes left">${[0, 1, 2, 3].map(n => `<i class="${n < lives ? "on" : ""}"></i>`).join("")}</span></div>
      <p class="hint thr-hint">Find four groups of four cards that share something.</p>
      <div class="thr-solved">${solved.map(gi => groupBar(gi)).join("")}</div>
      <div class="thr-grid">${left.map(x => `<button class="thr-tile${picked.has(x.t) ? " on" : ""}" aria-pressed="${picked.has(x.t)}"><span></span></button>`).join("")}</div>
      <div class="thr-foot"></div></div>`;
    root.querySelectorAll(".thr-tile").forEach((b, n) => { b.firstChild.textContent = left[n].t; b.onclick = () => toggle(left[n].t, b); });
    root.querySelectorAll(".thr-group li button").forEach(b => b.onclick = () => openCard(BY_TITLE[b.textContent]));
    foot();
  }
  const groupBar = gi => { const g = puzzle.groups[gi]; return `<div class="thr-group" style="background:${COLORS[gi]}"><b>${esc(g.label)}</b>${g.why ? `<small>${esc(g.why)}</small>` : ""}<ul>${g.cards.map(t => `<li><button>${t}</button></li>`).join("")}</ul></div>`; };
  function foot() {
    const f = root.querySelector(".thr-foot");
    if (done) {
      const won = solved.length === 4 && lives > 0;
      f.innerHTML = `<div class="thr-end"><b>${won ? (lives === 4 ? "Flawless." : "Solved.") : "Out of guesses."}</b> ${won ? `${4 - lives} mistake${4 - lives === 1 ? "" : "s"}.` : "The groups are above. Tap any card to read it."}
        <div class="squares thr-sq">${guesses.map(g => `<span>${g.map(gi => `<i style="background:${COLORS[gi]}"></i>`).join("")}</span>`).join("")}</div>
        <div class="done-btns"><button class="btn primary" data-a="more">${daily ? "Play another puzzle" : "Another puzzle"}</button><button class="btn" data-a="share">Share</button></div><p class="hint share-note" hidden></p></div>`;
      f.querySelector('[data-a="more"]').onclick = () => { daily = false; let n; do n = Math.floor(Math.random() * all.length); while (all.length > 1 && n === idx); idx = n; load(); };
      f.querySelector('[data-a="share"]').onclick = async () => {
        const sq = ["🟨", "🟩", "🟦", "🟪"], text = `Reference Cards · Common thread${daily ? `, ${new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })}` : ""}\n${guesses.map(g => g.map(gi => sq[gi]).join("")).join("\n")}\n`;
        const url = `${location.origin}${location.pathname}#/go/thread`, note = f.querySelector(".share-note");
        try { if (navigator.share) await navigator.share({ text, url }); else { await navigator.clipboard.writeText(text + url); note.textContent = "Copied. Paste it to a friend."; note.hidden = false; } } catch { note.textContent = url; note.hidden = false; }
      };
      return;
    }
    f.innerHTML = `<button class="btn" data-a="shuffle">Shuffle</button><button class="btn" data-a="clear" ${picked.size ? "" : "disabled"}>Clear</button><button class="btn primary" data-a="go" ${picked.size === 4 ? "" : "disabled"}>Submit</button>`;
    f.querySelector('[data-a="shuffle"]').onclick = () => { tiles = shuffle(tiles); draw(); };
    f.querySelector('[data-a="clear"]').onclick = () => { picked.clear(); draw(); };
    f.querySelector('[data-a="go"]').onclick = submit;
  }
  function toggle(t, b) {
    if (done) return;
    if (picked.has(t)) picked.delete(t); else if (picked.size < 4) picked.add(t); else return;
    b.classList.toggle("on", picked.has(t)); b.setAttribute("aria-pressed", picked.has(t)); foot();
  }
  function submit() {
    if (picked.size !== 4 || done) return;
    const sel = tiles.filter(x => picked.has(x.t)), counts = [0, 0, 0, 0]; sel.forEach(x => counts[x.gi]++);
    const gi = counts.indexOf(4), key = [...picked].sort().join("|");
    if (guesses.some(g => g.key === key)) { root.querySelector(".thr-hint").textContent = "You already tried that set."; return; }
    const row = sel.map(x => x.gi); row.key = key; guesses.push(row);
    const btns = [...root.querySelectorAll(".thr-tile.on")];
    logGame(gi >= 0);
    if (gi >= 0) {
      btns.forEach((b, n) => { b.style.animationDelay = n * 70 + "ms"; b.classList.add("hop"); });
      setTimeout(() => { solved.push(gi); picked.clear(); if (solved.length === 4) finish(); draw(); root.querySelector(".thr-group:last-child")?.classList.add("in"); }, 620);
    } else {
      lives--; btns.forEach(b => b.classList.add("nope"));
      root.querySelector(".thr-hint").textContent = Math.max(...counts) === 3 ? "One away." : "Not a group.";
      root.querySelectorAll(".thr-lives i").forEach((el, n) => el.classList.toggle("on", n < lives));
      setTimeout(() => { btns.forEach(b => b.classList.remove("nope")); if (!lives) { // out of guesses: reveal the rest
        puzzle.groups.forEach((_, g) => solved.includes(g) || solved.push(g)); finish(); draw(); } }, 500);
    }
  }
  function finish() {
    done = true; picked.clear();
    const won = lives > 0; if (won) party();
    if (daily) { (stats.thread ||= {})[dayKey()] = { g: guesses.map(g => [...g]), s: solved, l: lives }; const keys = Object.keys(stats.thread).sort(); while (keys.length > 60) delete stats.thread[keys.shift()]; saveStats(); }
  }
  gameKeys.thread = e => { if (e.key === "Enter" && !e.target.closest("button, a")) { e.preventDefault(); submit(); } };
  load();
}

/* ---------- Collection: every card you've got right, sorted by how rare it is ---------- */
function collectionScreen(root) {
  const tiers = [5, 4, 3, 2, 1].map(d => { const cards = ALL.filter(c => c.d === d); return { d, cards, have: cards.filter(c => knownSet.has(c.t)) }; }).filter(t => t.cards.length);
  root.innerHTML = `<div class="screen">
    <a class="backlink" href="#/you">‹ You</a>
    <h1 class="lt">Collection</h1>
    <p class="note" style="margin:-10px 0 18px">Get a card right in any game and it lands here. The rarer the reference, the better the find.</p>
    <div class="col-sum">${tiers.map(t => `<a class="col-chip r${t.d}" href="#col-${t.d}"><b>${t.have.length}</b><small>of ${t.cards.length}</small><span>${RARITY[t.d]}</span></a>`).join("")}</div>
    ${tiers.map(t => `<div class="section-h" id="col-${t.d}"><h2>${RARITY[t.d]}</h2><span class="muted-s">${t.have.length} of ${t.cards.length}</span></div>
      ${t.have.length ? `<div class="col-grid">${t.have.sort((a, b) => a.t.localeCompare(b.t)).map(c => `<button class="col-card r${t.d}" data-t="${esc(c.t)}"><span class="pic" style="background-color:${tint(c.cat)}">${svg(emo(c.cat))}</span><b>${c.t}</b><small>${esc(c.cat)}</small></button>`).join("")}
        ${t.cards.length > t.have.length ? `<div class="col-card locked"><span class="pic">${svg("layers")}</span><b>${t.cards.length - t.have.length} more</b><small>still to find</small></div>` : ""}</div>`
        : `<p class="note">None yet. ${t.d >= 4 ? "Try Quiz on Harder to meet some." : "Play any game to start."}</p>`}`).join("")}
  </div>`;
  root.querySelectorAll(".col-card[data-t]").forEach(b => { const c = BY_TITLE[b.dataset.t]; lazy(b.querySelector(".pic"), cardImg(c)); b.onclick = () => openCard(c); });
  root.querySelectorAll(".col-chip").forEach(a => a.onclick = e => { e.preventDefault(); document.getElementById(a.getAttribute("href").slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" }); });
}
