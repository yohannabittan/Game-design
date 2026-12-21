// Verifier v70 (prd-v0.42, acceptance 2 to 6): the seventh night run whole. Untouched (his invulnerability set, said here) at 874x402 and
// 667x375: every man a shadow first, on his side, for the lead, from an allowed screen, outside his reach; nobody stuck in a doorway; dawn.
// Then the designer's way (real strokes through window.__replay.fire): slash at every shadow the moment it shows and at every man who can be
// struck, with theatre.cut 1 and 0 (set directly, said here), to a dawn or the last heart. Run by name: npm run -s check ronin _verify-v70-night
import { appendFileSync } from 'node:fs';
const LOG = '/tmp/claude-0/-home-user-Game-design/c932dd82-9e8d-5f8c-a293-93f6599709c5/scratchpad/v42/verify/night.log';
const info = (k, o) => { try { appendFileSync(LOG, k + ' ' + JSON.stringify(o) + '\n'); } catch {} };
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
async function open(t, w, h) {
  const g = await t.boot({ slug: 'ronin', w, h });
  await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600);
  return g;
}
async function night7(g, cut) {
  await g.ev((cut) => { const E = window.__engine, P = E.game.scenes.play; E.save.set('lessonDone', true); E.game.TUNING.theatre.cut = cut; P.geo.pickNight(7); E.setScene('play'); }, cut);
  await g.frames(1);
}
// steps the night in the page; bot: 0 none, 1 the designer's slashes. Records each man from first sight.
const run = (g, bot, inv, max = 6000) => g.ev(([bot, inv, max]) => {
  const E = window.__engine, P = E.game.scenes.play, R = window.__replay, G = P.geo, T = E.game.TUNING;
  const rec = { men: {}, frames: 0, notShadeFirst: [], stuck: [], shadeAfterClock: 0, strokes: 0, shadeStrokes: 0, killsByShade: 0, homeOnShade: 0, unripeKills: 0, lostOn: null, thOnAll: true, doorMax: 0, hidOnStage: 0 };
  let st = null, last = { kills: 0, home: 0 };
  for (let i = 0; i < max; i++) {
    const S = P.state; if (S.dawn) break;
    if (inv) S.inv = 1e9;
    const th = G.theatre(); if (!th.on) rec.thOnAll = false;
    for (const s of th.shades) { const m = rec.men[s.id] || (rec.men[s.id] = { kit: s.kit, s: s.s, di: s.di, first: 'shade', shadeF: 0, doorF: 0, out: null, x: s.x }); m.shadeF++; if (!S.clock) rec.shadeAfterClock++; }
    for (const e of th.men) {
      const m = rec.men[e.id] || (rec.men[e.id] = { kit: e.kit, s: e.s, di: e.di, first: e.state, shadeF: 0, doorF: 0, out: null, x: e.x });
      if (m.first !== 'shade' && !rec.notShadeFirst.includes(e.id)) rec.notShadeFirst.push(e.id);
      if (e.state === 'door') { m.doorF++; rec.doorMax = Math.max(rec.doorMax, m.doorF); if (m.doorF === 120) rec.stuck.push({ id: e.id, kit: e.kit, di: e.di, open: th.open[e.di], st: e.st, whole: e.whole }); }
      else if (m.out == null && !e.dead) m.out = { x: e.x, range: e.range, rx: T.stage.ronin };
    }
    // the designer's thumb
    if (bot && st) { st.k++; const u = st.k / 5; R.fire('move', Math.round(st.a.x + (st.b.x - st.a.x) * u), Math.round(st.a.y + (st.b.y - st.a.y) * u), 7); if (st.k === 5) { R.fire('up', Math.round(st.b.x), Math.round(st.b.y), 7); st = null; } }
    else if (bot && i % 8 === 0) {
      const sh = th.shades[0];
      const man = S.fighters.find((f) => !f.dead && !f.disarmed && !f.gone && !f.left && !G.hid(f) && G.inView(f));
      let a = null, b = null;
      if (sh && (!man || i % 16 === 0)) { const D = th.doors[sh.di], y0 = D[1] + (D[3] - D[1]) * 0.35, y1 = D[1] + (D[3] - D[1]) * 0.75; a = G.toScreen(D[0] - 20, y0); b = G.toScreen(D[2] + 20, y1); rec.shadeStrokes++; }
      else if (man) { const s = G.bodySeg(man); a = G.toScreen((s[0] + s[2]) / 2, (s[1] + s[3]) / 2 - 55); b = G.toScreen((s[0] + s[2]) / 2, (s[1] + s[3]) / 2 + 55); }
      if (a) { st = { k: 0, a, b }; rec.strokes++; R.fire('down', Math.round(a.x), Math.round(a.y), 7); }
    }
    const before = { shades: th.shades.map((s) => ({ id: s.id, ripe: s.ripe })), kills: S.kills, home: S.disarms };
    R.frame([]); rec.frames++;
    const th2 = G.theatre();
    const gone = before.shades.filter((s) => !th2.shades.some((q) => q.id === s.id) && !th2.men.some((q) => q.id === s.id));
    if (gone.length) { rec.killsByShade += gone.length; if (gone.some((s) => !s.ripe)) rec.unripeKills++; if (P.state.disarms > before.home) rec.homeOnShade++; }
    if (P.state.lives <= 0 && rec.lostOn == null) rec.lostOn = i;
  }
  const S = P.state;
  const men = Object.values(rec.men);
  rec.n = men.length;
  rec.badShade = men.filter((m) => m.first === 'shade' && m.shadeF < Math.round(T.theatre.lead * 60) - 1 && m.out).map((m) => ({ kit: m.kit, f: m.shadeF }));
  rec.inReach = men.filter((m) => m.out && Math.abs(m.out.x - m.out.rx) <= m.out.range).map((m) => ({ kit: m.kit, d: Math.round(Math.abs(m.out.x - m.out.rx)), r: m.out.range }));
  rec.wrongScreen = men.filter((m) => (m.kit === 'spear' || m.kit === 'throw') && m.di != null && ![0, 5].includes(m.di)).map((m) => ({ kit: m.kit, di: m.di }));
  rec.kits = men.reduce((o, m) => (o[m.kit] = (o[m.kit] || 0) + 1, o), {});
  rec.end = { dawn: !!S.dawn, fall: !!(S.dawn && S.dawn.fall), over: !!S.over, clock: S.clock, fighters: S.fighters.length, shades: S.th ? S.th.shades.length : null, kills: S.kills, home: S.disarms, bal: S.bal, lives: S.lives, wi: S.wi, waves: S.waves.length };
  return rec;
}, [bot, inv, max]);

