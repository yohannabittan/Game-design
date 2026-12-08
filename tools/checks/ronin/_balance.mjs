// Run by hand (not in the suite): BAL_NIGHTS=1,2 BAL_KINDS=a,b node tools/checks/run.mjs ronin _balance --jobs 1
// Reviewer's measuring player (2026-12-08, ronin-v52): a bot that plays a whole night, nights 1 to 4, through real strokes (g.stroke), for six kinds of play,
// with the ronin unhurtable (99 hearts; hearts lost are counted) (v0.27: there is no depth lock now). It reads the game's own geometry
// to AIM (firstTouch as a probe: which part a line would meet first); it never calls anything that judges, kills or scores. Powers (v0.27: the levels' own,
// BLOOD's hearts, LIGHT's circles, FIRE and VOID's changes) are switched off (S.pw emptied each frame) so the number is only what the strokes made it.
//   mercy:  a stroke into the hand before he strikes (a thrower: before he throws, or across his kunai once thrown)
//   kill:   a stroke across the body (CUT: through the chest; head: through the head clear of the chest, BEHEADED; butch: one kill in four is a scribble)
//   reach:  the share of men the bot gets to in time, by a seeded rule on arrival order; an unreached thrower throws and leaves, an unreached melee man
//           strikes once and then (his blow over) is dealt with like the rest
//   mixed:  men by arrival order alternate between kill and mercy
// A man the bot cannot get a clean stroke on for `patience` seconds is killed instead (counted as `fb`, by kit), so the night can end.
// Results go to $BAL_OUT (one JSON line a run).
import { appendFileSync } from 'node:fs';
import { noLesson } from './_kit.mjs';

const OPEN = { 1: { seals: { fire: 'fire', void: 'void' } }, 2: { seals: { fire: 'blood', void: 'light' } }, 3: { seals: { fire: 'sword', void: 'wind' } } };
const LV = { 1: { fire: [], void: [15, 40, 80] }, 2: { fire: [15, 35, 65], void: [20, 45, 85] }, 3: { fire: [15, 35, 70], void: [20, 50, 90] }, 4: { fire: [20, 45, 80], void: [30, 65, 105] } }; // v0.27: each side its own (prd-v0.27)
const KINDS = {
  a: { name: 'mercy perfect', goal: 'mercy', reach: 1 },
  b: { name: 'mercy 60%', goal: 'mercy', reach: 0.6 },
  c: { name: 'mercy 40%', goal: 'mercy', reach: 0.4 },
  d: { name: 'blood plain', goal: 'kill', reach: 1 },
  e: { name: 'blood skilled', goal: 'kill', reach: 1, head: true },
  f: { name: 'blood skilled + butcher 1 in 4', goal: 'kill', reach: 1, head: true, butch: 4 },
  g: { name: 'blood human 60%', goal: 'kill', reach: 0.6 },
  h: { name: 'mixed half and half', goal: 'mixed', reach: 1 },
  i: { name: 'mercy 85%', goal: 'mercy', reach: 0.85 },
  j: { name: 'blood plain 85%', goal: 'kill', reach: 0.85 },
  k: { name: 'blood skilled 85%', goal: 'kill', reach: 0.85, head: true },
};
const INSTALL = `(() => {
  const E = window.__engine, P = E.game.scenes.play, T = E.game.TUNING;
  const B = window.__B = { seen: new Map(), n: 0, calls: new WeakMap(), cnt: {}, cross: {}, tOut: null, balOut: null, series: [], maxLive: 0, frames: 0, last5: -1 };
  const LVL = window.__LV;
  const hook = () => {
    const S = P.state; if (S && !S.over) {
      const t = 60 - S.clock; B.frames++;
      for (const e of S.fighters) {
        let i = B.seen.get(e.id); if (!i) { i = { kit: e.kit, bi: B.n++, first: null, struck: false }; B.seen.set(e.id, i); }
        if ((e.state === 'strike' || e.state === 'recover') && !e.thrown) i.struck = true;
      }
      for (const c of S.calls) { const r = B.calls.get(c); if (!r) { B.calls.set(c, c.kind); B.cnt[c.kind] = (B.cnt[c.kind] || 0) + 1; } else if (r !== c.kind) { B.cnt[r]--; B.cnt[c.kind] = (B.cnt[c.kind] || 0) + 1; B.calls.set(c, c.kind); } }
      if (S.pw) S.pw = null; // the powers off
      LVL.void.forEach((th) => { if (S.bal >= th && B.cross['+' + th] == null) B.cross['+' + th] = +t.toFixed(1); }); LVL.fire.forEach((th) => { if (S.bal <= -th && B.cross['-' + th] == null) B.cross['-' + th] = +t.toFixed(1); });
      if (S.clock <= 0 && B.tOut == null) { B.tOut = +t.toFixed(1); B.balOut = S.bal; }
      const k5 = Math.floor(t / 5); if (k5 !== B.last5 && t >= 0) { B.last5 = k5; B.series.push(S.bal); }
      B.maxLive = Math.max(B.maxLive, S.fighters.filter((e) => !e.dead && !e.gone && !e.disarmed && !e.left && !e.marked).length);
    }
    requestAnimationFrame(hook);
  };
  requestAnimationFrame(hook);
})()`;

