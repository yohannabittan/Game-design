// The v72 verifier's stills: every night's won dawn with the friends' card up, and the same frame with it taken away (set by hand), so what
// lies beneath can be seen; the dawn's own word boxes against the card. Set up directly: the night, waves off, the number, the clock run down.
// SAFE='{"top":0,"left":62,"right":62,"bottom":20}' for a notched phone.
// OUT=<dir> SIZES=667x375 NIGHTS=1,2 BALS=95,-95 npm run -s check ronin _verify-v72-look
import { mkdirSync } from 'node:fs';
import { put, cut } from './_kit.mjs';
const ENV = process.env, OUT = ENV.OUT; mkdirSync(OUT, { recursive: true });
const SZ = (ENV.SIZES || '667x375,844x390,874x402').split(',').map((s) => s.split('x').map(Number)), NS = (ENV.NIGHTS || '1,2,3,4,5,6,7').split(',').map(Number), BALS = (ENV.BALS || '99,-99').split(',').map(Number);
export const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
export default async function (t) {
  for (const [w, h] of SZ) for (const n of NS) for (const bal of BALS) {
    const g = await t.boot({ slug: 'ronin', w, h, raw: { __v: 13, data: { lessonDone: true, dawnSeen: true, dawn4Seen: true, crestSeen: true, linesSeen: [1, 2, 3, 4, 5, 6, 7], roadSeen: [2, 3, 4, 5, 6, 7], untouchedSeen: false, bloodlessSeen: false, nights: {}, wear: { sword: 'e1' }, duels: {}, duelSeen: [], memGlow: [] } } });
    await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600);
    if (ENV.SAFE) await P(g, () => { E._safe = arg; return 1; }, JSON.parse(ENV.SAFE)); // a notched phone's insets, set by hand
    await P(g, () => { P.geo.pickNight(arg); E.setScene('play'); return 1; }, n); await g.frames(2);
    await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.kneel = null; S.inv = 99; return 1; });
    if (bal > 0) { // one real disarm: bloodless and untouched
      const fid = await put(g, { kit: 'slash', dx: -110 }); const hd = await P(g, () => geo.handW(S.fighters.find((e) => e.id === arg)), fid);
      await cut(g, hd, Math.PI / 2 + 0.5, 70); await g.frames(30);
    }
    await P(g, () => { S.bal = arg; S.kills = arg > 0 ? 0 : 23; S.disarms = arg > 0 ? 28 : 0; S.score = 12345; S.fighters = S.fighters.filter((e) => e.dead || e.disarmed); S.shots = []; S.clock = 0.02; return 1; }, bal);
    const up = await g.until(() => { const P = window.__engine.game.scenes.play; return !!P.stripRects(window.__engine); }, 4000);
    await g.frames(150);
    const r = await P(g, () => { const R = P.stripRects(E), v = P.view, D = S.dawn; return { R, view: { s: v.s, ox: v.ox, oy: v.oy }, boxes: [...(D.boxes || []), ...(D.markBoxes || [])], seal: geo.sealRect ? geo.sealRect(E) : null, marks: D.marks, lv: D.lv, note: S.memNote && S.memNote.m.key, t: D.t }; });
    const name = `n${n}-${bal > 0 ? 'mercy' : 'fire'}-${w}x${h}`;
    await g.page.screenshot({ path: `${OUT}/${name}-on.png` });
    if (up) {
      await P(g, () => { S.dawn.strip = false; return 1; }); await g.frames(1); await g.page.screenshot({ path: `${OUT}/${name}-off.png` });
      const q = r.R.paper, paper = [q.x - 4, q.y - 5, q.x + q.w + 4, q.y + q.h + 5], V = r.view;
      const hits = r.boxes.map((b) => [b[0] * V.s + V.ox, b[1] * V.s + V.oy, b[2] * V.s + V.ox, b[3] * V.s + V.oy, b[4]]).filter((b) => b[0] < paper[2] - 1 && paper[0] < b[2] - 1 && b[1] < paper[3] - 1 && paper[1] < b[3] - 1);
      t.ok(`${name}: the card covers none of the dawn's words`, !hits.length, JSON.stringify({ hits: hits.map((b) => b.map((x) => (typeof x === 'number' ? Math.round(x) : x))), paper: paper.map(Math.round) }));
      console.log(name, 'marks', JSON.stringify(r.marks), 'lv', r.lv, 'paper', paper.map(Math.round).join(','));
    } else t.ok(`${name}: the card came up`, false, JSON.stringify(r));
    t.eq(`${name}: no console errors`, g.errors(), []);
    await g.close();
  }
}