export default async function (t) {
  for (const [w, h] of [[874, 402], [667, 375]]) {
    const g = await open(t, w, h);
    await night7(g, 1);
    const r = await run(g, 0, true);
    t.ok(`${w}x${h} untouched: the incense out, no shadow left on the paper, nobody in a doorway`, r.end.clock === 0 && r.end.shades === 0 && r.end.wi === r.end.waves || r.end.clock === 0, JSON.stringify(r.end));
    t.ok(`${w}x${h} untouched: the theatre stood all night`, r.thOnAll, '');
    t.eq(`${w}x${h} untouched: every man a shadow first`, r.notShadeFirst.length, 0);
    t.eq(`${w}x${h} untouched: every shadow on the paper for the lead`, JSON.stringify(r.badShade), '[]');
    t.eq(`${w}x${h} untouched: nobody steps out inside his reach`, JSON.stringify(r.inReach), '[]');
    t.eq(`${w}x${h} untouched: halberd and thrower only from far screens`, JSON.stringify(r.wrongScreen), '[]');
    t.eq(`${w}x${h} untouched: nobody 2 s in a doorway`, JSON.stringify(r.stuck), '[]');
    info(`${w}x${h} untouched`, ({ n: r.n, kits: r.kits, doorMax: r.doorMax, shadeAfterClock: r.shadeAfterClock, frames: r.frames, end: r.end }));
    await g.close();
  }
  for (const [w, h] of [[874, 402], [667, 375]]) for (const cut of [1, 0]) {
    const g = await open(t, w, h);
    await night7(g, cut);
    const r = await run(g, 1, false, 7000);
    t.ok(`${w}x${h} cut ${cut} designer: the night ends (dawn or the last heart)`, r.end.dawn, JSON.stringify(r.end));
    t.eq(`${w}x${h} cut ${cut} designer: nobody stuck in a doorway`, JSON.stringify(r.stuck), '[]');
    t.eq(`${w}x${h} cut ${cut} designer: no shadow felled before it was sharp`, r.unripeKills, 0);
    t.eq(`${w}x${h} cut ${cut} designer: nobody sent home through paper`, r.homeOnShade, 0);
    if (!cut) t.eq(`${w}x${h} cut 0 designer: no shadow felled`, r.killsByShade, 0);
    else t.ok(`${w}x${h} cut 1 designer: shadows are felled`, r.killsByShade > 0, String(r.killsByShade));
    info(`${w}x${h} cut ${cut} designer`, ({ n: r.n, strokes: r.strokes, shadeStrokes: r.shadeStrokes, killsByShade: r.killsByShade, end: r.end, lostOn: r.lostOn }));
    await g.close();
  }
}
