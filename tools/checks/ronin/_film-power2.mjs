// v0.38's stills and GIFs (docs/games/ronin/frames-v38/): each power alone and stacked with bullet time, the buttons at three sizes, and
// the eaten heart. Not a check (the leading _): run it by name, `npm run -s check ronin _film-power2`. Set up directly: the night, men placed,
// the paths and fillings, the number, his hearts. Every use of a power and of bullet time is a real tap on its button.
import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { framesToGif } from '../../sketch.mjs';
import { ROOT } from '../arena.mjs';
import { put, tapShu, into } from './_kit.mjs';

const OUT = join(ROOT, 'docs/games/ronin/frames-v38');
const SAVE = { lessonDone: true, dawnSeen: true, linesSeen: [1, 2, 3, 4, 5, 6], crestSeen: true, dawn4Seen: true, roadSeen: [2, 3, 4, 5, 6] };
async function night(t, n, { w = 874, h = 402, waves = false, inv = 99 } = {}) {
  const g = await t.boot({ slug: 'ronin', w, h, save: SAVE });
  await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600);
  await g.ev(([n, waves, inv]) => { const E = window.__engine, P = E.game.scenes.play; P.geo.pickNight(n); E.setScene('play'); const S = P.state; if (!waves) { S.waves = []; S.pending = []; S.wtimer = 1e9; } S.kneel = null; S.inv = inv; }, [n, waves, inv]);
  await g.until(() => window.__engine.game.scenes.play.geo.art().five.armor.ok, 600); await g.frames(2);
  return g;
}
const ev = (g, fn) => g.ev(`(() => { const P = window.__engine.game.scenes.play, S = P.state, geo = P.geo; return (${fn})(); })()`);
const tapP2 = async (g) => { const r = await g.ev(() => window.__engine.game.scenes.play.geo.p2Rect()); await g.tap(r.x + r.w / 2, r.y + r.h / 2); };
const still = (g, name) => g.page.screenshot({ path: join(OUT, name.replace(/\.png$/, '.jpg')), type: 'jpeg', quality: 82 }); // stills as JPEG: a tenth of the size
async function gif(g, name, n, every = 2, before) {
  const dir = join(OUT, '_' + name); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  for (let i = 0; i < n; i++) { if (before) await before(i); await g.page.screenshot({ path: join(dir, String(i).padStart(4, '0') + '.png') }); await g.frames(every); }
  const r = framesToGif(dir, join(OUT, name), 30 / every, 667); rmSync(dir, { recursive: true, force: true }); return r;
}

