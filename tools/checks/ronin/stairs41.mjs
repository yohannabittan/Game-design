// v0.41 (prd-v0.41 item 7, acceptance 11 and 12): a man on a palace stair can be struck from the first frame any of him is drawn. Night 6 at
// three sizes, each stair, five points of the flight (the first frame, a quarter, half, three quarters, the foot): a real stroke across his
// body cuts him and he falls to the floor; across his fist sends him home; across a halberdier's pole cuts it; one begun outside the three
// buttons that crosses him where he lies under one strikes him. Set up directly (and said here): the save, the night picked, the waves off,
// the man placed at a point of the flight and held (the stasis flag, as the probe does), the invulnerability, the second button shown.
// Amended 2026-12-18 (verifier): a man's steel is not judged while he is on a stair. At the first frame, mid-flight and the last frame of each
// stair, for a swordsman and a halberdier, at 874x402 and 667x375: a stroke through his painted blade only does nothing to the ronin (no
// exposure, the stroke not ended) and one that crosses blade then body cuts him; in bullet time a line over the blade does not end it and
// nothing is lit that does not end it; at the foot (state 'adv', steel up) his blade bounces a stroke as on ronin-v68. Retaken by this
// amendment: nothing of the body/fist/pole strokes above (they pass through the same code); the untouched night's literals are unchanged.
// The other half: the night with nobody touched, waves on, hearts kept: every man's arrival, first wind-up, first blow and every kunai's
// frame, as measured on ronin-v68 before item 7 was made (BASE below, the frame counted from the night's start, 2400 frames).
import { night, p2, fill } from './_p2-kit.mjs';

const SIZES = [[874, 402], [844, 390], [667, 375]];
// v0.43 retook BASE once (the night's time in ticks of 1/3600 s: the arrivals and blows sit 1 to 2 frames earlier than on ronin-v68, e.g. the first man at 99, not 100)
const BASE = [["sp",0,"slash",99],["sp",1,"slash",125],["tell",0,"slash",229],["strike",0,"slash",268],["sp",2,"spear",383],["sp",3,"slash",429],["tell",2,"spear",502],["strike",2,"spear",553],["tell",3,"slash",647],["sp",4,"throw",657],["strike",3,"slash",686],["sp",5,"throw",687],["tell",4,"throw",825],["tell",5,"throw",854],["strike",4,"throw",867],["kunai",4,873],["strike",5,"throw",896],["kunai",5,902],["sp",6,"armor",925],["sp",7,"heavy",1183],["tell",7,"heavy",1302],["strike",7,"heavy",1359],["sp",8,"slash",1436],["sp",9,"brute",1462],["sp",10,"slash",1671],["sp",11,"slash",1700],["sp",12,"slash",1740],["sp",13,"spear",1902],["sp",14,"armor",1940],["sp",15,"throw",1976],["tell",13,"spear",2019],["strike",13,"spear",2070],["tell",15,"throw",2096],["sp",16,"slash",2135],["strike",15,"throw",2138],["kunai",15,2144],["sp",17,"throw",2160],["sp",18,"throw",2189],["sp",19,"spear",2232],["sp",20,"armor",2267],["tell",17,"throw",2326],["tell",19,"spear",2348],["tell",18,"throw",2356],["sp",21,"slash",2360],["strike",17,"throw",2368],["kunai",17,2374],["sp",22,"throw",2395],["strike",18,"throw",2398],["strike",19,"spear",2399]];

// the page's side: where a man is at u along his stair, and a probe of everything a stroke can meet
const put = (g, o) => g.S(() => { S.fighters = []; S.shots = []; S.halves = []; S.parts = []; S.calls = []; S.floats = []; S.down = false; S.trail = []; S.p2.stz = 1e9;
  const [kit, side, u] = [arg.kit, arg.side, arg.u], b = geo.spawn({ kit, s: side, arr: 'stair', j: 0.5 }), [tx, ty, fx, fy] = T.place.palace.stairs[side < 0 ? 0 : 1];
  b.x = tx + (fx - tx) * u; b.y = ty + (fy - ty) * u; b.stz = true; b.touchAt = null;
  return b.id; }, o);
