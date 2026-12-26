// Verifier v67 (prd-v0.38, acceptance 7, 10a and "nowhere else"): the duel's taps and keys, the lessons and the other screens with no second
// button, and the corner at three sizes and with a notch's inset. Set up by hand (said at each use): the save, the scene opened, the duel's
// lessons marked seen and the shuriken filled (geo.duelSet), the second button's fillings, an inset on the engine (E._safe).
import { startNight } from './_road.mjs';
import { night, p2, rect2, shuR, tap, tapP2, key, fill, SIZES, still } from './_p2-kit.mjs';

const SEEN = ['parry', 'white', 'plate', 'body', 'tap', 'knifecut', 'sweep', 'thrust', 'feint', 'knife', 'knife2', 'cross', 'leap', 'guard'];
const dd = (g) => g.ev(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d && { ph: d.ph, focus: d.focus, slow: d.slow, open: d.open }; });
export default async function (t) {
  // the duel: where the second button would be, the shuriken not full, E, then Space when full
  {
    const g = await t.boot({ lean: true, slug: 'ronin', w: 874, h: 402 });
    await g.ev(() => { const E = window.__engine; E.save.set('lessonDone', true); E.setScene('play', { duel: true }); return 1; });
    await g.frames(10);
    await g.ev((s) => { window.__engine.game.scenes.play.geo.duelSet({ seen: s, focus: 0.5, inv: 99 }); return 1; }, SEEN);
    await g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d && ['idle', 'recover', 'wind'].includes(d.ph) && !d.word; }, 1200);
    const r = await rect2(g), sh = await shuR(g);
    await tap(g, sh.x + sh.w / 2, sh.y + sh.h / 2); await g.frames(2); const a = await dd(g);
    await g.ev(() => { window.__engine.game.scenes.play.geo.duelSet({ focus: 1 }); return 1; });
    await tap(g, r.x + r.w / 2, r.y + r.h / 2); await key(g, 'e'); await g.frames(2); const b = await dd(g);
    const q = await p2(g);
    t.ok('the duel: the shuriken half full, a tap on it starts nothing', a.focus === 0.5 && !a.slow && a.ph !== 'open', JSON.stringify(a));
    t.ok('the duel, shuriken full: a tap where the second button would be, and E, start nothing; no second button', b.focus === 1 && !b.slow && b.ph !== 'open' && !q.shown, JSON.stringify({ b, q }));
    await key(g, ' '); await g.frames(24); const c = await dd(g);
    t.ok('the duel: Space with the shuriken full slows time and breaks his guard', c.focus === 0 && c.ph === 'open', JSON.stringify(c));
    t.eq('no console errors (duel)', g.errors(), []); await g.close();
  }
  // the duel's lessons (none seen): taps there and E change nothing of the second button, and nothing errs
  {
    const g = await t.boot({ lean: true, slug: 'ronin', w: 667, h: 375 });
    await g.ev(() => { const E = window.__engine; E.save.set('lessonDone', true); E.setScene('play', { duel: true }); return 1; });
    await g.frames(60);
    const r = await rect2(g); await tap(g, r.x + r.w / 2, r.y + r.h / 2); await key(g, 'e'); await g.frames(30);
    const q = await p2(g);
    t.ok('the duel\'s lessons: no second button, nothing used', !q.shown && q.n.stz === 0 && q.n.cor === 0, JSON.stringify(q));
    t.eq('no console errors (the duel\'s lessons)', g.errors(), []); await g.close();
  }
  // the first run's lesson (a fresh save): no second button whatever is done there
  {
    const g = await t.boot({ lean: true, slug: 'ronin', w: 844, h: 390 });
    await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600);
    await g.tap(422, 195); await g.frames(40); await startNight(g, 1);
    const L = await g.until(() => !!window.__engine.game.scenes.play.geo.lesson(), 1800); await g.frames(60);
    const r = await rect2(g);
    for (let i = 0; i < 3; i++) { await tap(g, r.x + r.w / 2, r.y + r.h / 2); await key(g, 'e'); await g.frames(40); }
    const q = await p2(g);
    await still(g, 'verify-lesson-corner.jpg');
    t.ok('the first run\'s lesson: no second button, a tap where it would be and E do nothing to it', L && !(q && q.shown) && (!q || q.n.stz + q.n.cor === 0), JSON.stringify({ L, q }));
    t.eq('no console errors (lesson)', g.errors(), []); await g.close();
  }
  // the title, the road and the smith: E and a tap where the button would be do nothing and err nothing
  {
    const g = await t.boot({ lean: true, slug: 'ronin', w: 874, h: 402, save: { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4], linesSeen: [1, 2, 3, 4], crestSeen: true, dawn4Seen: true, last: 3, nights: { 1: { best: 9, seals: {} }, 2: { best: 9, seals: {} }, 3: { best: 9, seals: {} } } } });
    await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600);
    const out = [];
    for (const sc of ['menu', 'journey', 'smith']) {
      if (sc !== 'menu') { await g.ev((sc) => { window.__engine.setScene(sc); return 1; }, sc); await g.frames(90); }
      await key(g, 'e'); if (sc !== 'menu') await tap(g, 118, 76); await g.frames(20);
      out.push([sc, await g.ev(() => window.__engine.sceneName)]);
    }
    t.ok('the title, the road and the smith: E and a tap at the second button\'s place leave each where it was', out.every(([a, b]) => a === b), JSON.stringify(out));
    t.eq('no console errors (other screens)', g.errors(), []); await g.close();
  }
  // the corner at three sizes, and at 874x402 with a notch's inset on the left: both buttons, the hearts and the pause apart
  for (const [w, h, safe] of [...SIZES.map(([w, h]) => [w, h, null]), [874, 402, { left: 47, right: 47, top: 0, bottom: 21 }]]) {
    const g = await night(t, 4, { w, h, safe });
    await fill(g, 'blood', 1); await g.S(() => { S.p2.mercy = { f: 1 }; S.focus = 1; S.lives = 3; return 1; }); await g.frames(3);
    const L = await g.S(() => { const v = P.view, hud = v.hud; return { a: geo.shu(), b: geo.p2Rect(), safe: E.safe, W: E.w, H: E.h, pause: geo.pauseRect(E) }; });
    const { a, b } = L, sep = (p, q) => p.x + p.w <= q.x || q.x + q.w <= p.x || p.y + p.h <= q.y || q.y + q.h <= p.y;
    const tag = `${w}x${h}${safe ? ' with a 47 px inset' : ''}`;
    t.ok(`${tag}: each button at least 64 x 64, apart, inside the safe area, clear of the pause button`, a.w >= 64 && a.h >= 64 && b.w >= 64 && b.h >= 64 && sep(a, b) && a.x >= L.safe.left && b.x + b.w <= L.W - L.safe.right && sep(b, L.pause), JSON.stringify(L));
    const n0 = (await p2(g)).n; await tapP2(g); await g.frames(2); const n1 = (await p2(g)).n;
    t.ok(`${tag}: a tap in the middle of the drawn icon uses it`, n1.cor === n0.cor + 1, JSON.stringify({ n0, n1 }));
    await g.S(() => { S.p2.blood.f = 1; return 1; }); await g.frames(3);
    await still(g, `verify-corner-${w}x${h}${safe ? '-inset' : ''}.jpg`);
    t.eq(`${tag}: no console errors (layout)`, g.errors(), []); await g.close();
  }
}
