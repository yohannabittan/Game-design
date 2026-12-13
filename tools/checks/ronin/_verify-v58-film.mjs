// Verifier, v58 (prd-v0.30), the brief's point 8: a first try filmed (the lessons, a plate off, the stagger and the cut, the card), and
// the road after with his mark. Frames go to the scratch folder; a GIF is made from them with tools/sketch.mjs. Set up directly: the save
// (night 4 open, no duel yet) and the duel entered by setScene. Every touch is the plain player's real stroke or tap.
import { enterDuel, FRESH4, plain } from './_verify-v58-kit.mjs';
import { mkdirSync } from 'node:fs';
const OUT = '/tmp/claude-0/-home-user-Game-design/c932dd82-9e8d-5f8c-a293-93f6599709c5/scratchpad/verify-v58/';
export default async function (t) {
  const dir = OUT + 'film-red/'; mkdirSync(dir, { recursive: true });
  const g = await t.boot({ slug: 'ronin', w: 667, h: 375, raw: FRESH4 }); await g.frames(20); await enterDuel(g);
  let n = 0; const shot = async () => g.page.screenshot({ path: dir + String(n++).padStart(4, '0') + '.png' });
  await plain(g, 'red', { onFrame: async (d, f) => { if (f % 3 === 0) await shot(); } });
  for (let i = 0; i < 60; i++) { await g.frames(4); await shot(); }
  const R = await g.ev(() => window.__engine.game.scenes.play.menuRect(window.__engine)); await g.tapRect(R); await g.frames(30);
  await g.ev(() => { const E = window.__engine, J = E.game.scenes.journey; J.off = Math.max(0, Math.min(J.road().max, 935 - (E.w / (E.h / 402)) / 2)); J.vel = 0; }); await g.frames(5);
  await g.page.screenshot({ path: OUT + 'road-after-fell-667x375.png' });
  console.log('VERIFY film frames ' + n);
}