const facts = (g, id) => g.S(() => { const e = S.fighters.find((f) => f.id === arg); if (!e) return null; const m = geo.marks(e), tw = (p) => p && geo.toScreen(p[0], p[1]);
  const E = window.__engine, bt = [geo.shu(), geo.p2Rect(), { x: E.w - T.pause.w - T.pause.pad - E.safe.right, y: E.safe.top + T.pause.top, w: T.pause.w, h: T.pause.h }];
  return { hid: geo.hid(e), x: e.x, y: e.y, chest: m.chest, hand: m.hand, head: m.head, pole: geo.poleWorld(e), edges: geo.steelEdges(e).length, bt, scr: { chest: tw(m.chest), hand: tw(m.hand) }, vw: [E.w, E.h] }; }, id);
const blade = (g, id) => g.S(() => { const e = S.fighters.find((f) => f.id === arg); const sw = geo.swordWorld(e), m = geo.marks(e); return e ? { sw, chest: m.chest, caps: geo.weaponCaps(e).length, edges: geo.steelEdges(e).length, exp: S.exposures || 0, bt: [geo.shu(), geo.p2Rect()], dead: !!e.dead, disarmed: !!e.disarmed } : null; }, id);
const toScr = (g, p) => g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), p);
const seg = async (g, a, b) => { const sa = await toScr(g, a), sb = await toScr(g, b); await g.stroke(sa.x, sa.y, [[0, 0, 0], [3, sb.x - sa.x, sb.y - sa.y]]); await g.frames(3); };
const state = (g, id) => g.S(() => { const e = S.fighters.find((f) => f.id === arg); return { dead: !e || !!e.dead, gone: !e, disarmed: !!(e && e.disarmed), kills: S.kills, disarms: S.disarms, halves: S.halves.length, pole: S.parts.some((q) => q.k === 'wpn' && q.w === 'pole'), gy: e && e.gy }; }, id);
const inside = (r, p) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
// a real stroke through stage point p along dir, begun outside the buttons (the first of the directions that starts clear of them)
async function strike(g, p, dirs, bt, len = 70) {
  for (const L of [len, len * 0.6, len * 0.35, len * 2.5, len * 4]) for (const d of dirs) {
    const a = [p[0] - d[0] * L, p[1] - d[1] * L], sa = await g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), a);
    if (sa.x < 2 || sa.y < 2 || bt.some((r) => inside(r, sa))) continue;
    const b = [p[0] + d[0] * L, p[1] + d[1] * L], sb = await g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), b);
    await g.stroke(sa.x, sa.y, [[0, 0, 0], [3, sb.x - sa.x, sb.y - sa.y]]); await g.frames(3); return d;
  }
  return null;
}

