// v0.46's frames (prd-v0.46.md): node tools/checks/ronin/_film-demon46.mjs crowd|kinds|lord|gif <out dir>    env: NIGHT, LEVELS, ON=0, W, H, DPR
// Set by hand (said here): the night's number (bal) for a level, the men and where they stand, their poses held, his invulnerability, the clock.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { boot } from '../exact.mjs';

const [, , what = 'crowd', OUT = '/tmp/ronin-demon46'] = process.argv, ENV = process.env, W = +(ENV.W || 874), H = +(ENV.H || 402), DPR = +(ENV.DPR || 2);
mkdirSync(OUT, { recursive: true });
const BAL = { EARTH: 0, SWORD: 'sword', BLOOD: 'blood', FIRE: 'fire' }, SAVE = { lessonDone: true, dawnSeen: true, linesSeen: [1, 2, 3, 4, 5, 6, 7], roadSeen: [2, 3, 4, 5, 6, 7] };
export const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
export async function night(n, { w = W, h = H, dpr = DPR, on = +(ENV.ON ?? 1), waves = false } = {}) {
  const g = await boot({ slug: 'ronin', w, h, dpr, save: SAVE });
  await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600);
  await P(g, () => { E._safe = { top: 0, left: 62, right: 62, bottom: 20 }; T.demon.on = arg[1]; geo.pickNight(arg[0]); E.setScene('play'); const S = P.state; if (!arg[2]) { S.waves = []; S.pending = []; S.wtimer = 1e9; } S.inv = 1e9; return 1; }, [n, on, waves]);
  return g;
}
export const level = async (g, lv) => { await P(g, () => { const t = S.night.lv.fire; S.bal = arg ? -(t[arg - 1] + 1) : 0; if (S.pw) for (const k of ['blood', 'fire']) { const d = k === 'blood' ? 2 : 3; if (arg >= d && S.pw.at) S.pw.at[k] = -9; } return 1; }, lv); await g.frames(130); };
export const put = (g, list) => P(g, () => { S.fighters.length = 0; for (const [kit, dx, state, m, up] of arg) { const b = geo.spawn({ kit, s: dx < 0 ? -1 : 1 }); b.x = T.stage.ronin + dx; b.y = b.gy = 325 - 0; b.y = b.gy = S.__gy ?? b.y; b.f = dx < 0 ? 1 : -1; b.speed = 0; b.gt = 99; b.touchAt = -9; b.held = true; if (m != null) b.oni = m; b.__st = state; if (state === 'tell') { b.state = 'tell'; b.wt = 100; b.st = 60 + (up || 0); } else if (state === 'strike') { b.state = 'strike'; b.st = 0.05; b.done = true; } else if (state === 'reel') { b.state = 'reel'; b.st = 0; } else if (state === 'walk') b.pose = kit === 'throw' ? null : 'walk'; } return S.fighters.length; }, list);
const shot = (g, name, clip) => g.page.screenshot({ path: join(OUT, name + '.png'), ...(clip ? { clip } : {}) });
const label = (f, t) => execFileSync('convert', [f, '-gravity', 'south', '-pointsize', String(13 * DPR), '-fill', '#ffffffcc', '-font', 'DejaVu-Sans', '-annotate', '+0+' + 10 * DPR, t, f]);
const CROWD = [['throw', -330, 'walk', 0], ['slash', -190, 'tell', 0], ['armor', -95, 'walk', 1], ['spear', 130, 'walk', 0], ['brute', 235, 'tell', 1], ['heavy', 345, 'walk', 0]];
const LV = (ENV.LEVELS || 'EARTH,SWORD,BLOOD,FIRE').split(','), IX = { EARTH: 0, SWORD: 1, BLOOD: 2, FIRE: 3 };

