// Signal: a cooperative one-word-clue game on one phone, in the spirit of Codenames.
// Sixteen cards: some are "ours", the rest are neutral, one is the trap. A clue-giver who can see the key gives
// one word and a number; the guessers pick cards. Solo mode lets the app give the clues (from the Common thread groups).

const signalState = { gen: 0 };
const SIGNAL_GRAVE = /genocid|holocaust|slave|massacre|atrocit|lynch|concentration camp|famine|suicide|apartheid|ethnic cleansing|\brape|murdered|killing fields|atomic bomb/i;
const SIGNAL_ICON = {
  trap: `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>`,
  eye: `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
  users: `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
};

function startSignal() {
  const root = document.getElementById("signal");
  const S = signalState, gen = ++S.gen;
  const alive = () => gen === S.gen && mode === "signal";
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const later = (ms, fn) => setTimeout(() => { if (alive()) fn(); }, ms);
  const buzz = p => { try { navigator.vibrate?.(p); } catch {} };

  let solo = false, board, need, maxClues, clues, cur, found, phase = "intro", sel = -1, busy = false, soloGroups, kbAt = 0;
  const oursLeft = () => need - found;
  const ROLE_NAME = { ours: "Ours", neutral: "Neutral", trap: "The trap" };

  /* ---------- Dealing ---------- */
  function deal() {
    found = 0; clues = []; cur = null; sel = -1; busy = false;
    if (solo) {
      const ok = (window.THREADS || []).filter(p => p.groups.length === 4 && p.groups.every(g => g.cards.length === 4 && g.cards.every(t => BY_TITLE[t])));
      const puzzle = pick(ok), gs = shuffle(puzzle.groups);
      soloGroups = gs.slice(0, 2).map(g => ({ label: g.label, why: g.why, cards: g.cards }));
      const rest = shuffle([...gs[2].cards, ...gs[3].cards]);
      board = shuffle([
        ...soloGroups.flatMap((g, k) => g.cards.map(t => ({ c: BY_TITLE[t], role: "ours", grp: k }))),
        ...rest.map((t, n) => ({ c: BY_TITLE[t], role: n ? "neutral" : "trap" })),
      ]);
      need = 8; maxClues = 4;
    } else {
      // Sixteen short, fairly well-known titles from a mix of topics: mostly everyday names, a few stretches.
      const ok = shuffle(ALL.filter(c => c.t.length <= 28 && c.d <= 3 && !SIGNAL_GRAVE.test(c.t + " " + c.gist)));
      const per = {}, got = [];
      const take = (list, n) => { for (const c of list) { if (got.length >= n) break; if (got.includes(c) || (per[c.cat] || 0) >= 2) continue; per[c.cat] = (per[c.cat] || 0) + 1; got.push(c); } };
      take(ok.filter(c => c.d <= 2), 11); take(ok, 16);
      const roles = shuffle([...Array(7).fill("ours"), ...Array(8).fill("neutral"), "trap"]);
      board = shuffle(got).map((c, n) => ({ c, role: roles[n] }));
      need = 7; maxClues = 5;
    }
    board.forEach(b => b.shown = false);
  }

  /* ---------- Screens slide in from the right; the old one leaves to the left ---------- */
  function swap(html, wire) {
    const old = root.firstElementChild;
    const put = () => { root.innerHTML = html; if (old) root.firstElementChild.classList.add("sg-in"); wire?.(root.firstElementChild); scrollTo(0, 0); };
    if (!old || calm) return put();
    old.classList.add("sg-out"); later(170, put);
  }
  const pips = (n, on, cls = "") => `<span class="sg-pips ${cls}" aria-hidden="true">${Array.from({ length: n }, (_, k) => `<i class="${k < on ? "on" : ""}"></i>`).join("")}</span>`;
  const status = () => `<div class="bar sg-bar"><span>Clue ${Math.min(clues.length + (phase === "key" ? 1 : 0), maxClues)} of ${maxClues}</span><span class="sg-found">Found ${found} of ${need} ${pips(need, found)}</span></div>`;

  /* ---------- Intro ---------- */
  function intro() {
    phase = "intro";
    const best = stats.best?.signal, soloBest = stats.signal?.solo;
    swap(`<div class="tl-game sg sg-intro"><div class="mf-card">
        <div class="sg-hero" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(n => `<i class="${[0, 4, 5].includes(n) ? "o" : n === 7 ? "t" : ""}" style="animation-delay:${n * 45}ms"></i>`).join("")}</div>
        <h2 class="sg-h">Signal</h2>
        <p class="sg-how">One of you sees the secret key and gives a <b>one-word clue</b> plus a number. Everyone else finds your 7 cards on the board.</p>
        <p class="sg-how sub">A neutral card ends the turn. The trap ends the game. You have 5 clues.</p>
        <div class="sg-modes"><button class="btn primary sg-go" data-solo="0">${SIGNAL_ICON.users}<span>Play together<small>2 or more, one phone</small></span></button>
          <button class="btn sg-go" data-solo="1">${svg("wifi")}<span>Play solo<small>The app gives the clues: 8 cards, 4 clues</small></span></button></div>
        ${best || soloBest ? `<p class="hint sg-best">${best ? `Best together: ${best} of 5` : ""}${best && soloBest ? " · " : ""}${soloBest ? `Best solo: ${soloBest} of 3` : ""}</p>` : ""}
      </div></div>`, el => {
      el.querySelectorAll(".sg-go").forEach(b => b.onclick = () => { solo = b.dataset.solo === "1"; newGame(); });
    });
  }
  function newGame() { deal(); if (solo) soloClue(); else handToGiver(true); }

  /* ---------- Handover cards ---------- */
  function hand(o, go) {
    swap(`<div class="tl-game sg sg-hand ${o.cls || ""}"><div class="sg-handcard">
        <div class="sg-handic">${o.icon}</div><div class="label">${o.over}</div>
        <h2>${o.title}</h2>${o.body || ""}
        <button class="btn sg-handbtn">${o.btn}</button></div></div>`, el => {
      o.wire?.(el);
      const b = el.querySelector(".sg-handbtn"); b.onclick = go; later(200, () => b.isConnected && b.focus({ preventScroll: true }));
    });
  }
  function handToGiver(first) {
    phase = "hand";
    hand({ cls: "giver", icon: SIGNAL_ICON.eye, over: first ? "New board" : `Clue ${clues.length + 1} of ${maxClues}`, title: "Clue-giver only",
      body: `<p>${first ? "Pick one person to give the clues. Everyone else, look away." : "Pass the phone back to the clue-giver. Everyone else, look away."}</p>`, btn: "Tap to see the key" }, keyView);
  }
  function handToGuessers() {
    phase = "hand";
    hand({ cls: "guess", icon: SIGNAL_ICON.users, over: `Clue ${clues.length} of ${maxClues}`, title: "Hand the phone to the guessers",
      body: `<div class="sg-clue big"><b></b><span>${cur.n}</span></div><p>Say it out loud. Then no more hints, not even a look.</p>`, btn: "Show the board",
      wire: el => { el.querySelector(".sg-clue b").textContent = cur.word || "Your clue"; } }, guessView);
  }

  /* ---------- The grid ---------- */
  function grid(key) {
    return `<div class="sg-grid${key ? " key" : ""}">${board.map((b, n) => {
      const cls = key ? `k-${b.role}${b.shown ? " shown" : ""}` : b.shown ? `r-${b.role} shown` : "";
      return `<button class="sg-t ${cls}${b.c.t.length > 22 ? " long" : ""}${tight(b.c.t) ? " tight" : ""}" data-n="${n}" style="animation-delay:${(n % 4 + (n >> 2)) * 35}ms"${!key && b.shown ? " disabled" : ""}><span>${soft(b.c.t)}</span>${key && b.role === "trap" ? SIGNAL_ICON.trap : ""}${b.shown && b.role === "ours" ? svg("check") : ""}</button>`;
    }).join("")}</div>`;
  }
  // Long single words get a soft hyphen near the middle so narrow tiles never break them bare.
  const soft = t => t.replace(/[^\s\-–]{12,}/g, w => { const m = Math.ceil(w.length / 2); return w.slice(0, m) + "&shy;" + w.slice(m); });
  const tight = t => Math.max(...t.split(/[\s\-–]+/).map(w => w.length)) >= 11;
  const peekHtml = (b, extra = "") => `<div class="sg-peek-in"><div class="label">${esc(b.c.cat)}</div><b>${b.c.t}</b><p>${b.c.gist}</p>${extra}</div>`;

  /* ---------- Key view: the clue-giver's secret ---------- */
  function keyView() {
    phase = "key"; let num = 0;
    const left = oursLeft();
    swap(`<div class="tl-game sg sg-key">${status()}
      <div class="sg-legend"><span class="o">Ours · ${left} to find</span><span class="n">Neutral</span><span class="t">${SIGNAL_ICON.trap}Trap</span></div>
      ${grid(true)}
      <div class="sg-peek"><p class="hint">Tap a card to check what it is about.</p></div>
      <form class="sg-form mf-card" autocomplete="off">
        <div class="label">Your clue: one word that links some of our cards</div>
        <input class="sg-word" type="text" maxlength="24" placeholder="The word (optional, for the recap)" aria-label="Clue word (optional)" autocapitalize="characters" spellcheck="false" enterkeyhint="done">
        <div class="label sg-nl" id="sg-nl">How many cards does it point to?</div>
        <div class="sg-nums" role="group" aria-labelledby="sg-nl">${Array.from({ length: left }, (_, k) => `<button type="button" aria-pressed="false" data-k="${k + 1}">${k + 1}</button>`).join("")}</div>
        <button class="btn primary sg-give" disabled>Pick a number</button>
      </form></div>`, el => {
      const peek = el.querySelector(".sg-peek"), give = el.querySelector(".sg-give"), word = el.querySelector(".sg-word");
      el.querySelectorAll(".sg-t").forEach(t => t.onclick = () => {
        const b = board[t.dataset.n];
        el.querySelectorAll(".sg-t.sel").forEach(x => x.classList.remove("sel")); t.classList.add("sel");
        peek.innerHTML = peekHtml(b, `<div class="sg-role ${b.role}">${ROLE_NAME[b.role]}${b.shown ? " · already found" : ""}</div>`);
      });
      el.querySelectorAll(".sg-nums button").forEach(nb => nb.onclick = () => {
        num = +nb.dataset.k; el.querySelectorAll(".sg-nums button").forEach(x => x.setAttribute("aria-pressed", x === nb));
        give.disabled = false; give.textContent = "Done. Hand the phone over";
      });
      el.querySelector(".sg-form").onsubmit = e => {
        e.preventDefault(); if (!num) return;
        cur = { word: word.value.trim().toUpperCase().slice(0, 24), n: num, picks: [] }; clues.push(cur);
        handToGuessers();
      };
    });
  }

  /* ---------- Solo: the app gives a group's label as the clue ---------- */
  function soloClue() {
    const open = soloGroups.map((g, k) => ({ g, k, left: board.filter(b => b.grp === k && !b.shown).length })).filter(x => x.left);
    const last = clues.length ? clues[clues.length - 1].grp : -1;
    const next = open.find(x => x.k !== last) || open[0];
    cur = { word: next.g.label, n: next.left, picks: [], grp: next.k }; clues.push(cur);
    guessView();
  }

  /* ---------- Guess view ---------- */
  function guessView() {
    phase = "guess"; sel = -1; busy = false;
    let picksLeft = cur.n + 1, over = false;
    swap(`<div class="tl-game sg sg-guess">${status()}
      <div class="sg-cluebar"><div class="sg-clue"><b></b><span>${cur.n}</span></div>
        <div class="sg-picks"><span class="sg-pl"></span>${pips(cur.n + 1, cur.n + 1, "p")}</div></div>
      ${grid(false)}
      <div class="sg-peek" aria-live="polite"><p class="hint">Tap a card to look closer, then lock it in.</p></div>
      <div class="sg-foot"><button class="btn sg-stop" disabled>Stop here</button></div>
      <div class="tl-keys"><kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd> to move · <kbd>Enter</kbd> to choose, again to lock in</div></div>`, el => {
      const peek = el.querySelector(".sg-peek"), stop = el.querySelector(".sg-stop"), tiles = [...el.querySelectorAll(".sg-t")];
      el.querySelector(".sg-clue b").textContent = cur.word || `Clue ${clues.length}`;
      const paintPicks = () => {
        el.querySelector(".sg-pl").textContent = picksLeft === 1 ? "1 pick left" : `${picksLeft} picks left`;
        el.querySelectorAll(".sg-pips.p i").forEach((i, k) => i.classList.toggle("on", k < picksLeft));
      };
      paintPicks();
      function choose(n) {
        if (busy || over || board[n].shown) return;
        if (sel === n) return lock(n);
        sel = n; tiles.forEach((t, k) => t.classList.toggle("sel", k === n));
        peek.innerHTML = peekHtml(board[n], `<button class="btn primary sg-lock">Lock it in</button>`);
        peek.querySelector(".sg-lock").onclick = () => lock(n);
      }
      function lock(n) {
        if (busy || over || board[n].shown) return;
        busy = true; sel = -1; kbAt = n;
        const b = board[n], t = tiles[n]; b.shown = true; cur.picks.push(n); picksLeft--;
        t.classList.remove("sel"); t.disabled = true;
        const show = () => { t.classList.add("r-" + b.role, "shown"); if (b.role === "ours") t.insertAdjacentHTML("beforeend", svg("check")); };
        if (b.role === "trap") return doom(t, show);
        if (calm) { show(); settle(b); }
        else { t.classList.add("flip-a"); later(170, () => { show(); t.classList.replace("flip-a", "flip-b"); later(260, () => { t.classList.remove("flip-b"); settle(b); }); }); }
      }
      function settle(b) {
        busy = false; paintPicks();
        if (b.role === "ours") {
          found++; logGame(true); buzz(40);
          const f = el.querySelector(".sg-found"); f.innerHTML = `Found ${found} of ${need} ${pips(need, found)}`; f.classList.add("bump"); later(450, () => f.classList.remove("bump"));
          if (found === need) { over = true; return later(650, () => end("win")); }
          if (solo && !board.some(x => x.grp === cur.grp && !x.shown)) return turnOver(`<b>${esc(cur.word)}:</b> all found. ${esc(soloGroups[cur.grp].why)}`, true);
          if (picksLeft === 0) return turnOver("That was the last pick for this clue.", true);
          stop.disabled = false;
          peek.innerHTML = `<div class="sg-peek-in ok"><div class="verdict good">Ours · ${b.c.t}</div><p>${b.c.gist}</p></div>`;
        } else {
          logGame(false); buzz([30, 60, 30]);
          turnOver(`<b>${b.c.t}</b> is neutral. The turn ends.`, false);
        }
      }
      function turnOver(msg, good) {
        over = true; stop.hidden = true; tiles.forEach(t => t.disabled = true);
        const lastClue = clues.length >= maxClues;
        peek.innerHTML = `<div class="sg-peek-in turn ${good ? "ok" : "no"}"><p>${msg}</p>
          <button class="btn primary sg-next">${lastClue ? "That was the last clue" : solo ? "Next clue" : "Pass back to the clue-giver"}</button></div>`;
        const nb = peek.querySelector(".sg-next");
        nb.onclick = () => lastClue ? end("clues") : solo ? soloClue() : handToGiver(false);
        nb.focus({ preventScroll: true });
        const r = nb.getBoundingClientRect(); if (r.bottom > innerHeight - 16) scrollBy({ top: r.bottom - innerHeight + 32, behavior: calm ? "auto" : "smooth" });
      }
      // The trap: everything stops, the card turns black, the board shakes.
      function doom(t, show) {
        over = true; logGame(false); buzz([200, 80, 400]);
        tiles.forEach(x => x.disabled = true); stop.hidden = true;
        peek.innerHTML = `<div class="sg-peek-in turn no"><p><b>${board[t.dataset.n].c.t}</b> was the trap.</p></div>`;
        if (calm) { show(); return later(900, () => end("trap")); }
        t.classList.add("dread");
        later(700, () => { show(); t.classList.replace("dread", "boom"); el.classList.add("doom"); later(1500, () => end("trap")); });
      }
      tiles.forEach((t, n) => {
        t.onclick = () => choose(n);
        // A long press only looks; it never locks in.
        let timer = 0;
        t.addEventListener("pointerdown", () => { timer = setTimeout(() => { timer = -1; if (sel !== n) choose(n); }, 450); });
        const clear = () => { if (timer > 0) clearTimeout(timer); };
        t.addEventListener("pointerup", clear); t.addEventListener("pointerleave", clear); t.addEventListener("pointercancel", clear);
        t.addEventListener("click", e => { if (timer === -1) { timer = 0; e.stopImmediatePropagation(); } }, true);
        t.addEventListener("contextmenu", e => e.preventDefault());
      });
      stop.onclick = () => { if (!busy && !over) turnOver("You stopped while you were ahead.", true); };
    });
  }

  /* ---------- The end ---------- */
  function end(how) {
    phase = "end";
    const win = how === "win", score = win ? maxClues - clues.length + 1 : 0;
    let record = false;
    if (win) {
      if (solo) { const s = stats.signal ||= {}; if (score > (s.solo || 0)) { s.solo = score; saveStats(); record = true; } }
      else record = bestOf("signal", score);
      party();
    }
    const head = win ? (clues.length <= 3 ? "Loud and clear" : "Signal received") : how === "trap" ? "You hit the trap" : "Out of clues";
    const sub = win ? `All ${need} found in ${clues.length} ${clues.length === 1 ? "clue" : "clues"}${record ? " · a new best" : ""}.` : how === "trap" ? `${found} of ${need} found before it went dark.` : `${found} of ${need} found. So close to the signal.`;
    const list = (role, grp) => board.map((b, n) => ({ b, n })).filter(x => x.b.role === role && (grp == null || x.b.grp === grp))
      .map(x => `<li><button data-n="${x.n}" class="${x.b.shown ? "hit" : ""}">${x.b.c.t}${x.b.shown ? svg("check") : ""}</button></li>`).join("");
    const groups = solo
      ? soloGroups.map((g, k) => `<div class="sg-grp ours"><div class="label">Ours · ${esc(g.label)}</div><ul>${list("ours", k)}</ul><small>${esc(g.why)}</small></div>`).join("")
      : `<div class="sg-grp ours"><div class="label">Ours</div><ul>${list("ours")}</ul></div>`;
    swap(`<div class="tl-game sg sg-end ${win ? "win" : "lose"}">
      <div class="qcard done sg-endcard"><div class="label">${solo ? "Signal · solo" : "Signal"}</div>
        ${win ? `<div class="big">${score}</div><h2>${head}</h2>` : `<div class="sg-endic">${how === "trap" ? SIGNAL_ICON.trap : svg("hourglass")}</div><h2>${head}</h2>`}
        <p>${sub}${win ? ` Score: clues left plus one.` : ""}</p>
        <div class="done-btns"><button class="btn primary sg-again">Play again</button><button class="btn sg-other">${solo ? "Play together" : "Play solo"}</button></div></div>
      <div class="label sg-sec">The clues</div>
      <ol class="sg-recap">${clues.map(c => `<li><span class="sg-clue sm"><b>${esc(c.word || "(spoken)")}</b><span>${c.n}</span></span>
        <span class="sg-dots">${c.picks.map(n => `<i class="${board[n].role}" title="${esc(board[n].c.t)}"></i>`).join("") || `<small>no picks</small>`}</span></li>`).join("")}</ol>
      <div class="label sg-sec">The board · tap a card to read about it</div>
      ${groups}
      <div class="sg-grp neutral"><div class="label">Neutral</div><ul>${list("neutral")}</ul></div>
      <div class="sg-grp trap"><div class="label">The trap</div><ul>${list("trap")}</ul></div></div>`, el => {
      el.querySelectorAll(".sg-grp button").forEach(b => b.onclick = () => openCard(board[b.dataset.n].c));
      el.querySelector(".sg-again").onclick = newGame;
      el.querySelector(".sg-other").onclick = () => { solo = !solo; newGame(); };
      later(50, () => el.querySelector(".sg-again")?.focus({ preventScroll: true }));
    });
  }

  gameKeys.signal = e => {
    if (sheetOpen || e.target.closest?.("input, textarea")) return;
    const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -4, ArrowDown: 4 }[e.key];
    if (!d || (phase !== "guess" && phase !== "key")) return;
    const tiles = [...root.querySelectorAll(".sg-t")]; if (!tiles.length) return;
    let at = tiles.indexOf(document.activeElement);
    if (at < 0) { at = Math.min(kbAt, 15); if (!tiles[at].disabled) { e.preventDefault(); return tiles[at].focus(); } }
    // Step in that direction, hopping over cards that are already turned.
    for (let n = at + d; n >= 0 && n <= 15 && (Math.abs(d) !== 1 || (n >> 2) === (at >> 2)); n += d) {
      if (!tiles[n].disabled) { e.preventDefault(); kbAt = n; tiles[n].focus(); return; }
    }
    e.preventDefault();
  };
  intro();
}
