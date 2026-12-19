// One Durable Object per party room. It holds the players, the questions and the clock, and pushes
// the state to everyone over WebSockets. Rooms live in memory: once everyone leaves, the room is gone.
const MAX_PLAYERS = 30;
const REVEAL_GRACE = 600; // ms after the timer before answers close, for slow connections

const str = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");
const cleanAvatar = v => {
  const [e, c] = String(v || "").split("|");
  return `${[...String(e || "🦊")].slice(0, 4).join("")}|${/^#[0-9a-f]{6}$/i.test(c) ? c : "#e9c46a"}`;
};
const cleanQuestion = q => {
  if (!q || typeof q !== "object" || !Array.isArray(q.opts)) return null;
  const opts = q.opts.slice(0, 4).map(o => str(o, 200)).filter(Boolean);
  const a = Number(q.a);
  if (opts.length < 2 || !Number.isInteger(a) || a < 0 || a >= opts.length) return null;
  return { kind: str(q.kind, 40), prompt: str(q.prompt, 300), quote: str(q.quote, 300), opts, a,
    title: str(q.title, 120), ex: str(q.ex, 600), img: str(q.img, 200), link: str(q.link, 200) };
};

// Bluff: the room shows a reference, everyone writes a fake meaning, then everyone votes for the one they think is real.
const WRITE_SECS = 60, VOTE_SECS = 30;
const norm = s => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const cleanBluff = q => {
  if (!q || typeof q !== "object") return null;
  const truth = str(q.truth, 200), quote = str(q.quote, 300);
  if (!truth || !quote) return null;
  return { kind: str(q.kind, 40), prompt: str(q.prompt, 300), quote, truth, decoys: (Array.isArray(q.decoys) ? q.decoys : []).slice(0, 3).map(o => str(o, 200)).filter(Boolean),
    title: str(q.title, 120), ex: str(q.ex, 600), img: str(q.img, 200), link: str(q.link, 200) };
};
const mix = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(p => p[1]);

export class Room {
  constructor(state, env) {
    this.players = new Map(); // id -> { id, name, avatar, score, ws, answer: { choice, ms } | null, gained }
    this.phase = "lobby";     // lobby | question | reveal | final
    this.hostId = null;
    this.qs = [];
    this.qi = -1;
    this.secs = 20;
    this.started = 0;
    this.timer = null;
    this.settings = { cat: "Mix", n: 10, secs: 20, mode: "quiz" };
    this.mode = "quiz";       // quiz | bluff (bluff adds the phases write and vote)
    this.opts = [];           // bluff: the choices on the ballot, { text, truth, by: [player ids] }
    this.limit = 20;
  }

  async fetch(request) {
    if (request.headers.get("Upgrade") !== "websocket") return new Response("Expected a WebSocket", { status: 426 });
    const { 0: client, 1: server } = new WebSocketPair();
    server.accept();
    this.attach(server);
    return new Response(null, { status: 101, webSocket: client });
  }

  attach(ws) {
    let me = null;
    ws.addEventListener("message", e => {
      if (typeof e.data !== "string" || e.data.length > 60000) return;
      let m;
      try { m = JSON.parse(e.data); } catch { return; }
      if (m.type === "join") me = this.join(ws, m);
      else if (me) this.handle(me, m);
    });
    const gone = () => {
      if (!me || me.ws !== ws) return;
      me.ws = null;
      if (this.hostId === me.id) this.hostId = [...this.players.values()].find(p => p.ws)?.id ?? this.hostId;
      // Drop people who leave the lobby; keep players mid-game so they can rejoin with their score.
      if (this.phase === "lobby") this.players.delete(me.id);
      if (this.phase === "question") this.maybeClose();
      if (this.phase === "write") this.maybeVote();
      if (this.phase === "vote") this.maybeTally();
      this.broadcast();
    };
    ws.addEventListener("close", gone);
    ws.addEventListener("error", gone);
  }

  join(ws, m) {
    const id = str(m.id, 40) || crypto.randomUUID();
    let p = this.players.get(id);
    if (!p) {
      if (this.players.size >= MAX_PLAYERS) { this.send(ws, { type: "error", text: "This room is full." }); ws.close(1000); return null; }
      p = { id, score: 0, answer: null, gained: 0 };
      this.players.set(id, p);
    } else if (p.ws && p.ws !== ws) { try { p.ws.close(1000, "Joined from another tab"); } catch {} }
    p.name = str(m.name, 20) || "Player";
    p.avatar = cleanAvatar(m.avatar);
    p.ws = ws;
    if (!this.hostId || !this.players.get(this.hostId)?.ws) this.hostId = id;
    this.broadcast();
    return p;
  }

