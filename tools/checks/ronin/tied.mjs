// v0.21.1, a tied scroll says where it waits (prd-v0.21.1.md), with real taps and real drags through the input path. The designer's save (seals
// held on night 1, its dawn never watched to its end): a tap on the first stop's scroll shakes it and writes its line; the line goes after its
// time; the save is untouched. Each of the six tied writes its own; an earned one writes none and plays. At both sizes, with the road dragged to
// either end and to where each scroll first comes into view, the line's box covers no moon, name, seal, mark, other scroll or button and stays on
// the screen. A tap on a moon while a line shows still walks; a drag, a tap elsewhere, another tied scroll and leaving the road each clear or replace it.
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, J = E.game.scenes.journey, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const AT = [[172, 321], [378, 361], [548, 302], [935, 347]];
const KEPT = [['twenty'], ['forest'], ['pass'], ['down', 'crest', 'students']];
const LINE = { twenty: 'IT RETURNS AT THE FIRST DAWN, WATCHED TO ITS END.', forest: 'IT WAITS ON THE WALK TO THE FOREST.', pass: 'IT WAITS ON THE WALK TO THE PASS.', down: 'IT WAITS ON THE WALK DOWN.', crest: 'IT WAITS ON A FALLEN SWORD, ON THE FOURTH NIGHT.', students: 'IT RETURNS AT THE FOURTH DAWN.' };
const scr = (i, j) => [AT[i][0] + 74 + 48 * j, AT[i][1] - 80];
const R = (g) => P(g, () => J.road());
const M = (g) => P(g, () => J.mems());
const ready = (g) => g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400);
async function open(t, { w = 844, h = 390, save }) { const g = await t.boot({ slug: 'ronin', w, h, save }); await ready(g); await g.frames(10); await g.tap(w / 2, h / 2); await g.frames(40); return g; }
const toPx = async (g, p) => [(p[0] - (await R(g)).off) * g.h / 402, p[1] * g.h / 402];
const drag = async (g, dx) => { await g.stroke(g.w / 2, g.h * 0.15, [[0, 0, 0], [20, dx, 0], [32, dx, 0]]); await g.frames(70); };
const ends = async (g, to) => { for (let k = 0; k < 6; k++) await drag(g, to === 'left' ? g.w * 0.8 : -g.w * 0.8); };
const box = (u, off, k) => ({ x: (u.x - u.w / 2 - off) * k, y: (u.y - u.h / 2) * k, w: u.w * k, h: u.h * k });
const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const SAVE_LV = { lessonDone: true, last: 2, roadSeen: [], nights: { 1: { best: 9, seals: { fire: 'sword', earth: 'earth' } }, 2: { best: 9, seals: { fire: 'blood' } }, 3: { best: 9, seals: { void: 'light' } }, 4: { best: 9, seals: { void: 'light' } } } };
const ALL = { ...SAVE_LV, dawnSeen: true, roadSeen: [2, 3, 4], crestSeen: true, dawn4Seen: true };

