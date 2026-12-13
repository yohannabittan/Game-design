// v0.33 (prd-v0.33 acceptance 1 to 4): each place carries on upward as a painting. At a won dawn's peak (the view at its highest) on nights 1 to 5 at
// three phone sizes, the band above the place's top edge is compared, column by column, with the same dawn with the top pieces refused (the old
// repeated row): the pieces change the band, the repeat shows as a column of one pixel down the whole band in the old picture and in
// (almost) none with the pieces. With the pieces refused the dawn is pixel for pixel the base build's (ronin-v59, this checkout's HEAD) and
// nothing is blank; in a fight at 874 x 402 on nights 2 and 4 the screen below its top 62 rows is the base build's, pixel for pixel; on a 4:3 screen the pieces
// show above the place in the fight. Set up directly (and said here): the night picked, the waves off, the clock run down for a dawn, the
// dawn put at its peak, the clock of the fight held by the fake clock. The literals were measured on this build.
import { mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execSync } from 'node:child_process';

const SIZES = [[874, 402], [844, 390], [667, 375]];
const PIECES = { 1: ['hermitage-top'], 2: ['forest-top-back', 'forest-top-mid'], 3: ['pass-top'], 4: ['road-top'], 5: ['gate-top'] };
// per night and size: columns the pieces changed in the band; of those, columns that were one pixel the whole way (>= 60 rows) with the pieces refused; and with them
const WANT = {
  '1 874x402': [195, 194, 0], '1 844x390': [188, 187, 0], '1 667x375': [149, 147, 0],
  '2 874x402': [700, 225, 0], '2 844x390': [678, 220, 0], '2 667x375': [544, 184, 0],
  '3 874x402': [82, 75, 6], '3 844x390': [79, 72, 5], '3 667x375': [78, 71, 19],
  '4 874x402': [168, 128, 0], '4 844x390': [163, 123, 0], '4 667x375': [129, 102, 0],
  '5 874x402': [298, 224, 0], '5 844x390': [291, 218, 0], '5 667x375': [262, 168, 0],
};
const ready = (g) => g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600);

