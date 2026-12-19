// Deep dives: ten-minute lessons that build one big idea at a time. Lesson data is window.DIVES (dives.js).
// Progress is kept in stats.dive[id] = { step, answers, done }:
//   step     0 = the lesson's first screen, 1–8 = that step, 9 = the last screen
//   answers  one character per step: "-" not answered, "0" right, "1"–"3" which wrong option was picked
// stats.dive._last is the id of the lesson opened most recently (for the Continue card).

/* ---------- Illustrations: small coded pictures a step can ask for with art: "<name>" ---------- */
const DIVE_ART = {
  wave() {
    const line = (amp, wl, y) => { let d = ""; for (let x = 0; x <= 320 + wl; x += 4) d += `${x ? "L" : "M"}${x} ${(y + amp * Math.sin(x / wl * 2 * Math.PI)).toFixed(1)}`; return d; };
    return `<g class="dv-wv" style="--shift:-120px;--dur:7s"><path d="${line(13, 120, 62)}" class="dv-faint"/></g>
      <g class="dv-wv" style="--shift:-80px;--dur:3.6s"><path d="${line(24, 80, 60)}" class="dv-line"/></g>
      <circle class="dv-dot dv-bob" cx="80" cy="60" r="6"/>`;
  },
  particles() {
    let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    return Array.from({ length: 22 }, (_, n) => {
      const big = n % 7 === 0, x = big ? 50 + r() * 220 : 14 + r() * 292, y = big ? 42 + r() * 36 : 32 + r() * 56;
      return `<circle class="dv-p${big ? " dv-dot" : ""}" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${big ? 6 : (2.5 + r() * 2.5).toFixed(1)}" style="--dx:${(r() * 44 - 22).toFixed(0)}px;--dy:${(r() * 16 - 8).toFixed(0)}px;--dur:${(4 + r() * 5).toFixed(1)}s;animation-delay:-${(r() * 6).toFixed(1)}s"/>`;
    }).join("");
  },
  network() {
    const N = [[38, 60, 0], [98, 40, 1], [102, 82, 1], [160, 59, 2], [220, 39, 3], [224, 81, 3], [284, 60, 4]];
    const L = [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4], [2, 5], [3, 4], [3, 5], [4, 6], [5, 6]];
    return L.map(([a, b]) => `<line class="dv-faint" x1="${N[a][0]}" y1="${N[a][1]}" x2="${N[b][0]}" y2="${N[b][1]}"/><line class="dv-sig" pathLength="100" x1="${N[a][0]}" y1="${N[a][1]}" x2="${N[b][0]}" y2="${N[b][1]}" style="animation-delay:${(N[a][2] * .55).toFixed(2)}s"/>`).join("")
      + N.map(([x, y, k]) => `<circle class="dv-node" cx="${x}" cy="${y}" r="7" style="animation-delay:${(k * .55).toFixed(2)}s"/>`).join("");
  },
  scale() {
    return [1, .72, .46, .24].map((k, n) => `<circle class="dv-ring" cx="160" cy="60" r="74" style="transform:scale(${k});animation-delay:-${n * 1.75}s"/>`).join("")
      + `<circle class="dv-dot" cx="160" cy="60" r="5"/>`;
  },
  balance() {
    return `<path class="dv-solid" d="M149 93h22l-11-20z"/>
      <g class="dv-beam"><rect class="dv-solid" x="62" y="68" width="196" height="4" rx="2"/><circle class="dv-dot" cx="84" cy="52" r="15"/><circle class="dv-node" cx="238" cy="58" r="9" style="animation:none"/></g>`;
  }
};
function diveArt(name, fallback) {
  const draw = DIVE_ART[name];
  return draw ? `<div class="dv-art dv-art-${name}" aria-hidden="true"><svg viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice">${draw()}</svg></div>`
    : `<div class="dv-art dv-art-plain" aria-hidden="true">${fallback}</div>`;
}