export default async function (t) {
  // 1: the designer's save
  let g = await open(t, { save: { lessonDone: true, last: 1, nights: { 1: { best: 9, seals: { fire: 'sword', earth: 'earth' } } } } });
  const raw0 = await g.ev(() => localStorage.getItem('game:ronin'));
  t.eq('seals held on night 1, dawn not watched: every scroll tied', (await M(g)).list.filter((m) => m.got).length, 0);
  t.eq('no line before a tap', (await M(g)).tied, null);
  await g.tap(...(await toPx(g, scr(0, 0)))); await g.frames(20);
  let m = await M(g);
  t.ok('a tap on the first stop\'s scroll shakes it', m.list[0].shake != null, JSON.stringify(m.list[0]));
  t.eq('and writes its line', m.tied && m.tied.text, LINE.twenty);
  t.ok('it is not the memory playing, and no night starts', !m.play && (await g.ev(() => window.__engine.sceneName)) === 'journey' && !(await R(g)).walk);
  await g.frames(90); t.ok('the line is still there at about 2 s', !!(await M(g)).tied);
  await g.frames(130); t.eq('and gone after its time', (await M(g)).tied, null);
  t.eq('the save is unchanged by all of it', await g.ev(() => localStorage.getItem('game:ronin')), raw0);
  t.eq('no console errors', g.errors(), []);
  await g.close();

  // 2: each of the six tied writes its own line; one at a time; a tap elsewhere clears; a tap on a moon still walks; a drag clears; leaving clears
  g = await open(t, { save: SAVE_LV });
  for (let i = 0; i < 4; i++) for (let j = 0; j < KEPT[i].length; j++) {
    const key = KEPT[i][j]; await g.ev(([x]) => { const J = window.__engine.game.scenes.journey, k = window.__engine.h / 402; J.off = Math.max(0, Math.min(J.road().max, x - window.__engine.w / k * 0.4)); }, [scr(i, j)[0]]); await g.frames(3);
    await g.tap(...(await toPx(g, scr(i, j)))); await g.frames(3); m = await M(g);
    t.eq(`${key}, tied: its own line`, m.tied && m.tied.text, LINE[key]);
  }
  const first = scr(3, 2); await g.ev(([x]) => { const J = window.__engine.game.scenes.journey, k = window.__engine.h / 402; J.off = Math.max(0, Math.min(J.road().max, x - window.__engine.w / k * 0.4)); }, [first[0]]); await g.frames(3);
  await g.tap(...(await toPx(g, scr(3, 1)))); await g.frames(3); t.eq('another tied scroll replaces it', (await M(g)).tied.key, 'crest');
  await g.tap(g.w / 2, g.h * 0.08); await g.frames(3); t.eq('a tap anywhere else clears it', (await M(g)).tied, null);
  await g.tap(...(await toPx(g, scr(3, 1)))); await g.frames(3); t.ok('written again', !!(await M(g)).tied);
  await drag(g, g.w * 0.3); t.eq('a drag clears it', (await M(g)).tied, null);
  await g.ev(() => { window.__engine.game.scenes.journey.off = 0; }); await g.frames(3);
  await g.tap(...(await toPx(g, scr(0, 0)))); await g.frames(3); t.ok('a line shows by stop 1\'s scroll', !!(await M(g)).tied);
  await g.tap(...(await toPx(g, [AT[1][0], AT[1][1] - 98]))); await g.frames(3);
  t.ok('a tap on a moon while it shows still does what it did (he is at that stop: its painting begins)', !!(await R(g)).show && (await M(g)).tied === null, JSON.stringify(await R(g)));
  await g.ev(() => window.__engine.setScene('journey')); await g.frames(3);
  await g.ev(() => { window.__engine.game.scenes.journey.off = 0; }); await g.frames(3);
  await g.tap(...(await toPx(g, scr(0, 0)))); await g.frames(3); t.ok('shown again', !!(await M(g)).tied);
  await g.ev(() => window.__engine.setScene('menu')); await g.frames(5); await g.ev(() => window.__engine.setScene('journey')); await g.frames(5);
  t.eq('leaving the road clears it', (await M(g)).tied, null);
  t.eq('no console errors', g.errors(), []);
  await g.close();

  // 3: earned: no line, it plays
  g = await open(t, { save: ALL });
  await g.ev(() => { window.__engine.game.scenes.journey.off = 0; }); await g.frames(3);
  await g.tap(...(await toPx(g, scr(0, 0)))); await g.frames(5); m = await M(g);
  t.ok('an earned scroll writes no line and plays', m.tied === null && m.play && m.play.key === 'twenty', JSON.stringify(m.play && m.play.key));
  await g.close();

  // 4: the line clears everything, at both sizes, at either end and where each scroll first comes in from either side
  for (const [w, h] of [[844, 390], [667, 375]]) {
    g = await open(t, { w, h, save: SAVE_LV }); const k = h / 402;
    const stops = AT.map(([x, y]) => ({ moon: [x, y - 98], seals: null }));
    for (const view of ['left end', 'right end', 'from the left', 'from the right']) {
      for (let i = 0; i < 4; i++) for (let j = 0; j < KEPT[i].length; j++) {
        const [sx, sy] = scr(i, j), tag = `${w}x${h}, ${view}, ${KEPT[i][j]}`;
        if (view === 'left end') await ends(g, 'left'); else if (view === 'right end') await ends(g, 'right');
        else { await ends(g, view === 'from the left' ? 'right' : 'left'); for (let n = 0; n < 12; n++) { const px = (sx - (await R(g)).off) * k; if (px > 40 && px < w - 40) break; await drag(g, (view === 'from the left' ? 1 : -1) * w * 0.25); } }
        const px = await toPx(g, [sx, sy]); if (px[0] < 24 || px[0] > w - 24) continue;
        await g.tap(...px); await g.frames(3); m = await M(g); const u = m.tied, off = (await R(g)).off; if (!u) { t.ok(`${tag}: a line`, false); continue; }
        const b = box(u, off, k), pad = 2, bad = [];
        const obs = [];
        for (const [mi, [x, y]] of AT.entries()) { obs.push(['moon' + mi, { x: (x - 31 - off) * k, y: (y - 98 - 31) * k, w: 62 * k, h: 62 * k }]); obs.push(['name' + mi, { x: (x - 22 - off) * k, y: (y - 52 - 7) * k, w: 44 * k, h: 14 * k }]); obs.push(['seals' + mi, await g.ev(([i]) => window.__engine.game.scenes.journey.sealsRect(i, window.__engine), [mi])]); }
        for (let a = 0; a < 4; a++) for (let c = 0; c < KEPT[a].length; c++) { const [ox, oy] = scr(a, c); obs.push([`scroll ${KEPT[a][c]}`, { x: (ox - 17 - off) * k, y: (oy - 17) * k, w: 34 * k, h: 34 * k }]); }
        obs.push(['back', { x: 10, y: 6, w: 52, h: 44 }], ['lesson', { x: w - 102, y: 6, w: 92, h: 44 }]);
        for (const [n, o] of obs) if (o && hit({ x: b.x + pad, y: b.y + pad, w: b.w - 2 * pad, h: b.h - 2 * pad }, o)) bad.push(n);
        t.ok(`${tag}: the line's box is on the screen and covers nothing`, b.x >= 0 && b.y >= 0 && b.x + b.w <= w && b.y + b.h <= h && !bad.length, JSON.stringify({ b, bad }));
      }
    }
    t.eq(`${w}x${h}: no console errors`, g.errors(), []);
    await g.close();
  }
}
