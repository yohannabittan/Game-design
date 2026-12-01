// prd-v0.10.1's frames, from the real game on the fake clock.   node tools/checks/ronin/_film-fixes.mjs [trail|dawn|all]
// trail: frames-v10/trail.gif: a night on the fire side after an earlier night in the same page (the old trail came from the night before),
// thirty fast strokes in two seconds, then the screen clear. dawn: frames-v10/dawn-<n>.png, nights 1 to 4 played in turn in one page, each
// two panels: the ghost before his character is brushed, then the settled dawn with its one "the way of ..." line.
import { mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { boot } from '../exact.mjs';

const what = process.argv[2] || 'all', OUTD = 'docs/games/ronin/frames-v10';
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const night = (g, id, bal) => P(g, () => { E.save.set('lessonDone', true); geo.pickNight(arg[0]); E.setScene('play'); return 1; }, [id, bal]).then(() => g.frames(1)).then(() => P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; S.bal = arg; S.lv = Math.sign(arg) * 3; return 1; }, bal));

async function strokes(g, n, shot) {
  const v = await g.ev(() => { const G = window.__engine.game.scenes.play.geo; return [[330, 170], [560, 300], [330, 300], [560, 170], [300, 230], [580, 235]].map(([x, y]) => G.toScreen(x, y)); });
  for (let i = 0; i < n; i++) {
    const j = i % 3, a = v[j * 2], b = v[j * 2 + 1], [A, B] = i % 2 ? [b, a] : [a, b];
    await g.down(A.x, A.y); for (let k = 1; k <= 3; k++) { await g.frames(1); await g.move(A.x + (B.x - A.x) * k / 3, A.y + (B.y - A.y) * k / 3); if (shot) await shot(); }
    await g.frames(1); await g.up(B.x, B.y); await g.frames(1); if (shot) await shot();
  }
}
async function trail() {
  const DIR = join(tmpdir(), 'ronin-v101-trail'); rmSync(DIR, { recursive: true, force: true }); mkdirSync(DIR, { recursive: true });
  const g = await boot({ slug: 'ronin', w: 640, h: 320 });
  await night(g, 1, -60); await g.frames(60); await strokes(g, 12); await g.frames(400); // an earlier night with a clock well past the next one's
  await night(g, 2, -70); await g.frames(90);
  let n = 0; const shot = async () => { if (n % 2 === 0) await g.page.screenshot({ path: `${DIR}/${String(n / 2).padStart(4, '0')}.png` }); n++; };
  await strokes(g, 30, shot);
  for (let i = 0; i < 60; i++) { await g.frames(1); await shot(); }
  const q = await P(g, () => geo.btr()); console.log('after:', JSON.stringify(q));
  await g.close();
  execFileSync('node', ['tools/sketch.mjs', 'frames', DIR, `${OUTD}/trail.gif`, '--fps', '30'], { stdio: 'inherit' });
}
async function dawn() {
  const g = await boot({ slug: 'ronin', w: 844, h: 390, dpr: 1 });
  const bals = { 1: -60, 2: 40, 3: -25, 4: 90 };
  for (const id of [1, 2, 3, 4]) {
    await night(g, id, bals[id]); await g.frames(120);
    await P(g, () => { S.fighters = []; S.clock = 0.01; return 1; });
    await g.until(() => { const S = window.__engine.game.scenes.play.state, D = S.dawn; return D && D.t > D.brushAt + 0.4; }, 900);
    const a = await g.page.screenshot();
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.dawn && S.dawn.t > S.dawn.readyAt + 0.3; }, 1200);
    const b = await g.page.screenshot(), said = await P(g, () => geo.said()); console.log(id, said);
    const out = await g.page.evaluate(async (imgs) => {
      const ims = await Promise.all(imgs.map((s) => new Promise((r) => { const im = new Image(); im.onload = () => r(im); im.src = s; })));
      const w = ims[0].width, h = ims[0].height, c = document.createElement('canvas'); c.width = w * 2 + 6; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#0a0709'; x.fillRect(0, 0, c.width, c.height);
      ims.forEach((im, i) => x.drawImage(im, i * (w + 6), 0)); return c.toDataURL('image/png');
    }, [a, b].map((s) => 'data:image/png;base64,' + s.toString('base64')));
    writeFileSync(`${OUTD}/dawn-${id}.png`, Buffer.from(out.split(',')[1], 'base64'));
  }
  await g.close();
}
if (what === 'trail' || what === 'all') await trail();
if (what === 'dawn' || what === 'all') await dawn();
process.exit(0);
