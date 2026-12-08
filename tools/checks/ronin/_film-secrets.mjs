// prd-v0.26's frames, from the real game on the fake clock.   node tools/checks/ronin/_film-secrets.mjs [look|still|gif] [outdir]
// look: the road at both sizes, dragged to both ends, stills to the out dir. still: frames-v26/secrets.jpg (a plain stop, an UNTOUCHED stop, a
// BLOODLESS stop and one with both, at 844 x 390 and 667 x 375). gif: frames-v26/dawn.gif, a dawn earning both on night 4.
import { mkdirSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { boot } from '../exact.mjs';

const what = process.argv[1].endsWith('_film-secrets.mjs') ? process.argv[2] || 'look' : null, OUTD = 'docs/games/ronin/frames-v26';
const tmp = (n) => { const d = process.argv[3] || join(tmpdir(), 'ronin-s-' + n); rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); return d; };
// the save the frames and secrets.mjs share: UNTOUCHED on night 2, BLOODLESS on night 3, both on night 4, night 1 plain
export const SAVE = { __v: 11, data: { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4], crestSeen: true, dawn4Seen: true, memGlow: [], last: 4, untouchedSeen: true, bloodlessSeen: true,
  nights: { 1: { best: 500, seals: { fire: 'sword' } }, 2: { best: 900, seals: { void: 'light', earth: 'earth' }, marks: { untouched: true } }, 3: { best: 700, seals: { fire: 'blood' }, marks: { bloodless: true } }, 4: { best: 800, seals: { void: 'wind', fire: 'sword' }, marks: { untouched: true, bloodless: true } } } } };
export async function roadAt(g, off) { // the road with its left edge at `off` road units (clamped by the game), the breath held still
  await g.ev(() => { const E = window.__engine; E.save.set('last', 4); E.setScene('journey'); });
  await g.frames(40);
  await g.ev((o) => { const J = window.__engine.game.scenes.journey; J.off = Math.max(0, Math.min(J.road().max, o)); J.vel = 0; }, off); await g.frames(2);
}

async function look() {
  const D = tmp('look');
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await boot({ slug: 'ronin', w, h, dpr: 2, raw: SAVE });
    for (const off of [0, 935 - w / (h / 402) / 2, 9999]) { await roadAt(g, off); await g.page.screenshot({ path: `${D}/road-${w}-${Math.round(off)}.png` }); }
    await g.close();
  }
  console.log(readdirSync(D).map((f) => join(D, f)).join('\n'));
}
if (what === 'look') await look();

async function still() { // secrets.jpg: per size, the road at its left end (stops 1 to 3) and its right end (stop 4), cropped to the stops
  const D = tmp('still'), rows = [];
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await boot({ slug: 'ronin', w, h, dpr: 2, raw: SAVE }), k = h / 402;
    await roadAt(g, 0); const a = `${D}/l-${w}.png`; await g.page.screenshot({ path: a });
    await roadAt(g, 935 - w / k / 2); const b = `${D}/r-${w}.png`; await g.page.screenshot({ path: b });
    const off = await g.ev(() => window.__engine.game.scenes.journey.off);
    const cw = Math.round(175 * k * 2), ch = Math.round(292 * k * 2), cy = Math.round(105 * k * 2), crop = (src, x, out) => execFileSync('convert', [src, '-crop', `${cw}x${ch}+${Math.max(0, Math.round(x * 2) - Math.round(60 * k * 2))}+${cy}`, '+repage', out]);
    const parts = [[a, 172 * k, 'plain'], [a, 378 * k, 'UNTOUCHED'], [a, 548 * k, 'BLOODLESS'], [b, (935 - off) * k, 'both']];
    const tiles = parts.map(([src, x, cap], i) => { const o = `${D}/t-${w}-${i}.png`; crop(src, x, o); execFileSync('convert', [o, '-gravity', 'south', '-background', '#0a0709', '-splice', '0x30', '-fill', '#fbeedd', '-pointsize', '22', '-annotate', '+0+4', `${cap}  ${w}x${h}`, o]); return o; });
    const row = `${D}/row-${w}.png`; execFileSync('convert', [...tiles, '-background', '#0a0709', '-splice', '6x0', '+append', row]); rows.push(row);
    await g.close();
  }
  mkdirSync(OUTD, { recursive: true }); const out = `${OUTD}/secrets.jpg`;
  execFileSync('convert', [...rows, '-background', '#0a0709', '-gravity', 'west', '-append', '-quality', '86', out]); console.log(out);
}
if (what === 'still') await still();

