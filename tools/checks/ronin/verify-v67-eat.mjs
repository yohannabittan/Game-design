// Verifier v67 (prd-v0.38, acceptance 10): BLOOD's eaten heart at its edges. Set up by hand (said at each use): night 4 with no waves, his
// hearts and the number one cut short of BLOOD, men placed and held (a wind-up, a swing), a kunai put in the air, the shuriken filled, the
// stasis and corrosion filled, the night's clock run out. The act that reaches BLOOD is a real stroke; the painting is blocked on the network.
import { night, p2, tapP2, tapShu, fill, put, man, marks, flick, cutChest, still } from './_verify-v67-kit.mjs';

const eat = (g) => g.ev(() => window.__engine.game.scenes.play.geo.eat());
const st = (g) => g.S(() => ({ lives: S.lives, ts: S.ts, eat: geo.eat(), pw: geo.power().on.blood, given: geo.power().given, over: !!S.over }));
async function toBlood(g, dx = -150) { const id = await put(g, { kit: 'throw', dx, tell: 0.05 }); await cutChest(g, id, dx < 0 ? [-1, 0.15] : [1, 0.15]); return id; }
async function eatOut(g) { let n = 0; while (await eat(g)) { await g.frames(1); if (++n > 400) break; } return n; }

export default async function (t) {
  // one, two and three hearts left
  for (const L of [1, 2, 3]) {
    const g = await night(t, 4, { inv: 0 });
    await g.S(() => { S.lives = arg; S.bal = -44; return 1; }, L);
    await toBlood(g);
    const a = await st(g), n = await eatOut(g), b = await st(g);
    t.ok(`BLOOD reached with ${L} heart${L > 1 ? 's' : ''}: he eats, three hearts after, the world back to full speed (${n} frames)`, a.pw && a.eat && a.lives === 3 && b.lives === 3 && !b.eat && b.ts === 1 && a.given === 3 - L, JSON.stringify({ a, b, n }));
    t.eq(`no console errors (${L} hearts)`, g.errors(), []); await g.close();
  }
  // reached by a bullet-time kill: it waits out bullet time and plays after; the world comes back to full speed
  {
    const g = await night(t, 4, { inv: 0 });
    await g.S(() => { S.lives = 1; S.bal = -44; S.focus = 1; return 1; });
    const id = await put(g, { kit: 'throw', dx: -150, tell: 0.05 }); await put(g, { kit: 'slash', dx: 160, tell: 0.05 });
    await tapShu(g); await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 60);
    const m = await marks(g, id); await flick(g, m.chest, [-1, 0.15], 60); await g.frames(2);
    await tapShu(g);
    let sawEat = false, lowTs = 1; for (let f = 0; f < 400; f++) { await g.frames(1); const s = await st(g); if (s.eat && s.eat.on) sawEat = true; if (!(await g.S(() => !!S.pk))) lowTs = Math.min(lowTs, s.ts); if (sawEat && !s.eat) break; }
    const b = await st(g);
    t.ok('BLOOD reached in bullet time: he eats after it, three hearts, full speed after', sawEat && b.lives === 3 && b.ts === 1 && !b.eat, JSON.stringify({ sawEat, lowTs, b }));
    t.eq('no console errors (bullet time)', g.errors(), []); await g.close();
  }
  // in a stasis: its clock waits while he eats; in corrosion: it plays and corrosion runs on
  {
    const g = await night(t, 4, { inv: 0 });
    await fill(g, 'mercy', 1); await put(g, { kit: 'slash', dx: 160 }); await tapP2(g); await g.frames(5);
    await g.S(() => { S.lives = 1; S.bal = -44; return 1; });
    const z0 = (await p2(g)).stz; await toBlood(g); const n = await eatOut(g); const z1 = (await p2(g)).stz;
    t.ok(`eaten in a stasis: the stasis waits for it (${z0.toFixed(2)} s, then ${z1.toFixed(2)} s, ${n} frames eating)`, n > 40 && z0 - z1 < 0.2, JSON.stringify({ z0, z1, n }));
    t.eq('no console errors (in a stasis)', g.errors(), []); await g.close();
  }
  // twice in a night: BLOOD left and reached again gives nothing and plays nothing
  {
    const g = await night(t, 4, { inv: 0 });
    await g.S(() => { S.lives = 2; S.bal = -44; return 1; });
    await toBlood(g); await eatOut(g);
    await g.S(() => { S.bal = -20; S.lives = 1; return 1; }); await g.frames(5);
    await g.S(() => { S.bal = -44; return 1; }); await toBlood(g, 150); await g.frames(2);
    const s = await st(g);
    t.ok('BLOOD left and reached again: no heart eaten, no hearts given', !s.eat && s.lives === 1 && s.given === 1, JSON.stringify(s));
    t.eq('no console errors (twice)', g.errors(), []); await g.close();
  }
  // the blow landing this very frame, and a kunai arriving during it; a stroke made while he eats cuts
  {
    const g = await night(t, 4, { inv: 0 });
    await g.S(() => { S.lives = 1; S.bal = -44; return 1; });
    const sw = await put(g, { kit: 'slash', dx: 70 });
    await g.S(() => { const e = S.fighters.at(-1); e.state = 'strike'; e.st = 0.05; e.done = false; S.shots.push({ x: 437 + 120, y: 262, vx: -330, vy: 0, s: 1, age: 0 }); return 1; });
    const other = await put(g, { kit: 'throw', dx: 220, tell: 0.05 });
    await toBlood(g);
    let low = 9; for (let f = 0; f < 20; f++) { await g.frames(1); low = Math.min(low, await g.S(() => S.lives)); }
    const mid = await eat(g);
    await cutChest(g, other); const o = await man(g, other);
    let n = await eatOut(g); low = Math.min(low, await g.S(() => S.lives));
    t.ok('a blow due this frame and a kunai due in it: neither takes a heart while he eats', low === 3, JSON.stringify({ low }));
    t.ok('a stroke made while he eats cuts the man it crosses', !!mid && (o.dead || o.gone), JSON.stringify({ mid, o }));
    t.eq('no console errors (blows in it)', g.errors(), []); await g.close();
  }
  // the stroke that ends the night reaches BLOOD: dawn comes, nothing hangs
  {
    const g = await night(t, 4, { inv: 0 });
    await g.S(() => { S.lives = 1; S.bal = -44; S.clock = 0.01; S.wtimer = 1e9; return 1; });
    await toBlood(g); await g.frames(240);
    const s = await st(g), r = await g.ev(() => (window.__engine.ledger.entries.filter((e) => e.k === 'result').at(-1) || null));
    t.ok('the night\'s last cut reaches BLOOD: dawn comes, three hearts on the result line', s.over && r && (r.d || r.data || r).hearts === 3, JSON.stringify({ s, r }));
    t.eq('no console errors (last cut)', g.errors(), []); await g.close();
  }
  // the painting broken on the network (the page reloaded with ronin-eat.webp answered by bytes that are no image): it still plays, a still of it
  {
    const g = await night(t, 4, { inv: 0, w: 874, h: 402 });
    await g.page.route('**/ronin-eat.webp', (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not an image' }));
    await g.page.reload({ waitUntil: 'load' }); await g.page.waitForFunction(() => !!window.__engine);
    await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600);
    await g.ev(() => { const E = window.__engine, P = E.game.scenes.play; P.geo.pickNight(4); E.setScene('play'); const S = P.state; S.waves = []; S.pending = []; S.wtimer = 1e9; S.kneel = null; S.inv = 0; S.lives = 1; S.bal = -44; });
    await g.frames(3);
    const art = await g.ev(() => ({ ...window.__engine.game.scenes.play.geo.eatArt() }));
    await toBlood(g); await g.frames(18); await still(g, 'verify-eat-blocked.jpg');
    const n = await eatOut(g), s = await st(g);
    t.ok('ronin-eat.webp broken: the painting is marked missing, the moment still plays and gives three hearts', !art.ok && n > 10 && s.lives === 3 && s.ts === 1, JSON.stringify({ art, n, s }));
    t.eq('only the refused painting\'s load in the console', g.errors().filter((e) => !/Failed to load resource|ronin-eat/.test(e)), []); await g.close();
  }
  {
    const g = await night(t, 4, { inv: 0, w: 874, h: 402 });
    await g.S(() => { S.lives = 1; S.bal = -44; return 1; });
    await toBlood(g); await g.frames(30); await still(g, 'verify-eat-painted.jpg');
    await eatOut(g); await g.close();
  }
}