  handle(me, m) {
    const host = me.id === this.hostId;
    if (m.type === "profile" && this.phase === "lobby") {
      me.name = str(m.name, 20) || me.name; me.avatar = cleanAvatar(m.avatar); this.broadcast();
    } else if (m.type === "settings" && host && (this.phase === "lobby" || this.phase === "final")) {
      this.settings = { cat: str(m.cat, 40) || "Mix", n: Math.min(30, Math.max(3, +m.n || 10)), secs: Math.min(60, Math.max(5, +m.secs || 20)), mode: m.mode === "bluff" ? "bluff" : "quiz" };
      this.broadcast();
    } else if (m.type === "start" && host && (this.phase === "lobby" || this.phase === "final")) {
      const bluff = m.mode === "bluff";
      const qs = (Array.isArray(m.qs) ? m.qs : []).slice(0, 30).map(bluff ? cleanBluff : cleanQuestion).filter(Boolean);
      if (!qs.length) return;
      this.mode = bluff ? "bluff" : "quiz";
      this.qs = qs; this.secs = this.settings.secs; this.qi = -1;
      // Players who left during the last game are dropped now.
      for (const p of [...this.players.values()]) { if (!p.ws) this.players.delete(p.id); else { p.score = 0; p.gained = 0; } }
      bluff ? this.askBluff() : this.ask();
    } else if (m.type === "lie" && this.phase === "write" && m.i === this.qi && !me.lie) {
      const text = str(m.text, 140);
      if (!text) return;
      if (norm(text) === norm(this.qs[this.qi].truth)) return this.send(me.ws, { type: "note", text: "That's the real answer. Write a convincing wrong one." });
      me.lie = text;
      this.broadcast();
      this.maybeVote();
    } else if (m.type === "vote" && this.phase === "vote" && m.i === this.qi && me.vote == null) {
      const choice = Number(m.choice), o = this.opts[choice];
      if (!o || o.by.includes(me.id)) return; // no voting for your own bluff
      me.vote = choice;
      this.broadcast();
      this.maybeTally();
    } else if (m.type === "answer" && this.phase === "question" && m.i === this.qi && !me.answer) {
      const choice = Number(m.choice);
      if (!Number.isInteger(choice) || choice < 0 || choice >= this.qs[this.qi].opts.length) return;
      me.answer = { choice, ms: Date.now() - this.started };
      this.broadcast();
      this.maybeClose();
    } else if (m.type === "next" && host && this.phase === "reveal") {
      if (this.qi + 1 < this.qs.length) (this.mode === "bluff" ? this.askBluff() : this.ask()); else { this.phase = "final"; this.broadcast(); }
    } else if (m.type === "lobby" && host && this.phase === "final") {
      this.phase = "lobby"; this.broadcast();
    } else if (m.type === "kick" && host && m.id !== me.id) {
      const p = this.players.get(m.id);
      if (p) { this.players.delete(p.id); try { p.ws?.close(4000, "Removed by host"); } catch {} this.broadcast(); }
    }
  }

