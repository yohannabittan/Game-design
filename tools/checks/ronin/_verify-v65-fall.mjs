// Verifier v65, acceptance 7: the fall. Below FIRE a cut man's fall is drawn as on the live build (pixel for pixel, the same stroke); at FIRE he
// leaves no blood and is gone by 1 s. Set up by hand: the lessons done, an empty roof, one thrower placed and held; FIRE given by setting the
// number and the powers reached (S.bal, S.pw.at). LIVE=<dir> is a copy of the live build (git archive HEAD), for the comparison; OUT=<dir> for frames.
import { open, putThrower, line, scr } from './_verify-v65-kit.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';

const LIVE = process.env.LIVE, OUT = process.env.OUT;
async function fall(t, root, fire, tag) {
  const g = await open(t, { w: 874, h: 402, night: 2, empty: true, root });
  if (fire) await g.S(() => { S.bal = -200; S.pw.at.blood = 0; S.pw.at.fire = 0; return 1; });
  const id = await putThrower(g, 437 + 120); await g.frames(30);
  const b = await g.S(() => geo.bodySeg(S.fighters.find((f) => f.id === arg)), id);
  const m = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], a = await scr(g, m[0] - 40, m[1] - 30), c = await scr(g, m[0] + 40, m[1] + 30);
  await line(g, [a.x, a.y], [c.x, c.y], 4);
  const st = await g.S(() => ({ kills: S.kills, halves: S.halves.length, decals: S.decals.length, parts: S.parts.length, burns: geo.burns ? geo.burns() : null }));
  const shots = [], track = [];
  for (const f of [6, 12, 24, 36, 48, 60, 72]) {
    await g.frames(f - (shots.length ? [6, 12, 24, 36, 48, 60, 72][shots.length - 1] : 0));
    const buf = await g.page.screenshot({ clip: { x: 437 + 0, y: 60, width: 437, height: 342 } });
    shots.push(buf);
    track.push(await g.S(() => ({ halves: S.halves.map((h) => [Math.round(h.x), Math.round(h.y), +h.r.toFixed(2), +h.age.toFixed(2)]), decals: S.decals.length, burns: geo.burns ? geo.burns() : null })));
    if (OUT) { mkdirSync(OUT, { recursive: true }); writeFileSync(`${OUT}/fall-${tag}-${f}.png`, buf); }
  }
  await g.close();
  return { st, shots, track };
}
export default async function (t) {
  const cand = await fall(t, undefined, false, 'cand-low');
  t.eq('below FIRE: the stroke felled him', cand.st.kills, 1);
  t.ok('below FIRE: his pieces fly (a piece has left the cut point by 0.4 s)', cand.track[2].halves.some((h) => Math.abs(h[0]) + Math.abs(h[1]) > 20), JSON.stringify(cand.track[2]));
  if (LIVE) {
    const live = await fall(t, LIVE, false, 'live-low');
    let same = 0; for (let i = 0; i < cand.shots.length; i++) if (Buffer.compare(cand.shots[i], live.shots[i]) === 0) same++;
    t.eq(`below FIRE: the fall's frames as on the live build, pixel for pixel (${same} of ${cand.shots.length} the same)`, same, cand.shots.length);
    const lf = await fall(t, LIVE, true, 'live-fire');
    console.log('V65-FALL live fire ' + JSON.stringify(lf.st));
  }
  const fire = await fall(t, undefined, true, 'cand-fire');
  t.eq('at FIRE: the stroke felled him', fire.st.kills, 1);
  t.eq('at FIRE: no blood on the ground as he falls', fire.st.decals, 0);
  t.ok('at FIRE: no blood on the ground at any time after', fire.track.every((x) => x.decals === 0), JSON.stringify(fire.track.map((x) => x.decals)));
  t.ok('at FIRE: gone by 1 s (no burn left at 72 frames)', fire.track[6].burns.length === 0, JSON.stringify(fire.track[6]));
  console.log('V65-FALL ' + JSON.stringify({ cand: { st: cand.st, track: cand.track }, fire: { st: fire.st, track: fire.track } }));
}
