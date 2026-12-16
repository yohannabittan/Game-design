// Verifier v65, acceptance 7's cost: frame time at FIRE with four men burning at once (this build) against four men falling (the live build),
// at 4x CPU throttle, 874x402. Timed in real time (not exact; outside the suite): each frame stepped in the page, then a 1-pixel readback so
// it really draws; the real clock is Performance.prototype.now. Rounds alternate live, this, live, this... Set up by hand (said): the lessons
// done, an empty roof, four throwers placed and held in a row, FIRE given (S.bal, S.pw.at); the four are cut by one real stroke across them.
// LIVE=<dir> required. ROUNDS (default 6).
import { open, putThrower, line, scr } from './_verify-v65-kit.mjs';

async function round(t, root) {
  const g = await open(t, { w: 874, h: 402, night: 2, empty: true, root });
  await g.S(() => { S.bal = -300; S.pw.at.blood = 0; S.pw.at.fire = 0; return 1; });
  const ids = []; for (const dx of [70, 110, 150, 190]) ids.push(await putThrower(g, 437 + dx));
  await g.frames(40);
  const cdp = await g.page.context().newCDPSession(g.page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const idle = await g.ev(() => { const pn = () => Performance.prototype.now.call(performance), c = document.querySelector('canvas').getContext('2d'), d = []; for (let i = 0; i < 30; i++) { const a = pn(); window.__replay.frame([]); c.getImageData(0, 0, 1, 1); d.push(pn() - a); } return d; });
  const ys = await g.S(() => arg.map((id) => { const b = geo.bodySeg(S.fighters.find((f) => f.id === id)); return (b[1] + b[3]) / 2; }), ids);
  const y = ys.reduce((a, b) => a + b, 0) / ys.length, a = await scr(g, 437 + 40, y), b = await scr(g, 437 + 230, y);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await line(g, [a.x, a.y], [b.x, b.y], 6);
  const kills = await g.S(() => S.kills);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const fall = await g.ev(() => { const pn = () => Performance.prototype.now.call(performance), c = document.querySelector('canvas').getContext('2d'), d = []; for (let i = 0; i < 54; i++) { const a = pn(); window.__replay.frame([]); c.getImageData(0, 0, 1, 1); d.push(pn() - a); } return d; });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await g.close();
  const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, p95 = (v) => v.slice().sort((a, b) => a - b)[Math.floor(v.length * 0.95)];
  return { kills, idle: mean(idle), fall: mean(fall), p95: p95(fall), worst: Math.max(...fall) };
}
export default async function (t) {
  const LIVE = process.env.LIVE, N = +(process.env.ROUNDS || 6), A = [], B = [];
  for (let r = 0; r < N; r++) { A.push(await round(t, LIVE)); B.push(await round(t, undefined)); }
  const med = (v) => v.slice().sort((a, b) => a - b)[Math.floor(v.length / 2)];
  const s = (R) => ({ kills: R.map((r) => r.kills), idle: +med(R.map((r) => r.idle)).toFixed(2), fall: +med(R.map((r) => r.fall)).toFixed(2), p95: +med(R.map((r) => r.p95)).toFixed(2), worst: +Math.max(...R.map((r) => r.worst)).toFixed(2) });
  const live = s(A), cand = s(B);
  console.log('V65-PERF ' + JSON.stringify({ live, cand, rounds: N }));
  t.ok(`four cut at once in every round (live ${live.kills}, this ${cand.kills})`, A.every((r) => r.kills === 4) && B.every((r) => r.kills === 4));
  t.ok(`frame time, four burning at 4x: ${cand.fall} ms (median of means) against live's four falling ${live.fall} ms: within 1.5 ms`, cand.fall - live.fall <= 1.5);
}
