// Heads Up: one phone on a forehead, friends describe the card, the holder guesses.
// Tilt down (or Right / Space / the button) = got it, tilt up (or Left / P) = pass.

const headsupState = { gen: 0, ac: null, used: new Set(), lock: null };
const HEADSUP_GROUPS = [
  { id: "arts", name: "Arts & stories", cats: ["Art", "Books", "Film", "Music", "Myth", "Pop Culture", "Design", "Style"] },
  { id: "past", name: "History & power", cats: ["History", "War", "Politics", "Ancient World", "Law", "Religion", "Places", "World Cultures"] },
  { id: "mind", name: "Science & mind", cats: ["Science", "Psychology", "Philosophy", "Numbers & Logic", "Internet & Tech"] },
  { id: "life", name: "Words & everyday", cats: ["Famous Phrases", "Word Origins", "Work & Jargon", "Money", "Food", "Sports"] },
];
// A loud party game is the wrong place for these.
const HEADSUP_GRAVE = /genocid|holocaust|slave|massacre|atrocit|lynch|concentration camp|famine|suicide|apartheid|ethnic cleansing|\brape|murdered|killing fields|atomic bomb/i;
const HEADSUP_ICON = {
  on: `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>`,
  off: `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/></svg>`,
  x: `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
  skip: `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`,
};

function startHeadsUp() {
  const root = document.getElementById("headsup");
  const S = headsupState, gen = ++S.gen;
  const alive = () => gen === S.gen && mode === "headsup";
  const saved = stats.headsup || {};
  let secs = saved.secs === 90 ? 90 : 60, deck = saved.deck || "known", nPlayers = Math.min(6, Math.max(1, saved.players || 2)), mute = !!saved.mute;
  let tally = [], rounds = [], turn = 0;          // session scores per player
  let phase = "start", act = null;                 // act(kind) is set while a round is running
  let sensor = false, nz = null;                   // nz: how far the screen points up (1) or down (-1)
  const save = () => { stats.headsup = { secs, deck, players: nPlayers, mute }; saveStats(); };

  // Deck: describable titles only, nothing grave, and no repeats within a session.
  const fits = c => c.t.length <= 34 && !HEADSUP_GRAVE.test(c.t + " " + c.gist);
  const deckOf = id => {
    const g = HEADSUP_GROUPS.find(x => x.id === id);
    return ALL.filter(c => fits(c) && (id === "all" || (id === "known" ? c.d <= 2 : g.cats.includes(c.cat) && c.d <= 3)));
  };
  S.used = new Set();
  let pile = [];
  function drawCard() {
    if (!pile.length) {
      let fresh = deckOf(deck).filter(c => !S.used.has(c.t));
      if (!fresh.length) { S.used.clear(); fresh = deckOf(deck); }
      pile = shuffle(fresh);
    }
    const c = pile.pop(); S.used.add(c.t); return c;
  }

  // Tilt. cos(beta)·cos(gamma) is the vertical part of the screen's normal, so it works in portrait and landscape:
  // about 0 with the phone upright on a forehead, toward -1 as the screen tips to the floor, toward +1 to the ceiling.
  let armed = false;
  const onTilt = e => {
    if (!alive()) { removeEventListener("deviceorientation", onTilt); return; }
    if (e.beta == null || e.gamma == null) return;
    if (!sensor) {
      sensor = true; root.querySelector(".hu")?.classList.add("tilt");
      const a = root.querySelector(".hu-tiltline"), b = root.querySelector(".hu-btnline"); if (a) { a.hidden = false; b.hidden = true; }
    }
    const r = Math.PI / 180; nz = Math.cos(e.beta * r) * Math.cos(e.gamma * r);
    if (!act) return;
    if (Math.abs(nz) < .3) armed = true;               // back upright: ready for the next tilt
    else if (armed && nz < -.6) { armed = false; act("got"); }
    else if (armed && nz > .6) { armed = false; act("pass"); }
  };
  addEventListener("deviceorientation", onTilt);
  const needsAsk = typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function";

  // Sound and buzz, so the holder knows what happened without seeing the screen.
  function beep(freq, at = 0, len = .12, type = "sine", vol = .22) {
    const ac = S.ac; if (mute || !ac) return;
    try {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + len);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + len + .03);
    } catch {}
  }
  const sound = {
    got: () => { beep(660, 0, .1); beep(990, .09, .18); },
    pass: () => beep(200, 0, .22, "triangle", .3),
    tick: () => beep(880, 0, .05, "square", .08),
    count: () => beep(440, 0, .12),
    go: () => beep(880, 0, .3),
    end: () => { beep(520, 0, .16, "triangle", .3); beep(390, .16, .16, "triangle", .3); beep(260, .32, .45, "triangle", .3); },
  };
  const buzz = p => { try { if (!mute) navigator.vibrate?.(p); } catch {} };
  function wake(on) {
    try {
      if (on) navigator.wakeLock?.request("screen").then(l => { if (alive() && act) S.lock = l; else l.release(); }).catch(() => {});
      else { S.lock?.release().catch(() => {}); S.lock = null; }
    } catch {}
  }

  /* ---------- Start screen ---------- */
  function startScreen() {
    phase = "start"; act = null;
    const tiltHint = sensor || (needsAsk && matchMedia("(pointer: coarse)").matches);   // iPhones only report motion after the Start tap
    const decks = [["known", "Well-known only"], ["all", "Everything"], ...HEADSUP_GROUPS.map(g => [g.id, g.name])];
    root.innerHTML = `<div class="tl-game hu hu-start${sensor ? " tilt" : ""}">
      <div class="mf-card">
        <div class="hu-hero" aria-hidden="true"><span class="hu-phone">${svg("smartphone")}</span><span class="hu-wave"></span><span class="hu-wave w2"></span></div>
        <h2 class="hu-h">Heads Up</h2>
        <p class="hu-how">Hold the phone on your forehead, screen facing your friends. They describe the card without saying its name, and you guess.
          <span class="hu-tiltline"${tiltHint ? "" : " hidden"}>Tilt the phone down when you get it, up to pass.</span>
          <span class="hu-btnline"${tiltHint ? " hidden" : ""}>A friend taps Got it or Pass.</span></p>
        <div class="hu-set"><div class="label" id="hu-l1">Round</div>
          <div class="hu-seg" role="group" aria-labelledby="hu-l1">${[60, 90].map(n => `<button data-secs="${n}" aria-pressed="${n === secs}">${n} seconds</button>`).join("")}</div></div>
        <div class="hu-set"><div class="label" id="hu-l2">Cards</div>
          <div class="hu-seg wrap" role="group" aria-labelledby="hu-l2">${decks.map(([id, name]) => `<button data-deck="${id}" aria-pressed="${id === deck}">${name}</button>`).join("")}</div></div>
        <div class="hu-set"><div class="label" id="hu-l3">Players</div>
          <div class="hu-seg" role="group" aria-labelledby="hu-l3">${[1, 2, 3, 4, 5, 6].map(n => `<button data-players="${n}" aria-pressed="${n === nPlayers}">${n}</button>`).join("")}</div></div>
        <div class="hu-go"><button class="btn primary hu-startbtn">Start</button>
          <button class="hu-mute" aria-pressed="${mute}" aria-label="Sound">${mute ? HEADSUP_ICON.off : HEADSUP_ICON.on}</button></div>
        <p class="hint hu-count"></p>
      </div>
      <div class="tl-keys"><kbd>→</kbd> or <kbd>Space</kbd> got it · <kbd>←</kbd> or <kbd>P</kbd> pass</div></div>`;
    const count = () => { root.querySelector(".hu-count").textContent = `${deckOf(deck).length} cards in this deck${stats.best?.headsup ? ` · best round ${stats.best.headsup}` : ""}`; };
    count();
    root.querySelectorAll(".hu-seg button").forEach(b => b.onclick = () => {
      if (b.dataset.secs) secs = +b.dataset.secs; else if (b.dataset.deck) { deck = b.dataset.deck; pile = []; } else nPlayers = +b.dataset.players;
      b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
      save(); count();
    });
    wireMute(root.querySelector(".hu-mute"));
    root.querySelector(".hu-startbtn").onclick = async () => {
      // Sound and (on iPhones) motion both have to be unlocked from a tap.
      try { S.ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (S.ac.state === "suspended") S.ac.resume(); } catch { S.ac = null; }
      if (needsAsk) { try { await DeviceOrientationEvent.requestPermission(); } catch {} if (!alive()) return; }
      tally = Array(nPlayers).fill(0); rounds = Array(nPlayers).fill(0); turn = 0;
      countdown();
    };
  }
  function wireMute(b) {
    b.onclick = () => { mute = !mute; save(); b.setAttribute("aria-pressed", mute); b.innerHTML = mute ? HEADSUP_ICON.off : HEADSUP_ICON.on; if (!mute) sound.count(); };
  }

  /* ---------- 3, 2, 1 ---------- */
  function countdown() {
    phase = "count"; act = null;
    root.innerHTML = `<div class="hu hu-full hu-cd${sensor ? " tilt" : ""}"><div class="hu-who">${nPlayers > 1 ? `Player ${turn + 1}` : "Get ready"}</div>
      <div class="hu-num" aria-live="assertive">3</div><p>Place the phone on your forehead</p>
      <button class="hu-quit" aria-label="Cancel">${HEADSUP_ICON.x}</button></div>`;
    root.querySelector(".hu-quit").onclick = startScreen;
    let n = 3; sound.count();
    (function next() {
      setTimeout(() => {
        if (!alive() || phase !== "count") return;
        if (--n === 0) return round();
        const el = root.querySelector(".hu-num"); el.textContent = n; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop");
        sound.count(); next();
      }, 1000);
    })();
  }

  /* ---------- The round ---------- */
  function round() {
    phase = "round";
    const log = []; let cur, busy = false, score = 0, lastTick = 6;
    const t0 = performance.now(), total = secs * 1000;
    root.innerHTML = `<div class="hu hu-full hu-round${sensor ? " tilt" : ""}">
      <div class="hu-top"><span class="hu-score" aria-label="Score"><b>0</b></span>
        <div class="hu-timer"><i></i></div><span class="hu-left">${secs}</span>
        <button class="hu-mute" aria-pressed="${mute}" aria-label="Sound">${mute ? HEADSUP_ICON.off : HEADSUP_ICON.on}</button>
        <button class="hu-quit" aria-label="End the round">${HEADSUP_ICON.x}</button></div>
      <div class="hu-stage"><div class="hu-title"></div></div>
      <div class="hu-topic"></div>
      <p class="hu-tip">Tilt down: got it · Tilt up: pass</p>
      <div class="hu-btns"><button class="hu-b pass">${HEADSUP_ICON.skip}<span>Pass</span></button><button class="hu-b got">${svg("check")}<span>Got it</span></button></div>
      <div class="hu-flash" aria-hidden="true"><span></span></div></div>`;
    const view = root.querySelector(".hu-round"), titleEl = view.querySelector(".hu-title"), stage = view.querySelector(".hu-stage");
    const bar = view.querySelector(".hu-timer i"), leftEl = view.querySelector(".hu-left"), flash = view.querySelector(".hu-flash");
    // The title is as large as will fit, so it can be read from across the room.
    function fit() {
      let lo = 20, hi = Math.min(innerWidth * .3, innerHeight * .42, 240);
      const ok = px => { titleEl.style.fontSize = px + "px"; return titleEl.scrollWidth <= stage.clientWidth + 1 && titleEl.offsetHeight <= stage.clientHeight + 1; };
      if (ok(hi)) return;
      for (let k = 0; k < 9; k++) { const mid = (lo + hi) / 2; if (ok(mid)) lo = mid; else hi = mid; }
      ok(Math.floor(lo));
    }
    const onSize = () => { if (!alive() || phase !== "round") return removeEventListener("resize", onSize); fit(); };
    addEventListener("resize", onSize);
    function show() {
      cur = drawCard();
      titleEl.innerHTML = cur.t; view.querySelector(".hu-topic").textContent = cur.cat;
      titleEl.classList.remove("in"); void titleEl.offsetWidth; titleEl.classList.add("in");
      fit();
    }
    act = kind => {
      if (busy || phase !== "round" || !alive()) return;
      busy = true; const got = kind === "got";
      log.push({ c: cur, got });
      if (got) { score++; logGame(true, cur); view.querySelector(".hu-score b").textContent = score; }
      sound[kind](); buzz(got ? 70 : [35, 50, 35]);
      flash.className = "hu-flash on " + kind; flash.firstChild.textContent = got ? "Got it" : "Pass";
      setTimeout(() => { if (!alive() || phase !== "round") return; flash.className = "hu-flash"; busy = false; show(); }, 520);
    };
    view.querySelector(".got").onclick = () => act("got");
    view.querySelector(".pass").onclick = () => act("pass");
    wireMute(view.querySelector(".hu-mute"));
    view.querySelector(".hu-quit").onclick = () => finish(true);
    armed = nz != null && Math.abs(nz) < .3;
    wake(true); sound.go(); buzz(120); show();

    function finish(early) {
      if (phase !== "round") return;
      phase = "done"; act = null; removeEventListener("resize", onSize); wake(false);
      if (!busy && !early) log.push({ c: cur, got: null });       // the card on screen when time ran out
      else if (!busy && early) S.used.delete(cur.t);
      if (!early) { sound.end(); buzz([90, 60, 220]); }
      results(log, score);
    }
    (function frame() {
      if (!alive() || phase !== "round") { if (!alive()) { act = null; wake(false); removeEventListener("resize", onSize); } return; }
      const left = total - (performance.now() - t0);
      if (left <= 0) return finish(false);
      bar.style.transform = `scaleX(${left / total})`;
      const s = Math.ceil(left / 1000);
      if (+leftEl.textContent !== s) leftEl.textContent = s;
      if (s <= 5 && s < lastTick) {
        lastTick = s; view.classList.add("last"); sound.tick();
        leftEl.classList.remove("pop"); void leftEl.offsetWidth; leftEl.classList.add("pop");
      }
      requestAnimationFrame(frame);
    })();
  }

  /* ---------- Results ---------- */
  function results(log, score) {
    const p = turn; tally[p] += score; rounds[p]++;
    const record = bestOf("headsup", score);
    if (score >= 3 && (record || score >= 8)) party();
    const many = nPlayers > 1, nextP = (p + 1) % nPlayers;
    const top = Math.max(...tally);
    const line = score === 0 ? "A tough deck. Open the cards below and try again." : record ? "A new best round." : `Best round ${stats.best?.headsup || score}.`;
    root.innerHTML = `<div class="tl-game hu hu-res">
      <div class="qcard done hu-card"><div class="label">${many ? `Player ${p + 1}` : "Time"}</div>
        <div class="big">${score}</div><p>${score === 1 ? "card" : "cards"} guessed · ${line}</p>
        ${many ? `<ol class="hu-board">${tally.map((n, k) => `<li class="${k === p ? "me" : ""}${n === top && top > 0 ? " top" : ""}"><span>Player ${k + 1}</span><b>${rounds[k] ? n : "–"}</b></li>`).join("")}</ol>` : ""}
        <div class="done-btns"><button class="btn primary hu-next">${many ? `Next: Player ${nextP + 1}` : "Play again"}</button><button class="btn hu-new">New game</button></div></div>
      ${log.length ? `<div class="label hu-listl">Tap a card to read about it</div>
      <ul class="hu-list">${log.map((x, n) => `<li><button data-n="${n}" class="${x.got ? "got" : x.got === false ? "pass" : "late"}"><span class="hu-mark">${x.got ? svg("check") : x.got === false ? HEADSUP_ICON.skip : svg("hourglass")}</span>
        <span class="hu-lt"><b>${x.c.t}</b><small>${esc(x.c.cat)} · ${x.got ? "got it" : x.got === false ? "passed" : "time ran out"}</small></span></button></li>`).join("")}</ul>` : `<p class="hint" style="text-align:center">No cards played this round.</p>`}</div>`;
    root.querySelectorAll(".hu-list button").forEach(b => b.onclick = () => openCard(log[b.dataset.n].c));
    root.querySelector(".hu-next").onclick = () => { turn = nextP; countdown(); };
    root.querySelector(".hu-new").onclick = () => { S.used.clear(); pile = []; startScreen(); };
    scrollTo(0, 0);
    setTimeout(() => { if (alive() && phase === "done") root.querySelector(".hu-next")?.focus({ preventScroll: true }); }, 0);
  }

  gameKeys.headsup = e => {
    if (sheetOpen || phase !== "round" || !act) return;
    if (e.target.closest?.("button") && (e.key === " " || e.key === "Enter")) return;   // let a focused button do its own job
    const k = e.key.toLowerCase();
    if (k === "arrowright" || k === " ") { e.preventDefault(); if (!e.repeat) act("got"); }
    else if (k === "arrowleft" || k === "p") { e.preventDefault(); if (!e.repeat) act("pass"); }
  };
  startScreen();
}