/* ---------- The player ---------- */
function startDive() {
  const root = document.getElementById("dive");
  const dives = (window.DIVES || []).filter(d => d && d.id && Array.isArray(d.steps) && d.steps.length);
  const store = stats.dive && typeof stats.dive === "object" ? stats.dive : (stats.dive = {});
  const blank = d => "-".repeat(d.steps.length);
  const recOf = d => {
    const r = store[d.id]; if (!r || typeof r !== "object") return null;
    r.answers = (String(r.answers || "") + blank(d)).slice(0, d.steps.length);
    r.step = Math.max(0, Math.min(d.steps.length + 1, r.step | 0));
    return r;
  };
  const rightOf = r => r ? [...r.answers].filter(c => c === "0").length : 0;
  const colorOf = d => /^#[0-9a-f]{3,8}$/i.test(d.color || "") ? d.color : "#e9e3d7";
  const minutes = d => { const w = JSON.stringify(d.steps).split(/\s+/).length; return Math.max(5, Math.round(w / 260 + d.steps.length * .3)); };
  const txt = s => esc(String(s ?? ""));
  const top = () => scrollTo(0, 0);
  const focusHead = () => setTimeout(() => { if (mode === "dive") root.querySelector("[data-head]")?.focus({ preventScroll: true }); }, 0);

  /* Library: one card per lesson */
  function library() {
    gameKeys.dive = () => {};
    if (!dives.length) { root.innerHTML = `<p class="hint" style="text-align:center;margin-top:40px">The first lessons are on their way.</p>`; return; }
    const state = d => {
      const r = recOf(d), n = d.steps.length;
      if (r?.done) return { k: "done", label: `Done · ${rightOf(r)} of ${n} checks right`, fill: n };
      if (r && (r.step > 0 || /[^-]/.test(r.answers))) { const at = Math.max(1, Math.min(n, r.step)); return { k: "going", label: `Step ${at} of ${n}`, fill: at - 1, at }; }
      return { k: "new", label: "Not started", fill: 0 };
    };
    const going = dives.filter(d => state(d).k === "going");
    const cont = going.find(d => d.id === store._last) || going[0];
    root.innerHTML = `<div class="dv dv-lib">
      <p class="dv-lede">Ten-minute lessons that build one big idea at a time.</p>
      ${cont ? `<button class="dv-cont" data-id="${txt(cont.id)}" style="--dv:${colorOf(cont)}"><span class="dv-ic">${svg(cont.icon)}</span>
        <span class="dv-cont-t"><small>Continue where you left off</small><b>${txt(cont.title)}</b><span>${state(cont).label}: ${txt(cont.steps[state(cont).at - 1].h)}</span></span><span class="dv-go">Continue →</span></button>` : ""}
      <div class="dv-grid">${dives.map((d, n) => { const s = state(d); return `<button class="dv-card ${s.k}" data-id="${txt(d.id)}" style="--dv:${colorOf(d)};animation-delay:${Math.min(n, 8) * 50}ms">
        <span class="dv-ic">${svg(d.icon)}</span>
        <span class="dv-card-t"><b>${txt(d.title)}</b><span>${txt(d.sub)}</span></span>
        <span class="dv-meta"><span>${d.steps.length} steps · about ${minutes(d)} min</span><span class="dv-state">${s.k === "done" ? svg("check") : ""}${s.label}</span></span>
        <span class="dv-mini" aria-hidden="true">${d.steps.map((_, k) => `<i${k < s.fill ? ` class="on"` : ""}></i>`).join("")}</span></button>`; }).join("")}</div></div>`;
    root.querySelectorAll("[data-id]").forEach(b => b.onclick = () => open(dives.find(d => d.id === b.dataset.id)));
    top();
  }

  /* One lesson */
  function open(d) {
    const N = d.steps.length, END = N + 1;
    let rec = recOf(d), pos, far, nudged = false;
    const orders = d.steps.map(s => shuffle([0, 1, 2, 3].slice(0, 1 + (s.check?.w?.length || 0))));   // 0 is the right answer
    const save = () => { store[d.id] = rec; store._last = d.id; saveStats(); };
    const begin = () => { if (!rec) rec = { step: 0, answers: blank(d), done: false }; };
    const lastAnswered = () => rec ? rec.answers.search(/[^-][-]*$/) + 1 : 0;
    const head = () => `<header class="dv-head">
        <div class="dv-head-row"><button class="dv-lib-link">← All deep dives</button><span class="dv-head-t">${txt(d.title)}</span></div>
        <nav class="dv-segs" aria-label="Lesson progress">${d.steps.map((s, k) => `<button class="dv-seg${k + 1 !== pos && (k + 1 <= far || rec?.done) ? " seen" : ""}${k + 1 === pos ? " cur" : ""}" data-go="${k + 1}" aria-label="Step ${k + 1}: ${txt(s.h)}"${k + 1 === pos ? ` aria-current="step"` : ""}${k + 1 > far && !rec?.done ? " disabled" : ""}></button>`).join("")}<button class="dv-seg end${pos === END ? " cur" : ""}${rec?.done ? " seen" : ""}" data-go="${END}" aria-label="The last screen"${rec?.done ? "" : " disabled"}>${svg("check")}</button></nav>
      </header>`;
    const wire = () => {
      root.querySelector(".dv-lib-link").onclick = library;
      root.querySelectorAll("[data-go]").forEach(b => b.onclick = () => show(+b.dataset.go));
      top(); focusHead();
    };
    function show(n) {
      pos = Math.max(0, Math.min(END, n)); nudged = false;
      if (pos > 0) begin();
      far = Math.max(far || 0, pos, rec ? rec.step : 0, lastAnswered());
      if (rec) {
        const first = pos === END && !rec.done;
        rec.step = pos; if (pos === END) rec.done = true;
        save();
        if (first) party();
      }
      pos === 0 ? intro() : pos === END ? finish() : step();
    }

    function intro() {
      const resume = rec && !rec.done && far >= 1 ? Math.min(N, Math.max(1, far)) : 0;
      root.innerHTML = `<article class="dv dv-lesson dv-intro" style="--dv:${colorOf(d)}">${head()}
        ${diveArt("", svg(d.icon))}
        <div class="label dv-kicker">Deep dive · ${N} steps · about ${minutes(d)} minutes</div>
        <h2 class="dv-h dv-h-big" data-head tabindex="-1">${txt(d.title)}</h2>
        <p class="dv-sub">${txt(d.sub)}</p>
        <div class="dv-body"><p>${txt(d.intro)}</p></div>
        <div class="dv-start"><button class="btn primary" data-start>${rec?.done ? "Read it again →" : resume ? `Continue at step ${resume} →` : "Start →"}</button>${rec?.done ? `<button class="btn" data-end>See your takeaways</button>` : ""}</div>
        <h3 class="dv-h3">By the end you will understand</h3>
        <ol class="dv-path">${d.steps.map((s, k) => { const ok = rec?.done || k + 1 <= far; return `<li class="${rec && rec.answers[k] !== "-" ? "seen" : ""}"><${ok ? `button data-go="${k + 1}"` : "span"} class="dv-path-b"><i>${k + 1}</i><span>${txt(s.h)}</span></${ok ? "button" : "span"}></li>`; }).join("")}</ol>
      </article>`;
      root.querySelector("[data-start]").onclick = () => show(resume || 1);
      const e = root.querySelector("[data-end]"); if (e) e.onclick = () => show(END);
      wire();
    }

    function step() {
      const i = pos - 1, s = d.steps[i], c = s.check || {}, opts = [c.a, ...(c.w || [])], order = orders[i];
      const hasCheck = !!(c.q && c.a), given = hasCheck ? rec.answers[i] : "0";
      root.innerHTML = `<article class="dv dv-lesson dv-step" style="--dv:${colorOf(d)}">${head()}
        ${diveArt(s.art, `<b>${pos}</b>${svg(d.icon)}`)}
        <div class="label dv-kicker">Step ${pos} of ${N}</div>
        <h2 class="dv-h" data-head tabindex="-1">${txt(s.h)}</h2>
        <div class="dv-body">${(s.body || []).map(p => `<p>${txt(p)}</p>`).join("")}</div>
        ${s.like ? `<aside class="dv-like"><div class="dv-like-a"><div class="dv-tag">${svg("lightbulb")}Think of it like…</div><p>${txt(s.like)}</p></div>
          ${s.breaks ? `<div class="dv-like-b"><div class="dv-tag"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h5l2-4 4 8 2-4h5"/></svg>Where the picture breaks</div><p>${txt(s.breaks)}</p></div>` : ""}</aside>` : ""}
        ${s.myth ? `<aside class="dv-myth"><div class="dv-myth-a"><div class="dv-tag">People say</div><p>“${txt(s.myth.says)}”</p></div><div class="dv-myth-b"><div class="dv-tag">${svg("check")}Actually</div><p>${txt(s.myth.truth)}</p></div></aside>` : ""}
        ${hasCheck ? `<section class="mf-card dv-check"><div class="label">Check your understanding</div>
          <p class="dv-q">${txt(c.q)}</p>
          <div class="mc-opts one">${order.map((o, n) => `<button class="mf-b" data-n="${n}"><span class="k">${n + 1}</span><span>${txt(opts[o])}</span></button>`).join("")}</div>
          <div class="mf-slot" aria-live="polite"></div></section>` : ""}
        <p class="dv-nudge" role="status"></p>
        <div class="dv-nav"><button class="btn" data-back>← ${pos === 1 ? "Overview" : "Back"}</button><button class="btn" data-next>${pos === N ? "Finish →" : "Next →"}</button></div>
        <div class="tl-keys"><kbd>1</kbd>–<kbd>4</kbd> to answer · <kbd>→</kbd> or <kbd>Enter</kbd> for next · <kbd>←</kbd> to go back</div>
      </article>`;
      root.querySelectorAll(".dv-check .mf-b").forEach(b => b.onclick = () => choose(+b.dataset.n));
      root.querySelector("[data-back]").onclick = back;
      root.querySelector("[data-next]").onclick = next;
      if (given !== "-") mark(+given, false);
      wire();
    }
    // Show the outcome of a check: the right option, the one picked if it was wrong, and why.
    function mark(picked, fresh) {
      const i = pos - 1, c = d.steps[i].check || {}, order = orders[i], ok = picked === 0;
      root.querySelectorAll(".dv-check .mf-b").forEach((b, n) => { b.disabled = true; if (order[n] === 0) b.classList.add("right"); else if (order[n] === picked) b.classList.add("wrong"); if (!fresh) b.style.animation = "none"; });
      const slot = root.querySelector(".dv-check .mf-slot");
      if (slot) slot.innerHTML = `<div class="mf-res dv-why"${fresh ? "" : ` style="animation:none"`}><div class="verdict ${ok ? "good" : "bad"}">${ok ? "Right" : "Not quite, and that is fine"}</div><p>${txt(c.why)}</p></div>`;
      root.querySelector("[data-next]").classList.add("primary");
      root.querySelector(".dv-nudge").textContent = "";
    }
    function choose(n) {
      const i = pos - 1, order = orders[i];
      if (pos < 1 || pos > N || rec.answers[i] !== "-" || !(n in order)) return;
      const picked = order[n];
      rec.answers = rec.answers.slice(0, i) + picked + rec.answers.slice(i + 1);
      save(); logGame(picked === 0);
      mark(picked, true);
      const nextB = root.querySelector("[data-next]"), r = nextB.getBoundingClientRect();
      if (r.bottom > innerHeight - 16) scrollBy({ top: Math.min(r.bottom - innerHeight + 28, root.querySelector(".dv-check").getBoundingClientRect().top - 76), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
    function next() {
      if (pos === 0) return show(far >= 1 && !rec?.done ? Math.min(N, far) : 1);
      if (pos >= END) return;
      const hasCheck = !!root.querySelector(".dv-check");
      if (hasCheck && rec.answers[pos - 1] === "-" && !nudged) {
        nudged = true;
        root.querySelector(".dv-nudge").textContent = "Have a go at the check first? A guess counts, and a wrong answer teaches as much as a right one. Or choose Next again to skip it.";
        const q = root.querySelector(".dv-check"), r = q.getBoundingClientRect();
        if (r.top < 70 || r.bottom > innerHeight) q.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        return;
      }
      show(pos + 1);
    }
    function back() { pos > 0 ? show(pos - 1) : library(); }

    function finish() {
      const right = rightOf(rec), tried = [...rec.answers].filter(c => c !== "-").length;
      const line = tried === 0 ? "You read it through without trying the checks. They are worth a second pass."
        : right === N ? "Every check right. You could explain this to someone else."
        : right >= N * .6 ? "A solid grasp. The ones you missed are worth another look."
        : "The ideas are in your head now, which was the point. A reread will settle them.";
      root.innerHTML = `<article class="dv dv-lesson dv-end" style="--dv:${colorOf(d)}">${head()}
        ${diveArt("", svg(d.icon))}
        <div class="label dv-kicker">You finished · ${txt(d.title)}</div>
        <h2 class="dv-h" data-head tabindex="-1">What you can now say at dinner</h2>
        <ol class="dv-take">${(d.takeaways || []).map(t => `<li>${txt(t)}</li>`).join("")}</ol>
        <section class="dv-score"><div class="dv-score-n"><b>${right}</b><span>of ${N} checks right</span></div>
          <div class="dv-score-r"><p>${line}</p><div class="dv-dots">${[...rec.answers].map((c, k) => `<button class="${c === "0" ? "ok" : c === "-" ? "skip" : "no"}" data-go="${k + 1}" aria-label="Step ${k + 1}: ${c === "0" ? "right" : c === "-" ? "not answered" : "missed"}">${k + 1}</button>`).join("")}</div></div></section>
        ${d.next ? `<aside class="dv-next"><div class="dv-tag">${svg("compass")}Where to go from here</div><p>${txt(d.next)}</p></aside>` : ""}
        <div class="done-btns dv-end-btns"><button class="btn primary" data-more>More deep dives</button><button class="btn" data-review>Review the steps</button></div>
      </article>`;
      root.querySelector("[data-more]").onclick = library;
      root.querySelector("[data-review]").onclick = () => show(1);
      wire();
    }

    gameKeys.dive = e => {
      if (e.target.closest?.("input, textarea, select")) return;
      const onButton = e.target.closest?.("button, a"), n = +e.key;
      if (pos >= 1 && pos <= N && n >= 1 && n <= 4) return choose(n - 1);
      if (e.key === "ArrowRight" || (e.key === "Enter" && !onButton)) { e.preventDefault(); if (pos !== END) next(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); back(); }
    };

    // A finished lesson opens on its first screen; one in progress opens where you left it.
    far = rec ? Math.max(rec.step, lastAnswered()) : 0;
    if (rec?.done) far = END;
    store._last = d.id;
    show(rec && !rec.done && rec.step >= 1 ? Math.min(rec.step, N) : 0);
  }

  library();
}
