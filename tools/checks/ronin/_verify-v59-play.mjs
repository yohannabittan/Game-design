// Run by name (not in the suite): V_ROOT=<dir> V_NIGHT=5 V_KIND=kill|mercy|none V_OUT=<file.jsonl> node tools/checks/run.mjs ronin _verify-v59-play --jobs 1
// Verifier v59 (night 5, the city gate): a whole seeded night played through real strokes (g.stroke) by a simple player, on a fresh page,
// with a watcher in the page that records where every man first appears, whether any man stands, strikes or throws from his left or from
// inside the doorway or off the top of the screen, the most men on screen, and a snapshot of the night's numbers after every stroke
// (so the same night on two builds can be compared stroke by stroke).
// Set up directly (and said here): the save (lessonDone, every night's line seen, nights 1 to 4 sealed so all are open), the night picked,
// his hearts set to 99 (hearts lost are counted instead, so the night always runs to its end). Powers are left ON (the real game).
// The aim reads the game's own geometry (marks, firstTouch as a probe, hid); it never calls anything that judges, kills or scores.
//   kill:  a stroke across the nearest man's body (the line with most room before steel or a hand)
//   mercy: a stroke into the nearest armed hand (or pole); a kunai in the air is cut; a man it can't disarm for 7 s is left alone
//   none:  nobody touched
import { appendFileSync } from 'node:fs';
import { boot } from '../exact.mjs';

const WATCH = `(() => {
  const E = window.__engine, P = E.game.scenes.play, G = P.geo;
  const V = window.__V = { first: [], seen: new Set(), vis: new Set(), behind: [], wall: [], doorAct: [], hidAct: [], throwOff: [], eaveOff: [], eaveOffTouch: [], maxLive: 0, maxAt: 0, frames: 0, shots: new Set(), shotLog: [], lives: [], lastLives: null, overLeft: null };
  const rx = () => (G.gate ? G.gate().rx : 437);
  const v = () => P.view;
  const hook = () => {
    const S = P.state;
    if (S && !S.over) {
      V.frames++; const RX = rx(), t = +(60 - S.clock).toFixed(2), vw = v();
      const topStage = vw ? -vw.oy / vw.s : 0; // the screen's top edge, in stage units
      let live = 0;
      for (const e of S.fighters) {
        if (!V.seen.has(e.id)) { V.seen.add(e.id); V.first.push({ id: e.id, kit: e.kit, x: Math.round(e.x), y: Math.round(e.y), st: e.state, door: !!e.door, eave: !!e.eave, s: e.s, t }); }
        const gone = e.dead || e.gone || e.left || e.disarmed;
        const hid = G.hid(e);
        if (!gone && !hid && !V.vis.has(e.id)) { V.vis.add(e.id); const f = V.first.find((q) => q.id === e.id); f.vx = Math.round(e.x); f.vst = e.state; }
        if (!e.dead && !e.gone) {
          if (e.x < RX - 4 && e.y >= 300) V.behind.length < 40 && V.behind.push({ id: e.id, kit: e.kit, x: Math.round(e.x), st: e.state, dis: !!e.disarmed, t });
          if (e.x < 140 && !e.dead) V.wall.length < 40 && V.wall.push({ id: e.id, kit: e.kit, x: Math.round(e.x), st: e.state, t });
        }
        if (!gone && (e.state === 'tell' || e.state === 'strike')) {
          if (e.x > 800) V.doorAct.length < 40 && V.doorAct.push({ id: e.id, kit: e.kit, x: Math.round(e.x), st: e.state, hid, t });
          if (hid) V.hidAct.length < 40 && V.hidAct.push({ id: e.id, kit: e.kit, x: Math.round(e.x), st: e.state, t });
        }
        if (!gone && !hid && e.x > 0 && e.x < 874 && e.state !== 'climb') live++;
        if (e.eave && !e.dead) {
          const m = G.marks(e), top = m.head ? m.head[1] - m.r : e.y - 150;
          if (top < topStage - 0.5 && (e.state === 'walkh' || e.state === 'cr' || e.state === 'leap')) {
            const o = { id: e.id, x: Math.round(e.x), over: +(topStage - top).toFixed(1), st: e.state, hid, w: E.w, h: E.h, t };
            if (hid) { if (V.eaveOff.length < 400) V.eaveOff.push(o); } else if (V.eaveOffTouch.length < 400) V.eaveOffTouch.push(o);
          }
        }
      }
      for (const k of S.shots) if (!V.shots.has(k)) { V.shots.add(k); const b = k.by; const m = b && G.marks(b); const top = m && m.head ? m.head[1] - m.r : 0; V.shotLog.push({ id: b && b.id, x: Math.round(k.x), y: Math.round(k.y), bx: b && Math.round(b.x), hid: b ? G.hid(b) : null, topOff: +(topStage - top).toFixed(1), t }); }
      if (live > V.maxLive) { V.maxLive = live; V.maxAt = t; }
      if (V.lastLives !== null && S.lives < V.lastLives) V.lives.push(t);
      V.lastLives = S.lives;
    }
    requestAnimationFrame(hook);
  };
  requestAnimationFrame(hook);
})()`;

