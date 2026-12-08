// v51 verifier (prd-v0.17, the pause on a tap): sloppy taps on the II button with real pointer events, at 844x390, 667x375 and a desktop
// 1272x837 (a mouse is the same pointer events: one id, press, release). Drift inside the button; a thumb that lands on the button's edge and
// rolls a few px off it (the shuriken full: does that spend it on bullet time?); a one-frame tap; two fast taps (pause, then the first row);
// a press just under and just over the tap's time; Space while paused; a tap on the button in bullet time with men marked; a thrower on the
// eave beside the button: strokes at him that start on, end on, or pass the button all cut him; his drawn figure against the button.
import { open, geo } from './_verify-v51-kit.mjs';
import { put } from './_kit.mjs';

const SIZES = [[844, 390], [667, 375], [1272, 837]];
const st = (g) => geo(g, () => ({ p: geo.paused(), pk: !!S.pk, ph: S.pk && S.pk.ph, focus: S.focus, kills: S.kills, down: S.down, marks: S.pk ? S.pk.marks.length : 0 }));
const fresh = async (g, focus = 1) => { await geo(g, () => { S.pause = null; S.pk = null; S.fighters = []; S.shots = []; S.focus = arg; S.down = false; S.pid = null; return 1; }, focus); await put(g, { kit: 'slash', dx: 200 }); await g.frames(2); };
async function tapAt(g, x0, y0, x1, y1, hold = 2, id = 9) { await g.down(x0, y0, id); for (let i = 1; i <= hold; i++) { await g.frames(1); await g.move(x0 + (x1 - x0) * i / hold, y0 + (y1 - y0) * i / hold, id); } await g.up(x1, y1, id); await g.frames(2); }

