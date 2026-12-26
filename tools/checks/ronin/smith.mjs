// v0.29, the smith, swords (prd-v0.29.md): a SMITH button on the road opens the forge; three ladders (earth, white, red), one shown at a time; a
// sword not yet open shows what it asks in seals, lit as held; a tap wears an open sword (saved, in his hands, its line sampled); from night 2 on
// he fights with it and his cut leaves its ladder's line; nothing in how a stroke is judged changes. Real taps and strokes through the input path;
// set up directly (and said here): the save (seals held, an old v11 save's literal), the night picked, the waves switched off, his invulnerability.
import { put, cut, into } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, J = E.game.scenes.journey, M = E.game.scenes.smith, geo = P.geo, sm = M.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const BASE = { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4], linesSeen: [1, 2, 3, 4], crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: true, bloodlessSeen: true, last: 1 };
// v0.29.1: a save that opens every sword (FIRE on three nights, VOID on four, eleven seals): a sword is worn only once its rung is open
const OPEN = { 1: { seals: { void: 'void', earth: 'earth' } }, 2: { seals: { void: 'void', earth: 'earth', fire: 'fire' } }, 3: { seals: { void: 'void', earth: 'earth', fire: 'fire' } }, 4: { seals: { void: 'void', earth: 'earth', fire: 'fire' } } };
const save = (nights, wear = 'e1', extra = {}) => ({ __v: 12, data: { ...BASE, nights, wear: { sword: wear }, ...extra } });
const stored = (g) => g.ev(() => { window.__engine.save.set('probe', 1); return JSON.parse(localStorage.getItem('game:ronin')); });
const scene = (g) => g.ev(() => window.__engine.sceneName);
async function toSmith(g) { // from the road, a tap on SMITH
  await P(g, () => { E.setScene('journey'); return 1; }); await g.frames(20);
  const r = await P(g, () => { const l = geo.jLesson(E); return { x: l.x, y: l.y + l.h + 8, w: l.w, h: l.h }; });
  await g.tapRect(r); await g.frames(3);
  await g.until(() => { const M = window.__engine.game.scenes.smith.geo; return M.forge().ok && M.rows().every((r) => r.art); }, 600); await g.frames(4);
  return r;
}
const rows = (g) => P(g, () => sm.rows());
const tapRow = async (g, id) => { const r = (await rows(g)).find((q) => q.id === id); await g.tap(r.x + r.w * 0.35, r.y + r.h / 2); await g.frames(3); };
const showLadder = async (g, key) => { const m = (await P(g, () => sm.marks())).find((q) => q.key === key); await g.tapRect(m); await g.frames(3); };

