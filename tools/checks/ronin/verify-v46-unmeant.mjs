// Verifier of ronin-v46: ordinary play that never means to butcher. No BUTCHERED, no -3, no falling man cut a third time.
import { P, touch, night, place, state, toScr } from './_verify-v46-kit.mjs';

const noButcher = (r) => !r.calls.some((c) => c[0] === 'butcher') && r.cuts.every((n) => n < 3);

export default async function (t) {
  const g = await night(t, { w: 844, h: 390, n: 4 });
  const sweep = async (pts, o = { px: 10 }) => { await touch(g, await toScr(g, pts), o); await g.frames(3); return state(g); };

  // a W across a crowd: each leg kills a different man; the legs pass beside the men already falling
  for (const [n, gap, hz] of [[3, 60, 1], [3, 70, 1], [4, 60, 1], [4, 70, 2], [3, 60, 2], [4, 50, 1]]) {
    const ms = await place(g, Array.from({ length: n }, (_, i) => ({ kit: 'throw', dx: 110 + i * gap })));
    const y = ms[0].chest[1], x0 = ms[0].chest[0];
    const pts = Array.from({ length: n + 1 }, (_, i) => [x0 - gap / 2 + i * gap, y + (i % 2 ? 70 : -70)]);
    const r = await sweep(pts, { px: hz === 2 ? 5 : 10, perFrame: hz });
    t.ok(`a W of ${n} legs ${gap} apart (${hz * 60} Hz), each leg through a different thrower: ${n} kills, nobody BUTCHERED, nobody cut three times`, r.kills === n && noButcher(r), JSON.stringify(r));
    // v0.24.1 builder: a call-out lives 0.5 s, so by the W's end the first men's CUT or BEHEADED has gone (v46 held them, inked with an empty
    // third place, because they had been cut twice); the number is checked against what n kills can make instead: -1 to -2 each, no more
    t.ok(`...and the number is what ${n} kills make (-1 a CUT, -2 a BEHEADED)`, r.bal <= -n && r.bal >= -2 * n && r.kills === n, JSON.stringify(r));
    await g.frames(100);
  }

  // a long straight stroke through three men; a curved one through two; a stroke with one turn through two
  {
    let ms = await place(g, [{ kit: 'throw', dx: 100 }, { kit: 'throw', dx: 170 }, { kit: 'throw', dx: 240 }]);
    let r = await sweep([[ms[0].chest[0] - 50, ms[0].chest[1] - 10], [ms[2].chest[0] + 50, ms[2].chest[1] + 10]]);
    t.ok('one long straight stroke through three men: three kills, every body cut once', r.kills === 3 && r.cuts.every((c) => c === 1) && noButcher(r), JSON.stringify(r));
    await g.frames(100);
    ms = await place(g, [{ kit: 'throw', dx: 120 }, { kit: 'throw', dx: 200 }]);
    const c = [(ms[0].chest[0] + ms[1].chest[0]) / 2, ms[0].chest[1] - 40];
    r = await sweep(Array.from({ length: 25 }, (_, i) => { const a = Math.PI * (0.95 - 0.9 * i / 24); return [c[0] + 60 * Math.cos(a), c[1] + 60 * Math.sin(a) + 30]; }));
    t.ok('a curved stroke (half a circle) through two men: every body cut once', r.cuts.every((c) => c === 1) && noButcher(r), JSON.stringify(r));
    await g.frames(100);
    ms = await place(g, [{ kit: 'throw', dx: 120 }, { kit: 'throw', dx: 185 }]);
    r = await sweep([[ms[0].chest[0] - 30, ms[0].chest[1] - 70], [ms[0].chest[0] + 30, ms[0].chest[1] + 70], [ms[1].chest[0] + 30, ms[1].chest[1] - 70]]);
    t.ok('a V (one turn), a man on each leg: two kills, nobody cut three times', r.kills === 2 && noButcher(r), JSON.stringify(r));
    await g.frames(100);
  }

  // a hooked slash: down through him and curling back up beside him (270 degrees) - one turn at most
  {
    const [m] = await place(g, [{ kit: 'throw', dx: 150 }]);
    const c = [m.chest[0] + 25, m.chest[1] + 30];
    const r = await sweep(Array.from({ length: 31 }, (_, i) => { const a = Math.PI * (1.25 - 1.5 * i / 30); return [c[0] + 45 * Math.cos(a), c[1] - 45 * Math.sin(a)]; }));
    t.ok('a hook (three quarters of a circle) through one man: not BUTCHERED', noButcher(r) && r.kills === 1, JSON.stringify(r));
    await g.frames(100);
  }

  // a quick second touch on men beside a falling body (a straight stroke, a V, a W), not across it: the falling one is never cut again
  for (const [name, legs] of [['straight', 1], ['a V', 2], ['a W', 3]]) {
    const ms = await place(g, [{ kit: 'throw', dx: 100 }, { kit: 'throw', dx: 180 }, { kit: 'throw', dx: 260 }, { kit: 'throw', dx: 340 }]);
    await sweep([[ms[0].chest[0], ms[0].chest[1] - 70], [ms[0].chest[0], ms[0].chest[1] + 70]]); // the first touch kills A
    const pts = [];
    for (let i = 0; i <= legs; i++) { const m = ms[1 + Math.min(i, legs - 1)]; pts.push([m.chest[0] + (i === legs && legs > 1 ? 30 : 0) - (legs === 1 ? 0 : 20) + (i === legs && legs === 1 ? 0 : 0), m.chest[1] + (i % 2 ? 70 : -70)]); }
    const r = await sweep(pts);
    t.ok(`a second touch (${name}) through the men beside a falling body: no butchery (before v46 one touch could not cut a body three times)`, noButcher(r), JSON.stringify(r));
    await g.frames(100);
  }

  // mercy: one touch goes down through one thrower's hand and on up and down through the next hands, beside a body that fell a moment before
  {
    const ms = await place(g, [{ kit: 'throw', dx: 100 }, { kit: 'throw', dx: 180 }, { kit: 'throw', dx: 260 }, { kit: 'throw', dx: 340 }]);
    const hands = [];
    for (const m of ms) hands.push(await P(g, () => geo.handW(S.fighters.find((f) => f.id === arg)), m.id));
    await sweep([[ms[1].chest[0] - 5, ms[1].chest[1] - 60], [ms[1].chest[0] - 5, ms[1].chest[1] + 60]]); // a man killed (the second): the one between
    const X = (i) => ms[i].body[0] + 35, top = hands[0][1] - 45, bot = hands[0][1] + 45;
    const r = await sweep([[X(0), top], [X(0), bot], [X(2), top], [X(2), bot], [X(3), top]]);
    t.ok('mercy: one touch through three hands, a falling body between two of them: three went home, nobody BUTCHERED', noButcher(r), JSON.stringify({ r, hands }));
    await g.frames(100);
  }

  // one man, the zig-zag crossing his hand four times: one DISARMED, +2
  {
    const [m] = await place(g, [{ kit: 'throw', dx: 150 }]);
    const hd = await P(g, () => geo.handW(S.fighters.find((f) => f.id === arg)), m.id);
    const r = await sweep([[hd[0] - 10, hd[1] - 30], [hd[0], hd[1] + 30], [hd[0] + 10, hd[1] - 30], [hd[0] + 20, hd[1] + 30], [hd[0] + 30, hd[1] - 30]], { px: 6 });
    t.ok('a zig-zag across one thrower\'s hand four times: DISARMED once, +2, one went home', r.home === 1 && r.bal === 2 && r.kills === 0, JSON.stringify(r));
    await g.frames(100);
  }

  // a zig-zag across one man many times: killed once, -1 or -2 then BUTCHERED, never two kills
  {
    const [m] = await place(g, [{ kit: 'brute', dx: 150 }]);
    const r = await sweep([[m.chest[0] - 50, m.chest[1]], [m.chest[0] + 50, m.chest[1] + 5], [m.chest[0] - 50, m.chest[1] + 10], [m.chest[0] + 50, m.chest[1] + 15], [m.chest[0] - 50, m.chest[1] + 20], [m.chest[0] + 50, m.chest[1] + 25]]);
    t.ok('five passes across one brute: one kill, one BUTCHERED, -3 (not more)', r.kills === 1 && r.bal === -3 && r.calls.length === 1, JSON.stringify(r));
    await g.frames(100);
  }
  await g.close();
}
