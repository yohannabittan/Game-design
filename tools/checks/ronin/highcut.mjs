// A fighter you can see is cut by one stroke through his drawn body: on the higher roof, crouching, mid-drop, on the beam, at the top of
// a hop or a leap, and climbing (only once he shows above the edge). Both phone sizes.
import { duel, mid, cut, fighter, S } from './_kit.mjs';

// a fighter of `kit` held in `state` at dx from the ronin; y is where his feet are
const place = (g, { kit, dx, state, up = 0 }) => g.ev((o) => {
  const P = window.__engine.game.scenes.play, T = window.__engine.game.TUNING, G = P.geo;
  const b = G.spawn({ kit: o.kit, s: o.dx < 0 ? -1 : 1 });
  b.x = T.stage.ronin + o.dx; b.speed = 0; b.gt = 99; b.state = o.state; b.f = -b.s; b.st = 0; b.wt = 100;
  if (o.up) b.y = b.gy = T.stage.ground - T.stage.upper;
  if (o.state === 'walkh' || o.state === 'run') { b.tx = b.x; b.land = T.stage.ronin; b.st = 0; }
  if (o.state === 'leap' || o.state === 'fly') { b.y = T.stage.ground - o.up; b.vx = 0; b.vy = 0; b.done = false; }
  return b.id;
}, { kit, dx, state, up });

export default async function (t) {
  const phases = [
    ['on the higher roof', { kit: 'throw', state: 'walkh', up: 150 }],
    ['crouching to drop', { kit: 'throw', state: 'cr', up: 150 }],
    ['running the beam', { kit: 'hop', state: 'run', up: 150 }],
    ['mid-drop', { kit: 'throw', state: 'leap', up: 90 }],
    ['at the top of a leap', { kit: 'hop', state: 'leap', up: 150 }],
    ['at the top of a hop', { kit: 'hop', state: 'fly', up: 60 }],
    ['climbing, head above the edge', { kit: 'hop', state: 'climb', up: 0, st: 0.8 }],
  ];
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { w, h });
    for (const [name, o] of phases) {
      for (const dx of [-170, 170]) {
        const id = await place(g, { ...o, dx });
        if (o.state === 'climb') await g.ev(([id, st]) => { const e = window.__engine.game.scenes.play.state.fighters.find((f) => f.id === id); e.st = st; }, [id, o.st]);
        const b = await shape(g, id);
        await cut(g, b, Math.PI / 2, 90);
        await g.frames(6);
        const dead = !(await fighter(g, id));
        t.ok(`${w}x${h}: one stroke cuts the fighter ${name} (${dx < 0 ? 'left' : 'right'})`, dead, JSON.stringify(b));
        await g.ev(() => { const S = window.__engine.game.scenes.play.state; S.fighters.length = 0; S.shots.length = 0; S.rn.exp = 0; });
      }
    }
    // the exception: a climber whose head is still under the roof's edge can't be cut
    const id = await place(g, { kit: 'hop', dx: 170, state: 'climb' });
    const b = await shape(g, id);
    await cut(g, b, Math.PI / 2, 90);
    await g.frames(6);
    t.ok(`${w}x${h}: a climber fully under the edge is passed through`, !!(await fighter(g, id)));
  }
}
// where a stroke through his drawn body should go: the middle of what is drawn
async function shape(g, id) {
  const s = await g.ev((id) => { const P = window.__engine.game.scenes.play, e = P.state.fighters.find((f) => f.id === id); return P.geo.bodySeg(e); }, id);
  return mid(s);
}