  ask() {
    this.qi++;
    this.phase = "question";
    this.started = Date.now();
    for (const p of this.players.values()) { p.answer = null; p.gained = 0; }
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.close(), this.secs * 1000 + REVEAL_GRACE);
    this.broadcast();
  }

  askBluff() {
    this.qi++;
    this.phase = "write"; this.limit = WRITE_SECS; this.started = Date.now(); this.opts = [];
    for (const p of this.players.values()) { p.answer = null; p.lie = null; p.vote = null; p.gained = 0; p.fooled = 0; }
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.toVote(), WRITE_SECS * 1000 + REVEAL_GRACE);
    this.broadcast();
  }
  maybeVote() {
    const live = [...this.players.values()].filter(p => p.ws);
    if (live.length && live.every(p => p.lie)) this.toVote();
  }
  toVote() {
    if (this.phase !== "write") return;
    clearTimeout(this.timer);
    const q = this.qs[this.qi], opts = [{ text: q.truth, truth: true, by: [] }];
    // Identical bluffs share one line on the ballot.
    for (const p of this.players.values()) {
      if (!p.lie) continue;
      const same = opts.find(o => !o.truth && norm(o.text) === norm(p.lie));
      if (same) same.by.push(p.id); else opts.push({ text: p.lie, truth: false, by: [p.id] });
    }
    // With few players, the card's own wrong readings fill the ballot out to four choices.
    for (const d of q.decoys) { if (opts.length >= 4) break; if (!opts.some(o => norm(o.text) === norm(d))) opts.push({ text: d, truth: false, by: [] }); }
    this.opts = mix(opts);
    this.phase = "vote"; this.limit = VOTE_SECS; this.started = Date.now();
    this.timer = setTimeout(() => this.tally(), VOTE_SECS * 1000 + REVEAL_GRACE);
    this.broadcast();
  }
  maybeTally() {
    const live = [...this.players.values()].filter(p => p.ws);
    if (live.length && live.every(p => p.vote != null)) this.tally();
  }
  tally() {
    if (this.phase !== "vote") return;
    clearTimeout(this.timer);
    // 1,000 points for spotting the real meaning; 500 for every player your bluff fools.
    for (const p of this.players.values()) {
      const o = this.opts[p.vote];
      if (!o) continue;
      if (o.truth) p.gained += 1000;
      else for (const id of o.by) { const author = this.players.get(id); if (author) { author.gained += 500; author.fooled++; } }
    }
    for (const p of this.players.values()) p.score += p.gained;
    this.phase = "reveal";
    this.broadcast();
  }

  maybeClose() {
    const live = [...this.players.values()].filter(p => p.ws);
    if (live.length && live.every(p => p.answer)) this.close();
  }

  close() {
    if (this.phase !== "question") return;
    clearTimeout(this.timer);
    const q = this.qs[this.qi], total = this.secs * 1000;
    for (const p of this.players.values()) {
      const right = p.answer && p.answer.choice === q.a;
      // Right answers score 500 to 1000 points: the faster, the more.
      p.gained = right ? Math.round(500 + 500 * Math.max(0, 1 - p.answer.ms / total)) : 0;
      p.score += p.gained;
    }
    this.phase = "reveal";
    this.broadcast();
  }

  view(forId) {
    const q = this.qs[this.qi];
    const players = [...this.players.values()].map(p => ({
      id: p.id, name: p.name, avatar: p.avatar, score: p.score, online: !!p.ws,
      answered: this.phase === "write" ? !!p.lie : this.phase === "vote" ? p.vote != null : !!p.answer, gained: this.phase === "reveal" || this.phase === "final" ? p.gained : 0,
      choice: this.phase === "reveal" && p.answer ? p.answer.choice : null,
    }));
    const me = this.players.get(forId);
    const out = { type: "state", phase: this.phase, mode: this.mode, you: forId, hostId: this.hostId, settings: this.settings, players };
    if (q && this.phase !== "lobby" && this.mode === "bluff") {
      const reveal = this.phase === "reveal" || this.phase === "final";
      out.q = { i: this.qi, n: this.qs.length, kind: q.kind, prompt: q.prompt, quote: q.quote, secs: this.limit,
        left: Math.max(0, this.limit * 1000 - (Date.now() - this.started)), wrote: me?.lie || "", yours: me?.vote ?? null };
      if (this.phase !== "write") out.q.opts = this.opts.map((o, k) => ({ text: o.text, mine: o.by.includes(forId),
        ...(reveal ? { truth: o.truth, by: o.by, votes: [...this.players.values()].filter(p => p.vote === k).map(p => p.id) } : {}) }));
      if (reveal) Object.assign(out.q, { title: q.title, ex: q.ex, img: q.img, link: q.link, fooled: me?.fooled || 0 });
    } else if (q && this.phase !== "lobby") {
      out.q = { i: this.qi, n: this.qs.length, kind: q.kind, prompt: q.prompt, quote: q.quote, opts: q.opts, secs: this.secs,
        left: Math.max(0, this.secs * 1000 - (Date.now() - this.started)), yours: me?.answer?.choice ?? null };
      if (this.phase !== "question") Object.assign(out.q, { a: q.a, title: q.title, ex: q.ex, img: q.img, link: q.link });
    }
    return out;
  }

  send(ws, o) { try { ws.send(JSON.stringify(o)); } catch {} }
  broadcast() { for (const p of this.players.values()) if (p.ws) this.send(p.ws, this.view(p.id)); }
}
