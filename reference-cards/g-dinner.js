// Dinner Party: a short story-game. Five courses, four guests, and the references they drop without explaining.
// Loaded before the main script; everything here is declarations only. Helpers (h, shuffle, pick, svg, …) are used at run time.

const DINNER_COURSES = [
  { id: "drinks", name: "Drinks", lines: 2, served: ["Coats are taken and glasses are filled. Everyone is still on their best behavior.", "The first glasses are poured. The small talk will not stay small for long.", "You are shown to your seat. Somebody is already mid-anecdote."] },
  { id: "starter", name: "Starter", lines: 2, served: ["The soup arrives, and the conversation gets braver.", "Bowls go around. So do the opinions.", "The starter is served. Nobody is looking at it."] },
  { id: "main", name: "Main", lines: 3, served: ["The main course lands, and everyone has something to say.", "Plates are passed. The table has found its voice.", "The main course arrives. This is where dinners are won and lost."] },
  { id: "dessert", name: "Dessert", lines: 3, served: ["Dessert. Everyone is a little louder now.", "The cake comes out, and the references get bolder.", "Dessert is served. Nobody is holding back anymore."] },
  { id: "coffee", name: "Coffee", lines: 2, served: ["Coffee is poured. The home stretch.", "The cups come out. Two more remarks and you are free.", "Coffee, at last. Stay sharp to the end."] }
];

