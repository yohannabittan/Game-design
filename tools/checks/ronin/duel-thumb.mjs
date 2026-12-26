// Verifier, v58 (prd-v0.30), acceptance 3, 4, 8 and the brief's points 4 and 6: the rule as a thumb meets it. Every lesson passed (the save),
// so his first string is stage 1's first (chop, chop). v0.35 (builder): his guard set to one mark directly before each parry here, so it breaks him (open). Parries: a careful one (short, across the far part of his pole) and a plain swipe
// (across the pole's middle, 70 and 140 stage units long); then nothing, his hand, his pole. Then a sloppy thumb: a stroke started on his body
// in his wind-up, a cancelled touch mid-parry, a second finger, AGAIN tapped twice, hearts after a loss. Set up directly: the save and the
// duel entered by setScene as the road's tap would. Every stroke and tap is a real pointer event.
import { enterDuel, D, FRESH4, ALLSEEN, safeParry, across, inAt, sweep, scr } from './_duel-player-kit.mjs';
const SAVE = { ...FRESH4, data: { ...FRESH4.data, duelSeen: ALLSEEN } };
const mid = (s) => [(s[0] + s[2]) / 2, (s[1] + s[3]) / 2];
const window_ = (g) => g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d.win && d.toBlow < (d.lead + d.hitT) * 0.5; }, 900);
const shut = (g) => g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return !(d.open > 0) && d.ph !== 'open' && d.ph !== 'leap'; }, 300); // v0.35 (builder): the break and his cross (was 'knock')

export default async function (t) {
  const g = await t.boot({ lean: true, slug: 'ronin', w: 844, h: 390, raw: SAVE }); await g.frames(20);
  const out = [];
  for (const [what, then] of [['careful', null], ['swipe70', null], ['swipe140', null], ['careful', 'hand'], ['careful', 'pole']]) {
    await enterDuel(g); await g.ev(() => window.__engine.game.scenes.play.geo.duelSet({ guard: 1 })); await window_(g); // v0.35 (builder): one mark of his guard left (set directly), so this parry breaks him
    let d = await D(g); const c = mid(d.body);
    const [a, b] = what === 'careful' ? safeParry(d) : across(d.pole, c, what === 'swipe70' ? 70 : 140);
    await sweep(g, a, b, what === 'swipe140' ? 4 : 3);
    d = await D(g); const after = [d.white, d.red, d.open > 0];
    if (then) { d = await D(g); const [p, q] = then === 'hand' ? inAt(d.hand, c, 60, 8) : across(d.pole, c, 50); await sweep(g, p, q, 3); }
    await shut(g); d = await D(g);
    out.push({ what, then, afterParry: after, end: [d.white, d.red], log: d.log.slice(-2) });
  }
  t.eq('careful parry alone: open, neither bar moves', [out[0].afterParry, out[0].end], [[0, 0, true], [0, 0]]);
  t.ok('a plain swipe across the middle of his pole (70 long) parries and moves neither bar', out[1].end[0] === 0, JSON.stringify(out[1]));
  t.ok('a long swipe across the middle of his pole (140 long) parries and moves neither bar', out[2].end[0] === 0, JSON.stringify(out[2]));
  t.eq('parry, then his hand: white 2', out[3].end, [2, 0]);
  t.eq('parry, then his pole: white 1', out[4].end, [1, 0]);
  // a stroke begun on his body while he winds up: nothing, no exposure
  await enterDuel(g); await g.until(() => window.__engine.game.scenes.play.geo.duel().ph === 'swing', 600); // v0.35 (builder): his swing (was 'wind')
  let d = await D(g); const c = mid(d.body);
  await sweep(g, c, [c[0] + 60, c[1] + 40], 3); d = await D(g);
  t.eq('a stroke begun on his body in his wind-up: no exposure, nothing counted', [d.exp > 0, d.white, d.red, d.n.bounce], [false, 0, 0, 0]);
  // a cancelled touch in the middle of a parry, then the next touch: nothing stuck, he goes on
  await window_(g); d = await D(g);
  const [a, b] = safeParry(d), A = await scr(g, a), B = await scr(g, b);
  await g.down(A.x, A.y, 7); await g.frames(1); await g.move((A.x + B.x) / 2, (A.y + B.y) / 2, 7); await g.frames(1);
  await g.ev(([x, y]) => { const c = document.querySelector('canvas'); c.dispatchEvent(new PointerEvent('pointercancel', { pointerId: 7, pointerType: 'touch', clientX: x, clientY: y, bubbles: true })); }, [B.x, B.y]);
  await g.frames(60);
  const go = await g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d.ph === 'swing' || d.over; }, 600);
  t.ok('a cancelled touch mid-parry: he goes on with his string', go);
  // a second finger down during a parry stroke: the first stroke still parries
  await g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d.win && d.toBlow < (d.lead + d.hitT) * 0.5; }, 900); d = await D(g);
  const n0 = d.n.parries; { const [a, b] = safeParry(d), A = await scr(g, a), B = await scr(g, b);
    await g.down(A.x, A.y, 7); await g.down(60, 300, 8); for (let i = 1; i <= 3; i++) { await g.frames(1); await g.move(A.x + (B.x - A.x) * i / 3, A.y + (B.y - A.y) * i / 3, 7); } await g.frames(1); await g.up(B.x, B.y, 7); await g.up(60, 300, 8); await g.frames(2); }
  d = await D(g); t.eq('a second finger down mid-parry: the first stroke still parries', d.n.parries, n0 + 1);
  // lose: hearts never under 0; strokes on the card do nothing; AGAIN tapped twice: one new try
  await g.until(() => !!window.__engine.game.scenes.play.geo.duel().over, 60 * 60);
  d = await D(g); t.eq('lost by not parrying: hearts 0, not under', [d.over, d.lives], ['lost', 0]);
  for (let i = 0; i < 6; i++) { await sweep(g, [500, 150], [700, 260], 3); await g.frames(10); }
  const tries0 = (await g.ev(() => window.__engine.save.get('duels')))['4'].tries;
  await g.until(() => window.__engine.game.scenes.play.geo.duel().ready, 400);
  const R = await g.ev(() => window.__engine.game.scenes.play.againRect(window.__engine));
  const t0 = await g.ev(() => performance.now());
  await g.tapRect(R); await g.tapRect(R); await g.frames(2);
  d = await D(g); const tries1 = (await g.ev(() => window.__engine.save.get('duels')))['4'].tries;
  t.eq('AGAIN tapped twice: one new try, three hearts, empty bars, not over', [tries1 - tries0, d.lives, d.white, d.red, d.over], [1, 3, 0, 0, null]);
  t.ok('AGAIN starts the duel within a second (fake clock)', (await g.ev(() => performance.now())) - t0 < 1000);
  console.log('VERIFY thumb ' + JSON.stringify(out));
}