// a night won untouched and bloodless by real strokes: night `id`, a swordsman sent home through his hand, nobody fallen, no heart lost; the
// clock run down (set up: the save, the waves off, the clock). Returns the game at the dawn's start.
export async function wonClean(g, id, nights = {}) {
  const { put, cut } = await import('./_kit.mjs');
  await g.ev(([id, nights]) => { const E = window.__engine, P = E.game.scenes.play; E.save.set('lessonDone', true); E.save.set('dawnSeen', true); E.save.set('dawn4Seen', true); E.save.set('crestSeen', true); E.save.set('nights', nights); P.geo.pickNight(id); E.setScene('play'); }, [id, nights]); await g.frames(2);
  await g.ev(() => { const S = window.__engine.game.scenes.play.state; S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; });
  const m = await put(g, { kit: 'slash', dx: -110 }), h = await g.ev((m) => { const P = window.__engine.game.scenes.play; return P.geo.handW(P.state.fighters.find((e) => e.id === m)); }, m);
  await cut(g, h, Math.PI / 2 + 0.5, 70); await g.frames(30);
  await g.ev(() => { const S = window.__engine.game.scenes.play.state; S.fighters = S.fighters.filter((e) => e.dead || e.disarmed); S.shots = []; S.clock = 0.02; });
  await g.until(() => !!window.__engine.game.scenes.play.state.dawn, 900);
}
async function dawnFilm(gif) {
  const D = tmp('dawn'), sizes = gif ? [[667, 375]] : [[844, 390], [667, 375]];
  for (const [w, h] of sizes) {
    const g = await boot({ slug: 'ronin', w, h, dpr: gif ? 1 : 2 }); await wonClean(g, 4);
    const d = await g.ev(() => { const D = window.__engine.game.scenes.play.state.dawn; return { name: D.nameAt, seal: D.sealAt[0], ready: D.readyAt, marks: D.marks, flower: D.flowerAt }; });
    console.log(JSON.stringify(d));
    if (gif) { let n = 0; for (let t = d.name - 0.6; t <= d.ready + 0.6; t += 1 / 12) { await g.ev((t) => { window.__engine.game.scenes.play.state.dawn.t = t; }, t); await g.frames(1); await g.ev((t) => { window.__engine.game.scenes.play.state.dawn.t = t; }, t); await g.page.screenshot({ path: `${D}/f${String(n++).padStart(4, '0')}.png` }); } }
    else for (const t of [d.name + 0.5, d.flower + 0.5, d.ready + 0.5]) { await g.ev((t) => { window.__engine.game.scenes.play.state.dawn.t = t; }, t); await g.frames(1); await g.ev((t) => { window.__engine.game.scenes.play.state.dawn.t = t; }, t); await g.page.screenshot({ path: `${D}/dawn-${w}-${t.toFixed(1)}.png` }); }
    await g.close();
  }
  if (gif) { mkdirSync(OUTD, { recursive: true }); const out = `${OUTD}/dawn.gif`; execFileSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', '-framerate', '12', '-i', `${D}/f%04d.png`, '-vf', 'scale=534:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer', out]); console.log(out); }
  else console.log(readdirSync(D).map((f) => join(D, f)).join('\n'));
}
if (what === 'dawn' || what === 'gif') await dawnFilm(what === 'gif');