const AIM = `window.__aim = (cfg) => {
  const E = window.__engine, P = E.game.scenes.play, S = P.state, G = P.geo, RX = G.gate ? G.gate().rx : 437;
  if (S.over) return { over: true };
  if (cfg.kind === 'none') return null;
  if (S.pk || S.down || S.hs > 0 || S.rn.exp > 0 || S.lineT != null && false) return null;
  const W = E.w, H = E.h, sc = (p) => G.toScreen(p[0], p[1]);
  const inScr = (p) => { const q = sc(p); return q.x > 14 && q.x < W - 14 && q.y > 14 && q.y < H - 14 && !(q.y < 60 && (q.x > W - 70 || q.x < 70)); };
  const out = (pts, tag, id) => ({ pts: pts.map((p) => { const q = sc(p); return [q.x, q.y]; }), tag, id });
  const I = window.__I = window.__I || {};
  const now = 60 - S.clock;
  if (cfg.kind === 'mercy') {
    const ks = S.shots.filter((k) => !k.dead && Math.abs(k.x - RX) < 230 && Math.abs(k.x - RX) > 30).sort((a, b) => Math.abs(a.x - RX) - Math.abs(b.x - RX));
    if (ks[0]) { const k = ks[0], x = k.x + k.vx / 60 * 2, y = k.y + k.vy / 60 * 2; if (inScr([x, y - 35]) && inScr([x, y + 35])) return out([[x, y - 35], [x, y + 35]], 'kunai', k.by && k.by.id); }
  }
  const men = S.fighters.filter((e) => !e.dead && !e.gone && !e.disarmed && !e.left && !e.marked && !G.hid(e) && inScr([e.x, e.y - 40]) && !(cfg.kind === 'mercy' && e.thrown))
    .sort((a, b) => (b.state === 'tell') - (a.state === 'tell') || Math.abs(a.x - RX) - Math.abs(b.x - RX));
  const ft = (e, A, Bp) => G.firstTouch(e, A[0], A[1], Bp[0], Bp[1], false);
  const margin = (t, key) => { const me = t[key]; if (!me) return -9; let o = 2; for (const k of ['steel', 'plate', 'hand', 'body']) if (k !== key && t[k]) o = Math.min(o, t[k].u); return o - me.u; };
  for (const e of men) {
    if (I[e.id] == null) I[e.id] = now;
    if (cfg.kind === 'mercy') {
      if (now - I[e.id] > 7) continue;
      const h = G.marks(e).hand; if (!h) continue;
      let best = null, bs = -9;
      for (let k = 0; k < 16; k++) {
        const a = k * Math.PI / 8, A = [h[0] + Math.cos(a) * 45, h[1] + Math.sin(a) * 45], Bp = [h[0] - Math.cos(a) * 27, h[1] - Math.sin(a) * 27];
        if (!inScr(A) || !inScr(Bp)) continue;
        const o = margin(ft(e, A, Bp), 'hand'); if (o > bs) { bs = o; best = [A, Bp]; }
      }
      if (best && bs >= 0.1) return out(best, 'dis', e.id);
      continue;
    }
    const C = G.marks(e).chest; if (!C) continue;
    let best = null, bsc = -9;
    for (let k = 0; k < 24; k++) {
      const a = k * Math.PI / 12, u = [Math.cos(a), Math.sin(a)], A = [C[0] - u[0] * 55, C[1] - u[1] * 55], Bp = [C[0] + u[0] * 55, C[1] + u[1] * 55];
      if (!inScr(A) || !inScr(Bp)) continue;
      const o = margin(ft(e, A, Bp), 'body'); if (o > bsc) { bsc = o; best = [A, Bp]; }
    }
    if (best && (bsc >= 0.1 || now - I[e.id] > 6)) return out(best, 'cut', e.id);
  }
  return null;
};`;

