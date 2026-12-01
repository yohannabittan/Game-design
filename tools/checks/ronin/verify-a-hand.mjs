// The verifier's checks for v0.4 A1: a chop straight through the drawn fist disarms, whatever its length or speed; and in which poses the fist
// can't be reached before the body. Fighters are held in a pose (_verify-a-kit.mjs) and chopped through the centre of the hand disc.
import { open, POSES, place, info, strokeAt } from './_verify-a-kit.mjs';

export default async function (t) {
  const g = await open(t, 844, 390);
  const T = await g.S(() => ({ attacks: T.attacks, fighters: T.fighters }));
  // the same chop (straight down through the fist's centre), only its length and speed changed
  for (const [kit, pn] of [['throw', 'walk-a'], ['throw', 'tell-early'], ['throw', 'walk-b'], ['slash', 'walk-a'], ['brute', 'walk-a'], ['heavy', 'walk-a']]) {
    const got = [];
    for (const L of [20, 25, 30, 40, 60]) for (const n of [1, 2, 4]) {
      const id = await place(g, kit, 1, POSES[pn](T, kit)); await g.frames(2);
      const I = await info(g, id);
      got.push(`${L}/${n}:${await strokeAt(g, id, [I.h[0], I.h[1] - L], [I.h[0], I.h[1] + L], n)}`);
      await g.frames(3);
    }
    const bad = got.filter((s) => !s.endsWith('disarm'));
    t.ok(`${kit} ${pn}: a chop through the fist disarms at every length and speed (15 chops)`, !bad.length, `not a disarm: ${bad.join(' ')}`);
  }
  // the spearman winding up: is there any way to his hand before his body?
  const dirs = [];
  for (let a = 0; a < 16; a++) {
    const id = await place(g, 'spear', 1, POSES['tell-glint'](T, 'spear')); await g.frames(2);
    const I = await info(g, id), u = [Math.cos(a * Math.PI / 8), Math.sin(a * Math.PI / 8)];
    dirs.push(await strokeAt(g, id, [I.h[0] - u[0] * 40, I.h[1] - u[1] * 40], [I.h[0] + u[0] * 40, I.h[1] + u[1] * 40], 3));
    await g.frames(3);
  }
  t.ok('the spearman at the glint can be disarmed from some direction (16 chops through his fist)', dirs.includes('disarm'), dirs.join(','));
}
