import { DurableObject } from 'cloudflare:workers';
// Lets visitors see each other walk around on Bobby's moon. No names, no messages, nothing about anybody is stored.
// Each open page has a number that is new every time, a suit colour and, while walking, a place on the moon.
// It must stay inside Cloudflare's free plan, so there are limits on people, speed and messages a day
export const MAX = 80, SAME = 8, DAILY = 1.6e6, STALE = 15e4;
const utc = t => new Date(t).toISOString().slice(0, 10);
// [0 moon or 1 camp, place x y z, direction x y z], the last six are thousandths. null = not walking any more
export const spot = p => {
  if (p === null) return null; if (!Array.isArray(p) || p.length !== 7 || !p.every(Number.isInteger) || p[0] !== 0 && p[0] !== 1) return undefined;
  const v = i => { const a = p.slice(i, i + 3), l = Math.hypot(...a); return l > 900 && l < 1100 ? a : null; }, u = v(1), f = v(4); return u && f ? [p[0], ...u, ...f] : undefined;
};
export class Moon extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.used = { day: '', n: 0 }; this.seen = 0;
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('.', '.'));
    ctx.blockConcurrencyWhile(async () => { this.used = await ctx.storage.get('used') || this.used; });
  }
  spend(n) { // one connection counts as 20 messages, like on the bill
    const day = utc(Date.now()), a = this.used; if (a.day !== day) { a.day = day; a.n = 0; } const b = Math.floor(a.n / 1000); a.n += n;
    if (Math.floor(a.n / 1000) !== b) this.ctx.storage.put('used', a); return a.n < DAILY;
  }
  others(not) { return this.ctx.getWebSockets().filter(w => w !== not && w.readyState === 1); }
  tell(o, not) { const s = JSON.stringify(o); for (const w of this.others(not)) try { w.send(s); } catch {} }
  tidy(now) { // pages that vanished without saying goodbye
    this.seen = now; for (const w of this.others()) { const at = w.deserializeAttachment(); if (now - Math.max(+(this.ctx.getWebSocketAutoResponseTimestamp(w) || 0), at.t) > STALE) { try { w.close(1001); } catch {} this.tell({ i: at.i, p: null }, w); } }
  }
  async fetch(req) {
    const now = Date.now(); if (!this.spend(20)) return new Response('full', { status: 503 }); this.tidy(now);
    const who = (req.headers.get('x-who') || '').slice(0, 64), all = this.others(); if (all.length >= MAX || this.ctx.getWebSockets(who).filter(w => w.readyState === 1).length >= SAME) return new Response('full', { status: 503 });
    const [a, b] = Object.values(new WebSocketPair()), used = new Set(all.map(w => w.deserializeAttachment().i)); let i; do i = 1 + Math.floor(Math.random() * 9999); while (used.has(i));
    this.ctx.acceptWebSocket(b, [who]); b.serializeAttachment({ i, p: null, t: now, b: 10, x: 0 });
    b.send(JSON.stringify({ n: all.length + 1, all: all.map(w => w.deserializeAttachment()).filter(x => x.p).map(x => ({ i: x.i, p: x.p })) })); this.tell({ n: all.length + 1 }, b);
    return new Response(null, { status: 101, webSocket: a });
  }
  webSocketMessage(ws, m) {
    if (!this.spend(1)) { for (const w of this.others()) w.close(1013); return; }
    const at = ws.deserializeAttachment(), now = Date.now(); at.b = Math.min(10, at.b + (now - at.t) / 1000 * 3); at.t = now;
    let p; if (typeof m === 'string' && m.length < 80) try { p = spot(JSON.parse(m)); } catch {}
    if (p === undefined || at.b < 1) { if (++at.x > 40) { this.gone(ws); return ws.close(1008); } return ws.serializeAttachment(at); }
    at.b--; at.p = p; ws.serializeAttachment(at); this.tell({ i: at.i, p }, ws); if (now - this.seen > 6e4) { const n = this.others().length; this.tidy(now); if (this.others().length !== n) this.tell({ n: this.others().length }); }
  }
  gone(ws) { const at = ws.deserializeAttachment(); if (!at || at.g) return; ws.serializeAttachment({ ...at, g: 1 }); this.tell({ i: at.i, p: null, n: this.others(ws).length }, ws); }
  webSocketClose(ws) { this.gone(ws); }
  webSocketError(ws) { this.gone(ws); }
}
