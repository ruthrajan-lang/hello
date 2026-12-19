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
    this.settings = { cat: "Mix", n: 10, secs: 20 };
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
    } else if (m.type === "settings" && host && this.phase !== "question") {
      this.settings = { cat: str(m.cat, 40) || "Mix", n: Math.min(30, Math.max(3, +m.n || 10)), secs: Math.min(60, Math.max(5, +m.secs || 20)) };
      this.broadcast();
    } else if (m.type === "start" && host && (this.phase === "lobby" || this.phase === "final")) {
      const qs = (Array.isArray(m.qs) ? m.qs : []).slice(0, 30).map(cleanQuestion).filter(Boolean);
      if (!qs.length) return;
      this.qs = qs; this.secs = this.settings.secs; this.qi = -1;
      // Players who left during the last game are dropped now.
      for (const p of [...this.players.values()]) { if (!p.ws) this.players.delete(p.id); else { p.score = 0; p.gained = 0; } }
      this.ask();
    } else if (m.type === "answer" && this.phase === "question" && m.i === this.qi && !me.answer) {
      const choice = Number(m.choice);
      if (!Number.isInteger(choice) || choice < 0 || choice >= this.qs[this.qi].opts.length) return;
      me.answer = { choice, ms: Date.now() - this.started };
      this.broadcast();
      this.maybeClose();
    } else if (m.type === "next" && host && this.phase === "reveal") {
      if (this.qi + 1 < this.qs.length) this.ask(); else { this.phase = "final"; this.broadcast(); }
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
      answered: !!p.answer, gained: this.phase === "reveal" || this.phase === "final" ? p.gained : 0,
      choice: this.phase === "reveal" && p.answer ? p.answer.choice : null,
    }));
    const me = this.players.get(forId);
    const out = { type: "state", phase: this.phase, you: forId, hostId: this.hostId, settings: this.settings, players };
    if (q && this.phase !== "lobby") {
      out.q = { i: this.qi, n: this.qs.length, kind: q.kind, prompt: q.prompt, quote: q.quote, opts: q.opts, secs: this.secs,
        left: Math.max(0, this.secs * 1000 - (Date.now() - this.started)), yours: me?.answer?.choice ?? null };
      if (this.phase !== "question") Object.assign(out.q, { a: q.a, title: q.title, ex: q.ex, img: q.img, link: q.link });
    }
    return out;
  }

  send(ws, o) { try { ws.send(JSON.stringify(o)); } catch {} }
  broadcast() { for (const p of this.players.values()) if (p.ws) this.send(p.ws, this.view(p.id)); }
}