// callP: chance a bluff gets called. wrongX: how hard a wrong answer lands. askD: what an honest question does. base: how obscure their references are.
const DINNER_GUESTS = {
  host: {
    name: "Margot", role: "Your host", trait: "Forgives nearly anything. Easy references.", base: 1.4, callP: .1, wrongX: .6, askD: 0,
    intro: ["Oh, you know how it is.", "Now, don’t let me go on, but honestly.", "I was saying to the neighbors just this morning:", "Before I forget, this made me laugh.", "Pass the bread, would you? Anyway.", "I shouldn’t gossip, but.", "It reminded me of something I said only last week.", "Well, you’ll understand this, I’m sure."],
    right: ["Exactly! Oh, I knew we’d get along.", "Yes! You’re wonderful. Have more bread.", "That’s it precisely. How lovely.", "See, this one listens.", "Right you are. I’m seating you closer next time.", "Yes, yes, yes. Somebody top up this guest."],
    wrong: ["Oh, not quite, dear, but what a lovely thought.", "Hm, no, but honestly I mix it up myself.", "Not exactly. Never mind, try the olives.", "Ah, no. But you said it so nicely.", "Not quite! Not close, even. But bless you.", "No, but don’t you worry about it one bit."],
    bluff: ["I knew you’d understand.", "Exactly, you get it.", "Such a good listener.", "See? We’re on the same page.", "Oh, I do like you.", "Right? Right."],
    call: ["Oh, do tell everyone what I meant! I love hearing it back.", "You’re nodding! Go on, say it better than I did.", "Wait, you tell it. What did I mean?", "Oh, you explain it to the others, you’ll do it justice.", "You look like you know exactly what I mean. Do share!", "Say it back to me, dear, so I know I made sense."],
    saved: ["Yes! Better than I put it.", "There, you see? Exactly that.", "Lovely. I knew you had it.", "That’s the one. Clever you."],
    caught: ["Oh. Oh, no. Well, never mind, dear.", "Hm. Not that. But the nod was very convincing.", "No, but I shouldn’t have put you on the spot.", "Not quite, and that’s my fault for asking."],
    ask: ["Oh, of course, how rude of me.", "I’m so glad you asked. Nobody ever asks.", "Good question! Let me think how to put it.", "Oh, it’s a nice one, this.", "Don’t be shy, I only learned it last year myself.", "Happily. Here’s the short version."]
  },
  dropper: {
    name: "Lucien", role: "Name-dropper", trait: "Obscure references. Rarely notices a bluff. Hates to be asked.", base: 4.2, callP: .3, wrongX: 1.1, askD: -4,
    intro: ["As I said to a gallery owner in Basel, and she laughed for a full minute:", "It’s like I told my editor over oysters.", "A friend of mine, you’d know the name, loved this one.", "I said this at a little dinner in Lisbon and the whole table gasped.", "Forgive me, I’ve been dining out on this line for weeks.", "You’ll appreciate this. Most people don’t.", "I was on a terrace in Trieste when it came to me.", "Stop me if I’ve told you this. No, don’t stop me."],
    right: ["Oh. You know it. How refreshing.", "Well, well. A fellow traveler.", "Precisely. You must read the same things I do.", "Yes! Finally, somebody who keeps up.", "Quite right. I’m almost disappointed.", "Correct. I shall have to try harder."],
    wrong: ["Oh. No. Oh dear. No.", "Not remotely, but I admire the confidence.", "Ah. You’ve not come across it, then. Few have.", "No, no. I’ll lend you the book. I own three copies.", "Mm. That’s not it. I’ll pretend I didn’t hear.", "Wrong, I’m afraid. In Lisbon they would have gasped."],
    bluff: ["You see it too. Of course you do.", "I can tell you’ve been to Trieste.", "A knowing nod. My favorite kind.", "Exactly. No need to say more.", "Ah, you smiled at just the right moment.", "Yes, you get it. Anyway, more about me."],
    call: ["You’re nodding. So tell everyone, what did I mean?", "Ah, a nod! Then you’ll know exactly what I’m getting at?", "You know it? Marvelous. Do explain it for the others.", "That smile. Go on, then, what was I saying?", "Oh, you’ve heard it before? What do I mean by it?", "Wait. You follow? Say it in your own words."],
    saved: ["Oh! You really did know. How rare.", "Well. I stand corrected, and I never stand corrected.", "Yes, that’s it. We must have lunch.", "Quite so. I underestimated you."],
    caught: ["Ah. The nod was a bluff. How very bold.", "No. Oh, this is delicious. No.", "Not that, no. I shall be telling this story in Basel.", "Wrong, and after such a confident nod."],
    ask: ["You don’t know it? Truly? Well.", "Ah. I forget that not everyone summers where I do.", "Oh! How charming. Allow me.", "I assumed everyone knew. My mistake, apparently.", "Sit back. I tell this rather well.", "Really? Hm. Very well."]
  },
  pedant: {
    name: "Edith", role: "Pedant", trait: "Wrong answers cost extra. Usually spots a bluff.", base: 3.2, callP: .7, wrongX: 1.6, askD: 0,
    intro: ["Strictly speaking, and I do try to speak strictly:", "I shall say this once, and correctly.", "To put it precisely, as one should:", "I said as much in a letter to the newspaper.", "People get this wrong constantly, so do listen.", "I’ll choose my words with care, as ever.", "As I told my seminar, to audible gasps:", "Now, I am not one to exaggerate."],
    right: ["Correct. Entirely correct. How unusual.", "Yes. And you didn’t even hedge.", "Precisely so. Full marks.", "That is accurate. I am making a note of it.", "Right, and properly put.", "Good. I had my red pen ready for nothing."],
    wrong: ["No. That is not what it means, and it never has been.", "Incorrect. I would say “close”, but it would be untrue.", "Oh dear. No. Shall I fetch a dictionary?", "Wrong, I’m sorry to say. Quite wrong.", "A common error. It remains an error.", "No. I shall correct you gently, but I shall correct you."],
    bluff: ["Hm. A nod. I’ll allow it.", "You appear to follow. Good.", "Quite. Moving on.", "I see you agree. As you should.", "Well. No objection, I take it.", "A sensible silence."],
    call: ["You nodded. Explain what I meant, if you would.", "A nod is not an answer. What did I mean?", "You agree? With what, exactly? Do be specific.", "I saw that nod. Define my meaning, please.", "Nodding is not comprehension. What was my point?", "Good, you follow. Then say it back, accurately."],
    saved: ["Hm. Correct. I withdraw my suspicion.", "Accurate. I was sure you were bluffing.", "Yes. Well. Carry on nodding, then.", "Quite right. I shall watch you less closely."],
    caught: ["As I suspected. A decorative nod.", "No. One should never nod at what one cannot define.", "Wrong. And the nod makes it worse.", "Incorrect. I’m afraid I saw it coming."],
    ask: ["A proper question. At last.", "I shall explain. Do keep up.", "Since you ask, and rightly so:", "Better to ask than to guess. Now then.", "Very well. Briefly, which is hard for me.", "Ah. A teachable moment."]
  },
  skeptic: {
    name: "Otis", role: "Skeptic", trait: "Calls most bluffs. Respects an honest question.", base: 2.4, callP: .65, wrongX: 1, askD: 3,
    intro: ["Look, I’ll only say it once.", "Call me cynical, most do.", "I’m not saying I’m right. I’m saying I’m not wrong.", "Here’s my honest read.", "I told my brother the same thing, flat out.", "Nobody at this table will agree with me, but.", "I’ve thought about this more than I’d like to admit.", "Plainly put."],
    right: ["Huh. You actually know it.", "Fair enough. That’s right.", "Okay. Not what I expected. Good.", "Right. No notes.", "Yep. I’ll give you that one.", "Correct. And I was all set to argue."],
    wrong: ["Nope. Nice try, though.", "That’s not it. You guessed, didn’t you.", "No. But at least you committed.", "Wrong. I respect the swing.", "Not even close. It happens.", "Nah. You could have just asked."],
    bluff: ["Hm. Okay.", "You nodded. I’ll let it go. This once.", "Sure. Fine.", "All right, moving on.", "I’m watching you, but fine.", "Mm-hm. If you say so."],
    call: ["That nod. You’ve no idea, have you? Go on, what did I mean?", "So what do you make of it?", "You’re nodding. At what, exactly?", "Hang on. Tell me what I just said.", "Don’t just nod. What’s your read?", "I don’t buy that nod. What do I mean?"],
    saved: ["Huh. You did know. My mistake.", "Okay, fair. I take it back.", "Right. I owe you a drink.", "Well. That shut me up."],
    caught: ["Knew it. That was a bluffer’s nod.", "No. See, you could have just asked.", "Wrong. Next time, ask me.", "Nope. I can spot a nod like that a mile off."],
    ask: ["Now that’s honest. I like that.", "Good. Somebody who asks.", "Respect. Most people just nod.", "Straight question, straight answer.", "See, that’s how you do it.", "Thank you. Finally. Here’s the deal."]
  }
};

const DINNER_ASIDES = {
  right: ["{o} raises a glass in your direction.", "{o} looks quietly impressed.", "{o} taps the table in approval.", "{o} gives you a small, approving nod.", "{o} murmurs “nicely done.”", "{o} slides the good bread your way."],
  wrong: ["{o} becomes very interested in the bread.", "{o} coughs politely.", "{o} studies the tablecloth.", "{o} refills a glass that was already full.", "{o} says something kind about the weather.", "{o} passes you the butter, gently."],
  bluff: ["{o} gives you a sideways look, but lets it pass.", "Nobody notices a thing.", "{o} is busy with the salt.", "You nod like you mean it. It works.", "{o} hides a smile behind a napkin.", "The moment passes. You breathe out."],
  call: ["The table goes quiet.", "{o} leans in to watch.", "Every fork stops moving.", "{o} puts down a glass, very slowly.", "{o} suddenly looks delighted.", "All eyes turn to you."],
  ask: ["{o} leans in. They didn’t know either.", "{o} nods along, taking notes on a napkin.", "{o} pretends to have known all along.", "{o} looks relieved that somebody asked.", "{o} listens with real interest.", "{o} whispers “I always wondered.”"],
  subject: ["the wallpaper", "the drive over", "where the cheese came from", "the dog asleep under the table", "the candlesticks", "the recipe"]
};