export default async function (t) {
  // 1: a fresh save at both sizes
  for (const [w, h] of [[874, 402], [667, 375]]) {
    const tag = `${w}x${h}`, g = await t.boot({ slug: 'ronin', w, h, raw: { __v: 11, data: { lessonDone: true, dawnSeen: true } } });
    const b = await toSmith(g);
    t.ok(`${tag}: the road's SMITH sits just under LESSON, 44 px, on screen, not over it`, b.h >= 44 && b.w >= 44 && b.x + b.w <= g.w && await P(g, () => { const l = geo.jLesson(E); return arg.y >= l.y + l.h; }, b), JSON.stringify(b));
    t.eq(`${tag}: a tap on SMITH opens the smith`, await scene(g), 'smith');
    const R = await rows(g), d = await P(g, () => sm.drawn());
    t.ok(`${tag}: a fresh save: earth is shown, his katana worn and the only open sword`, (await P(g, () => sm.lad())) === 'earth' && R.length === 7 && R[0].id === 'e1' && R[0].worn && R[0].open && R.slice(1).every((r) => !r.open), JSON.stringify(R.map((r) => [r.id, r.open, r.worn])));
    t.ok(`${tag}: every other sword dim, with its needs drawn and none lit`, JSON.stringify(d.needs) === JSON.stringify(R.slice(1).map((r) => r.id)) && R.slice(1).every((r) => r.held === 0), JSON.stringify(d));
    t.ok(`${tag}: every row and mark is a 44 px target inside the screen, and the bottom-right thumb corner is clear`, R.every((r) => r.h >= (w === 874 ? 44 : 40) && r.y >= 0 && r.y + r.h <= h && r.x + r.w <= w - 100) && (await P(g, () => sm.marks())).every((m) => m.w >= 44 && m.h >= 44), JSON.stringify(R.map((r) => [r.y, r.h, r.x + r.w])));
    const before = JSON.stringify((await stored(g)).data.wear);
    await tapRow(g, 'e8');
    const sh = (await rows(g)).find((r) => r.id === 'e8').shake;
    t.ok(`${tag}: a tap on a dim sword shakes it and changes nothing in the save`, sh != null && JSON.stringify((await stored(g)).data.wear) === before && (await P(g, () => sm.worn())) === 'e1', JSON.stringify({ sh, before }));
    // each ladder's mark shows that ladder; three marks only
    for (const key of ['white', 'red', 'earth']) { await showLadder(g, key); t.eq(`${tag}: the ${key} mark shows the ${key} ladder`, await P(g, () => [sm.lad(), sm.rows().length]), [key, key === 'red' ? 4 : 7]); }
    t.eq(`${tag}: three marks drawn, no fourth`, (await P(g, () => sm.drawn())).marks, 3);
    await g.tapRect(await P(g, () => ({ x: 10 + E.safe.left, y: E.safe.top + 6, w: 52, h: 44 }))); await g.frames(3);
    t.eq(`${tag}: BACK returns to the road`, await scene(g), 'journey');
    t.eq(`${tag}: no console errors`, g.errors(), []);
    await g.close();
  }
  // 2: with both secrets held on every night, still three marks
  {
    const U = { best: 9, seals: { void: 'wind' }, marks: { untouched: true, bloodless: true } };
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: save({ 1: U, 2: U, 3: U, 4: U }) });
    await toSmith(g);
    t.ok('with UNTOUCHED and BLOODLESS held: three marks, no fourth, no empty row', (await P(g, () => sm.drawn().marks)) === 3 && (await P(g, () => sm.marks().length)) === 3, '');
    await g.close();
  }
  // 3: WIND on night 1: the practice sword open, the white scabbard one of two lit; a tap wears it; after a reload it is still worn
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const tag = `${w}x${h}`; let g = await t.boot({ slug: 'ronin', w, h, raw: save({ 1: { best: 9, seals: { void: 'wind' } } }) });
    await toSmith(g); await showLadder(g, 'white');
    let R = await rows(g);
    t.ok(`${tag}: WIND on night 1: the practice sword is open, the white scabbard shows one of two seals lit`, R[0].id === 'w0' && R[0].open && R[1].id === 'w1' && !R[1].open && R[1].held === 1 && JSON.stringify(R[1].need) === '["wind",2]', JSON.stringify(R.slice(0, 2)));
    await tapRow(g, 'w0'); await g.frames(20);
    const st = await stored(g), him = await P(g, () => sm.him()), line = await P(g, () => sm.line());
    t.ok(`${tag}: a tap on the practice sword wears it: saved, in his hands, its line (white, the clack) sampled at the foot`, st.data.wear.sword === 'w0' && him === 'sword-w0' && line && line.id === 'w0' && line.fam === 'white' && line.lv === 0 && line.n > 0, JSON.stringify({ wear: st.data.wear, him, line }));
    t.eq(`${tag}: stored as version 15 (v0.45)`, st.__v, 15);
    await g.close();
    g = await t.boot({ slug: 'ronin', w, h, raw: st });
    await toSmith(g);
    t.ok(`${tag}: after a reload the practice sword is still worn, the white ladder shown`, (await P(g, () => sm.worn())) === 'w0' && (await P(g, () => sm.lad())) === 'white' && (await P(g, () => sm.him())) === 'sword-w0', '');
    await g.close();
  }
  // 4: three saves open whole ladders
  {
    const cases = [['red', { 2: { seals: { fire: 'fire' } }, 3: { seals: { fire: 'fire' } }, 4: { seals: { fire: 'fire' } } }],
      ['white', { 1: { seals: { void: 'void' } }, 2: { seals: { void: 'void' } }, 3: { seals: { void: 'void' } }, 4: { seals: { void: 'void' } } }],
      ['earth', { 1: { seals: { void: 'wind', earth: 'earth' } }, 2: { seals: { void: 'wind', earth: 'earth', fire: 'sword' } }, 3: { seals: { void: 'wind', earth: 'earth', fire: 'sword' } }, 4: { seals: { earth: 'earth' } } }]];
    for (const [key, nights] of cases) {
      const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: save(nights) });
      await toSmith(g); await showLadder(g, key);
      const R = await rows(g);
      t.ok(`${key === 'red' ? 'FIRE on three nights' : key === 'white' ? 'VOID on four nights' : 'nine seals of any kind'}: every sword of the ${key} ladder is open`, R.every((r) => r.open), JSON.stringify(R.map((r) => [r.id, r.open, r.held])));
      await g.close();
    }
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: save({ 2: { seals: { fire: 'fire' } }, 3: { seals: { fire: 'blood' } } }) });
    await toSmith(g); await showLadder(g, 'red');
    const R = await rows(g);
    t.ok('a deeper seal counts as the shallower: FIRE and BLOOD on two nights open the toothed blade (BLOOD on two) and the flame blade; burning iron shows one of three lit', R[1].open && R[2].open && !R[3].open && R[3].held === 1, JSON.stringify(R.map((r) => [r.id, r.open, r.held])));
    await g.close();
  }
  // 5: in a fight on night 2, his sword in the ready pose and in the cut, and a stroke judged exactly as with his katana
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const tag = `${w}x${h}`, g = await t.boot({ slug: 'ronin', w, h, raw: save(OPEN, 'e1') });
    const results = {};
    for (const id of ['e1', 'e8', 'w6', 'r2', 'r3', 'w4']) {
      await P(g, () => { E.save.set('wear', { sword: arg }); geo.pickNight(2); E.setScene('play'); const s = P.state; s.waves = []; s.pending = []; s.wtimer = 1e9; s.inv = 99; return 1; }, id);
      await g.until((id) => window.__engine.game.scenes.play.geo.swordReady(id) && window.__engine.game.scenes.play.geo.art().kat.ok, 600, id); await g.frames(20);
      const ready = await P(g, () => geo.kd());
      // a stroke through a swordsman's body, the sword looked at mid-cut
      const a = await put(g, { kit: 'slash', dx: 150 }), body = await P(g, () => geo.bodySeg(S.fighters.find((e) => e.id === arg)), a);
      const m = [(body[0] + body[2]) / 2, (body[1] + body[3]) / 2], v0 = await P(g, () => geo.toScreen(arg[0], arg[1] - 50), m), v1 = await P(g, () => geo.toScreen(arg[0], arg[1] + 50), m);
      await g.down(v0.x, v0.y); await g.frames(1); await g.move((v0.x + v1.x) / 2, (v0.y + v1.y) / 2); await g.frames(1);
      const mid = await P(g, () => ({ kd: geo.kd(), pose: geo.ron().p }));
      await g.move(v1.x, v1.y); await g.frames(1); await g.up(v1.x, v1.y); await g.frames(30);
      // a stroke through another swordsman's weapon hand
      const b = await put(g, { kit: 'slash', dx: -110 }), hand = await P(g, () => geo.handW(S.fighters.find((e) => e.id === arg)), b);
      await cut(g, hand, Math.PI / 2 + 0.5, 70); await g.frames(30);
      const res = await P(g, () => ({ calls: geo.calls().map((c) => c.kind + ':' + c.str), bal: geo.balance().bal, kills: S.kills, home: S.disarms, score: S.score }));
      results[id] = res;
      const file = id === 'e1' ? 'katana' : `sword-${id}`;
      t.ok(`${tag} ${id}: its painting is drawn in the ready pose and in the cut (${mid.pose})`, ready.file === file && ready.t === ready.now && mid.kd.file === file && mid.kd.t === mid.kd.now && mid.pose !== 'ready', JSON.stringify({ ready, mid }));
    }
    const k = JSON.stringify(results.e1);
    t.ok(`${tag}: a body stroke and a hand stroke judge as with his katana (the same calls, number, kills, sent home, score)`, results.e1.kills === 1 && results.e1.home === 1 && Object.values(results).every((r) => JSON.stringify(r) === k), JSON.stringify(results));
    t.eq(`${tag}: no console errors`, g.errors(), []);
    await g.close();
  }
  // 6: night 1 with a sword worn: the brush, as today
  {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: save(OPEN, 'r3') });
    await P(g, () => { geo.pickNight(1); E.setScene('play'); const s = P.state; s.waves = []; s.pending = []; return 1; });
    await g.until(() => window.__engine.game.scenes.play.geo.art().brush.ok, 600); await g.frames(20);
    const kd = await P(g, () => geo.kd());
    await cut(g, [500, 250], 0.3, 120, 6);
    const line = await P(g, () => geo.cutLine());
    t.ok('night 1 with the flame blade worn: he holds the brush and its stroke is the plain one (ink)', kd.brush && !kd.file && line && line.fam === 'plain', JSON.stringify({ kd, line }));
    await g.close();
  }
  // 7: the cut line, each family, read from what the game drew; its cost against his katana's
  {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: save(OPEN, 'e1') });
    const seen = {};
    for (const [id, fam, lv] of [['e1', 'plain', 0], ['r1', 'plain', 0], ['w1', 'plain', 1], ['e8', 'earth', 6], ['e5', 'earth', 1], ['r4', 'red', 3], ['r2', 'red', 1], ['w0', 'white', 0], ['w3', 'white', 3], ['w6', 'white', 6]]) {
      await P(g, () => { E.save.set('wear', { sword: arg }); geo.pickNight(2); E.setScene('play'); const s = P.state; s.waves = []; s.pending = []; s.wtimer = 1e9; s.inv = 99; return 1; }, id);
      await g.frames(10);
      const v = await P(g, () => geo.toScreen(560, 150));
      await g.down(v.x, v.y); for (let i = 1; i <= 5; i++) { await g.frames(1); await g.move(v.x + 30 * i, v.y + 25 * i); }
      await g.frames(1); const L = await P(g, () => geo.cutLine()); await g.up(v.x + 150, v.y + 125); await g.frames(10);
      seen[id] = L && [L.fam, L.lv, L.n > 0];
      t.eq(`wearing ${id}: the stroke leaves the ${fam} line${fam === 'plain' ? ' (the cut\'s own)' : `, rung ${lv}`}`, seen[id], [fam, lv, true]);
    }
    // cost: the same long stroke held on the screen, a few hundred frames each, alternating; the frame's own work in ms
    const cost = {};
    for (const id of ['e1', 'r4', 'e1', 'r4', 'e1', 'r4']) {
      await P(g, () => { E.save.set('wear', { sword: arg }); return 1; }, id);
      const ms = await g.ev(() => { const P = window.__engine.game.scenes.play, S = P.state; let sum = 0;
        for (let f = 0; f < 240; f++) { const now = S.now; S.trail = []; for (let i = 0; i < 40; i++) S.trail.push({ x: 300 + i * 9, y: 120 + i * 5 + 10 * Math.sin(i / 4), t: now - 0.24 + i * 0.006 }); S.down = true; const t0 = performance.now(); window.__replay.frame([]); sum += performance.now() - t0; }
        S.down = false; S.trail = []; return sum / 240; });
      (cost[id] = cost[id] || []).push(ms);
    }
    const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, d = mean(cost.r4) - mean(cost.e1);
    t.ok(`a frame with the burning iron's line costs within 1 ms of his katana's (${d.toFixed(2)} ms)`, d < 1, JSON.stringify(cost));
    t.eq('no console errors', g.errors(), []);
    await g.close();
  }
  // 8: an old v11 save loads with everything kept and his katana worn
  {
    const V11 = { __v: 11, data: { ...BASE, nights: { 2: { best: 900, seals: { void: 'light', earth: 'earth' }, marks: { untouched: true } } }, bestBT: 4, impact: false } };
    const g = await t.boot({ slug: 'ronin', w: 667, h: 375, raw: V11 });
    const s = await stored(g), kept = Object.entries(V11.data).filter(([k]) => k !== 'crestSeen' && k !== 'dawn4Seen').every(([k, v]) => JSON.stringify(s.data[k]) === JSON.stringify(v));
    t.ok('a version-11 save: everything kept (v0.45: but the crest\'s and night 4\'s flags), stored as 15 (v0.45), wear.sword his katana', s.__v === 15 && kept && s.data.wear && s.data.wear.sword === 'e1', JSON.stringify(s));
    await g.close();
  }
}