export default async function (t) {
  for (const [w, h] of SIZES) {
    const g = await night(t, 6, { lean: true, w, h });
    await fill(g, 'blood', 0.5); // the second button shows
    const tag = `${w}x${h}`; let underBtn = 0, total = 0; const bad = [];
    for (const side of [-1, 1]) for (const kit of ['spear', 'slash']) for (const u of [0, 0.25, 0.5, 0.75, 1]) {
      for (const what of kit === 'spear' ? ['body', 'hand', 'pole'] : ['body', 'hand']) {
        const id = await put(g, { kit, side, u: Math.min(u, 0.999) }); await g.frames(1);
        const f = await facts(g, id); total++;
        if (f.hid) { bad.push(`${kit} ${side} ${u} ${what}: hid`); continue; }
        const dirsBody = side < 0 ? [[1, 0.15], [0.3, 1], [-1, 0.15], [0, -1], [0.6, -1], [0, 1], [0.6, 1]] : [[-1, 0.15], [-0.3, 1], [1, 0.15], [0, -1], [-0.6, -1], [0, 1], [-0.6, 1]]; // from behind him: his hand and blade are in front
        let p, dirs = dirsBody; if (what === 'hand') { p = f.hand; dirs = [[0, 1], [0, -1]]; } else if (what === 'pole') { p = f.pole && [(f.pole[0] + f.pole[2]) / 2, (f.pole[1] + f.pole[3]) / 2]; dirs = [[0.2, 1], [-0.2, -1]]; } else p = f.chest;
        if (!p) { bad.push(`${kit} ${side} ${u} ${what}: no point`); continue; }
        const sp = await g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), p); if (f.bt.some((r) => inside(r, sp))) underBtn++;
        await g.S(() => { const e = S.fighters[0]; e.stz = false; S.p2.stz = 0; e.stz = true; S.p2.stz = 1e9; return 1; });
        const used = await strike(g, p, dirs, f.bt, what === 'body' ? 28 : 40); const r = await state(g, id);
        const ok = used && (what === 'body' ? r.dead && r.kills >= 1 : what === 'hand' ? r.disarmed || r.dead : r.pole || r.disarmed);
        if (!ok) bad.push(`${kit} ${side} ${u} ${what}: ${JSON.stringify(r)} used ${JSON.stringify(used)}`);
        if (what === 'body' && ok) { await g.S(() => { S.p2.stz = 0; window.__hy = 0; return 1; }); for (let i = 0; i < 24; i++) { await g.frames(5); await g.S(() => { for (const q of S.halves) window.__hy = Math.max(window.__hy, q.y); return 1; }); } const hy = await g.S(() => window.__hy); if (!(hy >= 250)) bad.push(`${kit} ${side} ${u}: not fallen to the floor ${JSON.stringify(hy)}`); }
      }
    }
    t.ok(`${tag}: both stairs, five points, a halberdier and a swordsman: body cut, fist sent home, pole cut, from the first frame (${total} strokes, ${underBtn} across a button's place)`, bad.length === 0, bad.slice(0, 6).join(' | '));
    t.ok(`${tag}: some strokes crossed a man under a button`, underBtn > 0 || w === 874 && false, String(underBtn));
    t.eq(`${tag}: no console errors`, g.errors(), []); await g.close();
  }
  // amended item 7: his steel is not judged on the stair
  for (const [w, h] of [[874, 402], [667, 375]]) {
    const g = await night(t, 6, { lean: true, w, h }); const tag = `${w}x${h}`, bad = [];
    for (const side of [-1, 1]) for (const kit of ['spear', 'slash']) for (const u of [0, 0.5, 0.999]) {
      const id = await put(g, { kit, side, u }); await g.frames(1); const f0 = await blade(g, id); const lab = `${kit} ${side} ${u}`;
      if (!f0.sw) { bad.push(`${lab}: no blade`); continue; }
      if (f0.caps || f0.edges) bad.push(`${lab}: steel judged ${f0.caps} ${f0.edges}`);
      const [a, c] = [[f0.sw[0], f0.sw[1]], [f0.sw[2], f0.sw[3]]], m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], L = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, n = [-(c[1] - a[1]) / L, (c[0] - a[0]) / L];
      await seg(g, [m[0] - n[0] * 9, m[1] - n[1] * 9], [m[0] + n[0] * 9, m[1] + n[1] * 9]);
      let r = await blade(g, id); if (r.exp !== f0.exp || r.dead || r.disarmed) bad.push(`${lab}: blade-only stroke ${JSON.stringify({ exp: [f0.exp, r.exp], dead: r.dead, dis: r.disarmed })}`);
      const d = [f0.chest[0] - m[0], f0.chest[1] - m[1]], D = Math.hypot(d[0], d[1]) || 1, u2 = [d[0] / D, d[1] / D];
      await seg(g, [m[0] - u2[0] * 25, m[1] - u2[1] * 25], [f0.chest[0] + u2[0] * 25, f0.chest[1] + u2[1] * 25]);
      r = await blade(g, id);      if (!(r.dead || r.disarmed) || r.exp !== f0.exp) bad.push(`${lab}: blade then body ${JSON.stringify({ exp: [f0.exp, r.exp], dead: r.dead })}`);
    }
    t.ok(`${tag}: on each stair, at three points, a stroke through a man's blade only does nothing to the ronin, one through blade then on to his fist and body takes him (his fist first: he is disarmed or cut), and no steel is judged or lit`, bad.length === 0, bad.slice(0, 5).join(' | '));
    // bullet time: a line over the blade of a man on a stair does not end it
    await g.S(() => { S.focus = 1; return 1; });
    const id = await put(g, { kit: 'slash', side: -1, u: 0.5 }); await g.frames(2);
    const sr = await g.ev(() => window.__engine.game.scenes.play.geo.shu()); await g.tap(sr.x + sr.w / 2, sr.y + sr.h / 2);
    await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 120);
    await g.S(() => { const e = S.fighters[0]; e.peak = true; return 1; });
    const f1 = await blade(g, id), mm = [(f1.sw[0] + f1.sw[2]) / 2, (f1.sw[1] + f1.sw[3]) / 2];
    await seg(g, [mm[0] - 20, mm[1] - 6], [mm[0] + 20, mm[1] + 6]);
    const open = await g.S(() => ({ pk: !!S.pk, ph: S.pk && S.pk.ph, caps: geo.weaponCaps(S.fighters[0]).length }));
    t.ok(`${tag}: bullet time: a line over a stair man's blade does not end it, and he has no lit steel`, open.pk && open.ph === 'draw' && open.caps === 0, JSON.stringify(open));
    await g.close();
    const g2 = await night(t, 6, { lean: true, w, h }); const id2 = await put(g2, { kit: 'slash', side: -1, u: 0.999 }); await g2.frames(1); await g2.S(() => { const e = S.fighters[0]; e.state = 'adv'; e.touchAt = -9; return 1; });
    const e0 = await blade(g2, id2), q = [(e0.sw[0] + e0.sw[2]) / 2, (e0.sw[1] + e0.sw[3]) / 2], L2 = Math.hypot(e0.sw[2] - e0.sw[0], e0.sw[3] - e0.sw[1]) || 1, n2 = [-(e0.sw[3] - e0.sw[1]) / L2, (e0.sw[2] - e0.sw[0]) / L2];
    await seg(g2, [q[0] - n2[0] * 9, q[1] - n2[1] * 9], [q[0] + n2[0] * 9, q[1] + n2[1] * 9]);
    const e1 = await blade(g2, id2);
    t.ok(`${tag}: at the stair's foot (walking in) his blade bounces a stroke, as on ronin-v68`, e0.edges > 0 && e1.exp === e0.exp + 1, JSON.stringify({ e0: e0.edges, exp: [e0.exp, e1.exp] }));
    await g2.close();
  }
  // item 12: nothing touched, night 6, hearts kept: every arrival, wind-up, blow and kunai on the frame it had on ronin-v68
  {
    const g = await night(t, 6, { lean: true, w: 874, h: 402, waves: true, inv: 99 });
    await g.ev(() => { const E = window.__engine, S = E.game.scenes.play.state; window.__ev = []; let fn = 0; const seen = new Map(), shots = new Set();
      window.__tick = () => { fn++; for (const e of S.fighters) { const r = seen.get(e.id) || {}; seen.set(e.id, r); if (r.sp == null) { r.sp = fn; window.__ev.push(['sp', e.id, e.kit, fn]); } for (const s of ['tell', 'strike']) if (e.state === s && r[s] == null) { r[s] = fn; window.__ev.push([s, e.id, e.kit, fn]); } } for (const k of S.shots) if (!shots.has(k)) { shots.add(k); window.__ev.push(['kunai', k.by && k.by.id, fn]); } }; });
    for (let i = 0; i < 2400; i++) { await g.frames(1); await g.ev(() => window.__tick()); }
    const ev = await g.ev(() => window.__ev);
    t.ok('night 6 untouched: every arrival, wind-up, first blow and kunai on the frame it had on ronin-v68', JSON.stringify(ev) === JSON.stringify(BASE), JSON.stringify(ev.filter((e, i) => JSON.stringify(e) !== JSON.stringify(BASE[i])).slice(0, 4)));
    t.eq('no console errors (the untouched night)', g.errors(), []); await g.close();
  }
}
