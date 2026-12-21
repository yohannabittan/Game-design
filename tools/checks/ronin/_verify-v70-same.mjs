// Verifier v70 (prd-v0.42 acceptance 12): nights 1 to 6 played by the same bot strokes (gate.mjs's botNight) on the main checkout (ronin-v69)
// and on this build, each from a fresh page begun at the same page age, end the same. Run by name: npm run -s check ronin _verify-v70-same
import { botNight } from './gate.mjs';
const BASE = '/home/user/Game-design';
export default async function (t) {
  for (const n of [1, 2, 3, 4, 5, 6]) {
    const out = [];
    for (const root of [BASE, undefined]) {
      const g = await t.boot({ slug: 'ronin', w: 874, h: 402, ...(root ? { root } : {}) });
      await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600);
      await g.frames(30 - (await g.ev(() => window.__replay.frames || 0)) % 30);
      out.push(await botNight(g, n)); await g.close();
    }
    t.eq(`night ${n} at 874x402: ronin-v69 and this build end the same`, JSON.stringify(out[1]), JSON.stringify(out[0]));
  }
}