const DINNER_FACES = {
  host: { skin: "#c68a63", shade: "#ad7350", hair: "#3a2a22", cloth: "#3f7f7a", bg: "#f3dcc0",
    back: `<circle cx="50" cy="17" r="11"/>`,
    front: `<path d="M31 45 C28 21 72 21 69 45 C66 34 58 29 50 29 C42 29 34 34 31 45Z"/>`,
    extra: `<circle cx="31.5" cy="53" r="2.4" fill="#e0b44c"/><circle cx="68.5" cy="53" r="2.4" fill="#e0b44c"/><path d="M40 74 Q50 82 60 74" fill="none" stroke="#e0b44c" stroke-width="1.6" stroke-linecap="round"/>` },
  dropper: { skin: "#f0c9a8", shade: "#dcae8a", hair: "#a3562f", cloth: "#3a4466", bg: "#d9e2ec",
    back: "",
    front: `<path d="M31 43 C27 23 48 15 66 21 C73 24 72 36 69 43 C67 33 60 29 52 30 C44 31 37 29 31 43Z"/><path d="M43 53.4 Q46.5 50.6 50 53 Q53.5 50.6 57 53.4 Q53.5 54.6 50 54 Q46.5 54.6 43 53.4Z"/>`,
    extra: `<path d="M39 71 Q50 80 61 71 L58 85 Q50 91 42 85Z" fill="#b4442f"/><path d="M45 77 Q50 80 55 77" fill="none" stroke="#8f3322" stroke-width="1.2"/>` },
  pedant: { skin: "#eab999", shade: "#d49f7d", hair: "#b9b4ad", cloth: "#7b4d6b", bg: "#e7d9ea",
    back: `<path d="M28 52 C23 20 77 20 72 52 L72 61 Q65 63 66 52 L34 52 Q35 63 28 61Z"/>`,
    front: `<path d="M32 39 C34 25 66 25 68 39 C58 32 42 32 32 39Z"/>`,
    extra: `<g fill="rgba(255,255,255,.35)" stroke="#2a211c" stroke-width="1.5"><circle cx="41.5" cy="45" r="6.2"/><circle cx="58.5" cy="45" r="6.2"/></g><path d="M47.7 45 H52.3 M35.3 44 L31 42.5 M64.7 44 L69 42.5" fill="none" stroke="#2a211c" stroke-width="1.5" stroke-linecap="round"/><g fill="#fffdf8"><circle cx="43" cy="76" r="1.7"/><circle cx="47.5" cy="78" r="1.7"/><circle cx="52.5" cy="78" r="1.7"/><circle cx="57" cy="76" r="1.7"/></g>` },
  skeptic: { skin: "#8d5a3c", shade: "#774a30", hair: "#1f1a17", cloth: "#5d6b3d", bg: "#dfe6cf", brows: `<path d="M37 39.5 L46 40"/><path d="M54 37.5 Q59 33.5 64 37.5"/>`, mouth: "#f3d9c6",
    back: "",
    front: `<path d="M32 41 C29 21 71 21 68 41 C64 30 36 30 32 41Z"/><path d="M32.3 50 C33 66 42 68.6 50 68.6 C58 68.6 67 66 67.7 50 C65 60.5 58 62.5 50 62.5 C42 62.5 35 60.5 32.3 50Z"/>`,
    extra: `<rect x="41" y="66" width="18" height="12" rx="4" fill="#5d6b3d"/><path d="M42 71 H58" stroke="#4b5730" stroke-width="1.2"/>` }
};

function dinnerFace(id) {
  const f = DINNER_FACES[id];
  return `<svg viewBox="0 0 100 100" aria-hidden="true" style="background:${f.bg}">
    <g fill="${f.hair}">${f.back}</g>
    <path d="M12 101 Q14 75 50 73 Q86 75 88 101Z" fill="${f.cloth}"/>
    <rect x="43" y="58" width="14" height="19" rx="5" fill="${f.shade}"/>
    <ellipse cx="50" cy="45" rx="18" ry="21" fill="${f.skin}"/>
    <g fill="${f.hair}">${f.front}</g>
    <g class="dn-eyes" fill="#2a211c"><circle cx="41.5" cy="45" r="2.1"/><circle cx="58.5" cy="45" r="2.1"/></g>
    <g fill="none" stroke="${f.hair === "#b9b4ad" ? "#8a857d" : f.hair}" stroke-width="1.7" stroke-linecap="round" class="dn-brows">${f.brows || `<path d="M37 39.5 Q41.5 37.3 46 39.5"/><path d="M54 39.5 Q58.5 37.3 63 39.5"/>`}</g>
    <path d="M48.8 49 Q50 51.4 51.8 49.6" fill="none" stroke="${f.shade}" stroke-width="1.4" stroke-linecap="round"/>
    <g class="dn-cheeks" fill="#e0604a"><circle cx="37.5" cy="52.5" r="3.4"/><circle cx="62.5" cy="52.5" r="3.4"/></g>
    <g fill="none" stroke="${f.mouth || "#5a2e22"}" stroke-width="1.9" stroke-linecap="round">
      <path class="dn-m n" d="M45.5 57.6 Q50 59.4 54.5 57.6"/><path class="dn-m s" d="M44 56.2 Q50 62.6 56 56.2"/><path class="dn-m f" d="M45 59 Q50 55.4 55 59"/></g>
    <ellipse class="dn-m t" cx="50" cy="58" rx="3.4" ry="2.6" fill="${f.mouth ? "#f3d9c6" : "#5a2e22"}"/>
    ${f.extra}</svg>`;
}