export default async function (t) {
  mkdirSync(OUT, { recursive: true });
  // the buttons at three sizes: the merciful icon half full beside a full shuriken, and the bloodlusty one full (its TAP)
  for (const [w, h] of [[874, 402], [844, 390], [667, 375]]) {
    const g = await night(t, 4, { w, h });
    await ev(g, () => { S.p2.mercy = { f: 0.5 }; S.p2.show = 'mercy'; S.focus = 1; return 1; }); await g.frames(20);
    await still(g, `buttons-mercy-${w}x${h}.png`);
    await ev(g, () => { S.p2.blood = { f: 1, fullAt: 0 }; S.bal = -30; return 1; }); await g.frames(20);
    await still(g, `buttons-blood-${w}x${h}.png`);
    t.eq(`${w}x${h}: buttons filmed`, g.errors(), []); await g.close();
  }
  // corrosion alone: the melt, then a heavy cut through his body (a GIF), and stacked with bullet time
  {
    const g = await night(t, 4);
    await ev(g, () => { S.bal = -30; S.p2.blood = { f: 1, fullAt: 0 }; S.p2.show = 'blood'; return 1; });
    for (const [kit, dx] of [['armor', -150], ['heavy', 170], ['armor', 280]]) await put(g, { kit, dx });
    await g.frames(20); await still(g, 'corrode-0-before.png');
    let tapped = false;
    const r = await gif(g, 'corrode.gif', 36, 2, async (i) => { if (i === 4 && !tapped) { tapped = true; await tapP2(g); } });
    await still(g, 'corrode-1-after.png');
    const c = await ev(g, () => geo.marks(S.fighters.find((e) => e.kit === 'heavy')).chest);
    await into(g, [c[0] + 60, c[1] - 12], c, 10, 3); await g.frames(10); await still(g, 'corrode-2-cut.png');
    await ev(g, () => { S.focus = 1; return 1; }); await tapShu(g); await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 60); await g.frames(10);
    await still(g, 'corrode-3-bullet-time.png');
    t.ok(`corrosion filmed (${r.frames} frames, ${r.kb} KB)`, r.kb < 3000, JSON.stringify(r));
    t.eq('corrosion: no console errors', g.errors(), []); await g.close();
  }
  // stasis alone, in night 3's waves: the men stop, the next wave walks in; then bullet time over both waves
  {
    const g = await night(t, 3, { waves: true, inv: 1e9 });
    await g.frames(60 * 9);
    await ev(g, () => { S.p2.mercy = { f: 1, fullAt: 0 }; S.p2.show = 'mercy'; S.bal = 25; return 1; }); await g.frames(4);
    let tapped = false;
    const r = await gif(g, 'stasis.gif', 45, 3, async (i) => { if (i === 3 && !tapped) { tapped = true; await tapP2(g); } });
    await still(g, 'stasis-1.png');
    await ev(g, () => { S.focus = 1; return 1; }); await tapShu(g); await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 60); await g.frames(15);
    await still(g, 'stasis-2-bullet-time.png');
    t.ok(`stasis filmed (${r.frames} frames, ${r.kb} KB)`, r.kb < 3000, JSON.stringify(r));
    t.eq('stasis: no console errors', g.errors(), []); await g.close();
  }
  // the eaten heart: BLOOD reached with one heart left by a real cut
  for (const blocked of [false, true]) {
    const g = await night(t, 4, { inv: 0 });
    if (blocked) await ev(g, () => { const A = geo.eatArt(); A.ok = false; A.bad = true; return 1; });
    await ev(g, () => { S.lives = 1; S.bal = -44; return 1; });
    await put(g, { kit: 'throw', dx: -150, tell: 0.05 }); await put(g, { kit: 'slash', dx: 120 }); await g.frames(20);
    const m = await ev(g, () => geo.marks(S.fighters[0]).chest);
    const A = await g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), [m[0] - 70, m[1] - 10]), B = await g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), [m[0] + 70, m[1] + 15]);
    const steps = 4;
    const r = await gif(g, blocked ? 'eat-no-painting.gif' : 'eat.gif', 34, 1, async (i) => {
      if (i === 0) await g.down(A.x, A.y);
      else if (i <= steps) await g.move(A.x + (B.x - A.x) * i / steps, A.y + (B.y - A.y) * i / steps);
      else if (i === steps + 1) await g.up(B.x, B.y);
    });
    t.ok(`the heart eaten${blocked ? ' (no painting)' : ''} filmed (${r.frames} frames, ${r.kb} KB)`, r.kb < 3000, JSON.stringify(r));
    t.eq(`eat${blocked ? ' (no painting)' : ''}: no console errors`, g.errors(), []); await g.close();
  }
  {
    const g = await night(t, 4, { inv: 0 });
    await ev(g, () => { S.lives = 1; S.bal = -44; return 1; });
    await put(g, { kit: 'throw', dx: -150, tell: 0.05 }); await g.frames(20);
    const m = await ev(g, () => geo.marks(S.fighters[0]).chest);
    await into(g, [m[0] - 70, m[1] - 10], m, 70, 3);
    for (const [at, name] of [[0.2, 'eat-1-rises.png'], [0.5, 'eat-2-mouth.png'], [0.75, 'eat-3-eaten.png']]) { await g.until((a) => { const e = window.__engine.game.scenes.play.geo.eat(); return !e || e.t >= a; }, 200, at); await still(g, name); }
    t.eq('eat stills: no console errors', g.errors(), []); await g.close();
  }
}
