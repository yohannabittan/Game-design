// The v72 verifier's film and stills: the whole friends' flow as built, title to dawn, and the title and scroll on a notched phone, in a tab and in
// a short browser window; then the trusted touch: a real browser touch (CDP) on SEND IT, and whether the browser counts it as the player's.
// RAW=<dir for frames> OUT=<dir for stills> npm run -s check ronin _verify-v72-film
import { mkdirSync } from 'node:fs';
import { P, mid, open, SEEN, rects, press, about, share, sent, dawn, strip, card, scene } from './_verify-v72-kit.mjs';
const { RAW, OUT } = process.env; mkdirSync(RAW, { recursive: true });
export default async function (t) {
  let n = 0; const film = async (g, frames, step = 6) => { for (let i = 0; i < frames; i += step) { await g.page.screenshot({ path: `${RAW}/${String(n++).padStart(4, '0')}.png` }); await g.frames(step); } };
  const g = await open(t, { data: { ...SEEN, nights: { 1: { best: 5, seals: { earth: 'earth' } } } } }); await share(g);
  const touch = async (r, hold = 6) => { const [x, y] = mid(r); await g.down(x, y); await g.frames(1); await film(g, hold, 3); await g.up(x, y); await g.frames(1); };
  const on = async (id, after = 48) => { await touch((await rects(g))[id]); await film(g, after); };
  await film(g, 60); await touch(await P(g, () => M.aboutRect(E))); await film(g, 120);
  await on('tell'); await on('star4', 78); await on('more'); await on('chip0', 18); await on('chip2', 18); await on('chip4', 30); await on('next'); await on('chip3', 30); await on('next'); await on('chip0', 60); await on('send', 90);
  await g.tap(437, 200); await film(g, 24); await on('back', 30);
  console.log('flow message:\n' + (await sent(g))[0].text); await g.close();
  const d = await open(t); await dawn(d, 2, false); await d.until(() => !!window.__engine.game.scenes.play.stripRects(window.__engine), 3000);
  { const g2 = d; const f = async (k, step = 6) => { for (let i = 0; i < k; i += step) { await g2.page.screenshot({ path: `${RAW}/${String(n++).padStart(4, '0')}.png` }); await g2.frames(step); } };
    await f(90); const [x, y] = mid((await strip(g2)).star5); await g2.down(x, y); await f(6, 3); await g2.up(x, y); await g2.frames(1); await f(60); const [a, b] = mid((await rects(g2)).done); await g2.tap(a, b); await f(48); } await d.close();
  for (const [w, h, safe] of [[874, 402, { top: 0, left: 62, right: 62, bottom: 20 }], [874, 340, { top: 0, left: 62, right: 62, bottom: 20 }], [667, 375, null], [740, 320, null]]) {
    const q = await open(t, { w, h }); if (safe) await P(q, () => { E._safe = arg; return 1; }, safe); await q.frames(3); await q.page.screenshot({ path: `${OUT}/title-${w}x${h}.png` });
    const small = []; const look = async (lv) => { await q.page.screenshot({ path: `${OUT}/${lv}-${w}x${h}.png` }); for (const [k, r] of Object.entries(await rects(q))) if (k !== 'bye' && (r.w < 43.5 || r.h < 43.5)) small.push([lv, k, Math.round(r.w), Math.round(r.h)]); };
    await about(q); await look('about'); await press(q, 'tell'); await look('stars'); await press(q, 'star3'); await q.frames(25); await press(q, 'more'); await look('q1'); await press(q, 'next'); await look('q2'); console.log(`${w}x${h} drawn under 44 px:`, JSON.stringify(small)); await q.close(); }
  // a trusted touch
  const r = await open(t); await share(r); await about(r); await press(r, 'tell'); await press(r, 'star3'); await r.frames(25); const [x, y] = mid((await rects(r)).send);
  await r.ev(() => { setTimeout(() => { window.__before = navigator.userActivation.isActive; }, 5700); }); // every evaluate counts as the player's touch for 5 s, so none is made until after the tap
  await r.page.waitForTimeout(6000); await r.page.touchscreen.tap(x, y); await r.frames(2); const s = await sent(r), before = await r.ev(() => window.__before);
  t.ok('a trusted touch on SEND IT reaches share while the browser counts the touch as the player\'s', before === false && s.length === 1 && s[0].inUp && s[0].active === true, JSON.stringify({ before, s })); await r.close();
}
