// Bet on it: wager chips on how well you know a card before you see the question.
// Loaded before the main script; uses its helpers (pool, shuffle, h, svg, questionsFor, logGame, …) once a game starts.

const BET_MULT = [0, 1, 1.5, 2, 3, 4];
const BET_RARITY = ["", "Common", "Familiar", "Well-read", "Deep cut", "Rare find"];
const BET_ROUNDS = 8, BET_START = 100;
const BET_CHIPS = [[5, "#5d8aa8"], [10, "#2f7a4f"], [25, "#b4442f"], [100, "#1d1b18"]];

function startBet() {
  const root = document.getElementById("bet");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let game = 0;
  const wait = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 80) : ms));
  const mult = d => BET_MULT[d] || 1, xText = d => "×" + mult(d);
  const payout = (w, d) => Math.round(w * mult(d));
  // A pile of chips worth n: biggest chips first, at most `cap` drawn.
  const chipsFor = (n, cap = 12) => { const out = []; for (const [v, col] of [...BET_CHIPS].reverse()) while (n >= v && out.length < cap) { out.push(col); n -= v; } return out; };
  const pile = (n, cap) => chipsFor(n, cap).map((col, k) => `<i class="bet-chip" style="--c:${col};--k:${k}"></i>`).join("");

  function intro() {
    game++; gameKeys.bet = null;
    const n = pool().length;
    if (n < 4) { root.innerHTML = `<div class="tl-game bet-intro"><div class="mf-card bet-few">${svg("coins")}<p>There are not enough cards here for a game yet. Pick another topic from the menu above, or try Everything.</p></div></div>`; return; }
    const best = stats.best?.bet;
    root.innerHTML = `<div class="tl-game bet-intro"><div class="mf-card">
      <div class="label">A game of knowing what you know</div>
      <h2 class="bet-h">Bet on it</h2>
      <div class="bet-demo" aria-hidden="true"><span class="bet-pile">${[2, 2, 2, 1, 1, 0].map((n, k) => `<i class="bet-chip" style="--c:${BET_CHIPS[n][1]};--k:${k}"></i>`).join("")}</span><b>100</b></div>
      <p class="bet-how">You start with 100 chips. Each round you see only a card's topic and how obscure it is, and you bet before the question appears. Rarer cards pay more.</p>
      <p class="bet-how"><b>Eight rounds. Lose everything and the game is over.</b></p>
      <ul class="bet-pay">${[1, 2, 3, 4, 5].map(d => `<li><span class="bet-pips">${"<i></i>".repeat(d)}${"<i class='off'></i>".repeat(5 - d)}</span>${BET_RARITY[d]}<b>${xText(d)}</b></li>`).join("")}</ul>
      <div class="bet-go">${best ? `<span class="hint">Your best: ${best} chips</span>` : "<span></span>"}<button class="btn primary">Take a seat</button></div></div>
      <div class="tl-keys"><kbd>Enter</kbd> to start</div></div>`;
    root.querySelector(".btn.primary").onclick = play;
    gameKeys.bet = e => { if (e.key === "Enter" && !e.target.closest("button, a")) { e.preventDefault(); play(); } };
  }

  function play() {
    const g = ++game;
    // Eight cards with a spread of obscurity, so the odds change from round to round.
    const cards = [], per = {};
    const list = shuffle(pool());
    for (const lim of [2, 99]) for (const c of list) { if (cards.length === BET_ROUNDS) break; if (cards.includes(c) || (per[c.d] || 0) >= lim) continue; per[c.d] = (per[c.d] || 0) + 1; cards.push(c); }
    const rounds = shuffle(cards), N = rounds.length;
    let chips = BET_START, shown = BET_START, i = 0, bet = 0, phase = "", cur, right = 0, peak = BET_START;
    const used = { half: false, walk: false };

    root.innerHTML = `<div class="tl-game bet">
      <div class="bar"><span class="bet-round"></span><span class="bet-lines"></span></div>
      <div class="progress"><i style="width:0"></i></div>
      <div class="bet-table">
        <div class="bet-side"><div class="label">Your chips</div><div class="bet-stack"><span class="bet-pile" data-p="stack"></span><b class="bet-num" data-n="stack">${chips}</b></div></div>
        <div class="bet-side pot"><div class="label">In the pot</div><div class="bet-stack"><b class="bet-num" data-n="pot">0</b><span class="bet-pile" data-p="pot"></span></div><div class="bet-win"></div></div>
      </div>
      <div class="bet-slot"></div>
      <div class="tl-keys"></div></div>`;
    const box = root.firstChild, slot = box.querySelector(".bet-slot"), numEl = box.querySelector('[data-n="stack"]'), potEl = box.querySelector('[data-n="pot"]'),
      stackPile = box.querySelector('[data-p="stack"]'), potPile = box.querySelector('[data-p="pot"]'), winEl = box.querySelector(".bet-win"), keys = box.querySelector(".tl-keys");
    const alive = () => mode === "bet" && g === game && box.isConnected;

    /* The stack: the number counts up or down and the pile is redrawn to match. */
    let raf = 0;
    function setStack(to, cls) {
      cancelAnimationFrame(raf);
      const from = shown, t0 = performance.now(), ms = calm ? 0 : Math.min(1100, 350 + Math.abs(to - from) * 6);
      const paint = v => { shown = v; numEl.textContent = v; stackPile.innerHTML = pile(v); };
      if (cls) { numEl.classList.remove("up", "down"); void numEl.offsetWidth; numEl.classList.add(cls); }
      if (!ms || from === to) return paint(to);
      (function step(t) { if (!alive()) return; const p = Math.min(1, (t - t0) / ms), e = 1 - (1 - p) ** 3; paint(Math.round(from + (to - from) * e)); if (p < 1) raf = requestAnimationFrame(step); })(t0);
    }
    function setPot(n) {
      potEl.textContent = n; potPile.innerHTML = pile(n, 9);
      box.querySelector(".pot").classList.toggle("live", n > 0);
      winEl.innerHTML = n && cur ? `Right pays <b>+${payout(n, cur.c.d)}</b>` : "";
    }
    // A chip slides from one pile to the other.
    function slide(fromEl, toEl, col, delay = 0) {
      if (calm) return;
      const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
      const chip = h(`<i class="bet-chip fly" style="--c:${col}"></i>`);
      Object.assign(chip.style, { left: a.left + a.width / 2 - 17 + "px", top: a.top + a.height / 2 - 17 + "px" });
      box.append(chip);
      chip.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${(b.left + b.width / 2 - a.left - a.width / 2) / 2}px, ${(b.top - a.top) / 2 - 34}px) rotate(180deg)`, opacity: 1, offset: .5 },
        { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px, ${b.top + b.height / 2 - a.top - a.height / 2}px) rotate(360deg)`, opacity: .9 }],
        { duration: 420, delay, easing: "cubic-bezier(.4,0,.3,1)", fill: "backwards" }).finished.catch(() => {}).then(() => chip.remove());
    }
    const minBet = () => Math.min(5, chips);
    function header() {
      box.querySelector(".bet-round").textContent = `Round ${i + 1} of ${N}`;
      box.querySelector(".progress > i").style.width = i / N * 100 + "%";
      box.querySelector(".bet-lines").innerHTML = `<span class="${used.half ? "used" : ""}">${svg("percent")}50:50</span><span class="${used.walk ? "used" : ""}">${svg("rotate-ccw")}Walk away</span>`;
    }
    const faceDown = c => `<div class="bet-face" style="--t:${tint(c.cat)}"><span class="bet-ic">${svg(emo(c.cat))}</span>
      <div><div class="bet-cat">${esc(c.cat)}</div>
      <div class="bet-rar"><span class="bet-pips">${"<i></i>".repeat(c.d)}${"<i class='off'></i>".repeat(5 - c.d)}</span>${BET_RARITY[c.d]}</div></div>
      <span class="bet-x" title="A right answer pays ${mult(c.d)} times your bet"><small>pays</small>${xText(c.d)}</span></div>`;

    /* 1. Look at the topic and the odds, and bet. */
    function deal() {
      const c = rounds[i], q = pick(questionsFor(c).filter(x => !x.pic));
      cur = { c, q, opts: shuffle([q.a, ...q.w]) }; bet = 0; phase = "bet";
      header(); setPot(0);
      const amounts = [[5, "5"], [10, "10"], [25, "25"]];
      slot.innerHTML = `<div class="mf-card bet-card in">${faceDown(c)}
        <p class="bet-ask">How sure are you? Place your bet before the question turns over.</p>
        <div class="bet-btns">${amounts.map(([v, t], n) => `<button class="bet-add" data-v="${v}"><i class="bet-chip" style="--c:${BET_CHIPS[n][1]}"></i><span>+${t}</span></button>`).join("")}
          <button class="bet-add wide" data-v="half"><span>Half</span></button><button class="bet-add wide" data-v="all"><span>All in</span></button></div>
        <div class="bet-foot"><button class="btn" data-a="clear" disabled>Clear</button><button class="btn primary" data-a="go" disabled>Bet and see the question</button></div></div>`;
      keys.innerHTML = `<kbd>1</kbd>–<kbd>5</kbd> add chips · <kbd>C</kbd> clear · <kbd>Enter</kbd> to bet`;
      slot.querySelectorAll(".bet-add").forEach(b => b.onclick = () => add(b.dataset.v, b));
      slot.querySelector('[data-a="clear"]').onclick = () => change(0);
      slot.querySelector('[data-a="go"]').onclick = lockIn;
      refreshBtns();
    }
    function refreshBtns() {
      slot.querySelectorAll(".bet-add").forEach(b => { const v = b.dataset.v; b.disabled = v === "half" || v === "all" ? false : bet >= chips; });
      const go = slot.querySelector('[data-a="go"]'), ok = bet >= minBet() && bet > 0;
      go.disabled = !ok; go.textContent = bet ? `Bet ${bet} and see the question` : "Bet and see the question";
      slot.querySelector('[data-a="clear"]').disabled = !bet;
    }
    function add(v) {
      if (phase !== "bet") return;
      const to = v === "all" ? chips : v === "half" ? Math.max(minBet(), Math.floor(chips / 2)) : Math.min(chips, bet + +v);
      change(to);
    }
    function change(to) {
      if (phase !== "bet" || to === bet) return;
      const diff = to - bet, cols = chipsFor(Math.abs(diff), 5);
      cols.forEach((col, k) => diff > 0 ? slide(stackPile, potPile, col, k * 60) : slide(potPile, stackPile, col, k * 60));
      bet = to; setPot(bet); setStack(chips - bet); refreshBtns();
    }

    /* 2. The question turns over. */
    async function lockIn() {
      if (phase !== "bet" || bet < minBet() || !bet) return;
      phase = "flip"; chips -= bet;
      const card = slot.querySelector(".bet-card");
      if (!calm) await card.animate([{ transform: "perspective(900px) rotateX(0)" }, { transform: "perspective(900px) rotateX(-90deg)" }], { duration: 200, easing: "ease-in" }).finished.catch(() => {});
      if (!alive()) return;
      const { c, q, opts } = cur;
      card.classList.remove("in");
      card.innerHTML = `<div class="bet-qhead"><span class="label">${esc(c.cat)}${q.quote ? " · someone says" : ""}</span><span class="bet-x sm">${xText(c.d)}</span></div>
        <div class="mf-s">${q.quote ? `“${q.quote}”<small>What do they mean?</small>` : q.prompt}</div>
        <div class="mc-opts${opts.some(o => o.length > 42) ? " one" : ""}">${opts.map((o, n) => `<button class="mf-b" data-n="${n}"><span class="k">${n + 1}</span><span></span></button>`).join("")}</div>
        <div class="bet-life"><button class="btn" data-a="half" ${used.half ? "disabled" : ""}>${svg("percent")}Fifty-fifty</button><button class="btn" data-a="walk" ${used.walk ? "disabled" : ""}>${svg("rotate-ccw")}Walk away with ${Math.floor(bet / 2)}</button></div>
        <div class="mf-slot"></div>`;
      card.querySelectorAll(".mf-b").forEach((b, n) => { b.lastChild.textContent = opts[n]; b.onclick = () => choose(n); });
      card.querySelector('[data-a="half"]').onclick = fifty; card.querySelector('[data-a="walk"]').onclick = walk;
      keys.innerHTML = `<kbd>1</kbd>–<kbd>4</kbd> to answer · <kbd>F</kbd> fifty-fifty · <kbd>W</kbd> walk away`;
      phase = "ask";
      if (!calm) card.animate([{ transform: "perspective(900px) rotateX(90deg)" }, { transform: "perspective(900px) rotateX(0)" }], { duration: 300, easing: "cubic-bezier(.2,1.3,.4,1)" });
    }
    function fifty() {
      if (phase !== "ask" || used.half) return;
      used.half = true; header();
      const { q, opts } = cur, wrong = shuffle(opts.map((o, n) => n).filter(n => opts[n] !== q.a)).slice(0, 2);
      slot.querySelectorAll(".mf-b").forEach((b, n) => { if (wrong.includes(n)) { b.disabled = true; b.classList.add("gone"); } });
      const b = slot.querySelector('[data-a="half"]'); b.disabled = true;
    }
    function lifelinesOff() { slot.querySelectorAll(".bet-life .btn").forEach(b => b.disabled = true); }
    function walk() {
      if (phase !== "ask" || used.walk) return;
      used.walk = true; phase = "done"; header(); lifelinesOff();
      const back = Math.floor(bet / 2), { c, q, opts } = cur;
      chipsFor(back, 4).forEach((col, k) => slide(potPile, stackPile, col, k * 70));
      chips += back; setPot(0); setStack(chips, "down");
      slot.querySelectorAll(".mf-b").forEach((b, k) => { b.disabled = true; if (opts[k] === q.a) b.classList.add("right"); });
      result(`<div class="verdict">Walked away · ${back} back, ${bet - back} lost</div>`, c);
    }

    /* 3. Lock in an answer, hold a beat, reveal. */
    async function choose(n) {
      if (phase !== "ask") return;
      const btns = [...slot.querySelectorAll(".mf-b")]; if (btns[n].disabled) return;
      phase = "reveal"; lifelinesOff();
      const { c, q, opts } = cur, ok = opts[n] === q.a;
      btns.forEach(b => b.disabled = true); btns[n].classList.add("locked");
      box.querySelector(".pot").classList.add("tense");
      await wait(1150); if (!alive()) return;
      box.querySelector(".pot").classList.remove("tense");
      btns[n].classList.remove("locked");
      btns.forEach((b, k) => { if (opts[k] === q.a) b.classList.add("right"); else if (k === n) b.classList.add("wrong"); });
      logGame(ok, c);
      if (ok) {
        right++;
        const win = payout(bet, c.d);
        chipsFor(bet + win, 6).forEach((col, k) => slide(potPile, stackPile, col, k * 70));
        chips += bet + win; peak = Math.max(peak, chips); setPot(0); setStack(chips, "up");
        result(`<div class="verdict good">Right · +${win} chips</div>`, c);
      } else {
        box.querySelector(".pot").classList.add("swept"); setTimeout(() => { if (alive()) { box.querySelector(".pot").classList.remove("swept"); setPot(0); } }, calm ? 0 : 450);
        numEl.classList.remove("up", "down"); void numEl.offsetWidth; numEl.classList.add("down");
        result(`<div class="verdict bad">Not quite · ${bet} chips gone</div>`, c);
      }
      phase = "done";
    }
    function result(verdict, c) {
      const last = i + 1 === N || chips <= 0;
      const res = h(`<div class="mf-res">${verdict}<p><b>${c.t}.</b> ${c.gist}</p>
        <div class="done-btns"><button class="btn" data-card>Open the card</button><button class="btn primary">${chips <= 0 ? "That's the game" : last ? "Count your chips" : "Next round →"}</button></div></div>`);
      slot.querySelector(".mf-slot").append(res);
      res.querySelector("[data-card]").onclick = () => openCard(c);
      const next = res.querySelector(".btn.primary"); next.onclick = () => { if (phase !== "done") return; i++; chips <= 0 || i === N ? finish() : deal(); };
      keys.innerHTML = `<kbd>Enter</kbd> for next`;
      setTimeout(() => { if (!alive()) return; next.focus({ preventScroll: true }); const r = next.getBoundingClientRect(); if (r.bottom > innerHeight - 24) scrollBy({ top: r.bottom - innerHeight + 40, behavior: calm ? "auto" : "smooth" }); }, 0);
    }

    function finish() {
      game++; cancelAnimationFrame(raf);
      const bust = chips <= 0, record = !bust && bestOf("bet", chips), best = stats.best?.bet || 0, big = chips >= 200;
      if (big) party();
      const line = bust ? `Cleaned out in round ${i}. It happens to every gambler once.`
        : chips < BET_START ? `You leave ${BET_START - chips} chips lighter. The trick is betting small on the ones you are unsure of.`
        : chips === BET_START ? "Exactly where you started. Call it a free evening."
        : big ? `You ${chips >= 400 ? "cleaned out the house" : "more than doubled your stack"}. You know what you know.`
        : `Up ${chips - BET_START} chips. A steady night.`;
      root.innerHTML = `<div class="qcard done bet-done" style="max-width:560px;margin:0 auto 64px"><div class="label">Bet on it</div>
        <div class="bet-final"><span class="bet-pile">${pile(chips, 14)}</span></div>
        <div class="big">${bust ? "Bust" : `<span class="bet-count">${chips}</span>`}</div>
        <p>${bust ? "" : "chips · "}${right} of ${Math.min(i, N)} right${record && chips > BET_START ? " · a new best" : best ? ` · best ${best}` : ""}</p>
        <p class="bet-line">${line}</p>
        <div><button class="btn primary">Play again</button></div></div>`;
      const n = root.querySelector(".bet-count");
      if (n && !calm) { const t0 = performance.now(), gg = game; (function step(t) { if (mode !== "bet" || gg !== game || !n.isConnected) return; const p = Math.min(1, (t - t0) / 900), e = 1 - (1 - p) ** 3; n.textContent = Math.round(chips * e); if (p < 1) requestAnimationFrame(step); })(t0); }
      const again = root.querySelector(".btn.primary"); again.onclick = play; again.focus({ preventScroll: true });
      gameKeys.bet = e => { if (e.key === "Enter" && !e.target.closest("button, a")) { e.preventDefault(); play(); } };
      scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
    }

    gameKeys.bet = e => {
      const n = +e.key, k = e.key.toLowerCase(), enter = e.key === "Enter" && !e.target.closest("button, a");
      if (phase === "bet") {
        if (n >= 1 && n <= 5) { const b = slot.querySelectorAll(".bet-add")[n - 1]; if (b && !b.disabled) b.click(); }
        else if (k === "c" || e.key === "Backspace") change(0);
        else if (enter) { e.preventDefault(); lockIn(); }
      } else if (phase === "ask") {
        if (n >= 1 && n <= 4) choose(n - 1); else if (k === "f") fifty(); else if (k === "w") walk();
      } else if (phase === "done" && (enter || e.key === "ArrowRight")) { e.preventDefault(); slot.querySelector(".mf-res .btn.primary")?.click(); }
    };

    setStack(chips); deal();
  }

  intro();
}
