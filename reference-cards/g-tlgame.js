// Timeline, the card game: place your cards in date order on a shared timeline before the computer does.
// Loaded before the main script; uses its helpers (pool, shuffle, h, svg, logGame, …) once a game starts.

const TLG_LEVELS = [
  // The computer places a card correctly with a chance that rises from lo (a gap of a few years) to hi (a gap of centuries).
  { id: "relaxed", name: "Relaxed", sub: "Guesses a lot", lo: .3, hi: .72, k: 150 },
  { id: "even", name: "Even match", sub: "Knows the big dates", lo: .5, hi: .88, k: 60 },
  { id: "sharp", name: "Sharp", sub: "Rarely slips", lo: .58, hi: .93, k: 30 },
];
const TLG_HAND = 5, TLG_MIN = 18, TLG_MAX = 30;

function startTimelineGame() {
  const root = document.getElementById("tlgame");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let game = 0; // bumped on every new screen so that stale timers and animations stop
  const wait = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 120) : ms));
  const uniqueYears = () => { const seen = new Set(), out = []; for (const c of shuffle(pool().filter(c => c.y != null))) if (!seen.has(c.y)) { seen.add(c.y); out.push(c); } return out; };
  let level = TLG_LEVELS.find(l => l.id === stats.tlgame?.lv) || TLG_LEVELS[1];

  /* ----- Start screen ----- */
  function intro() {
    game++; gameKeys.tlgame = null;
    const n = uniqueYears().length;
    if (n < TLG_MIN) {
      root.innerHTML = `<div class="tl-game tlg-intro"><div class="mf-card tlg-few">${svg("hourglass")}
        <p>Timeline needs about twenty cards with dates, and this topic has ${n ? `only ${n}` : "none"}. Pick a bigger topic from the menu above, or try Everything.</p></div></div>`;
      return;
    }
    root.innerHTML = `<div class="tl-game tlg-intro"><div class="mf-card">
      <div class="label">A card game for two</div>
      <h2 class="tlg-h">Timeline</h2>
      <div class="tlg-demo" aria-hidden="true"><span><i>1789</i></span><em></em><span class="q"><i>?</i></span><em></em><span><i>1969</i></span></div>
      <p class="tlg-how">You and the computer each hold five cards with the year hidden. On your turn, put one card where it belongs on the timeline. Get it right and it stays. Get it wrong and you draw another.</p>
      <p class="tlg-how"><b>First to empty their hand wins.</b></p>
      <div class="label tlg-pick">Your opponent</div>
      <div class="tlg-levels" role="radiogroup" aria-label="Opponent">${TLG_LEVELS.map((l, k) => `<button class="tlg-level" role="radio" aria-checked="${l === level}" data-k="${k}"><b>${l.name}</b><small>${l.sub}</small></button>`).join("")}</div>
      <div class="tlg-go"><button class="btn primary">Deal the cards</button></div></div>
      <div class="tl-keys"><kbd>1</kbd>–<kbd>3</kbd> to choose · <kbd>Enter</kbd> to deal</div></div>`;
    const btns = [...root.querySelectorAll(".tlg-level")];
    const choose = k => { level = TLG_LEVELS[k]; btns.forEach((b, n) => b.setAttribute("aria-checked", n === k)); };
    btns.forEach((b, k) => b.onclick = () => choose(k));
    root.querySelector(".btn.primary").onclick = play;
    gameKeys.tlgame = e => {
      const n = +e.key;
      if (n >= 1 && n <= 3) choose(n - 1);
      else if (e.key === "Enter" && !e.target.closest("button, a")) { e.preventDefault(); play(); }
    };
  }

  /* ----- The game ----- */
  function play() {
    const g = ++game;
    stats.tlgame = { lv: level.id }; saveStats();
    const cards = uniqueYears().slice(0, TLG_MAX);
    const line = [cards.pop()], you = cards.splice(0, TLG_HAND), cpu = cards.splice(0, TLG_HAND), deck = cards;
    let sel = null, busy = true, over = false, right = 0, placed = 0, cpuRight = 0, cpuPlaced = 0, noClick = false;

    root.innerHTML = `<div class="tl-game tlg">
      <div class="tlg-cpu"><div class="tlg-head"><span class="tlg-who">${svg("brain")}Computer <small>${level.name}</small></span><span class="tlg-count" data-n="cpu"></span></div>
        <div class="tlg-chips"></div></div>
      <p class="tlg-status" role="status" aria-live="polite"></p>
      <div class="tlg-railwrap"><button class="tlg-nav" data-d="-1" aria-label="Scroll to earlier cards">‹</button>
        <div class="tlg-rail"></div>
        <button class="tlg-nav" data-d="1" aria-label="Scroll to later cards">›</button></div>
      <div class="tlg-ends"><span>Earlier</span><span>Later</span></div>
      <div class="tlg-mine"><div class="tlg-head"><span class="tlg-who">${svg("hand")}Your hand</span><span class="tlg-deck"><i></i><i></i><i></i><b></b></span></div>
        <div class="tlg-hand"></div></div>
      <div class="tl-keys"><kbd>1</kbd>–<kbd>5</kbd> pick a card · <kbd>←</kbd> <kbd>→</kbd> choose a gap · <kbd>Enter</kbd> place it</div></div>`;
    const box = root.firstChild, rail = box.querySelector(".tlg-rail"), hand = box.querySelector(".tlg-hand"), chips = box.querySelector(".tlg-chips"),
      statusEl = box.querySelector(".tlg-status"), deckEl = box.querySelector(".tlg-deck");
    const alive = () => mode === "tlgame" && g === game && box.isConnected;
    const say = (html, cls = "") => { statusEl.className = "tlg-status " + cls; statusEl.innerHTML = html; };
    const els = new Map(); // card → its element (hand card, chip or timeline card)

    function cardEl(c, shown) {
      // The inner span keeps the content at the top (a button centers its content) and lets the title clamp.
      const el = h(`<button class="tlg-card"><span class="tlg-in"><span class="tlg-y">${shown ? fmtYear(c.y) : "?"}</span>
        <span class="tlg-pic" style="background-color:${tint(c.cat)}">${svg(emo(c.cat))}</span>
        <b>${c.t}</b><small>${esc(undated(c.m))}</small></span></button>`);
      if (shown) el.classList.add("shown");
      el.setAttribute("aria-label", `${el.querySelector("b").textContent}, ${shown ? fmtYear(c.y) : "year hidden"}`);
      const pic = el.querySelector(".tlg-pic");
      paint(pic, cardImg(c)).then(ok => ok && pic.classList.add("has"));
      els.set(c, el); return el;
    }
    const chipEl = c => { const el = h(`<span class="tlg-chip"><i style="background-color:${tint(c.cat)}">${svg(emo(c.cat))}</i><span>${c.t}</span></span>`); els.set(c, el); return el; };
    const gapEl = () => { const b = h(`<button class="tlg-gap"><i></i></button>`); b.onclick = () => tapGap(+b.dataset.g, b); return b; };
    const gaps = () => [...rail.querySelectorAll(".tlg-gap")];
    function renumber() {
      gaps().forEach((b, n) => {
        b.dataset.g = n;
        const yr = el => { const t = el?.querySelector(".tlg-y").textContent; return t && t !== "?" ? t : ""; }, a = yr(b.previousElementSibling), z = yr(b.nextElementSibling);
        b.setAttribute("aria-label", a && z ? `Between ${a} and ${z}` : z ? `Before ${z}` : a ? `After ${a}` : "Gap");
      });
    }
    function counts() {
      box.querySelector('[data-n="cpu"]').textContent = `${cpu.length} card${cpu.length === 1 ? "" : "s"}`;
      deckEl.lastChild.textContent = `Deck ${deck.length}`;
      deckEl.classList.toggle("low", deck.length < 4);
      hand.querySelectorAll(".tlg-card").forEach((el, n) => el.dataset.k = n + 1);
      updateNav();
    }
    function updateNav() {
      const [prev, next] = box.querySelectorAll(".tlg-nav"), max = rail.scrollWidth - rail.clientWidth;
      box.querySelector(".tlg-railwrap").classList.toggle("scrolls", max > 4);
      prev.disabled = rail.scrollLeft < 4; next.disabled = rail.scrollLeft > max - 4;
    }
    rail.addEventListener("scroll", updateNav, { passive: true });
    box.querySelectorAll(".tlg-nav").forEach(b => b.onclick = () => rail.scrollBy({ left: b.dataset.d * rail.clientWidth * .7, behavior: calm ? "auto" : "smooth" }));

    /* Moving things: neighbors slide aside (FLIP), and a copy of the card flies from where it was to where it lands. */
    function railChange(change) {
      const before = new Map([...rail.children].map(el => [el, el.getBoundingClientRect().left]));
      change(); renumber();
      if (calm) return;
      for (const el of rail.children) {
        const dx = before.has(el) ? before.get(el) - el.getBoundingClientRect().left : 0;
        if (dx) el.animate([{ transform: `translateX(${dx}px)` }, { transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,.8,.3,1)" });
      }
    }
    // Put a card element into the rail at a gap index (the DOM only; the caller keeps `line` in step).
    const railInsert = (el, idx) => { const at = gaps()[idx]; rail.insertBefore(el, at); rail.insertBefore(gapEl(), el); };
    const railRemove = el => { el.previousElementSibling.remove(); el.remove(); };
    async function centerOn(el) {
      const r = el.getBoundingClientRect(), rr = rail.getBoundingClientRect();
      if (r.left >= rr.left + 24 && r.right <= rr.right - 24) return 0;
      const from = rail.scrollLeft, to = Math.max(0, Math.min(rail.scrollWidth - rail.clientWidth, from + r.left + r.width / 2 - rr.left - rr.width / 2));
      if (calm) { rail.scrollLeft = to; return to - from; }
      await new Promise(done => {
        const t0 = performance.now();
        (function step(t) { const p = Math.min(1, (t - t0) / 300), e = 1 - (1 - p) ** 3; rail.scrollLeft = from + (to - from) * e; p < 1 && alive() ? requestAnimationFrame(step) : done(); })(t0);
      });
      return rail.scrollLeft - from;
    }
    async function fly(from, el, ms = 420) {
      const to = el.getBoundingClientRect();
      if (calm || !to.width) return;
      const ghost = el.cloneNode(true); ghost.classList.add("tlg-ghost"); ghost.removeAttribute("data-k");
      Object.assign(ghost.style, { left: to.left + "px", top: to.top + "px", width: to.width + "px", height: to.height + "px" });
      el.style.visibility = "hidden"; box.append(ghost);
      const sx = from.width / to.width, sy = from.height / to.height;
      await ghost.animate([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${sx}, ${sy}) rotate(${from.tilt || 0}deg)`, opacity: from.width < 60 ? .6 : 1 },
        { transform: "translate(0,0) scale(1.06) rotate(0deg)", opacity: 1, offset: .8 }, { transform: "none", opacity: 1 }],
        { duration: ms, easing: "cubic-bezier(.3,.7,.3,1)" }).finished.catch(() => {});
      ghost.remove(); el.style.visibility = "";
    }
    async function flipYear(el, c, ok) {
      const show = () => { el.querySelector(".tlg-y").textContent = fmtYear(c.y); el.classList.add("shown", ok ? "ok" : "no"); el.setAttribute("aria-label", `${el.querySelector("b").textContent}, ${fmtYear(c.y)}`); renumber(); };
      if (calm) return show();
      await el.animate([{ transform: "perspective(600px) rotateY(0)" }, { transform: "perspective(600px) rotateY(90deg)" }], { duration: 150, easing: "ease-in" }).finished.catch(() => {});
      show();
      await el.animate([{ transform: "perspective(600px) rotateY(-90deg)" }, { transform: "perspective(600px) rotateY(0)" }], { duration: 220, easing: "cubic-bezier(.2,1.4,.4,1)" }).finished.catch(() => {});
    }
    const shake = el => calm ? null : el.animate([{ transform: "translateX(0)" }, { transform: "translateX(-7px) rotate(-2deg)" }, { transform: "translateX(7px) rotate(2deg)" }, { transform: "translateX(-5px)" }, { transform: "translateX(4px)" }, { transform: "none" }], { duration: 420 }).finished.catch(() => {});
    const slot = c => line.filter(o => o.y < c.y).length;

    // A card lands at gap `idx` (flying from `from`), then stays if that is right or shakes and travels to its true place.
    async function land(c, idx, from) {
      const want = slot(c), ok = idx === want, el = cardEl(c, false);
      el.classList.add("placed"); el.onclick = ev => railCardClick(c, el, ev);
      rail.querySelectorAll(".ok, .no").forEach(o => o.classList.remove("ok", "no")); // only the newest card keeps its color
      if (document.activeElement?.classList.contains("tlg-gap")) document.activeElement.blur();
      railChange(() => railInsert(el, idx)); el.style.visibility = "hidden";
      const dx = await centerOn(el); if (!alive()) return ok;
      await fly({ left: from.left - (from.inRail ? dx : 0), top: from.top, width: from.width, height: from.height, tilt: from.tilt }, el);
      if (!alive()) return ok;
      el.style.visibility = "";
      if (ok) { line.splice(want, 0, c); renumber(); await flipYear(el, c, true); return ok; }
      el.classList.add("no"); await shake(el); if (!alive()) return ok;
      await flipYear(el, c, false); await wait(380); if (!alive()) return ok;
      const r = el.getBoundingClientRect(), was = { left: r.left, top: r.top, width: r.width, height: r.height };
      railChange(() => { railRemove(el); line.splice(want, 0, c); railInsert(el, want); });
      el.style.visibility = "hidden";
      const moved = await centerOn(el); if (!alive()) return ok;
      was.left -= moved;
      await fly(was, el, 560);
      el.style.visibility = "";
      return ok;
    }
    function drawCard(who) {
      if (!deck.length) return null;
      const c = deck.shift(), from = deckEl.getBoundingClientRect();
      const el = who === you ? handCard(c) : chipEl(c);
      who.push(c); (who === you ? hand : chips).append(el); counts();
      fly({ left: from.left, top: from.top, width: 34, height: 44 }, el, 380);
      return c;
    }

    /* The player's turn */
    function handCard(c) {
      const el = cardEl(c, false);
      el.onclick = () => { if (noClick || busy || over) return; select(sel === c ? null : c); };
      el.addEventListener("pointerdown", e => startDrag(e, c, el));
      return el;
    }
    function select(c, focusGap) {
      sel = c;
      hand.querySelectorAll(".tlg-card").forEach(el => { const on = els.get(c) === el; el.classList.toggle("on", on); el.setAttribute("aria-pressed", on); });
      box.classList.toggle("arming", !!c);
      if (c) say(`Now tap the gap where <b>${c.t}</b> belongs.`);
      else if (!busy) say("Your turn. Pick a card, then the gap where it belongs.");
      if (c && focusGap) {
        // Start on the gap nearest the middle of what is visible.
        const rr = rail.getBoundingClientRect(), mid = rr.left + rr.width / 2;
        gaps().reduce((a, b) => Math.abs(b.getBoundingClientRect().left - mid) < Math.abs(a.getBoundingClientRect().left - mid) ? b : a).focus({ preventScroll: true });
      }
    }
    function tapGap(idx, b) {
      if (busy || over) return;
      if (!sel) { say("Pick a card from your hand first.", "nudge"); return; }
      playerPlace(sel, idx, els.get(sel).getBoundingClientRect());
    }
    function railCardClick(c, el, ev) {
      if (busy && !over) return;
      if (!sel || over) return openCard(c);
      // With a card in hand, tapping a placed card means the gap on the nearer side.
      const r = el.getBoundingClientRect(), n = line.indexOf(c);
      if (n >= 0) playerPlace(sel, (ev?.clientX || r.left) < r.left + r.width / 2 ? n : n + 1, els.get(sel).getBoundingClientRect());
    }
    function startDrag(e, c, el) {
      if (busy || over || (e.pointerType === "mouse" && e.button)) return;
      const x0 = e.clientX, y0 = e.clientY, r = el.getBoundingClientRect();
      let drag = false, ghost, hot = null, px = x0, raf = 0;
      const nearGap = (x, y) => {
        const rr = rail.getBoundingClientRect();
        if (y < rr.top - 30 || y > rr.bottom + 30 || x < rr.left - 20 || x > rr.right + 20) return null;
        let best = null, bd = 70;
        for (const b of gaps()) { const q = b.getBoundingClientRect(), d = Math.abs(q.left + q.width / 2 - x); if (d < bd) { bd = d; best = b; } }
        return best;
      };
      const setHot = b => { if (b === hot) return; hot?.classList.remove("hot"); hot = b; hot?.classList.add("hot"); };
      const edge = () => {
        const rr = rail.getBoundingClientRect(), m = 56;
        if (ghost) { const gr = ghost.getBoundingClientRect(), cy = gr.top + gr.height / 2;
          if (cy > rr.top - 40 && cy < rr.bottom + 40) {
            if (px < rr.left + m) rail.scrollLeft -= 9; else if (px > rr.right - m) rail.scrollLeft += 9;
            setHot(nearGap(px, cy));
          } }
        raf = requestAnimationFrame(edge);
      };
      const move = ev => {
        if (!drag) {
          if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8) return;
          drag = true; select(c); say(`Drop <b>${c.t}</b> on the gap where it belongs.`);
          try { el.setPointerCapture(e.pointerId); } catch {}
          ghost = el.cloneNode(true); ghost.classList.add("tlg-ghost", "drag"); ghost.classList.remove("on"); ghost.removeAttribute("data-k");
          Object.assign(ghost.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
          box.append(ghost); el.classList.add("lifted"); raf = requestAnimationFrame(edge);
        }
        ev.preventDefault(); px = ev.clientX;
        ghost.style.transform = `translate(${ev.clientX - x0}px, ${ev.clientY - y0}px) rotate(3deg) scale(1.04)`;
        const gr = ghost.getBoundingClientRect();
        setHot(nearGap(ev.clientX, gr.top + gr.height / 2));
      };
      const up = ev => {
        el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
        cancelAnimationFrame(raf);
        if (!drag) return;
        noClick = true; setTimeout(() => noClick = false, 60);
        const gr = ghost.getBoundingClientRect(), target = ev.type === "pointerup" ? hot : null;
        hot?.classList.remove("hot"); el.classList.remove("lifted");
        if (target && alive() && !busy) { ghost.remove(); playerPlace(c, +target.dataset.g, { left: gr.left, top: gr.top, width: gr.width, height: gr.height, tilt: 3 }); }
        else {
          select(null);
          if (calm) return ghost.remove();
          ghost.animate([{ transform: ghost.style.transform }, { transform: "none" }], { duration: 220, easing: "ease-out" }).finished.catch(() => {}).then(() => ghost.remove());
        }
      };
      el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    }
    async function playerPlace(c, idx, from) {
      if (busy || over || !you.includes(c)) return;
      busy = true; box.classList.add("busy");
      const r = { left: from.left, top: from.top, width: from.width, height: from.height, tilt: from.tilt };
      select(null); say(`<b>${c.t}</b>…`);
      els.get(c).remove(); you.splice(you.indexOf(c), 1); counts();
      const ok = await land(c, idx, r); if (!alive()) return;
      placed++; if (ok) right++;
      logGame(ok, c);
      if (ok) say(`${svg("check")}Right. <b>${c.t}</b>, ${fmtYear(c.y)}.`, "good");
      else { const drew = drawCard(you); say(`Not quite. <b>${c.t}</b> was ${fmtYear(c.y)}.${drew ? " You draw a card." : ""}`, "bad"); }
      counts();
      if (!you.length) return finish("you");
      await wait(ok ? 900 : 1300); if (!alive()) return;
      cpuTurn();
    }

    /* The computer's turn */
    function chance(c) {
      const n = slot(c), a = line[n - 1], z = line[n];
      const w = a && z ? z.y - a.y : 2 * Math.abs(c.y - (a || z).y);
      return level.lo + (level.hi - level.lo) * w / (w + level.k);
    }
    async function cpuTurn() {
      say(`<span class="tlg-dots">The computer is thinking<i>.</i><i>.</i><i>.</i></span>`);
      await wait(900); if (!alive()) return;
      // A sharper opponent leads with the cards it is surest of.
      const ranked = [...cpu].sort((a, b) => chance(b) - chance(a));
      const c = level.id === "sharp" ? ranked[0] : level.id === "even" ? pick(ranked.slice(0, 3)) : pick(cpu);
      const want = slot(c), ok = Math.random() < chance(c);
      let idx = want;
      if (!ok) { const near = [want - 1, want + 1].filter(n => n >= 0 && n <= line.length); idx = pick(near); }
      const chip = els.get(c); chip.classList.add("pick");
      say(`The computer plays <b>${c.t}</b>.`);
      await wait(800); if (!alive()) return;
      const r = chip.getBoundingClientRect(); chip.remove(); cpu.splice(cpu.indexOf(c), 1); counts();
      await land(c, idx, { left: r.left, top: r.top, width: r.width, height: r.height }); if (!alive()) return;
      cpuPlaced++; if (ok) cpuRight++;
      if (ok) say(`The computer got it. <b>${c.t}</b>, ${fmtYear(c.y)}.`);
      else { const drew = drawCard(cpu); say(`The computer missed. <b>${c.t}</b> was ${fmtYear(c.y)}.${drew ? " It draws a card." : ""}`); }
      counts();
      if (!cpu.length) { await wait(700); if (!alive()) return; return finish("cpu"); }
      // The deck is nearly gone: the round is complete, so count the cards.
      if (deck.length < 2) { await wait(1100); if (!alive()) return; return finish(you.length < cpu.length ? "you" : cpu.length < you.length ? "cpu" : "tie", true); }
      await wait(ok ? 700 : 1100); if (!alive()) return;
      busy = false; box.classList.remove("busy");
      say("Your turn. Pick a card, then the gap where it belongs.");
    }

    /* The end: the result on top, the finished timeline below to read through. */
    function finish(who, onCount) {
      over = true; busy = true; sel = null; box.classList.remove("arming", "busy"); box.classList.add("over");
      const pct = placed ? Math.round(right / placed * 100) : 0, won = who === "you";
      const record = won && bestOf("tlgame", pct);
      if (won) party();
      const headline = won ? "You win" : who === "cpu" ? "The computer wins" : "A draw";
      const how = onCount ? (who === "tie" ? `The deck ran out with ${you.length} card${you.length === 1 ? "" : "s"} each.` : `The deck ran out: ${you.length} card${you.length === 1 ? "" : "s"} left for you, ${cpu.length} for the computer.`)
        : won ? "Your hand is empty." : `The computer emptied its hand. You had ${you.length} card${you.length === 1 ? "" : "s"} left.`;
      const best = stats.best?.tlgame;
      const res = h(`<div class="qcard done tlg-done ${won ? "won" : ""}"><div class="label">Timeline · ${level.name}</div>
        <div class="tlg-verdict">${won ? svg("trophy") : ""}${headline}</div>
        <p>${how}</p>
        <div class="tlg-score"><span><b>${right}</b> of ${placed} placed right</span><span>Computer <b>${cpuRight}</b> of ${cpuPlaced}</span></div>
        <p class="hint">${won ? (record ? `${pct}% accuracy · your best win yet` : `${pct}% accuracy · best win ${best}%`) : best ? `Your best win: ${best}% accuracy` : "Tap any card on the timeline to read about it."}</p>
        <div class="done-btns"><button class="btn primary">Play again</button><button class="btn" data-a="lv">Change opponent</button></div></div>`);
      res.querySelector(".btn.primary").onclick = play; res.querySelector('[data-a="lv"]').onclick = intro;
      box.querySelector(".tlg-cpu").replaceWith(res);
      statusEl.className = "tlg-status"; statusEl.textContent = "The finished timeline. Tap a card to read about it.";
      hand.querySelectorAll(".tlg-card").forEach(el => { el.onclick = null; });
      updateNav(); scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
      setTimeout(() => alive() && res.querySelector(".btn.primary").focus({ preventScroll: true }), 50);
    }

    gameKeys.tlgame = e => {
      if (over) { if (e.key === "Enter" && !e.target.closest("button, a")) { e.preventDefault(); play(); } return; }
      if (busy) return;
      const n = +e.key, list = gaps();
      if (n >= 1 && n <= you.length) { e.preventDefault(); select(sel === you[n - 1] ? null : you[n - 1], true); }
      else if (e.key === "Escape" && sel) select(null);
      else if (sel && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        e.preventDefault();
        const at = list.indexOf(document.activeElement), to = list[Math.max(0, Math.min(list.length - 1, (at < 0 ? Math.floor(list.length / 2) : at) + (e.key === "ArrowLeft" ? -1 : 1)))];
        to.focus({ preventScroll: true });
        const r = to.getBoundingClientRect(), rr = rail.getBoundingClientRect();
        if (r.left < rr.left + 60) rail.scrollLeft -= rr.left + 60 - r.left; else if (r.right > rr.right - 60) rail.scrollLeft += r.right - rr.right + 60;
      }
    };

    /* Deal */
    const first = cardEl(line[0], true); first.classList.add("placed"); first.onclick = ev => railCardClick(line[0], first, ev);
    rail.append(gapEl(), first, gapEl()); renumber();
    cpu.forEach(c => chips.append(chipEl(c)));
    you.forEach(c => hand.append(handCard(c)));
    [...chips.children, first, ...hand.children].forEach((el, n) => { el.classList.add("deal"); el.style.animationDelay = 80 + n * 70 + "ms"; });
    counts();
    say("Dealing…");
    setTimeout(() => { if (!alive()) return; busy = false; box.querySelectorAll(".deal").forEach(el => { el.classList.remove("deal"); el.style.animationDelay = ""; }); say("Your turn. Pick a card, then the gap where it belongs."); }, calm ? 60 : 1050);
  }

  intro();
}
