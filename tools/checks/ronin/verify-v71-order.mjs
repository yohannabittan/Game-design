// Verifier v71 (Ronin v0.43 item 9, acceptance 11): the same night begun on a fresh page and after 600 frames on the title is the same frame for
// frame, on nights the builder did not pin: night 1 (the brush) and night 7 (the theatre). No input; waves as shipped; he takes the blows.
import { SAVE } from './_verify-v67-kit.mjs';

async function run(t, n, wait, frames) {
  const g = await t.boot({ slug: 'ronin', w: 874, h: 402, save: SAVE });
  await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600);
  if (wait) await g.frames(wait);
  await g.ev((n) => { const E = window.__engine, P = E.game.scenes.play; P.geo.pickNight(n); E.setScene('play'); P.state.kneel = null; }, n);
  const out = [];
  for (let i = 0; i < frames; i++) {
    await g.frames(1);
    out.push(await g.ev(() => { const S = window.__engine.game.scenes.play.state; return [S.now.toFixed(6), S.lives, S.score, S.fighters.map((e) => `${e.id}:${e.kit}:${e.state}:${e.x.toFixed(2)},${e.y.toFixed(2)}`).join(';'), (S.th && S.th.shades ? S.th.shades.length : '-')].join('|'); }));
  }
  await g.close();
  return out;
}
export default async function (t) {
  for (const n of [1, 7]) {
    const a = await run(t, n, 0, 900), b = await run(t, n, 600, 900);
    const i = a.findIndex((x, k) => x !== b[k]), men = a.filter((x) => x.split('|')[3]).length;
    t.ok(`night ${n}: fresh page and after 600 title frames are the same for 900 frames (men on screen in ${men} of them)`, i < 0 && men > 100, i < 0 ? '' : JSON.stringify({ frame: i, fresh: a[i], aged: b[i] }));
  }
}
