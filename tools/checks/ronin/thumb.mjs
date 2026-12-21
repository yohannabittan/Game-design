// The thumb as it really plays: a fast flick still shows the ronin's swing on the kill; a cancelled touch (iPhone Safari) is not a release;
// the end card retries only on a fresh tap, never on a stroke; held upright, the night waits behind a "turn your phone" card.
import { run, RX } from './_verify-kit.mjs';

// the ronin's pose every frame, logged from the page's own frame loop
const watch = (g) => g.ev(() => {
  const P = window.__engine.game.scenes.play, log = window.__pose = [];
  const raf = window.requestAnimationFrame;
  const f = () => { const R = P.state && P.state.rn; if (R) log.push({ mode: R.mode, hand: R.hand.slice(), al: R.o ? R.o.al : 0, hs: P.state.hs > 0 }); raf(f); };
  raf(f);
  return 1;
});

export default async function (t) {
  // a flick over in two or three frames: the kill's hit-stop must not hide the swing
  for (const per of [1, 2]) {
    const g = await run(t);
    const id = await g.put('throw', RX + 150, { still: true }); await g.frames(30);
    await watch(g);
    const e = await g.f(id), x = e.body[0], y = (e.body[1] + e.body[3]) / 2;
    await g.cut([[x - 10, y - 55], [x + 10, y + 55]], per);
    await g.frames(20);
    const log = await g.ev(() => window.__pose), f = await g.f(id);
    const swung = log.filter((q) => q.mode === 'swing' || q.mode === 'release');
    const reach = Math.max(...log.map((q) => Math.hypot(q.hand[0] - 17, q.hand[1] + 37)));
    t.ok(`a ${per + 1}-frame flick kills, and the ronin's swing shows`, (!f || f.dead) && swung.length >= 3 && reach > 6, `modes ${[...new Set(log.map((q) => q.mode))]}, hand moved ${reach.toFixed(1)}`);
    t.ok(`a ${per + 1}-frame flick: he is already swinging during the hit-stop`, log.some((q) => q.hs && (q.mode === 'swing' || q.mode === 'release')), JSON.stringify(log.slice(0, 8).map((q) => q.mode + (q.hs ? '*' : ''))));
  }

  // pointercancel mid-stroke: no release (no miss, the chain kept); the next touch closes it and cuts at once
  {
    const g = await run(t);
    await g.S(() => { S.chain = 3; return 1; });
    const a = await g.scr(RX - 200, 120), b = await g.scr(RX - 60, 120);
    await g.down(a.x, a.y); for (let k = 1; k <= 4; k++) { await g.frames(1); await g.move(a.x + (b.x - a.x) * k / 4, a.y); }
    await g.ev(([x, y]) => window.__replay.fire('cancel', x, y, 7), [b.x, b.y]); await g.frames(1);
    let r = await g.S(() => ({ down: S.down, chain: S.chain }));
    t.ok('a cancelled touch is not a release: the stroke is held, the chain kept', r.down && r.chain === 3, JSON.stringify(r));
    await g.frames(30);
    r = await g.S(() => ({ down: S.down, chain: S.chain, pk: S.pk }));
    t.ok('a held stroke closes on its own with no miss', !r.down && r.chain === 3 && !r.pk, JSON.stringify(r));
    // cancelled again, and a new thumb comes straight down on a fighter
    const id = await g.put('throw', RX + 150, { still: true }); await g.frames(1);
    await g.down(a.x, a.y); await g.frames(1); await g.move(b.x, b.y); await g.frames(1);
    await g.ev(([x, y]) => window.__replay.fire('cancel', x, y, 7), [b.x, b.y]); await g.frames(1);
    const e = await g.f(id), y = (e.body[1] + e.body[3]) / 2;
    await g.cut([[e.body[0] - 40, y], [e.body[0] + 40, y]], 2, 8);
    const fe = await g.f(id); t.ok('a new touch after a cancel cuts at once', !fe || fe.dead, JSON.stringify(fe && fe.state));
  }

  // the end card: a stroke never retries, a touch begun before the card was up never retries, a fresh tap does
  {
    const g = await run(t);
    await g.S(() => { S.score = 55; S.clock = 0.05; return 1; }); await g.frames(4);
    t.ok('the clock ends the run', (await g.r()).over, '');
    const p = await g.scr(RX, 200); await g.down(p.x, p.y, 4); await g.frames(40); await g.up(p.x, p.y, 4); await g.frames(1);
    t.ok('a touch begun before the end card was up does not retry', (await g.r()).over, '');
    await g.cut([[RX - 120, 200], [RX + 120, 220]], 3);
    t.ok('a stroke on the end card does not retry', (await g.r()).over, '');
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.now - S.overAt > window.__engine.game.TUNING.over.wait; }, 900); // v0.4 B: once the ending has played
    const ag = await g.ev(() => { const E = window.__engine, P = E.game.scenes.play, r = P.againRect(E), v = P.view; return [(r.x + r.w / 2 - v.ox) / v.s, (r.y + r.h / 2 - v.oy) / v.s]; }); // v0.11: on the dawn's "again"
    await g.press(ag[0], ag[1], 3, 1);
    const r = await g.r();
    t.ok('a tap (3 px wobble) on the end card\'s "again" retries', !r.over && r.score === 0 && r.best === 55, JSON.stringify(r));
  }

  // held upright: a card on the canvas, and the night's clock waits
  {
    const g = await t.boot({ slug: 'ronin', w: 390, h: 844 });
    await g.ev(() => window.__engine.setScene('play')); await g.frames(2);
    const c0 = await g.ev(() => window.__engine.game.scenes.play.state.clock); await g.frames(90);
    const c1 = await g.ev(() => window.__engine.game.scenes.play.state.clock);
    const px = await g.ev(() => { const c = document.querySelector('canvas'), d = c.getContext('2d').getImageData(Math.round(c.width / 2), Math.round(c.height * 0.42), 1, 1).data; return [d[0], d[1], d[2]]; });
    t.ok('held upright, the night waits', c0 === c1, `${c0} -> ${c1}`);
    t.ok('held upright, the turn card is drawn (v0.43: the hanging scroll\'s paper where the red moon was; before, the phone in it)', px[0] > 190 && px[1] > 140 && px[2] < 200, JSON.stringify(px));
  }
}
