// Verifier, v58 (prd-v0.30), acceptance 11 and the brief's point 1: the nights are untouched. One seeded night (2 and 4) played by the same
// simple player (every 12 frames a stroke across the nearest standing man's body, from the ronin's side) on the base build (ronin-v57, the
// main checkout) and on this one: fresh in the page; after a duel fought to its end in the same page (ROAD tapped on its card); after a duel
// left from pause mid-string (JOURNEY tapped). Number, kills, disarms, hearts, score are recorded after every stroke and must match exactly.
// Set up directly: the save (a v12 save made literal, the lessons done; the base reads it as 12, this build migrates it to 13), the night
// picked and entered by setScene as the road's tap would, and the duel entered by setScene. Every stroke and tap is a real pointer event.
import { boot } from './_kit.mjs';
import { plain, enterDuel, D } from './_verify-v58-kit.mjs';
const BASE = '/home/user/Game-design';
const SAVE12 = { __v: 12, data: { lessonDone: true, dawnSeen: true, dawn4Seen: true, crestSeen: true, roadSeen: [2, 3, 4], linesSeen: [1, 2, 3, 4], memGlow: [], last: 3, impact: true, untouchedSeen: true, bloodlessSeen: true,
  nights: { 1: { best: 900, seals: { void: 'light' } }, 2: { best: 1200, seals: { fire: 'blood' } }, 3: { best: 700, seals: { earth: 'earth' } } }, wear: { sword: 'e1' } } };
const ST = (g) => g.ev(() => { const S = window.__engine.game.scenes.play.state; return S ? [S.kills, S.disarms, S.lives, S.score, S.bal, S.over ? 1 : 0, S.fighters.filter((e) => !e.dead).length] : null; });

async function night(g, id, frames = 60 * 75) {
  await g.ev((id) => { const P = window.__engine.game.scenes.play; P.geo.pickNight(id); window.__engine.setScene('play'); }, id);
  await g.until(() => window.__engine.game.scenes.play.geo.art().kat.ok, 600); await g.frames(10);
  const rec = [];
  for (let f = 0; f < frames; f += 12) {
    const tgt = await g.ev(() => { const P = window.__engine.game.scenes.play, S = P.state, G = P.geo; if (S.over || S.dawn) return 'over'; let best = null; for (const e of S.fighters) { if (e.dead || e.state === 'climb') continue; const d = Math.abs(e.x - 437); if (d < 300 && (!best || d < best.d)) best = { d, b: G.bodySeg(e), s: Math.sign(e.x - 437) }; } return best && { a: G.toScreen(best.b[0] - best.s * 50, (best.b[1] + best.b[3]) / 2), b: G.toScreen(best.b[0] + best.s * 40, (best.b[1] + best.b[3]) / 2 + 20) }; });
    if (tgt === 'over') break;
    if (tgt) { await g.stroke(tgt.a.x, tgt.a.y, [[0, 0, 0], [3, tgt.b.x - tgt.a.x, tgt.b.y - tgt.a.y]]); rec.push(await ST(g)); await g.frames(8); } else await g.frames(12);
  }
  const res = await g.ev(() => window.__engine.ledger.entries.filter((e) => e.k === 'result').map((e) => { const { fps, ms, slow, p95, worst, ...d } = e.d; return d; }));
  return { rec, res: res.slice(-1)[0] || null, final: await ST(g) };
}

export default async function (t) {
  for (const id of [2, 4]) {
    const runs = {};
    { const g = await boot({ slug: 'ronin', w: 844, h: 390, raw: SAVE12, root: BASE, share: true }); await g.frames(20); runs.base = await night(g, id); await g.close(); }
    { const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: SAVE12 }); await g.frames(20); runs.cand = await night(g, id); await g.close(); }
    { const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: SAVE12 }); await g.frames(20);
      await enterDuel(g); const r = await plain(g, 'red');
      await g.until(() => window.__engine.game.scenes.play.geo.duel().ready, 400);
      const R = await g.ev(() => window.__engine.game.scenes.play.menuRect(window.__engine)); await g.tapRect(R); await g.frames(10);
      t.eq(`night ${id}: a duel fought (${r.end}), ROAD on its card reaches the road`, await g.ev(() => window.__engine.sceneName), 'journey');
      runs.afterDuel = await night(g, id); await g.close(); }
    { const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: SAVE12 }); await g.frames(20);
      await enterDuel(g);
      await g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d.ph === 'swing'; }, 900); // v0.35 (builder): his swing (was 'wind')
      const pr = await g.ev(() => window.__engine.game.scenes.play.geo.pauseRect(window.__engine)); await g.tapRect(pr); await g.frames(5);
      const rows = await g.ev(() => window.__engine.game.scenes.play.geo.pauseRows(window.__engine)); await g.tapRect(rows[2]); await g.frames(10);
      t.eq(`night ${id}: a duel left from pause mid-blow, JOURNEY reaches the road`, await g.ev(() => window.__engine.sceneName), 'journey');
      runs.afterPause = await night(g, id); await g.close(); }
    // control: the same page history without a duel (night 3 fought 600 frames, left from pause), on both builds
    const ctl = async (root) => { const g = root ? await boot({ slug: 'ronin', w: 844, h: 390, raw: SAVE12, root, share: true }) : await t.boot({ slug: 'ronin', w: 844, h: 390, raw: SAVE12 }); await g.frames(20);
      await night(g, 3, 600); const pr = await g.ev(() => window.__engine.game.scenes.play.geo.pauseRect(window.__engine)); await g.tapRect(pr); await g.frames(5);
      const rows = await g.ev(() => window.__engine.game.scenes.play.geo.pauseRows(window.__engine)); await g.tapRect(rows[2]); await g.frames(10);
      const r = await night(g, id); await g.close(); return r; };
    runs.ctlBase = await ctl(BASE); runs.ctlCand = await ctl(null);
    t.eq(`night ${id}: control (night 3 first, left from pause), this build as ronin-v57`, runs.ctlCand.rec, runs.ctlBase.rec);
    t.ok(`night ${id}: control: page history alone changes the night? (recorded: ${JSON.stringify(runs.ctlBase.rec) === JSON.stringify(runs.base.rec) ? 'no' : 'yes'})`, true);
    t.ok(`night ${id}: the simple player made strokes`, runs.base.rec.length > 20, String(runs.base.rec.length));
    for (const k of ['cand', 'afterDuel', 'afterPause']) {
      const a = runs.base.rec, b = runs[k].rec; const i = a.findIndex((x, j) => JSON.stringify(x) !== JSON.stringify(b[j]));
      t.ok(`night ${id}, ${k}: [kills, disarms, hearts, score, number, over, standing] after every stroke as on ronin-v57 (${a.length} strokes)`, i < 0 && a.length === b.length, i < 0 ? `lengths ${a.length} vs ${b.length}` : `first differs at stroke ${i}: base ${JSON.stringify(a[i])} vs ${JSON.stringify(b[i])}`);
      t.eq(`night ${id}, ${k}: its ledger result line as on ronin-v57`, runs[k].res, runs.base.res);
    }
    console.log('VERIFY night ' + id + ' ' + JSON.stringify({ strokes: runs.base.rec.length, final: runs.base.final, res: runs.base.res }));
  }
}
