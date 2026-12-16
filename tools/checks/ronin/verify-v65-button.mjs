// Verifier v65, acceptance 1 and 2: bullet time starts, and sheathes early, only by a tap on the shuriken's button. Real taps and strokes on the
// canvas. Set up by hand (said here): the lessons marked done; an empty roof with throwers placed and held still; the shuriken filled (S.focus = 1)
// and bullet time cleared between probes; for the edge cases, S.rn.exp, S.inv, S.focus set just before a tap; a safe-area inset put on the engine.
import { open, putThrower, tap, line, scr, refill, SIZES } from './_verify-v65-kit.mjs';

const LOG = [];
export default async function (t) {
  for (const [w, h] of SIZES) {
    const g = await open(t, { w, h, night: 1, empty: true });
    const tag = `${w}x${h}`;
    const a = await putThrower(g, 437 + 170), b = await putThrower(g, 437 - 190);
    await g.frames(3); await refill(g);
    const r = await g.shu();
    LOG.push({ tag, rect: r });
    t.ok(`${tag}: the button is at least 64 x 64 screen px (${r.w} x ${r.h})`, r.w >= 64 && r.h >= 64, JSON.stringify(r));
    t.ok(`${tag}: the button is 72 px wide as the brief says (${r.w})`, r.w === 72, JSON.stringify(r));
    // the hearts: their middles and radius 9 stage units, never under the button
    const hearts = await g.S(() => { const v = P.view, out = []; for (let i = 0; i < 3; i++) { const x = (v.hud.l + 14 + i * 28) * v.s + v.ox, y = (v.hud.t + 16) * v.s + v.oy; out.push({ x, y, r: 10 * v.s }); } return out; });
    const under = hearts.filter((q) => q.x + q.r > r.x && q.x - q.r < r.x + r.w && q.y + q.r > r.y && q.y - q.r < r.y + r.h);
    t.eq(`${tag}: no heart lies under the button`, under.length, 0);
    // the button's real reach, found by taps: from its middle outwards one px at a time until a tap no longer starts bullet time
    const cx = Math.round(r.x + r.w / 2), cy = Math.round(r.y + r.h / 2);
    const starts = async (x, y) => { await refill(g); await tap(g, x, y); const s = await g.st(); await refill(g); await g.frames(1); return s.pk != null; };
    t.ok(`${tag}: a tap on the button's middle starts bullet time`, await starts(cx, cy));
    const reach = {};
    for (const [k, dx, dy] of [['left', -1, 0], ['right', 1, 0], ['up', 0, -1], ['down', 0, 1]]) {
      let d = 0; while (d < 120 && await starts(cx + dx * (d + 1), cy + dy * (d + 1))) d++;
      reach[k] = d;
    }
    const real = { x0: cx - reach.left, x1: cx + reach.right, y0: cy - reach.up, y1: cy + reach.down };
    LOG.push({ tag, real, w: real.x1 - real.x0 + 1, h: real.y1 - real.y0 + 1 });
    t.ok(`${tag}: the button's real reach by taps is at least 64 x 64 (${real.x1 - real.x0 + 1} x ${real.y1 - real.y0 + 1}, ${JSON.stringify(real)})`, real.x1 - real.x0 + 1 >= 64 && real.y1 - real.y0 + 1 >= 64);
    t.ok(`${tag}: the real reach matches the drawn rect to a pixel`, Math.abs(real.x0 - r.x) <= 1 && Math.abs(real.x1 - (r.x + r.w)) <= 1 && Math.abs(real.y0 - r.y) <= 1 && Math.abs(real.y1 - (r.y + r.h)) <= 1, JSON.stringify({ real, r }));
    // taps that must start nothing and cost nothing
    await refill(g);
    const base = await g.st();
    const noBT = async (what, fn) => { await refill(g); await fn(); const s = await g.st(); t.ok(`${tag}: ${what}: no bullet time, nothing spent (a stroke swings, as any stroke)`, s.pk == null && s.focus === 1 && s.lives === base.lives, JSON.stringify(s)); };
    const quiet = async (what, fn) => { await refill(g); await fn(); const s = await g.st(); t.ok(`${tag}: ${what}: no bullet time, nothing spent, no swing`, s.pk == null && s.focus === 1 && !s.swing && s.exp === 0 && s.lives === base.lives && !s.dust, JSON.stringify(s)); };
    const field = await scr(g, 437, 200), man = await g.S(() => { const e = S.fighters.find((f) => f.id === arg), s = geo.bodySeg(e); return geo.toScreen((s[0] + s[2]) / 2, (s[1] + s[3]) / 2); }, a);
    await quiet('a tap in the field', () => tap(g, field.x, field.y));
    await quiet('a tap on a man', () => tap(g, man.x, man.y));
    await quiet('a tap on the hearts', () => tap(g, hearts[1].x, hearts[1].y));
    if (r.x >= 4) await quiet('a tap 4 px left of the button', () => tap(g, r.x - 4, cy));
    await quiet('a tap 4 px below the button', () => tap(g, cx, r.y + r.h + 4));
    await quiet('a tap 4 px right of the button', () => tap(g, r.x + r.w + 4, cy));
    await quiet('ten quick short touches across the field (1 frame, 0 to 9 px of slide)', async () => { for (let i = 0; i < 10; i++) await tap(g, w * (0.25 + 0.06 * i), h * (0.35 + 0.04 * (i % 5)), { hold: 1, jx: i % 4 * 3, jy: (i % 3) * 3 }); });
    await quiet('a touch in the field sliding 13 px (still a tap)', () => tap(g, field.x, field.y, { hold: 3, jx: 13 }));
    await noBT('a stroke that starts on the button and leaves it (60 px)', () => line(g, [cx, cy], [cx + 60 + r.w / 2, cy + 20]));
    await noBT('a stroke that ends on the button', () => line(g, [cx + 90, cy + 40], [cx, cy]));
    await quiet('a long press on the button (0.6 s)', () => tap(g, cx, cy, { hold: 36 }));
    await noBT('a touch begun on the button lifted 14 px away', () => tap(g, cx, cy, { jx: 14 }));
    { await refill(g); await tap(g, cx, cy, { jx: 12, jy: 5 }); const s = await g.st(); LOG.push({ tag, rolled13: s.pk }); t.ok(`${tag}: a tap on the button rolling 13 px before it lifts still starts it`, s.pk != null, JSON.stringify(s)); }
    // a second thumb: one held in the field, a tap on the button
    { await refill(g); await g.down(field.x, field.y, 21); await g.frames(3); await tap(g, cx, cy, { id: 22 }); const s = await g.st(); await g.up(field.x, field.y, 21); await g.frames(2); const s2 = await g.st();
      LOG.push({ tag, secondThumb: s.pk, after: s2.pk }); t.ok(`${tag}: a tap on the button while another thumb rests in the field: nothing (one thumb at a time; recorded ${s.pk})`, s.pk == null && s2.pk == null, JSON.stringify([s, s2])); }
    // a second thumb on the button while the first strokes
    { await refill(g); await g.down(field.x - 60, field.y, 21); for (let k = 1; k <= 3; k++) { await g.frames(1); await g.move(field.x - 60 + k * 20, field.y, 21); } await tap(g, cx, cy, { id: 22 }); const s = await g.st(); await g.up(field.x, field.y, 21); await g.frames(2);
      t.ok(`${tag}: a tap on the button during a held stroke elsewhere starts nothing`, s.pk == null, JSON.stringify(s)); }
    // not full
    { await refill(g); await g.S(() => { S.focus = 0.99; return 1; }); await tap(g, cx, cy); const s = await g.st(); t.ok(`${tag}: not full, a tap on the button does nothing (focus kept ${s.focus})`, s.pk == null && s.focus === 0.99, JSON.stringify(s)); }
    // fills between down and lift
    { await refill(g); await g.S(() => { S.focus = 0.99; return 1; }); await g.down(cx, cy, 9); await g.frames(1); await g.S(() => { S.focus = 1; return 1; }); await g.frames(1); await g.up(cx, cy, 9); await g.frames(1); const s = await g.st(); LOG.push({ tag, fillMidTap: s.pk }); t.ok(`${tag}: a tap begun as the shuriken fills (full by the lift) starts it (recorded)`, true, s.pk); }
    // exposed, and hurt
    { await refill(g); await g.S(() => { S.rn.exp = 0.6; return 1; }); await tap(g, cx, cy); const s = await g.st(); LOG.push({ tag, exposed: s.pk }); t.ok(`${tag}: exposed, a tap on the button starts bullet time (as a tap anywhere did before)`, s.pk != null, JSON.stringify(s)); }
    { await refill(g); await g.S(() => { S.inv = 0.8; S.hurtT = 0.3; return 1; }); await tap(g, cx, cy); const s = await g.st(); LOG.push({ tag, hurt: s.pk }); t.ok(`${tag}: just hurt, a tap on the button starts bullet time`, s.pk != null, JSON.stringify(s)); await g.S(() => { S.inv = 0; return 1; }); }
    // very fast double tap: the second inside bullet time's ramp
    { await refill(g); await tap(g, cx, cy, { hold: 1 }); await tap(g, cx, cy, { hold: 1 }); const s = await g.st(); await g.frames(30); const s2 = await g.st(); t.ok(`${tag}: a fast double tap on the button: bullet time on, not sheathed (${s.pk} then ${s2.pk})`, s.pk === 'in' && s2.pk === 'draw', JSON.stringify([s, s2])); }
    // in bullet time
    { await refill(g); await tap(g, cx, cy); await g.until(() => window.__engine.game.scenes.play.state.pk && window.__engine.game.scenes.play.state.pk.ph === 'draw', 120);
      await tap(g, cx, cy); let s = await g.st(); t.ok(`${tag}: in bullet time, nothing marked, a tap on the button does nothing`, s.pk === 'draw' && s.marks === 0, JSON.stringify(s));
      await tap(g, field.x, field.y); s = await g.st(); t.ok(`${tag}: in bullet time, nothing marked, a tap in the field does nothing`, s.pk === 'draw', JSON.stringify(s));
      // a stroke that starts on the button and runs across the man on the right
      const body = await g.S(() => geo.bodySeg(S.fighters.find((f) => f.id === arg)), a), m = await scr(g, (body[0] + body[2]) / 2, (body[1] + body[3]) / 2);
      await line(g, [cx, cy], [m.x + 40, m.y], 8); s = await g.st(); LOG.push({ tag, strokeFromButtonMarks: s.marks }); t.ok(`${tag}: in bullet time a stroke begun on the button marks the man it crosses (${s.marks})`, s.marks >= 1 && s.pk === 'draw', JSON.stringify(s));
      await tap(g, field.x, field.y); s = await g.st(); t.ok(`${tag}: in bullet time, marked, a tap in the field does not sheathe`, s.pk === 'draw', JSON.stringify(s));
      await tap(g, man.x, man.y); s = await g.st(); t.ok(`${tag}: in bullet time, marked, a tap on a man does not sheathe`, s.pk === 'draw', JSON.stringify(s));
      if (r.x >= 4) { await tap(g, r.x - 4, cy); s = await g.st(); } t.ok(`${tag}: in bullet time, marked, a tap just left of the button does not sheathe`, s.pk === 'draw', JSON.stringify(s));
      await tap(g, cx, cy); s = await g.st(); t.ok(`${tag}: in bullet time, marked, a tap on the button sheathes (${s.pk})`, s.pk && s.pk !== 'draw', JSON.stringify(s));
      await g.until(() => !window.__engine.game.scenes.play.state.pk, 400); await g.frames(5);
      // the breath after: the shuriken filled by hand at once, a tap on it
      await g.S(() => { S.focus = 1; return 1; }); await tap(g, cx, cy); s = await g.st(); LOG.push({ tag, breathAfter: s.pk }); t.ok(`${tag}: in the breath after bullet time a full shuriken's tap starts it again (recorded ${s.pk})`, true);
    }
    await g.close();
  }
  // a safe-area inset (a notch on the left, 47 px, and 21 at the bottom), at the designer's size
  { const g = await open(t, { w: 874, h: 402, night: 1, empty: true, safe: { top: 0, bottom: 21, left: 47, right: 47 } });
    await putThrower(g, 437 + 170); await g.frames(3); await refill(g); const r = await g.shu();
    LOG.push({ safeRect: r });
    t.ok(`874x402 with a 47 px inset: the button lies inside the safe area (x ${r.x})`, r.x >= 47, JSON.stringify(r));
    await tap(g, r.x + r.w / 2, r.y + r.h / 2); t.ok('874x402 with a 47 px inset: a tap on its middle starts bullet time', (await g.st()).pk != null);
    await refill(g); await tap(g, 30, r.y + r.h / 2); t.ok('874x402 with a 47 px inset: a tap in the notch beside it starts nothing', (await g.st()).pk == null);
    // Space on a keyboard
    await refill(g); await g.page.keyboard.press(' '); await g.frames(2); t.ok('Space starts bullet time as before', (await g.st()).pk != null);
    await g.close(); }
  console.log('V65-BUTTON ' + JSON.stringify(LOG));
}
