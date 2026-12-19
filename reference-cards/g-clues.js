/* Six clues (g-clues.js): one mystery card, clues from vague to obvious; guess early for more points. */
const CLUES_STOP = new Set("the a an of and or in on at to for by with from as is it its be not no vs v s t de la le el du des von van der i we you he she they that this than how was are all".split(" "));
const CLUES_ENDS = new Set(["", ..."s es ian ians an ans ean eans ism isms ist ists ic ics ical esque ish like ite ites ed d ing er ers or ly y ies n ns e a us um o al ally ize ized ization ation ion ions ive ity ness".split(" ")]);
const CLUES_BLANK = "\u2591"; // stands for a hidden word until the clue is drawn
const cluesFold = s => String(s).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’]s$/, "");
const cluesWords = s => cluesFold(s).replace(/['’]s(?![a-z0-9])/g, "").match(/[a-z0-9]+/g) || [];
/* The words of a title that would give it away. Small joining words only count when the title has nothing else. */
function cluesKeys(title) {
  const all = [...new Set(cluesWords(title))], big = all.filter(w => !CLUES_STOP.has(w) && (w.length > 1 || /\d/.test(w)));
  return { all: new Set(all), keys: big.length ? big : all };
}
/* Is this word from a clue one of the title's words, or an obvious variant (Freud / Freudian, wolf / wolves, Orwell's)? */
function cluesSame(word, key) {
  if (word === key) return true;
  if (key.length < 3 || word.length < 3) return false;
  if (key.length === 3 || word.length === 3) return word === key + "s" || key === word + "s";
  if (word.replace(/(ves|ies)$/, "") === key.replace(/(f|fe|y)$/, "") || key.replace(/(ves|ies)$/, "") === word.replace(/(f|fe|y)$/, "")) return true;
  let p = 0; while (p < word.length && word[p] === key[p]) p++;
  return p >= 4 && p >= Math.min(word.length, key.length) - 2 && CLUES_ENDS.has(word.slice(p)) && CLUES_ENDS.has(key.slice(p));
}
/* Hide the title wherever it shows up in a clue. Returns the text with CLUES_BLANK in place of each hidden run of words. */
function cluesMask(text, title) {
  const { all, keys } = cluesKeys(title), parts = String(text).split(/([\p{L}\p{N}]+(?:['’]s(?![\p{L}\p{N}]))?)/u); // odd entries are words
  const hide = parts.map((w, n) => n % 2 === 1 && keys.some(k => cluesSame(cluesFold(w), k)));
  const small = n => n > 0 && n < parts.length && !hide[n] && all.has(cluesFold(parts[n])), tight = n => /^[\s\-–—'’=′″]*$/.test(parts[n] ?? "x");
  // A small title word between two hidden words goes too ("Tower of Babel"), and so does one touching a hidden word
  // ("the", or the D in "D-Day"), so the shape of the title does not show.
  for (let n = 1; n < parts.length; n += 2) {
    if (!small(n)) continue;
    let a = n - 2, b = n + 2; while (small(a)) a -= 2; while (small(b)) b += 2;
    if ((hide[a] && hide[b]) || (hide[n - 2] && tight(n - 1)) || (hide[n + 2] && tight(n + 1))) hide[n] = true;
  }
  for (let n = parts.length - 2; n > 0; n -= 2) if (small(n) && hide[n + 2] && tight(n + 1)) hide[n] = true;
  let out = "", open = false;
  for (let n = 0; n < parts.length; n++) {
    if (n % 2 === 1 && hide[n]) { if (!open) out += CLUES_BLANK; open = true; continue; }
    if (n % 2 === 0 && open && hide[n + 1] && /^[\s\-–—,.:'’=′″“”!?]*$/.test(parts[n])) continue; // punctuation inside a hidden run
    out += open ? parts[n].replace(/^[′″]/, "") : parts[n]; open = false;
  }
  return out;
}
/* The title as first letters and blanks: "T__ B_____ W___". */
const cluesShape = title => title.normalize("NFC").replace(/[\p{L}\p{N}]+/gu, w => [...w][0].toUpperCase() + "_".repeat([...w].length - 1));
function cluesEra(y) {
  if (y == null) return "no single date";
  const th = n => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
  return y >= 1000 ? `${Math.floor(y / 100) * 100}s` : y > 0 ? `${th(Math.floor(y / 100) + 1)} century` : `${th(Math.ceil(-y / 100))} century BC`;
}
/* The clues for a card, vaguest first: [{ kind, text }] with hidden words marked by CLUES_BLANK. Useless clues are left out. */
function cluesFor(c, places) {
  const mask = s => cluesMask(s, c.t);
  const useful = s => { const words = s.replaceAll(CLUES_BLANK, " ").match(/[\p{L}\p{N}]+/gu) || [], blanks = s.split(CLUES_BLANK).length - 1; return words.length >= 3 && blanks <= Math.max(1, words.length / 3); };
  let fame = ["", "Nearly everyone has heard of it.", "Most people have heard of it.", "Well-read people know it.", "A deep cut: plenty of people have never met it.", "Obscure. Knowing this one is a rare find."][c.d] || "";
  if (mask(fame).includes(CLUES_BLANK)) fame = `Fame: ${6 - c.d} out of 5.`; // our own wording must not use a title word either
  const spot = places?.[c.t]?.[2], region = spot && spot.includes(",") ? mask(spot.split(",").pop().trim()) : "";
  const out = [{ kind: "Topic and era", text: `${c.cat} · ${cluesEra(c.y)}` }];
  if (fame) out.push({ kind: "How well known", text: fame + (region && !region.includes(CLUES_BLANK) ? ` On the map: ${region.replace(/\.$/, "")}.` : "") });
  for (const [kind, s, quote] of [["Why it comes up", c.why], ["How you'd hear it", c.quote, true], ["The gist", c.gist]]) {
    const m = mask(s || ""); if (useful(m)) out.push({ kind, text: m, quote });
  }
  out.push({ kind: "The giveaway", text: mask(c.m), shape: cluesShape(c.t) });
  return out;
}

function startClues() {
  const root = document.getElementById("clues");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, touch = matchMedia("(pointer: coarse)").matches;
  const ROUNDS = 5, TOP = 6;
  const show = s => s.replaceAll(CLUES_BLANK, `<span class="cl-blank" role="img" aria-label="blank"></span>`);
  // Every card title, ready to search: folded text and its words.
  const index = ALL.map(c => ({ c, f: cluesWords(c.t).join(" "), w: cluesWords(c.t) }));
  function search(q, skip) {
    const qs = cluesWords(q); if (!qs.length) return [];
    const whole = qs.join(" "), hits = [];
    for (const x of index) {
      if (skip.has(x.c.t)) continue;
      const pre = qs.every(k => x.w.some(w => w.startsWith(k)));
      if (!pre && !(whole.length > 2 && x.f.includes(whole))) continue;
      hits.push([x.f.startsWith(whole) ? 0 : x.w.some(w => w.startsWith(qs[0]) && !CLUES_STOP.has(w)) && pre ? 1 : pre ? 2 : 3, x]);
    }
    return hits.sort((a, b) => a[0] - b[0] || a[1].f.length - b[1].f.length || a[1].f.localeCompare(b[1].f)).slice(0, touch ? 5 : 7).map(p => p[1].c);
  }

  let deck, i, total, results, cur; // cur: { c, clues, shown, worth, wrong: Set, done, pts }
  function reset() {
    deck = pickCards(pool()).filter(c => cluesFor(c, window.PLACES).length >= 4).slice(0, ROUNDS);
    i = 0; total = 0; results = [];
    if (!deck.length) { root.innerHTML = `<p class="hint" style="text-align:center;margin-top:40px">No cards here yet. Try another topic.</p>`; return; }
    deal();
  }
  function deal() {
    const c = deck[i];
    cur = { c, clues: cluesFor(c, window.PLACES), shown: 1, worth: TOP, wrong: new Set(), done: false, pts: 0 };
    root.innerHTML = `<div class="tl-game cl">
      <div class="bar"><span>Card ${i + 1} of ${deck.length}</span><span>Score ${total}</span></div>
      <div class="progress"><i style="width:${i / deck.length * 100}%"></i></div>
      ${i ? "" : `<p class="hint cl-how">One mystery card, six clues from vague to obvious. Guess early for more points. A wrong guess costs a point and turns over the next clue.</p>`}
      <div class="mf-card cl-card">
        <div class="cl-top"><div><div class="label">Mystery card</div><div class="cl-pips" aria-hidden="true">${Array.from({ length: TOP }, () => `<i class="on"></i>`).join("")}</div></div>
          <div class="cl-worth" aria-live="polite"><small>Worth</small><b>${TOP}</b></div></div>
        <div class="cl-slot">
          <div class="cl-guess"><label class="label" for="cl-in">Your guess</label>
            <div class="cl-box"><input id="cl-in" type="text" role="combobox" aria-expanded="false" aria-controls="cl-list" aria-autocomplete="list" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="Start typing a card title">
              <ul class="cl-list" id="cl-list" role="listbox" hidden></ul></div>
            <div class="cl-said" aria-live="polite"></div></div></div>
        <ol class="cl-clues">${cur.clues.map((k, n) => `<li class="cl-clue${n ? "" : " up first"}" data-n="${n}">
          <button class="cl-back" ${n === 1 ? "" : "disabled"} aria-label="Turn over clue ${n + 1}: ${esc(k.kind)}"><span class="n">${n + 1}</span><span>${esc(k.kind)}</span><em>${n === 1 ? "Turn over · costs 1" : ""}</em></button>
          <div class="cl-face"><div class="label"><span class="n">${n + 1}</span>${esc(k.kind)}</div><div class="cl-text${k.quote ? " q" : ""}">${k.quote ? curly(show(k.text)) : show(k.text)}</div>${k.shape ? `<div class="cl-shape" aria-label="The title, as first letters and blanks">${esc(k.shape)}</div>` : ""}</div></li>`).join("")}</ol>
        <div class="cl-foot"><button class="btn" data-a="more">Next clue</button><button class="btn" data-a="give">Give up</button></div>
      </div>
      <div class="tl-keys">Type to guess · <kbd>↑</kbd> <kbd>↓</kbd> and <kbd>Enter</kbd> to choose</div></div>`;
    root.querySelectorAll(".cl-back").forEach(b => b.onclick = () => turn(true));
    root.querySelector('[data-a="more"]').onclick = () => turn(true);
    root.querySelector('[data-a="give"]').onclick = () => finish(false, true);
    wireGuess();
    scrollTo(0, 0);
    if (!touch) root.querySelector("#cl-in").focus({ preventScroll: true });
  }

  // Autocomplete over every card title.
  function wireGuess() {
    const input = root.querySelector("#cl-in"), list = root.querySelector(".cl-list");
    let hits = [], at = 0;
    const paintList = () => {
      list.hidden = !hits.length; input.setAttribute("aria-expanded", String(!!hits.length));
      list.innerHTML = hits.map((c, n) => `<li role="option" id="cl-o${n}" aria-selected="${n === at}" data-n="${n}"><span class="cl-dot" style="background:${tint(c.cat)}">${svg(emo(c.cat))}</span><b>${c.t}</b><small>${esc(c.cat)}</small></li>`).join("")
        || "";
      if (hits.length) input.setAttribute("aria-activedescendant", `cl-o${at}`); else input.removeAttribute("aria-activedescendant");
    };
    const refresh = () => { hits = cur.done ? [] : search(input.value, cur.wrong); at = 0; paintList(); root.querySelector(".cl-box").classList.toggle("empty", !hits.length && cluesWords(input.value).length > 0); };
    input.oninput = refresh;
    input.onfocus = () => { refresh(); if (touch) setTimeout(() => { if (mode === "clues" && document.activeElement === input) { const r = root.querySelector(".cl-card").getBoundingClientRect(); scrollBy({ top: r.top - 70, behavior: "smooth" }); } }, 250); };
    input.onblur = () => setTimeout(() => { if (mode === "clues" && document.activeElement !== input) { hits = []; paintList(); } }, 160);
    input.onkeydown = e => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { if (!hits.length) return; e.preventDefault(); at = (at + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length; paintList(); }
      else if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); if (hits[at]) guess(hits[at]); } // stopped so the same press does not also mean "next"
      else if (e.key === "Escape" && (hits.length || input.value)) { e.stopPropagation(); input.value = ""; refresh(); }
    };
    list.onmousedown = e => e.preventDefault(); // keep the keyboard open while choosing
    list.onclick = e => { const li = e.target.closest("li"); if (li) guess(hits[li.dataset.n]); };
  }

  function setWorth(n) {
    cur.worth = n;
    const b = root.querySelector(".cl-worth b"); b.textContent = n; b.classList.remove("tick"); void b.offsetWidth; b.classList.add("tick");
    root.querySelectorAll(".cl-pips i").forEach((el, k) => el.classList.toggle("on", k < n));
  }
  // Turn over the next clue. Asking for it costs a point; so does the wrong guess that turns it.
  function turn(pay) {
    if (cur.done) return false;
    if (pay) { if (cur.shown >= cur.clues.length) return false; setWorth(cur.worth - 1); }
    if (cur.shown < cur.clues.length) {
      const li = root.querySelector(`.cl-clue[data-n="${cur.shown}"]`); li.classList.add("up"); li.querySelector(".cl-back").disabled = true; cur.shown++;
      const next = root.querySelector(`.cl-clue[data-n="${cur.shown}"] .cl-back`);
      if (next) { next.disabled = false; next.querySelector("em").textContent = "Turn over · costs 1"; }
      const r = li.getBoundingClientRect();
      if (r.bottom > innerHeight - 20 && !(touch && document.activeElement?.id === "cl-in")) scrollBy({ top: Math.min(r.bottom - innerHeight + 90, r.top - 80), behavior: calm ? "auto" : "smooth" });
    }
    const more = root.querySelector('[data-a="more"]');
    if (cur.shown >= cur.clues.length) { more.disabled = true; more.textContent = "No more clues"; } 
    return true;
  }
  function guess(c) {
    if (cur.done || !c) return;
    const input = root.querySelector("#cl-in");
    if (c === cur.c) return finish(true);
    cur.wrong.add(c.t);
    input.value = ""; input.dispatchEvent(new Event("input"));
    const box = root.querySelector(".cl-box"); box.classList.remove("nope"); void box.offsetWidth; box.classList.add("nope");
    const said = root.querySelector(".cl-said");
    said.innerHTML = `<span class="cl-miss">${[...cur.wrong].map(t => `<s>${t}</s>`).join("")}</span><span class="cl-note"></span>`;
    setWorth(cur.worth - 1);
    if (cur.worth <= 0) return finish(false);
    const turned = cur.shown < cur.clues.length; turn(false);
    said.querySelector(".cl-note").textContent = `Not that one. Worth ${cur.worth} now${turned ? ", and here is another clue." : "."}`;
  }
  function finish(ok, gaveUp) {
    if (cur.done) return; cur.done = true;
    const c = cur.c, pts = ok ? cur.worth : 0, used = cur.shown;
    cur.pts = pts; total += pts; results.push({ c, pts }); logGame(ok, c);
    if (!ok) setWorth(0);
    const card = root.querySelector(".cl-card"); card.classList.add(ok ? "solved" : "missed");
    root.querySelector(".bar span:last-child").textContent = `Score ${total}`;
    root.querySelector(".progress > i").style.width = (i + 1) / deck.length * 100 + "%";
    root.querySelectorAll(".cl-clue:not(.up)").forEach(li => li.remove());
    root.querySelector(".cl-foot").remove(); root.querySelector(".tl-keys").innerHTML = `<kbd>Enter</kbd> for next`;
    const last = i + 1 === deck.length;
    root.querySelector(".cl-slot").innerHTML = `<div class="cl-answer ${ok ? "good" : "bad"}">
      <div class="cl-pic" style="background-color:${tint(c.cat)}">${svg(emo(c.cat))}${ok ? `<span class="cl-stamp">+${pts}</span>` : ""}</div>
      <div class="cl-ans"><div class="verdict ${ok ? "good" : "bad"}">${ok ? `Got it on clue ${used} · ${pts} ${pts === 1 ? "point" : "points"}` : gaveUp ? "No points this time · it was" : "Out of guesses · it was"}</div>
        <h2>${c.t}</h2><div class="cl-meta">${c.m}</div><p>${c.gist}</p>
        <div class="cl-btns"><button class="btn primary" data-a="next">${last ? "See results" : "Next card →"}</button><button class="btn" data-a="open">Open the card</button></div></div></div>`;
    const pic = root.querySelector(".cl-pic"); paint(pic, cardImg(c)).then(got => got && pic.classList.add("has")); // the topic icon shows until (and unless) a picture loads
    root.querySelector('[data-a="open"]').onclick = () => openCard(c);
    const next = root.querySelector('[data-a="next"]'); next.onclick = () => { i++; i === deck.length ? end() : deal(); };
    setTimeout(() => { if (mode === "clues") next.focus({ preventScroll: true }); }, 0);
    const top = card.getBoundingClientRect().top; if (top < 60 || top > innerHeight * .5) scrollBy({ top: top - 76, behavior: calm ? "auto" : "smooth" });
  }
  function end() {
    const max = deck.length * TOP, record = bestOf("clues", total);
    if (total >= max * .6) party();
    root.innerHTML = `<div class="qcard done cl-done"><div class="label">Six clues</div>
      <div class="big">${total}<small>/${max}</small></div>
      <p>${total >= max * .8 ? "You barely needed the clues." : total >= max * .5 ? "Sharp guessing. A clue or two fewer next time." : total > 0 ? "The early clues are the hard ones. They get easier with every card you read." : "A tough set. Open the cards below and they will be yours next time."}${record && total ? " A new best." : stats.best?.clues ? ` Your best is ${stats.best.clues}.` : ""}</p>
      <ul class="cl-recap">${results.map((r, n) => `<li><button data-n="${n}"><span class="cl-dot" style="background:${tint(r.c.cat)}">${svg(emo(r.c.cat))}</span><b>${r.c.t}</b><span class="cl-got${r.pts ? "" : " zero"}">${r.pts ? `+${r.pts}` : "0"}</span></button></li>`).join("")}</ul>
      <div class="done-btns"><button class="btn primary" data-a="again">Play again</button></div></div>`;
    root.querySelectorAll(".cl-recap button").forEach(b => b.onclick = () => openCard(results[b.dataset.n].c));
    root.querySelector('[data-a="again"]').onclick = reset;
    cur = null; scrollTo(0, 0);
  }

  gameKeys.clues = e => {
    if (!cur || (typeof sheetOpen !== "undefined" && sheetOpen)) { if (!cur && e.key === "Enter" && !e.target.closest("button, a")) root.querySelector('[data-a="again"]')?.click(); return; }
    if (cur.done) { if (e.key === "ArrowRight" || (e.key === "Enter" && !e.target.closest("button, a"))) { e.preventDefault(); root.querySelector('[data-a="next"]')?.click(); } return; }
    if (e.target.id === "cl-in") return;
    if (e.key.length === 1 && /[\p{L}\p{N}]/u.test(e.key) && !e.target.closest("input, textarea")) root.querySelector("#cl-in")?.focus();
  };
  reset();
}