export default async function (t) {
  for (const [w, h] of SIZES) {
    const g = await open(t, { w, h, n: 4, waves: false }); const tag = `${w}x${h}`;
    const r = await geo(g, () => geo.pauseRect(E)), cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    // drift inside the button, 10 px: pauses
    await fresh(g); await tapAt(g, cx - 5, cy - 3, cx + 5, cy + 3, 3);
    let a = await st(g); t.ok(`${tag}: a tap that drifts 10 px inside the button pauses; no bullet time`, a.p && !a.pk && a.focus === 1, JSON.stringify(a));
    // a thumb landing on the button's lower edge and rolling 6 px below it, the shuriken full
    await fresh(g); await tapAt(g, cx, r.y + r.h - 2, cx, r.y + r.h + 4, 3);
    a = await st(g); t.ok(`${tag}: a tap that lands on the button's lower edge and rolls 6 px off it neither starts bullet time nor spends the shuriken`, !a.pk && a.focus === 1, JSON.stringify(a));
    // the same off its left edge
    await fresh(g); await tapAt(g, r.x + 2, cy, r.x - 5, cy, 3);
    a = await st(g); t.ok(`${tag}: a tap that lands on the button's left edge and rolls 7 px off it does not start bullet time`, !a.pk && a.focus === 1, JSON.stringify(a));
    // one frame: down and up between the same two frames
    await fresh(g); await g.down(cx, cy, 11); await g.up(cx, cy, 11); await g.frames(2);
    a = await st(g); t.ok(`${tag}: a one-frame tap (down and up before a frame) pauses`, a.p && !a.pk, JSON.stringify(a));
    // two fast taps: the button, then 4 frames later the first row (resume): resumed, no bullet time, nothing cut, shuriken kept
    await fresh(g); await g.tap(cx, cy); await g.frames(2);
    const row = (await geo(g, () => geo.pauseRows(E)))[0]; await g.tap(row.x + row.w / 2, row.y + row.h / 2); await g.frames(2);
    a = await st(g); t.ok(`${tag}: pause then a quick tap on its first row: resumed, and nothing else (no bullet time, shuriken full)`, !a.p && !a.pk && a.focus === 1 && a.kills === 0, JSON.stringify(a));
    // two fast taps on the button itself: paused after the first, still paused after the second
    await fresh(g); await g.tap(cx, cy); await g.frames(3); await g.tap(cx, cy); await g.frames(2);
    a = await st(g); t.ok(`${tag}: two fast taps on the button: paused (the second does nothing)`, a.p && !a.pk, JSON.stringify(a));
    // a press of 0.33 s pauses; 0.45 s does nothing and is no bullet time
    await fresh(g); await g.down(cx, cy, 12); await g.frames(20); await g.up(cx, cy, 12); await g.frames(2);
    a = await st(g); t.ok(`${tag}: a 0.33 s press on the button pauses`, a.p, JSON.stringify(a));
    await fresh(g); await g.down(cx, cy, 13); await g.frames(27); await g.up(cx, cy, 13); await g.frames(2);
    a = await st(g); t.ok(`${tag}: a 0.45 s press on the button does nothing (no pause, no bullet time)`, !a.p && !a.pk && a.focus === 1, JSON.stringify(a));
    // Space while paused does nothing; after resume it starts bullet time
    await fresh(g); await g.tap(cx, cy); await g.page.keyboard.press('Space'); await g.frames(3);
    a = await st(g); t.ok(`${tag}: Space while paused: still paused, no bullet time`, a.p && !a.pk && a.focus === 1, JSON.stringify(a));
    await g.tap(row.x + row.w / 2, row.y + row.h / 2); await g.frames(2); await g.page.keyboard.press('Space'); await g.frames(3);
    a = await st(g); t.ok(`${tag}: after resume, Space starts bullet time`, !a.p && a.pk, JSON.stringify(a));
    // in bullet time with a man marked: a tap on the button pauses, and does not sheathe (execute)
    await g.frames(40); const m = await geo(g, () => { const e = S.fighters[0], q = geo.marks(e); return q && geo.toScreen(q.chest[0], q.chest[1]); });
    if (m) await g.stroke(m.x - 40, m.y - 40, [[0, 0, 0], [4, 80, 80]], 14); await g.frames(3);
    const b0 = await st(g);
    await g.tap(cx, cy); await g.frames(2);
    a = await st(g); t.ok(`${tag}: in bullet time with a man marked, a tap on the button pauses and does not sheathe`, b0.marks > 0 && a.p && a.pk && a.ph === 'draw' && a.marks === b0.marks, JSON.stringify({ b0, a }));
    // the same, a thumb rolling off the button's edge in bullet time: does it sheathe?
    await geo(g, () => { S.pause = null; return 1; }); await tapAt(g, cx, r.y + r.h - 2, cx, r.y + r.h + 4, 3);
    a = await st(g); t.ok(`${tag}: in bullet time, a tap that lands on the button's edge and rolls off it does not sheathe`, a.pk && a.ph === 'draw', JSON.stringify(a));
    t.eq(`${tag}: no console errors`, g.errors(), []);
    await g.close();
  }
  // a thrower on the guard post's eave, beside the button: strokes from the button through him, from him ending on the button, and past the
  // button across him, each cut him; where his drawn figure is against the button
  for (const [w, h] of SIZES) {
    const g = await open(t, { w, h, n: 4, waves: false }); const tag = `${w}x${h}`, res = [];
    const r = await geo(g, () => geo.pauseRect(E)), cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    for (const how of ['from the button', 'ending on the button', 'a short flick from the button', 'across, passing the button']) {
      await geo(g, () => { S.fighters = []; S.shots = []; S.pause = null; S.kills = 0; window.__b = geo.spawn({ kit: 'throw', s: 1, arr: 'drop', j: 0.5 }); return 1; });
      for (let i = 0; i < 400 && (await geo(g, () => window.__b.state)) !== 'cr'; i++) await g.frames(1);
      await geo(g, () => { window.__b.wt = 1e9; return 1; }); await g.frames(1);
      const B = await geo(g, () => { const e = window.__b, a = geo.toScreen(e.x, e.y - 30); return { x: a.x, y: a.y, mid: geo.toScreen(e.x, e.y - 20), ft: geo.toScreen(e.x, e.y) }; });
      const p = B.mid;
      if (how === 'from the button') await g.stroke(cx, cy, [[0, 0, 0], [5, (p.x - cx) * 1.3, (p.y - cy) * 1.3]]);
      else if (how === 'ending on the button') await g.stroke(p.x - (cx - p.x) * 0.4, p.y - (cy - p.y) * 0.4, [[0, 0, 0], [5, (cx - p.x) * 1.4, (cy - p.y) * 1.4]]);
      else if (how === 'a short flick from the button') { const L = Math.hypot(p.x - cx, p.y - cy), k = Math.min(1, (L + 25) / L); await g.stroke(cx, cy, [[0, 0, 0], [3, (p.x - cx) * k, (p.y - cy) * k]]); }
      else await g.stroke(p.x + 10, cy - 10, [[0, 0, 0], [5, -60, (p.y - cy) * 2 + 20]]);
      await g.frames(3);
      const q = await geo(g, () => ({ dead: !!window.__b.dead, kills: S.kills, p: geo.paused() }));
      res.push({ how, ...q, man: [Math.round(p.x), Math.round(p.y)], dist: Math.round(Math.hypot(p.x - cx, p.y - cy)) });
    }
    console.log(`    ${tag} thrower on the eave vs the button ${JSON.stringify(r)}: ${JSON.stringify(res)}`);
    t.ok(`${tag}: a thrower crouched on the eave beside the button: strokes from the button, ending on it, a short flick off it, and across past it all cut him and none pauses`, res.every((q) => q.dead && !q.p), JSON.stringify(res));
    t.eq(`${tag}: eave: no console errors`, g.errors(), []);
    await g.close();
  }
}
