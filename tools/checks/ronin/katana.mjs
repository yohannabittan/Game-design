// The painted katana (v0.3.1): drawn in his hands from the first frame; on the frame the finger moves its angle is the stroke's blade angle and
// its tip lands where the drawn blade's did, so nothing about how strokes are judged changes; its cutting edge leads every cut, each way and
// mirrored; with the painting blocked, the drawn blade is back and the night plays.
import { duel, S } from './_kit.mjs';
import { startNight, moonAt } from './_road.mjs';

const kat = (g) => g.ev(() => { const P = window.__engine.game.scenes.play, d = P.geo.kat(), r = P.geo.ron(), G = P.state.rn.g; return { d, r, bl: G.bl, mode: P.state.rn.mode }; });
const scr = (g, p) => g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), p);

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { w, h });
    await S(g, (S) => { S.inv = 999; return 1; });
    const k0 = await kat(g), art = await g.ev(() => window.__engine.game.scenes.play.geo.art());
    t.ok(`${w}x${h}: the painted katana is in his hands from the first frame`, art.kat.ok && k0.d && k0.d.painted, JSON.stringify(art.kat));

    let lead = 0, spine = [], first = null;
    for (const [name, a, b] of [['down right', [470, 170], [560, 290]], ['up right', [470, 300], [560, 160]], ['down left', [400, 170], [310, 290]], ['up left', [400, 300], [310, 160]], ['across', [330, 240], [540, 225]]]) {
      const A = await scr(g, a), B = await scr(g, b);
      await g.down(A.x, A.y); await g.frames(1);
      let prev = (await kat(g)).d.al;
      for (let i = 1; i <= 9; i++) {
        await g.move(A.x + (B.x - A.x) * i / 6, A.y + (B.y - A.y) * i / 6); await g.frames(1);
        const k = await kat(g);
        if (i === 1 && name === 'down right') first = k;
        const dw = Math.atan2(Math.sin(k.d.al - prev), Math.cos(k.d.al - prev)); prev = k.d.al;
        if (k.mode === 'swing' && Math.abs(dw) > 0.02) { if (Math.sign(dw) === Math.sign(k.d.es)) lead++; else spine.push(`${name} ${i}: turn ${dw.toFixed(2)} edge ${k.d.es.toFixed(2)}`); }
      }
      await g.up(B.x, B.y); await g.frames(50);
    }
    const u = [Math.cos(first.r.al), Math.sin(first.r.al)], want = [first.r.H[0] + u[0] * first.bl, first.r.H[1] + u[1] * first.bl];
    t.ok(`${w}x${h}: on the frame the finger moves, the painted katana is at the stroke's blade angle and its tip where the drawn blade's was`,
      first.mode === 'swing' && first.d.painted && first.d.al === first.r.al && Math.hypot(first.d.tip[0] - want[0], first.d.tip[1] - want[1]) < 0.5,
      JSON.stringify({ mode: first.mode, al: first.d.al, ral: first.r.al, tip: first.d.tip, want }));
    t.ok(`${w}x${h}: the cutting edge leads every cut, each way and mirrored; the spine never leads`, lead >= 20 && !spine.length, `${lead} frames led; ${spine.join('; ')}`);
  }

  // the katana's painting blocked: the drawn blade, and the night begins
  const b = await duel(t, {});
  await b.page.route('**/assets/katana.webp', (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' }));
  await b.page.reload(); await b.page.waitForFunction(() => !!window.__engine);
  for (let i = 0; i < 100 && !(await b.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine))); i++) { await new Promise((r) => setTimeout(r, 30)); await b.frames(1); }
  const cc = await b.ev(() => ({ x: window.__engine.w / 2, y: window.__engine.h / 2 })); await b.tap(cc.x, cc.y); await b.frames(10); await startNight(b, await b.ev(() => window.__engine.game.scenes.journey.last)); // v0.13: the stop he stands at on the road // v0.9 B: he leaps there first; v0.6: the title, then a rooftop on the journey
  const bs = await b.ev(() => { const P = window.__engine.game.scenes.play; return { art: P.geo.art(), kd: P.geo.kat(), play: window.__engine.scene === P }; });
  t.ok('with the katana\'s painting blocked, he holds the drawn blade and the night begins', bs.art.kat.bad && bs.art.ron.ok && bs.kd && !bs.kd.painted && bs.play, JSON.stringify(bs));
}
