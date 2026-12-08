// Verifier of ronin-v46: a person who means to butcher. Three-pass scribbles of many kinds (wide, tight, along him, from on him or beside him,
// uneven, rounded, diagonal), drawn as a mouse, a 60 Hz and a 120 Hz thumb, fast and slow, over each kind of man that can be cut in one touch.
// Each should end with one BUTCHERED, three ticks, the number at -3.
import { P, touch, night, place, state, scribble, toScr } from './_verify-v46-kit.mjs';

const SHAPES = {
  'across, 50 each way': {},
  'tight, 28 each way': { amps: [28, 28, 28, 28] },
  'wide, 90 each way': { amps: [90, 90, 90, 90], drift: 8 },
  'diagonal': { phi: 0.6 },
  'along his body': { phi: Math.PI / 2, amps: [45, 45, 45, 45] },
  'begun on his chest': { s0: 0 },
  'begun well beside him': { s0: 1.8 },
  'uneven legs': { amps: [70, 30, 60, 25] },
  'rounded corners (zig-zag of curves)': { round: 18 },
  'four passes': { amps: [50, 50, 50, 50, 50] },
};
const HANDS = { // [perFrame, screen px a move]
  'a mouse (30 px a frame)': [1, 30], '60 Hz thumb (600 px/s)': [1, 10], '120 Hz thumb (480 px/s)': [2, 4], 'a quick flick (1500 px/s)': [1, 25], 'slow (180 px/s)': [1, 3],
};

export default async function (t) {
  for (const [w, h, kits, hands] of [[844, 390, ['throw', 'slash', 'brute', 'spear'], Object.keys(HANDS)], [667, 375, ['throw', 'brute'], ['a mouse (30 px a frame)', '120 Hz thumb (480 px/s)', 'slow (180 px/s)']]]) {
    const g = await night(t, { w, h, n: 4 });
    let all = 0, good = 0; const bad = [];
    for (const kit of kits) for (const hand of hands) for (const [sname, sh] of Object.entries(SHAPES)) {
      const [m] = await place(g, [{ kit, dx: 150 }]);
      const c = sh.phi === Math.PI / 2 ? [m.chest[0], m.chest[1] + 12] : m.chest;
      const pts = await toScr(g, scribble(c, sh));
      const [pf, px] = HANDS[hand];
      await touch(g, pts, { perFrame: pf, px });
      await g.frames(3);
      const r = await state(g);
      // v0.24.1 builder: a slow scribble's last half-leg after the third cut outlasts BUTCHERED's call-out (0.625 s), so its word may be gone by the
      // lift: then the score says it (one kill pays 60 or more only butchered)
      const ok = r.kills === 1 && r.bal === -3 && (r.calls.length === 1 ? r.calls[0][0] === 'butcher' && r.calls[0][1] === 3 : !r.calls.length && r.score >= 60);
      all++; if (ok) good++; else bad.push(`${kit} / ${hand} / ${sname}: ${JSON.stringify(r)}`);
      t.ok(`${w}x${h}, night 4, a ${kit}, ${hand}, ${sname}: one touch of three passes: BUTCHERED, -3`, ok, JSON.stringify(r));
      await g.frames(100);
    }
    t.ok(`${w}x${h}: ${good} of ${all} meant scribbles butchered`, good === all, bad.slice(0, 6).join(' || '));
    await g.close();
  }
}