if (what === 'crowd') {
  const n = +(ENV.NIGHT || 3), files = [], g = await night(n);
  for (const l of LV) { await level(g, IX[l]); await put(g, CROWD); await g.frames(40); await shot(g, `n${n}-${l}`); const f = join(OUT, `n${n}-${l}.png`); label(f, l); files.push(f); }
  execFileSync('convert', [...files, '-append', '-quality', '88', join(OUT, `crowd-n${n}.jpg`)]); console.log(g.errors(), await P(g, () => geo.demon())); await g.close();
}
if (what === 'kinds') { // each kind: rows walk, wind-up, strike (reel too with REEL=1); columns the levels, mask a on the left man, b on the right
  const g = await night(+(ENV.NIGHT || 4), { dpr: 3 }), kits = (ENV.KITS || 'slash,spear,throw,brute,armor,heavy').split(','), st = ENV.REEL ? ['walk', 'tell', 'strike', 'reel'] : ['walk', 'tell', 'strike'], by = {};
  for (const l of LV) { await level(g, IX[l]); for (const k of kits) for (const s of st) { await put(g, [[k, -170, s, 0], [k, 170, s, 1]]); await g.frames(4); await P(g, () => { for (const b of S.fighters) { if (b.__st === 'strike') { b.state = 'strike'; b.st = 0.05; } if (b.__st === 'reel') { b.state = 'reel'; b.st = 0; } } return 1; }); await g.frames(1);
    const c = await P(g, () => { const a = geo.toScreen(T.stage.ronin - 170, 326), k = P.view.s; return [a.x, a.y, k]; }), wd = 190 * c[2], nm = `k-${k}-${s}-${l}`;
    for (const [i, x] of [[0, c[0]], [1, c[0] + 340 * c[2]]]) await shot(g, `${nm}-${i}`, { x: x - wd / 2, y: Math.max(0, c[1] - 235 * c[2]), width: wd, height: 245 * c[2] }); (by[k] ||= {})[s + l] = nm; } }
  for (const k of kits) execFileSync('montage', [...st.flatMap((s) => LV.flatMap((l) => [0, 1].map((i) => join(OUT, `${by[k][s + l]}-${i}.png`)))), '-tile', `${LV.length * 2}x`, '-geometry', '260x+3+3', '-background', '#111', '-quality', '86', join(OUT, `kind-${k}.jpg`)]);
  console.log(g.errors()); await g.close();
}
if (what === 'lord') { // the shogun's three poses, plain and demon
  const g = await night(6, { dpr: 3 }), rows = [];
  for (const l of ['EARTH', 'BLOOD', 'FIRE']) { await level(g, IX[l]); for (const way of [null, 'rope', 'L', 'R']) { await P(g, () => { S.pal = S.pal || { sigs: [], ropes: [] }; S.pal.sigs.length = 0; if (arg) S.pal.sigs.push({ way: arg, at: S.now - 0.15, first: null, n: 1 }); S.clock = 40; return 1; }, way); await g.frames(1);
    const c = await P(g, () => { const a = geo.toScreen(436.5, 107); return [a.x, a.y, P.view.s]; }); const nm = `lord-${l}-${way}`; await shot(g, nm, { x: c[0] - 75, y: 0, width: 150, height: 140 }); rows.push(join(OUT, nm + '.png')); } }
  execFileSync('montage', [...rows, '-tile', '4x', '-geometry', '+4+4', '-background', '#111', '-quality', '90', join(OUT, 'lord.jpg')]); console.log(g.errors()); await g.close();
}
if (what === 'moments') { // the looks that meet the masks: corrosion, stasis, bullet time, the cut, a kunai in the air, a climber, a man sent home, a night lost, the theatre, the gate
  const files = [], tapR = async (g, k) => { const r = await P(g, () => (arg === 'p2' ? geo.p2Rect() : geo.shu()), k); await g.tap(r.x + r.w / 2, r.y + r.h / 2); };
  const say = async (g, n) => { await shot(g, 'm-' + n); const f = join(OUT, `m-${n}.png`); label(f, n); files.push(f); };
  let g = await night(4); await level(g, 3); await put(g, [['armor', -240, 'walk', 0], ['heavy', -130, 'walk', 1], ['armor', 150, 'tell', 1], ['heavy', 280, 'tell', 0]]); await P(g, () => { S.p2.mercy = null; S.p2.blood = { f: 1, fullAt: 0 }; S.p2.show = 'blood'; return 1; }); await g.frames(3); await tapR(g, 'p2'); await g.frames(12); await say(g, 'corrosion-running'); await g.frames(80); await say(g, 'corrosion-after'); await g.close();
  g = await night(4); await level(g, 3); await put(g, CROWD); await P(g, () => { S.p2.blood = null; S.p2.mercy = { f: 1, fullAt: 0 }; S.p2.show = 'mercy'; return 1; }); await g.frames(3); await tapR(g, 'p2'); await g.frames(20); await say(g, 'stasis'); await g.close();
  for (const l of ['BLOOD', 'FIRE']) { g = await night(4); await level(g, IX[l]); await put(g, CROWD); await P(g, () => { S.focus = 1; return 1; }); await g.frames(3); await tapR(g, 'shu'); await g.frames(40); await say(g, 'bullet-time-' + l); await g.close(); }
  for (const l of ['BLOOD', 'FIRE']) { g = await night(2); await level(g, IX[l]); await put(g, [['slash', -120, 'walk', 0], ['brute', 130, 'walk', 1], ['throw', 280, 'tell', 1]]); await g.frames(3); const c = await P(g, () => S.fighters.slice(0, 2).map((b) => { const p = geo.marks(b).chest; return geo.toScreen(p[0], p[1]); })); for (const p of c) { await g.stroke(p.x - 45, p.y - 50, [[0, 0, 0], [4, 90, 100]]); } await P(g, () => { S.shots.push({ x: 600, y: 230, vx: -330, vy: 20, life: 0, age: 0, by: null }); return 1; }); await g.frames(9); await say(g, 'cut-' + l); await g.close(); }
  g = await night(4); await level(g, 2); await put(g, [['slash', -120, 'walk', 0], ['heavy', 160, 'walk', 0]]); await g.frames(3); { const p = await P(g, () => { const h = geo.marks(S.fighters[0]).hand; return geo.toScreen(h[0], h[1]); }); await g.stroke(p.x, p.y - 60, [[0, 0, 0], [5, 0, 75]]); await P(g, () => { for (const [s, u] of [[-1, 0.6], [1, 0.8]]) { const b = geo.spawn({ kit: 'slash', s, arr: 'climb', j: 0.6 }); b.st = T.move.climb * u; } return 1; }); await g.frames(8); await say(g, 'sent-home-and-climbers'); } await g.close();
for (const [f, nm] of [[4, 'night-lost'], [40, 'night-lost-later']]) { g = await night(3, { waves: true }); await P(g, () => { S.bal = -(S.night.lv.fire[2] + 1); return 1; }); await g.frames(500); await P(g, () => { S.inv = 0; S.lives = 1; return 1; }); await g.until(() => window.__engine.game.scenes.play.state.over, 1500); await g.frames(f); await say(g, nm); await g.close(); }
  for (const [n, name] of [[7, 'theatre'], [5, 'gate'], [6, 'palace']]) { g = await night(n, { waves: true }); await P(g, () => { S.bal = -(S.night.lv.fire[1] + 1); return 1; }); await g.frames(330); await say(g, name + '-BLOOD'); await P(g, () => { S.bal = -(S.night.lv.fire[2] + 1); return 1; }); await g.frames(240); await say(g, name + '-FIRE'); console.log(n, g.errors()); await g.close(); }
  execFileSync('montage', [...files, '-tile', '2x', '-geometry', '1000x+4+4', '-background', '#111', '-quality', '86', join(OUT, 'moments.jpg')]);
}
if (what === 'gif') { // a fight at FIRE: the night's own men, real strokes through the input path (order.mjs's player), a picture every third frame
  const { framesToGif } = await import('../../sketch.mjs'), { rmSync } = await import('node:fs'), D = join(OUT, 'gif'); rmSync(D, { recursive: true, force: true }); mkdirSync(D, { recursive: true });
  const n = +(ENV.NIGHT || 6), g = await night(n, { dpr: 1, waves: true }); await P(g, () => { S.bal = -(S.night.lv.fire[2] + 1); return 1; }); await g.frames(+(ENV.SKIP || 700));
  let st = null, k = 0; const N = +(ENV.SECS || 7) * 20;
  for (let i = 0; i < N * 3; i++) {
    if (st) { st.k++; await g.move(st.x + st.k * st.dx, st.y + st.k * 22); if (st.k === 5) { await g.up(st.x + 5 * st.dx, st.y + 110); st = null; } }
    else if (i % +(ENV.EVERY || 70) === 30) { const p = await P(g, () => { const e = S.fighters.find((m) => !m.dead && !m.disarmed && !m.gone && !geo.hid(m) && geo.inView(m)); if (!e) return null; const q = geo.marks(e).chest; return geo.toScreen(q[0], q[1] - 55); }); if (p) { st = { k: 0, x: p.x, y: p.y, dx: k++ % 2 ? 6 : -6 }; st.x -= 2.5 * st.dx; await g.down(st.x, st.y); } }
    await g.frames(1); if (i % 3 === 0) await g.page.screenshot({ path: join(D, String(i).padStart(5, '0') + '.png') });
  }
  console.log(framesToGif(D, join(OUT, 'fire-fight.gif'), 20, 560), g.errors()); await g.close();
}