async function open(t, n, { w = 844, h = 390, block = [], root } = {}) {
  const g = await t.boot({ slug: 'ronin', w, h, dpr: 1, root });
  if (block.length) { await g.page.route(`**/assets/{${block.join(',')}}.webp`, (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' })); await g.page.reload(); await g.page.waitForFunction(() => !!window.__engine); }
  await ready(g);
  await g.ev((n) => { const E = window.__engine; E.save.set('lessonDone', true); E.game.scenes.play.geo.pickNight(n); E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; S.wtimer = 1e9; S.kneel = null; S.inv = 99; }, n);
  await g.frames(2);
  return g;
}
async function dawn(g) { // the won dawn with the view at its highest
  await g.ev(() => { const S = window.__engine.game.scenes.play.state; S.fighters = []; S.clock = 0.01; });
  await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && !!S.dawn; }, 900);
  await g.ev(() => { const S = window.__engine.game.scenes.play.state, T = window.__engine.game.TUNING, d = S.dawn; if (d.sc) d.sc.done = true; d.t = T.dawn.cam[1]; });
  await g.frames(2);
}
// the band above the place's top edge (screen rows 0 to the edge, less 3): per column the longest run of one pixel down it and a hash of the pixels
// (quantised to 8); the whole picture's hash and how many pixels are fully transparent; fy: how far the dawn has lowered the place (0 in a fight)
const measure = (g, fy) => g.ev((fy) => {
  const E = window.__engine, P = E.game.scenes.play, T = E.game.TUNING, v = P.view, c = document.querySelector('canvas'), x = c.getContext('2d'), d = E.dpr;
  P.render(x, E);
  const top = Math.round((v.oy + (T.stage.ground - T.herm.row * T.herm.k + fy) * v.s) * d) - 3, W = c.width, all = x.getImageData(0, 0, W, c.height).data;
  const run = [], hash = []; let whole = 2166136261, blank = 0, below = 2166136261;
  for (let i = 0; i < all.length; i += 4) { whole = Math.imul(whole ^ all[i] ^ (all[i + 1] << 8) ^ (all[i + 2] << 16) ^ (all[i + 3] << 24), 16777619); if (!all[i + 3]) blank++; if (i >= W * 64 * 4) below = Math.imul(below ^ all[i] ^ (all[i + 1] << 8) ^ (all[i + 2] << 16) ^ (all[i + 3] << 24), 16777619); }
  for (let i = 0; i < W; i++) {
    let r = 0, best = 0, h = 2166136261;
    for (let y = 0; y < Math.max(0, top); y++) {
      const a = (y * W + i) * 4; h = Math.imul(h ^ ((all[a] >> 3) | ((all[a + 1] >> 3) << 5) | ((all[a + 2] >> 3) << 10)), 16777619);
      if (y && all[a] === all[a - W * 4] && all[a + 1] === all[a - W * 4 + 1] && all[a + 2] === all[a - W * 4 + 2]) { r++; if (r > best) best = r; } else r = 0;
    }
    run.push(best); hash.push(h >>> 0);
  }
  return { top, run, hash, whole: whole >>> 0, below: below >>> 0, blank };
}, fy);
const fyOf = (n, T) => (n === 5 ? T.place.gate.crane : T.ending.crane);
let BASE = null;
const base = () => { if (!BASE) { BASE = mkdtempSync(join(tmpdir(), 'ronin-base-')); mkdirSync(BASE, { recursive: true }); execSync(`git archive HEAD games/ronin | tar -x -C ${BASE}`, { cwd: new URL('../../..', import.meta.url).pathname }); } return BASE; };

export default async function (t) {
  const T = { place: { gate: { crane: 66 } }, ending: { crane: 92 } };
  for (const n of [1, 2, 3, 4, 5]) for (const [w, h] of SIZES) {
    const tag = `night ${n} ${w}x${h}`;
    const g = await open(t, n, { w, h }); await dawn(g); const A = await measure(g, fyOf(n, T));
    const ok = await g.ev(() => Object.values(window.__engine.game.scenes.play.geo.art().tops).every((f) => f.ok)); await g.close();
    const g2 = await open(t, n, { w, h, block: PIECES[n] }); await dawn(g2); const B = await measure(g2, fyOf(n, T)); await g2.close();
    const changed = [...A.hash.keys()].filter((i) => A.hash[i] !== B.hash[i]), long = (r) => r >= 60;
    t.ok(`${tag}: every top piece loaded`, ok);
    t.eq(`${tag}: columns the top pieces changed, those one pixel all the way without them, with them`, [changed.length, changed.filter((i) => long(B.run[i])).length, changed.filter((i) => long(A.run[i])).length], WANT[`${n} ${w}x${h}`]);
    if (w === 844) { // the pieces refused: the dawn is the base build's, and nothing in it is blank
      const gb = await open(t, n, { w, h, root: base() }); await dawn(gb); const Z = await measure(gb, fyOf(n, T)); await gb.close();
      t.ok(`${tag}: pieces refused, the dawn is the base build's pixel for pixel`, Z.whole === B.whole, `${Z.whole} vs ${B.whole}`);
      t.eq(`${tag}: pieces refused, no blank pixel above the place`, B.blank, Z.blank);
    }
  }
  for (const n of [2, 4]) { // acceptance 3: the fight at 874 x 402, the tops off screen
    const out = [];
    for (const root of [undefined, base()]) { const g = await open(t, n, { w: 874, h: 402, root }); await g.frames(40); out.push(await measure(g, 0)); await g.close(); }
    // the place's top edge stands 26 stage units down the 874 x 402 screen, and the old easing of its top rows into the carried row reached 36 more: the top 62 rows now show the painting (the PRD said "off screen"); below them the screen is the base build's
    t.ok(`night ${n} fight at 874x402: below the top 62 rows the screen is the base build's pixel for pixel`, out[0].below === out[1].below, `${out[0].below} vs ${out[1].below}`);
    t.ok(`night ${n} fight at 874x402: the top rows show the painting, not the repeated row`, out[0].whole !== out[1].whole);
  }
  for (const n of [1, 2, 3, 4, 5]) { // acceptance 4: a 4:3 screen shows the tops above the place in the fight
    const g = await open(t, n, { w: 800, h: 600 }); await g.frames(10); const A = await measure(g, 0); await g.close();
    const g2 = await open(t, n, { w: 800, h: 600, block: PIECES[n] }); await g2.frames(10); const B = await measure(g2, 0); await g2.close();
    const changed = [...A.hash.keys()].filter((i) => A.hash[i] !== B.hash[i]).length;
    t.ok(`night ${n} on a 4:3 screen: the band above the place is ${A.top} rows and the pieces change ${changed} columns of it`, A.top > 20 && changed >= 60, `${A.top} rows, ${changed} columns`);
  }
}