const SNAP = () => { const S = window.__engine.game.scenes.play.state; return [Math.round((60 - S.clock) * 60), S.score, S.kills, S.disarms, S.lives, S.bal]; };

export default async function (t) {
  const root = process.env.V_ROOT || undefined, id = +(process.env.V_NIGHT || 5), kind = process.env.V_KIND || 'kill', w = +(process.env.V_W || 844), h = +(process.env.V_H || 390);
  const outFile = process.env.V_OUT;
  const t0 = Date.now();
  const g = await t.boot({ slug: 'ronin', w, h, ...(root ? { root } : {}) });
  await g.ev((id) => {
    const E = window.__engine, P = E.game.scenes.play;
    E.save.set('lessonDone', true); E.save.set('linesSeen', [1, 2, 3, 4, 5]);
    E.save.set('nights', { 1: { seals: { fire: 'fire' } }, 2: { seals: { fire: 'blood' } }, 3: { seals: { fire: 'sword' } }, 4: { seals: { fire: 'fire' } } });
    P.geo.pickNight(id); E.setScene('play'); P.state.lives = 99;
  }, id);
  await g.ev(WATCH); await g.ev(AIM);
  await g.frames(2);
  const snaps = [];
  let frames = 0;
  for (let n = 0; n < 4000 && frames < 9000; n++) {
    const ok = await g.until((k) => { const a = window.__aim({ kind: k }); window.__A = a; return !!a; }, 240, kind);
    if (!ok) { frames += 240; const over = await g.ev(() => window.__engine.game.scenes.play.state.over); if (over) break; continue; }
    const a = await g.ev(() => window.__A);
    if (a.over) break;
    const p = a.pts, x0 = p[0][0], y0 = p[0][1];
    await g.stroke(x0, y0, [[0, 0, 0], [3, p[1][0] - x0, p[1][1] - y0]]);
    frames += 5;
    await g.frames(6);
    snaps.push(await g.ev(SNAP));
  }
  await g.frames(30);
  const r = await g.ev(() => {
    const S = window.__engine.game.scenes.play.state, V = window.__V, P = window.__engine.game.scenes.play, G = P.geo, RX = G.gate ? G.gate().rx : 437;
    const sides = { left: V.first.filter((f) => f.x < RX).length, right: V.first.filter((f) => f.x >= RX).length };
    const by = {}; for (const f of V.first) { const k = f.door ? 'door' : f.eave ? 'eave' : f.st; by[k] = (by[k] || 0) + 1; }
    const visX = V.first.filter((f) => f.vx != null).map((f) => [f.kit, f.door ? 'door' : f.eave ? 'eave' : f.st, f.vx, f.vst]);
    return { over: !!S.over, rx: RX, score: S.score, bal: S.bal, kills: S.kills, disarms: S.disarms, lost: 99 - S.lives, livesLostAt: V.lives, men: V.first.length, sides, by, maxLive: V.maxLive, maxAt: V.maxAt,
      behind: V.behind, wall: V.wall, doorAct: V.doorAct, hidAct: V.hidAct, shots: V.shotLog.length, shotsHid: V.shotLog.filter((s) => s.hid), shotsTopOff: V.shotLog.filter((s) => s.topOff > 0),
      eaveOffHid: V.eaveOff.length ? Math.max(...V.eaveOff.map((o) => o.over)) : 0, eaveOffTouch: V.eaveOffTouch.slice(0, 6), eaveOffTouchN: V.eaveOffTouch.length,
      visX: visX.slice(0, 200), clock: S.clock, lv: G.balance ? G.balance().name : null };
  });
  r.night = id; r.kind = kind; r.root = root || 'cand'; r.size = `${w}x${h}`; r.secs = Math.round((Date.now() - t0) / 1000); r.snaps = snaps;
  if (outFile) appendFileSync(outFile, JSON.stringify(r) + '\n');
  t.ok(`night ${id} ${kind} on ${r.root}: over=${r.over} score ${r.score} number ${r.bal} kills ${r.kills} disarms ${r.disarms} lost ${r.lost} men ${r.men} maxLive ${r.maxLive} (${r.secs}s)`, r.over, JSON.stringify(r).slice(0, 400));
  await g.close();
}
