// v51 verifier: the men verify-v51-seen found clipped by a side of the screen, set up alone so nothing else changes the frame: a
// halberdier in his wind-up at his range from either side on the road (and on the rooftop fallback), and a thrower crouched on the
// forest's, the pass's and the road's right-hand perch, at 844x390 and 667x375. Screenshots to the scratch folder named by the env RONIN_SHOTS.
import { open, night, geo, sample } from './_verify-v51-kit.mjs';
import { put } from './_kit.mjs';

const SHOTS = process.env.RONIN_SHOTS;
export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) for (const block of [false, true]) {
    const g = await open(t, { w, h, n: 4, waves: false, block }); const res = [];
    for (const s of [-1, 1]) {
      await geo(g, () => { S.fighters = []; S.shots = []; return 1; });
      await put(g, { kit: 'spear', dx: s * 195, tell: 0.9 }); await g.frames(2);
      const q = (await sample(g)).men[0]; res.push({ s, box: q.box.map(Math.round), x: q.x });
      if (SHOTS) await g.page.screenshot({ path: `${SHOTS}/spear-${w}-${block ? 'roof' : 'road'}-${s}.png` });
    }
    console.log(`    ${w}x${h} ${block ? 'rooftop' : 'road'}: halberdier in his wind-up at his range ${JSON.stringify(res)}`);
    t.known(`${w}x${h} night 4 ${block ? 'rooftop (fallback)' : 'road'}: a halberdier in his wind-up at his range, either side, is whole on screen`, res.every((r) => r.box[0] >= 1 && r.box[2] <= w - 1), JSON.stringify(res));
    await g.close();
  }
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await open(t, { w, h, n: 2, waves: false }); const res = [];
    for (const n of [2, 3, 4]) for (const s of [-1, 1]) {
      await night(g, n, { waves: false });
      await geo(g, () => { S.fighters = []; window.__b = geo.spawn({ kit: 'throw', s: arg, arr: 'drop', j: 0.5 }); return 1; }, s);
      for (let i = 0; i < 400 && (await geo(g, () => window.__b.state)) !== 'cr'; i++) await g.frames(1);
      await geo(g, () => { window.__b.wt = 1e9; return 1; }); await g.frames(2);
      const q = (await sample(g)).men[0]; res.push({ n, s, box: q.box && q.box.map(Math.round), x: q.x, y: q.y });
      if (SHOTS && s > 0) await g.page.screenshot({ path: `${SHOTS}/perch-${w}-n${n}.png` });
    }
    console.log(`    ${w}x${h}: a thrower crouched on each night's perches ${JSON.stringify(res)}`);
    t.ok(`${w}x${h}: a thrower crouched on the perches of nights 2, 3 and 4 is whole on screen`, res.every((r) => r.box && r.box[0] >= 1 && r.box[1] >= 1 && r.box[2] <= w - 1), JSON.stringify(res));
    await g.close();
  }
}
