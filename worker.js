const KEY = 'state';
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Multiplayer rooms for the reference-cards party game: /reference-cards/api/room/ABCD
    const room = url.pathname.match(/^\/reference-cards\/api\/room\/([A-Z]{4})$/);
    if (room) return env.ROOMS.get(env.ROOMS.idFromName(room[1])).fetch(request);
    // Progress sync for reference-cards: /reference-cards/api/sync/CODE8 (the code is the only key; no accounts)
    const sync = url.pathname.match(/^\/reference-cards\/api\/sync\/([A-HJ-NP-Z2-9]{8})$/);
    if (sync) {
      const key = 'rc:sync:' + sync[1];
      if (request.method === 'GET') {
        const v = await env.STATE.get(key);
        return v ? new Response(v, { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } }) : json(null, 404);
      }
      if (request.method === 'PUT') {
        const text = await request.text();
        if (text.length > 200_000) return json({ error: 'too large' }, 413);
        let body;
        try { body = JSON.parse(text); } catch { return json({ error: 'bad json' }, 400); }
        if (!body || body.v !== 1 || typeof body.stats !== 'object' || !Array.isArray(body.missed)) return json({ error: 'not progress' }, 400);
        await env.STATE.put(key, text, { expirationTtl: 60 * 60 * 24 * 400 }); // forgotten after about 13 months without use
        return json({ ok: true });
      }
      return json({ error: 'method' }, 405);
    }
    if (url.pathname.startsWith('/reference-cards/api/')) return new Response('Not found', { status: 404 });
    // The divorce planner is no longer published; its API stays closed. Saved state in KV is untouched.
    if (url.pathname.startsWith('/divorce-planner/')) return new Response('Not found', { status: 404 });
    if (url.pathname !== '/divorce-planner/api/state') return env.ASSETS.fetch(request);
    if (request.method === 'GET') {
      const v = await env.STATE.get(KEY);
      return json(v ? JSON.parse(v) : null);
    }
    if (request.method === 'PUT') {
      let body;
      try { body = await request.json(); } catch { return json({ error: 'bad json' }, 400); }
      if (!body || typeof body !== 'object' || !body.f) return json({ error: 'not planner state' }, 400);
      if (JSON.stringify(body).length > 500_000) return json({ error: 'too large' }, 413);
      await env.STATE.put(KEY, JSON.stringify(body));
      return json({ ok: true, t: body.t });
    }
    return json({ error: 'method' }, 405);
  },
};

export { Room } from './reference-cards/room.js';