const AIM = `window.__aim = (cfg) => {
  const E = window.__engine, P = E.game.scenes.play, S = P.state, G = P.geo, T = E.game.TUNING, B = window.__B, RX = 437;
  if (S.over) return { over: true };
  if (S.pk || S.down || S.hs > 0 || S.rn.exp > 0) return null;
  const now = 60 - S.clock, W = E.w, H = E.h;
  const sc = (p) => G.toScreen(p[0], p[1]);
  const inScr = (p) => { const q = sc(p); return q.x > 14 && q.x < W - 14 && q.y > 14 && q.y < H - 14 && !(q.y < 60 && (q.x > W - 70 || q.x < 70)); };
  const info = (e) => B.seen.get(e.id);
  const keep = (e) => (((info(e).bi + 1) * 0.6180339887 + 0.31) % 1) < cfg.reach;
  const eligible = (e) => keep(e) || (e.kit !== 'throw' && info(e).struck);
  const modeOf = (e) => info(e).fb ? 'kill' : cfg.goal === 'mixed' ? (info(e).bi % 2 === 0 ? 'kill' : 'mercy') : cfg.goal;
  const out = (pts, tag, id) => ({ pts: pts.map((p) => { const q = sc(p); return [q.x, q.y]; }), tag, id });
  // 1. a kunai in the air whose thrower the bot means to send home
  if (cfg.goal !== 'kill') {
    const ks = S.shots.filter((k) => !k.dead && k.by && info(k.by) && modeOf(k.by) === 'mercy' && eligible(k.by) && Math.abs(k.x - RX) < 230 && Math.abs(k.x - RX) > 30)
      .sort((a, b) => Math.abs(a.x - RX) - Math.abs(b.x - RX));
    if (ks[0]) { const k = ks[0], x = k.x + k.vx / 60 * 2, y = k.y + k.vy / 60 * 2; if (inScr([x, y - 35]) && inScr([x, y + 35])) return out([[x, y - 35], [x, y + 35]], 'kunai', k.by.id); }
  }
  const men = S.fighters.filter((e) => !e.dead && !e.gone && !e.disarmed && !e.left && !e.marked && !G.hid(e) && info(e) && eligible(e) && !(modeOf(e) === 'mercy' && e.thrown) && inScr([e.x, e.y]))
    .sort((a, b) => (b.state === 'tell') - (a.state === 'tell') || Math.abs(a.x - RX) - Math.abs(b.x - RX));
  const ft = (e, A, Bp) => G.firstTouch(e, A[0], A[1], Bp[0], Bp[1], false);
  const margin = (t, key) => { const me = t[key]; if (!me) return -9; let o = 2; for (const k of ['steel', 'plate', 'hand', 'body']) if (k !== key && t[k]) o = Math.min(o, t[k].u); return o - me.u; };
  for (const e of men) {
    const i = info(e); if (i.first == null) i.first = now;
    const m = modeOf(e), late = now - i.first > cfg.patience;
    if (m === 'mercy') {
      const h = G.marks(e).hand; if (!h) continue;
      let best = null, bs = -9;
      for (let k = 0; k < 16; k++) {
        const a = k * Math.PI / 8, A = [h[0] + Math.cos(a) * 45, h[1] + Math.sin(a) * 45], Bp = [h[0] - Math.cos(a) * 27, h[1] - Math.sin(a) * 27];
        if (!inScr(A) || !inScr(Bp)) continue;
        const o = margin(ft(e, A, Bp), 'hand'); if (o > bs) { bs = o; best = [A, Bp]; }
      }
      if (best && bs >= 0.1) return out(best, 'dis', e.id);
      if (late) { i.fb = true; B.fb = B.fb || {}; B.fb[e.kit] = (B.fb[e.kit] || 0) + 1; }
      continue;
    }
    // kill
    const mk = G.marks(e), Hd = mk.head, C = mk.chest, bs0 = G.bodySeg(e); if (!C || !bs0) continue;
    const butch = cfg.butch && info(e).bi % cfg.butch === 1 && cfg.nightId > 1;
    const tryLine = (Pt, need) => { // lines through Pt, 24 directions; returns the one with the most room before anything else
      let best = null, bsc = -9;
      for (let k = 0; k < 24; k++) {
        const a = k * Math.PI / 12, u = [Math.cos(a), Math.sin(a)], A = [Pt[0] - u[0] * 55, Pt[1] - u[1] * 55], Bp = [Pt[0] + u[0] * 55, Pt[1] + u[1] * 55];
        if (!inScr(A) || !inScr(Bp)) continue;
        if (need) { const off = Math.abs((C[0] - A[0]) * u[1] - (C[1] - A[1]) * u[0]); if (off < 17) continue; }
        const o = margin(ft(e, A, Bp), 'body'); if (o > bsc) { bsc = o; best = [A, Bp]; }
      }
      return best ? { line: best, o: bsc } : null;
    };
    let plan = null, tag = 'cut';
    if (cfg.head && !butch && Hd) { const r = tryLine(Hd, true); if (r && r.o >= 0.1) { plan = r; tag = 'head'; } }
    if (!plan) { const r = tryLine(C, false); if (r && (r.o >= 0.1 || late)) plan = r; }
    if (!plan) continue;
    if (butch) {
      const [A, Bp] = plan.line, d = [Bp[0] - A[0], Bp[1] - A[1]]; // a scribble back and forth along the same line, through where he was cut
      return out([A, Bp, A, Bp, A], 'butch', e.id);
    }
    return out(plan.line, tag, e.id);
  }
  return null;
};`;

