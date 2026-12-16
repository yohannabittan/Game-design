// v0.13, the journey is the road: where a stop's moon is on the screen, and a night started from it, for the checks that only need to get there.
// The stops' ground points are the PRD's (stage units on the 1903 x 402 scroll, whose height fills the screen's); the moon sits 98 above.
export const AT = [[172, 321], [378, 361], [548, 302], [935, 347], [1185, 232], [1688, 184]]; // v0.31: the gate's, the fifth; v0.36: the palace's, the sixth
export const MOON = 98;
export const road = (g) => g.ev(() => window.__engine.game.scenes.journey.road());
// the screen point of stop i's moon at the scroll as it stands; with view, the scroll is first set so the stop is in view (a check of getting
// there, not of dragging: road.mjs drags)
export async function moonAt(g, i, view = true) {
  if (view) await g.ev(([x]) => { const E = window.__engine, J = E.game.scenes.journey, k = E.h / 402, vw = E.w / k; if (J.road().on && (x - J.off < 60 || x - J.off > vw - 60)) J.off = Math.max(0, Math.min(J.road().max, x - vw / 2)); }, AT[i]);
  return g.ev(([x, y, m]) => { const E = window.__engine, J = E.game.scenes.journey; if (!J.road().on) { const s = Math.min(E.w / 874, E.h / 402), ox = (E.w - 874 * s) / 2, oy = (E.h - 402 * s) / 2, R = [[122, 300], [304, 262], [486, 222], [668, 184], [852, 150], [700, 128]][[172, 378, 548, 935, 1185, 1688].indexOf(x)]; return [R[0] * s + ox, (R[1] - 98) * s + oy]; } const k = E.h / 402; return [(x - J.off) * k, (y - m) * k]; }, [...AT[i], MOON]);
}
// a tap on night n's stop, and further taps to skip his walk, end the painting and the notice: the night begins
export async function startNight(g, n) {
  const [x, y] = await moonAt(g, n - 1); await g.tap(x, y); await g.frames(2);
  for (let k = 0; k < 4 && await g.ev(() => window.__engine.sceneName === 'journey'); k++) { await g.tap(x, y); await g.frames(2); } // v0.16.1: a tap skips the walk, then ends an unseen stop's painting, then its notice
  return g.until(() => window.__engine.sceneName !== 'journey', 90);
}
