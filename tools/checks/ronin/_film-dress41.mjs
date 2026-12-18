// Stills of the title's scrolls with BLOOD and FIRE characters (v0.41). Skipped by the suite (leading _).
//   W=874 H=402 OUT=dir npm run -s check ronin _film-dress41
import { mkdirSync } from 'node:fs';
const ENV = process.env, W = +(ENV.W || 874), H = +(ENV.H || 402), OUT = ENV.OUT || '/home/user/wt-ronin83/docs/games/ronin/frames-v41';
const SAVE = { lessonDone: true, dawnSeen: true, last: 6, nights: { 1: { best: 9, seals: { earth: 'earth' } }, 2: { best: 9, seals: { fire: 'blood' } }, 3: { best: 9, seals: { fire: 'fire' } }, 4: { best: 9, seals: { fire: 'blood' } }, 5: { best: 9, seals: { fire: 'fire' } }, 6: { best: 9, seals: { fire: 'blood' } } } };
export default async function (t) {
  mkdirSync(OUT, { recursive: true });
  const g = await t.boot({ slug: 'ronin', w: W, h: H, save: SAVE });
  await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400); await g.frames(20);
  console.log(JSON.stringify(await g.ev(() => window.__engine.game.scenes.menu.scrolls)));
  await g.page.screenshot({ path: `${OUT}/title-scrolls-${W}x${H}.png` });
  t.eq('no console errors', g.errors(), []); await g.close();
}
