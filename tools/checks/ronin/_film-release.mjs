// The GIF for prd-v0.9 Step A: one stroke that stops and one flick, in the real game on the fake clock, a disc under the thumb while it is down
// and a dashed ring where it lifted.   node tools/checks/ronin/_film-release.mjs [out.gif]
import { mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { boot } from '../exact.mjs';

const OUT = process.argv[2] || 'docs/games/ronin/frames-v09/release.gif';
const DIR = join(tmpdir(), 'ronin-release-frames');
rmSync(DIR, { recursive: true, force: true }); mkdirSync(DIR, { recursive: true });
const g = await boot({ slug: 'ronin', w: 844, h: 390 });
await g.ev(() => { const E = window.__engine; E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; S.fighters = []; S.wtimer = 1e9; S.inv = 99; });
await g.frames(30);
let n = 0, thumb = null, lift = null, cap = '';
const shot = async () => {
  await g.ev(([th, li, cap]) => {
    const E = window.__engine, P = E.game.scenes.play, v = P.view, c = E.ctx;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const d = c.canvas.width / E.w; c.scale(d, d); c.translate(v.ox, v.oy); c.scale(v.s, v.s);
    if (th) { c.fillStyle = 'rgba(255,255,255,0.28)'; c.beginPath(); c.arc(th[0], th[1], 18, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 1.5; c.stroke(); }
    if (li) { c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 2; c.setLineDash([4, 4]); c.beginPath(); c.arc(li[0], li[1], 10, 0, 7); c.stroke(); c.setLineDash([]); }
    c.restore();
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.scale(d, d); c.font = 'bold 15px sans-serif'; c.fillStyle = '#fff'; c.fillText(cap, 14, E.h - 14); c.restore();
  }, [thumb, lift, cap]);
  await g.page.screenshot({ path: `${DIR}/${String(n++).padStart(4, '0')}.png` });
};
const step = async (k = 1) => { for (let i = 0; i < k; i++) { await g.frames(1); await shot(); } };
const scr = (p) => g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), p);
async function stroke(a, b, frames, rest, label) {
  cap = label; lift = null;
  const A = await scr(a), B = await scr(b);
  thumb = a; await g.down(A.x, A.y); await step(2);
  for (let k = 1; k <= frames; k++) { const u = k / frames; thumb = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; await g.move(A.x + (B.x - A.x) * u, A.y + (B.y - A.y) * u); await step(); }
  await step(rest);
  await g.up(B.x, B.y); thumb = null; lift = b; await step(50);
}
await step(6);
await stroke([500, 295], [655, 165], 20, 8, 'a stroke that stops: the blade stays where the thumb lifted');
await stroke([395, 165], [215, 290], 4, 0, 'a flick: it carries on along its own line, then back to guard');
await g.close();
execFileSync('node', ['tools/sketch.mjs', 'frames', DIR, OUT, '--fps', '20'], { stdio: 'inherit' });
console.log(OUT);