function dinnerDish(course) {
  const ink = `fill="none" stroke="#1d1b18" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"`;
  const steam = `<g class="dn-steam" ${ink} stroke-width="1.2"><path d="M16 8 q-2.4 -2 0 -4.4"/><path d="M23 8 q2.4 -2 0 -4.4"/></g>`;
  const art = {
    drinks: `<path d="M12 6 H28 Q28 16 20 16 Q12 16 12 6Z" fill="#f1d58a" stroke="#1d1b18" stroke-width="1.5" stroke-linejoin="round"/><path d="M20 16 V24 M14 24.5 H26" ${ink}/>`,
    starter: `${steam}<path d="M7 13 H33 Q32 24 20 24 Q8 24 7 13Z" fill="#fffdf8" stroke="#1d1b18" stroke-width="1.5" stroke-linejoin="round"/><ellipse cx="20" cy="13" rx="13" ry="2.6" fill="#e59a52" stroke="#1d1b18" stroke-width="1.5"/>`,
    main: `<ellipse cx="20" cy="19" rx="17" ry="6.5" fill="#fffdf8" stroke="#1d1b18" stroke-width="1.5"/><path d="M11 18.5 Q12 10.5 20 11.5 Q27 12.5 26 18.5 Q19 21.5 11 18.5Z" fill="#a8643a" stroke="#1d1b18" stroke-width="1.3" stroke-linejoin="round"/><circle cx="28" cy="18" r="2.2" fill="#6f9a52"/><circle cx="30.5" cy="20" r="1.8" fill="#6f9a52"/>`,
    dessert: `<ellipse cx="20" cy="21" rx="16" ry="5" fill="#fffdf8" stroke="#1d1b18" stroke-width="1.5"/><path d="M12 20 V13 L28 8 V20Z" fill="#f3c9d1" stroke="#1d1b18" stroke-width="1.4" stroke-linejoin="round"/><path d="M12 16.5 L28 13" ${ink} stroke-width="1.1"/><circle cx="21" cy="8" r="2.3" fill="#b4442f"/>`,
    coffee: `${steam}<ellipse cx="19" cy="23.5" rx="13" ry="2.8" fill="#fffdf8" stroke="#1d1b18" stroke-width="1.5"/><path d="M26 13 q5.5 0 4.6 4 q-.9 3.4 -5.6 3.2" ${ink}/><path d="M11 11 H27 Q27 22.5 19 22.5 Q11 22.5 11 11Z" fill="#fffdf8" stroke="#1d1b18" stroke-width="1.5" stroke-linejoin="round"/><path d="M12.6 13.4 H25.4" stroke="#7a4a2c" stroke-width="2.2" stroke-linecap="round"/>`
  };
  return `<svg viewBox="0 0 40 28" aria-hidden="true">${art[course]}</svg>`;
}

const DINNER_GRAVE = /genocid|holocaust|slave|massacre|terroris|atrocit|concentration camp|nazi|hitler|lynch|famine|plague|pandemic|epidemic|bomb|murder|suicid|\brape|apartheid|war crime|kill|death|execut|assassinat|gulag|ethnic cleansing|tortur|shooting|casualt|impal|cruel|brutal|dictator|tyrant|beheaded|guillotin|bloodshed|invasion|\bwars?\b|battle|\bdied\b/i;
const DINNER_WORDS = [[80, "Toast of the table"], [55, "Good company"], [30, "Holding your own"], [15, "On thin ice"], [0, "Nearly out the door"]];

