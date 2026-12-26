// Verifier, v0.45 (long: the suite skips it): every dawn panel and every ending at the three sizes, words whole and inside the safe area, off the
// notch, off the picture and off each other, and the buttons wake after each run.
import { SIZES, VET, open, win, begun, waits, rd, ready, placed } from './_verify-v74-kit.mjs';
const NIGHT = { forest: 2, pass: 3, down: 4, gate: 5, theatre: 7, palace: 6 }, BAL = { earth: 0, mercy: 32, blood: -32 };
const COUNT = { earth: 1, mercy: 3, blood: 3 }, ENDING = { earth: 4, mercy: 5, blood: 4 };
export default async function (t) {
  for (const [tag, w, h, safe] of SIZES) { const g = await open(t, { w, h, safe, data: { ...VET, readings: { student: { mercy: 'seen' } } } });
    for (const key in NIGHT) for (const road in BAL) { const T = `${tag} ${key} ${road}`; await win(g, NIGHT[key], BAL[road]); t.ok(`${T}: begins`, await begun(g)); const n = (await rd(g)).Q.length; t.eq(`${T}: its number of panels`, n, (key === 'palace' ? ENDING : COUNT)[road]);
      for (let i = 0; i < n; i++) { await waits(g); await g.frames(6); await g.tap(w / 2, h / 2); await g.frames(3); }
      t.eq(`${T}: all placed`, await placed(g), []); t.ok(`${T}: the buttons wake`, await ready(g)); }
    await g.close(); }
}