async function night(t, id, cfg) {
  const g = await t.boot({ slug: 'ronin', w: 844, h: 390 });
  await noLesson(g);
  await g.ev(([id, open]) => {
    const E = window.__engine, P = E.game.scenes.play;
    E.save.set('nights', open); E.save.set('linesSeen', [1, 2, 3, 4]);
    P.geo.pickNight(id); E.setScene('play'); P.state.lives = 99;
  }, [id, OPEN]);
  await g.ev(`window.__LV = ${JSON.stringify(LV[id])}`);
  await g.ev(INSTALL); await g.ev(AIM);
  await g.frames(2);
  return g;
}

async function play(g, id, cfg) {
  const c = { ...cfg, patience: 7, nightId: id };
  let frames = 0;
  for (let n = 0; n < 9000 && frames < 9000; n++) {
    const a = await g.ev((c) => window.__aim(c), c);
    if (a && a.over) break;
    if (!a) { await g.frames(2); frames += 2; continue; }
    const p = a.pts, x0 = p[0][0], y0 = p[0][1];
    let keys;
    if (a.tag === 'butch') { keys = [[0, 0, 0]]; for (let i = 1; i < p.length; i++) keys.push([i * 9, p[i][0] - x0, p[i][1] - y0]); }
    else keys = [[0, 0, 0], [3, p[1][0] - x0, p[1][1] - y0]];
    await g.stroke(x0, y0, keys);
    frames += keys[keys.length - 1][0] + 2;
  }
  await g.frames(40);
  return g.ev(() => {
    const S = window.__engine.game.scenes.play.state, B = window.__B, kits = {}, homeKits = {};
    for (const i of B.seen.values()) kits[i.kit] = (kits[i.kit] || 0) + 1;
    return { over: !!S.over, bal: S.bal, balOut: B.balOut, tOut: B.tOut, home: S.disarms, fell: S.kills, kunaiCut: S.kunaiCut, men: B.seen.size, kits, cnt: B.cnt, cross: B.cross, series: B.series, maxLive: B.maxLive,
      lost: 99 - S.lives, hearts: S.lives, left: [...B.seen.values()].length, fb: B.fb || {}, clock: S.clock, frames: B.frames, secs: Math.round(60 - S.clock) };
  });
}

export default async function (t) {
  const nights = (process.env.BAL_NIGHTS || '1,2,3,4').split(',').map(Number), kinds = (process.env.BAL_KINDS || 'a,b,c,d,e,f,g,h').split(',');
  const outFile = process.env.BAL_OUT || '/tmp/claude-0/-home-user-Game-design/c932dd82-9e8d-5f8c-a293-93f6599709c5/scratchpad/wip/ronin62/results.jsonl';
  for (const id of nights) for (const k of kinds) {
    if (id === 1 && ['d', 'e', 'f', 'j', 'k'].includes(k)) continue; // night 1: every kill is MARKED, 0; the number cannot move
    const cfg = KINDS[k], t0 = Date.now(), g = await night(t, id, cfg);
    const r = await play(g, id, cfg);
    r.night = id; r.kind = k; r.name = cfg.name; r.wall = Math.round((Date.now() - t0) / 1000);
    appendFileSync(outFile, JSON.stringify(r) + '\n');
    t.ok(`night ${id}, ${cfg.name}: ended=${r.over} number ${r.bal} men ${r.men} home ${r.home} fell ${r.fell} lost ${r.lost} (${r.wall}s wall)`, r.over, JSON.stringify(r));
    await g.close();
  }
}