function startDinner() {
  const root = document.getElementById("dinner");
  clearTimeout(root._dnT); clearInterval(root._dnI);
  const run = root._dnRun = {};
  const alive = () => mode === "dinner" && root._dnRun === run;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const later = (fn, ms) => { root._dnT = setTimeout(() => alive() && fn(), ms); };
  const $ = s => root.querySelector(s);
  const eligible = ALL.filter(c => c.quote && c.means && c.decoys?.length >= 3 && !DINNER_GRAVE.test([c.t, c.m, c.gist, c.quote, c.means].join(" ")));

  let seats, standing, course, lineNo, plan, cur, stage, moves, asks, bluffs, met, bags, typing, onKey;

  // A line is never repeated within a dinner: each pool is a shuffled bag that refills only when empty.
  const draw = (key, list) => { const b = bags[key] ||= []; if (!b.length) b.push(...shuffle(list.slice())); return b.pop(); };
  const say = (g, type) => draw(g.id + type, g[type]);
  const aside = (type, g) => draw("aside" + type, DINNER_ASIDES[type]).replace("{o}", pick(seats.filter(s => s !== g)).name);
  const word = n => DINNER_WORDS.find(w => n >= w[0])[1];

  /* ---------- First screen ---------- */
  function intro() {
    stage = "intro";
    const best = stats.best?.dinner || 0;
    root.innerHTML = `<div class="tl-game dn"><div class="mf-card dn-intro">
      <div class="label">Dinner Party</div>
      <h2 class="dn-h">You are invited to dinner. Five courses, four guests, and a great many references.</h2>
      <p class="dn-how">Each guest drops a reference. Say what they mean, bluff with a nod, or simply ask.<br>Keep your standing above zero until the coffee is poured. Every guest reacts differently.</p>
      <div class="dn-cast">${Object.keys(DINNER_GUESTS).map((id, n) => { const g = DINNER_GUESTS[id]; return `<div class="dn-castcard" style="animation-delay:${n * 90}ms"><span class="dn-face">${dinnerFace(id)}</span><div><b>${g.name}</b><span class="dn-role">${g.role}</span><small>${g.trait}</small></div></div>`; }).join("")}</div>
      <div class="dn-start"><button class="btn primary">Take your seat</button>${best ? `<span class="hint">Your best evening: ${best}</span>` : ""}</div>
    </div><div class="tl-keys"><kbd>Enter</kbd> to begin</div></div>`;
    $(".btn.primary").onclick = begin;
    onKey = e => { if (e.key === "Enter" && !e.target.closest("button, a")) { e.preventDefault(); begin(); } };
  }

  /* ---------- Setting the table ---------- */
  function begin() {
    seats = shuffle(Object.keys(DINNER_GUESTS)).map(id => ({ id, ...DINNER_GUESTS[id] }));
    standing = 50; course = 0; lineNo = 0; asks = 0; bluffs = 0; met = []; bags = {};
    moves = { subject: 2, refill: 1, excuse: 1 };
    // Who speaks when: everyone gets three turns over the evening, never twice in one course.
    const turns = Object.fromEntries(seats.map(s => [s.id, 0])), used = new Set();
    plan = DINNER_COURSES.map((co, ci) => shuffle(seats.slice()).sort((a, b) => turns[a.id] - turns[b.id]).slice(0, co.lines).map(g => { turns[g.id]++; return { g, c: cardFor(g, ci, used) }; }));
    plan.forEach(p => shuffle(p));
    root.innerHTML = `<div class="tl-game dn">
      <ol class="dn-courses" aria-label="Courses">${DINNER_COURSES.map(co => `<li><i></i><span>${co.name}</span></li>`).join("")}</ol>
      <div class="dn-meter"><div class="dn-meter-h"><span class="label">Your standing</span><b class="dn-word"></b></div>
        <div class="dn-track" role="meter" aria-label="Your standing at the table" aria-valuemin="0" aria-valuemax="100"><i></i><u style="left:30%"></u><u style="left:55%"></u><u style="left:80%"></u></div><span class="dn-delta" aria-hidden="true"></span></div>
      <div class="dn-scene">
        <div class="dn-guests">${seats.map(g => `<div class="dn-guest" data-g="${g.id}"><span class="dn-face">${dinnerFace(g.id)}</span></div>`).join("")}</div>
        <div class="dn-table"><span class="dn-candle" aria-hidden="true"><svg viewBox="0 0 14 36"><path class="dn-flame" d="M7 2 Q11.5 9 7 13.5 Q2.500 9 7 2Z" fill="#f0a23c"/><rect x="4.500" y="14" width="5" height="22" rx="1.500" fill="#fffdf8" stroke="#1d1b18" stroke-width="1.200"/></svg></span>
          ${seats.map(g => `<div class="dn-set" data-g="${g.id}"><span class="dn-dish"></span><span class="dn-tag"><b>${g.name}</b><small>${g.role}</small></span></div>`).join("")}</div>
      </div>
      <div class="dn-bubble" aria-live="polite"><div class="dn-who"></div><p class="dn-say"><span class="t"></span><span class="r" aria-hidden="true"></span></p><p class="dn-aside"></p></div>
      <div class="dn-panel"></div>
      <div class="tl-keys"></div></div>`;
    $(".dn-bubble").onclick = () => typing && typing();
    meter(0, true); scrollTo({ top: 0, behavior: "auto" });
    serve();
  }

  function cardFor(g, ci, used) {
    const target = Math.min(5, Math.max(1, g.base + [-.4, 0, .3, .6, 1][ci]));
    const d = Math.floor(target) + (Math.random() < target % 1 ? 1 : 0);
    for (const spread of [0, 1, 2, 4]) {
      const list = eligible.filter(c => Math.abs(c.d - d) <= spread && !used.has(c.t));
      if (list.length) { const c = pickCards(list, Math.min(8, list.length))[0] || pick(list); used.add(c.t); return c; }
    }
    return pick(eligible);
  }

  /* ---------- The scene ---------- */
  const guestEl = id => $(`.dn-guest[data-g="${id}"]`);
  function mood(id, m) { const el = guestEl(id); if (el) el.dataset.mood = m || ""; }
  function spotlight(g) {
    root.querySelectorAll(".dn-guest, .dn-set").forEach(el => el.classList.toggle("on", !!g && el.dataset.g === g.id));
    $(".dn-scene").classList.toggle("lit", !!g);
  }
  function react(kind, g) {
    // The speaker leads; the rest of the table mostly follows.
    seats.forEach(s => {
      const m = kind === "good" ? (s === g || Math.random() < .7 ? "s" : "") : kind === "bad" ? (s === g || Math.random() < .5 ? "f" : "") : "";
      mood(s.id, m);
      const el = guestEl(s.id); el.classList.remove("hop", "wince"); void el.offsetWidth;
      if (m === "s") el.classList.add("hop"); else if (m === "f") el.classList.add("wince");
    });
  }
  function speak(g, text, note) {
    const b = $(".dn-bubble"), t = b.querySelector(".t"), r = b.querySelector(".r");
    clearInterval(root._dnI); typing = null;
    b.classList.toggle("narr", !g);
    b.style.setProperty("--x", g ? (seats.indexOf(g) + .5) * 25 + "%" : "50%");
    b.querySelector(".dn-who").textContent = g ? g.name : DINNER_COURSES[course].name;
    b.querySelector(".dn-aside").textContent = note || "";
    b.classList.remove("in"); void b.offsetWidth; b.classList.add("in");
    const done = () => { clearInterval(root._dnI); typing = null; t.textContent = text; r.textContent = ""; if (g && guestEl(g.id)?.dataset.mood === "t") mood(g.id, ""); };
    if (calm) return done();
    let n = 0; const step = text.length > 220 ? 4 : 2;
    t.textContent = ""; r.textContent = text;
    if (g) mood(g.id, "t");
    typing = done;
    root._dnI = setInterval(() => {
      if (!alive()) return clearInterval(root._dnI);
      n = Math.min(text.length, n + step); t.textContent = text.slice(0, n); r.textContent = text.slice(n);
      if (n >= text.length) done();
    }, 24);
  }
  function meter(delta, quiet) {
    const before = standing;
    standing = Math.max(0, Math.min(100, standing + delta));
    const m = $(".dn-meter"), tr = $(".dn-track");
    tr.firstElementChild.style.width = standing + "%";
    tr.setAttribute("aria-valuenow", standing); tr.setAttribute("aria-valuetext", word(standing));
    m.dataset.lvl = standing < 30 ? "low" : standing >= 80 ? "high" : "mid";
    $(".dn-word").textContent = word(standing);
    if (quiet || !delta) return;
    const d = $(".dn-delta");
    d.textContent = (delta > 0 ? "+" : "−") + Math.abs(delta);
    d.className = "dn-delta " + (delta > 0 ? "up" : "down");
    d.style.left = Math.max(6, Math.min(94, standing)) + "%";
    m.classList.remove("up", "down"); void m.offsetWidth; m.classList.add(delta > 0 ? "up" : "down", "show");
    if (word(before) !== word(standing)) { const w = $(".dn-word"); w.classList.remove("dn-flip"); void w.offsetWidth; w.classList.add("dn-flip"); }
  }
  const signed = n => n > 0 ? `+${n} standing` : n < 0 ? `−${-n} standing` : "No harm done";
  function panel(html, keys) {
    const p = $(".dn-panel");
    p.innerHTML = html; p.classList.remove("in"); void p.offsetWidth; p.classList.add("in");
    $(".tl-keys").innerHTML = keys || "";
    return p;
  }
  // Keep the table in view: scroll up as far as possible while the given element stays on screen.
  function reveal(el, focus = true) {
    if (!el) return;
    if (focus) setTimeout(() => { if (alive() && el.isConnected) el.focus({ preventScroll: true }); }, 0);
    const top = Math.max(0, el.getBoundingClientRect().bottom + scrollY - innerHeight + 28);
    if (Math.abs(top - scrollY) > 4) scrollTo({ top, behavior: calm ? "auto" : "smooth" });
  }

  /* ---------- A course is served ---------- */
  function serve() {
    stage = "serve"; lineNo = 0;
    const co = DINNER_COURSES[course];
    root.querySelectorAll(".dn-courses li").forEach((li, n) => { li.className = n < course ? "dn-done" : n === course ? "dn-now" : ""; if (n === course) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current"); });
    root.querySelectorAll(".dn-dish").forEach((el, n) => { el.innerHTML = dinnerDish(co.id); el.style.animationDelay = n * 90 + "ms"; el.classList.remove("in"); void el.offsetWidth; el.classList.add("in"); });
    seats.forEach(s => mood(s.id, "")); spotlight(null);
    speak(null, pick(co.served), course === 0 ? `Tonight’s table: ${seats.map(s => s.name).join(", ")}.` : `Course ${course + 1} of 5 · ${word(standing).toLowerCase()}`);
    const p = panel(`<div class="dn-go"><button class="btn primary">${course === 0 ? "Join the conversation" : "Listen in"}</button></div>`, `<kbd>Enter</kbd> to continue`);
    p.querySelector(".btn").onclick = line; reveal(p.querySelector(".btn"));
  }

  /* ---------- A guest says something ---------- */
  function line() {
    cur = plan[course][lineNo]; stage = "choose";
    const { g, c } = cur;
    seats.forEach(s => mood(s.id, "")); spotlight(g);
    speak(g, `${say(g, "intro")} ${c.quote}`);
    choices();
  }
  function choices() {
    const { g } = cur, tok = (id, icon, label, key) => `<button class="dn-tok" data-m="${id}"${moves[id] ? "" : " disabled"} title="${label}">${icon}<span>${label}</span><i>${moves[id] ? "×" + moves[id] : "used"}</i><kbd>${key}</kbd></button>`;
    const door = `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 4h3a2 2 0 0 1 2 2v14"/><path d="M2 20h3"/><path d="M13 20h9"/><path d="M10 12v.01"/><path d="M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z"/></svg>`;
    const p = panel(`<div class="dn-acts">
        <button class="mf-b dn-act" data-a="know"><span class="k">1</span><span><b>I know this one</b><small>Say what ${g.name} means</small></span></button>
        <button class="mf-b dn-act" data-a="bluff"><span class="k">2</span><span><b>Bluff</b><small>Nod along and hope</small></span></button>
        <button class="mf-b dn-act" data-a="ask"><span class="k">3</span><span><b>Ask what they mean</b><small>${asks >= 3 ? "The table has noticed you asking" : "Honest, and you learn it"}</small></span></button>
      </div>
      <div class="dn-toks"><span class="label">Your moves</span><div>
        ${tok("subject", svg("message-square-quote"), "Change the subject", "C")}${tok("refill", svg("wine"), "Refill every glass", "R")}${tok("excuse", door, "Excuse yourself", "E")}</div></div>`,
      `<kbd>1</kbd>–<kbd>3</kbd> to respond · <kbd>C</kbd> <kbd>R</kbd> <kbd>E</kbd> for your moves`);
    p.querySelectorAll(".dn-act").forEach(b => b.onclick = () => act(b.dataset.a));
    p.querySelectorAll(".dn-tok").forEach(b => b.onclick = () => move(b.dataset.m));
  }
  function act(a) {
    if (stage !== "choose") return;
    const { g, c } = cur;
    if (a === "know") return options(false);
    if (a === "bluff") {
      const chance = Math.min(.92, g.callP + bluffs * .07); bluffs++;
      if (Math.random() < chance) { speak(g, say(g, "call"), aside("call", g)); return options(true); }
      meter(3); react("good", g); speak(g, say(g, "bluff"), aside("bluff", g));
      met.push({ c, how: "bluffed" });
      return result({ kind: "flat", verdict: `The nod worked · ${signed(3)}`, body: `You never did find out what ${g.name} meant.` });
    }
    if (a === "ask") {
      asks++;
      const extra = Math.max(0, asks - 3) * 2, delta = g.askD - extra;
      meter(delta); react(delta > 0 ? "good" : delta < -3 ? "bad" : "", g);
      speak(g, `${say(g, "ask")} ${c.gist}`, extra ? "That is a lot of questions for one evening." : aside("ask", g));
      met.push({ c, how: "learned" });
      return result({ kind: delta < 0 ? "bad" : "good", verdict: `You asked · ${signed(delta)}`, body: `<b>${c.t}.</b> ${g.name} meant: “${c.means}”` });
    }
  }
  function options(called) {
    const { g, c } = cur; stage = "answer";
    cur.called = called; cur.opts = shuffle([c.means, ...c.decoys.slice(0, 3)]);
    const p = panel(`<div class="dn-q"><div class="label">${called ? `${g.name} called your bluff · a wrong answer costs more` : `What does ${g.name} mean?`}</div>
      ${called ? `<p class="dn-recall">“${c.quote}”</p>` : ""}
      <div class="mc-opts${cur.opts.some(o => o.length > 42) ? " one" : ""}">${cur.opts.map((o, n) => `<button class="mf-b" data-n="${n}"><span class="k">${n + 1}</span><span></span></button>`).join("")}</div><div class="mf-slot"></div></div>`,
      `<kbd>1</kbd>–<kbd>4</kbd> to answer`);
    p.querySelectorAll(".mf-b").forEach((b, n) => { b.lastChild.textContent = cur.opts[n]; b.onclick = () => answer(n); });
    reveal(p.querySelector(".mf-b:last-child"), false);
  }
  function answer(n) {
    if (stage !== "answer") return;
    const { g, c, opts, called } = cur, ok = opts[n] === c.means;
    const delta = ok ? (called ? 2 : 2 + 2 * c.d) : -(Math.round(10 * g.wrongX) + (called ? 6 : 0));
    logGame(ok, c);
    meter(delta); react(ok ? "good" : "bad", g);
    speak(g, say(g, ok ? (called ? "saved" : "right") : (called ? "caught" : "wrong")), aside(ok ? "right" : "wrong", g));
    met.push({ c, how: ok ? "caught" : "missed" });
    result({ kind: ok ? "good" : "bad", verdict: `${ok ? (called ? "Saved it" : c.d >= 4 ? "Right, and a deep cut" : "Right") : (called ? "Caught bluffing" : "Not quite")} · ${signed(delta)}`,
      recap: `<div class="dn-recap">${ok ? "" : `<span class="no"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg><span></span></span>`}<span class="yes">${svg("check")}<span></span></span></div>`,
      body: `<b>${c.t}.</b> ${c.why}` });
    const mine = $(".dn-recap .no span"); if (mine) mine.textContent = opts[n];
    $(".dn-recap .yes span").textContent = c.means;
  }
  function move(id) {
    if (stage !== "choose" || !moves[id]) return;
    const { g, c } = cur; moves[id]--;
    if (id === "refill") {
      meter(8); react("good", null);
      $(".dn-scene").classList.remove("clink"); void $(".dn-scene").offsetWidth; $(".dn-scene").classList.add("clink");
      $(".dn-aside").textContent = "You top up every glass. The table warms to you.";
      toast("A refill all round", "wine");
      const b = $('.dn-tok[data-m="refill"]'); b.disabled = true; b.querySelector("i").textContent = "used";
      later(() => stage === "choose" && seats.forEach(s => mood(s.id, "")), 1400);
      return;
    }
    if (id === "subject") {
      react("", g); spotlight(null);
      speak(null, `You ask about ${draw("subject", DINNER_ASIDES.subject)}. ${g.name} loses the thread, and the table moves happily on.`);
      met.push({ c, how: "skipped" });
      return result({ kind: "flat", verdict: "Subject changed · No harm done", body: `${g.name} was talking about <b>${c.t}</b>.` });
    }
    // Excuse yourself: sit out whatever is left of this course.
    const left = plan[course].length - lineNo;
    react("", g); spotlight(null);
    speak(null, `You murmur something about a phone call and slip out. When you come back, the ${DINNER_COURSES[course].name.toLowerCase()} ${course === 0 ? "are" : "is"} being cleared.`);
    lineNo = plan[course].length - 1;
    result({ kind: "flat", verdict: `Excused · ${left === 1 ? "one remark" : left + " remarks"} missed`, body: "Nobody minds. Margot saved your seat.".replace("Margot", DINNER_GUESTS.host.name), nocard: true });
  }

  /* ---------- After each exchange ---------- */
  function result({ kind, verdict, body, recap, nocard }) {
    stage = "result";
    const out = standing <= 0, lastLine = lineNo >= plan[course].length - 1, c = cur.c;
    const label = out ? "Oh dear" : !lastLine ? "Next" : course === DINNER_COURSES.length - 1 ? "Finish your coffee" : "Clear the plates";
    const html = `<div class="mf-res dn-res"><div class="verdict ${kind === "bad" ? "bad" : kind === "good" ? "good" : "flat"}">${verdict}</div>${recap || ""}<p>${body}</p>
      <div class="dn-res-btns">${nocard ? "" : `<button class="btn" data-card>Open the card</button>`}<button class="btn primary" data-next>${label} →</button></div></div>`;
    const slot = panel(html, `<kbd>Enter</kbd> or <kbd>→</kbd> to continue`);
    if (!nocard) slot.querySelector("[data-card]").onclick = () => openCard(c);
    const next = slot.querySelector("[data-next]");
    next.onclick = () => {
      if (stage !== "result") return;
      if (out) return finish(false);
      if (!lastLine) { lineNo++; return line(); }
      if (++course === DINNER_COURSES.length) return finish(true);
      serve();
    };
    reveal(next);
  }

  /* ---------- The end of the evening ---------- */
  function finish(won) {
    stage = "end"; clearInterval(root._dnI); typing = null;
    const host = DINNER_GUESTS.host.name, caught = met.filter(m => m.how === "caught");
    const left = moves.subject + moves.refill + moves.excuse;
    const score = (won ? standing + left * 5 : 0) + caught.reduce((n, m) => n + 2 * m.c.d, 0);
    const record = bestOf("dinner", score);
    const end = !won ? { t: "“Your coat, I believe.”", p: `${host} fetches it herself, and walks you to the door somewhere around the ${DINNER_COURSES[course].name.toLowerCase()}. “It was lovely to have you,” she says, and very nearly means it. There is always another dinner.`, m: "f" }
      : standing >= 80 ? { t: "The toast of the table", p: `Glasses are raised, and they are raised to you. ${host} is already planning the next dinner around your calendar, and ${DINNER_GUESTS.dropper.name} wants to introduce you to someone in Basel.`, m: "s" }
      : standing >= 55 ? { t: "Seated next to the host next time", p: `You held your own and then some. ${host} squeezes your arm at the door: “Next time, you sit by me.” ${DINNER_GUESTS.pedant.name} was seen nodding. Twice.`, m: "s" }
      : standing >= 30 ? { t: "Invited back", p: `You made it through all five courses with your dignity mostly intact. “We must do this again,” says ${host}, and she seems to mean it.`, m: "" }
      : { t: "You made it to the coffee. Just.", p: `Nobody saw you to the door, which is a kind of victory. ${host} waves from the step. ${DINNER_GUESTS.skeptic.name} gives you a nod that says you both know how close that was.`, m: "" };
    if (won && standing >= 80) party();
    const how = { caught: ["check", "Caught"], missed: ["circle-help", "Missed"], learned: ["lightbulb", "Asked"], bluffed: ["venetian-mask", "Bluffed"], skipped: ["refresh-cw", "Skipped"] };
    root.innerHTML = `<div class="tl-game dn"><div class="mf-card dn-end ${won ? "won" : "lost"}">
      <div class="label">Dinner Party · ${won ? "the evening ends" : "an early night"}</div>
      <h2 class="dn-h">${end.t}</h2>
      <div class="dn-farewell">${(seats || []).map((g, n) => `<span class="dn-guest${end.m === "s" ? " hop" : ""}" data-mood="${end.m}" style="animation-delay:${n * 110}ms"><span class="dn-face">${dinnerFace(g.id)}</span></span>`).join("")}</div>
      <p class="dn-endp">${end.p}</p>
      <div class="run-end"><div class="big">${score}</div><div>points${record && score ? " · a new best" : ` · best ${stats.best?.dinner || 0}`}<br><span class="dn-tally">${won ? `Standing ${standing} · ` : ""}${caught.length} caught${won && left ? ` · ${left} ${left === 1 ? "move" : "moves"} unused` : ""}</span></div></div>
      ${met.length ? `<div class="label dn-metl">References at the table</div><div class="dn-met">${met.map((m, n) => `<button class="dn-metb ${m.how}" data-n="${n}"><span class="dn-meti" style="background:${tint(m.c.cat)}">${svg(emo(m.c.cat))}</span><span><b>${m.c.t}</b><small>${esc(m.c.cat)}</small></span><em>${svg(how[m.how][0])}${how[m.how][1]}</em></button>`).join("")}</div>` : ""}
      <div class="done-btns"><button class="btn primary">${won ? "Another dinner" : "Try another dinner"}</button></div>
    </div><div class="tl-keys"><kbd>Enter</kbd> to play again</div></div>`;
    root.querySelectorAll(".dn-metb").forEach(b => b.onclick = () => openCard(met[b.dataset.n].c));
    const again = $(".done-btns .btn"); again.onclick = begin;
    scrollTo({ top: 0, behavior: "auto" });
    setTimeout(() => alive() && again.isConnected && again.focus({ preventScroll: true }), 0);
    onKey = e => { if (e.key === "Enter" && !e.target.closest("button, a")) { e.preventDefault(); begin(); } };
  }

  gameKeys.dinner = e => {
    if (!alive()) return;
    if (stage === "intro" || stage === "end") return onKey && onKey(e);
    const k = e.key.toLowerCase(), n = +e.key, onBtn = e.target.closest?.("button, a");
    if (stage === "choose") {
      if (n >= 1 && n <= 3) act(["know", "bluff", "ask"][n - 1]);
      else if (k === "c") move("subject"); else if (k === "r") move("refill"); else if (k === "e") move("excuse");
    } else if (stage === "answer") { if (n >= 1 && n <= 4) answer(n - 1); }
    else if ((stage === "serve" || stage === "result") && (e.key === "ArrowRight" || (e.key === "Enter" && !onBtn))) {
      e.preventDefault(); (root.querySelector("[data-next]") || root.querySelector(".dn-go .btn"))?.click();
    }
  };
  intro();
}
