// v0.19, two marks beside the seal (prd-v0.19.md): UNTOUCHED, a night cleared with no heart lost at any point; BLOODLESS, cleared with nobody
// fallen and at least one man sent home, never on night 1. Real play: men placed and held, real strokes through a hand (home) or a body (cut),
// a placed man's real blow landing on him, the blood power's heart given back by a real butchery. Set up directly (and said here): the save (the
// seals held, an old save's literal), the night picked, the waves switched off, his invulnerability, the night's number for the blood power, his
// hearts for the lost night, and the night's clock run down to end it (S.clock = 0.02). Then: the dawn names the marks beside the seal (v0.26: no stamp), the
// first-time line once per mark, kept across reloads and worse runs; a tap on the road's seals opens the card (v0.26: the marks are secrets, with
// no places on the road and no rows on the card: secrets.mjs); a version-10 save loads with everything kept and no marks. Set MARKS_SHOTS=<dir> to keep stills for the frames.
import { put, cut, into } from './_kit.mjs';

const SHOTS = process.env.MARKS_SHOTS;
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, J = E.game.scenes.journey, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const shot = (g, name) => (SHOTS ? g.page.screenshot({ path: `${SHOTS}/${name}-${g.w}x${g.h}.png` }) : null);
const night = async (g, id, nights = {}) => { // a quiet night: no waves, no blows land until said
  await P(g, () => { E.save.set('lessonDone', true); E.save.set('dawnSeen', true); E.save.set('nights', arg.nights); geo.pickNight(arg.id); E.setScene('play'); return 1; }, { id, nights }); await g.frames(2);
  await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; return 1; });
};
async function home(g, dx = -110) { // a real stroke through a swordsman's weapon hand: he goes home
  const id = await put(g, { kit: 'slash', dx }), h = await P(g, () => geo.handW(S.fighters.find((e) => e.id === arg)), id);
  await cut(g, h, Math.PI / 2 + (dx < 0 ? 0.5 : -0.5), 70); await g.frames(30); return id;
}
async function fell(g, dx = 150) { // a real stroke through a thrower held in his wind-up: he falls
  const id = await put(g, { kit: 'throw', dx, tell: 0.05 }), m = await P(g, () => geo.marks(S.fighters.find((e) => e.id === arg)).chest, id);
  await into(g, [m[0] - 70, m[1] - 10], m, 70, 3); await g.frames(30); return id;
}
async function struck(g) { // a placed man's real blow lands: one heart lost
  const before = await P(g, () => S.lives);
  await P(g, () => { S.inv = 0; const b = geo.spawn({ kit: 'slash', s: 1 }); b.x = 437 + 60; b.speed = 0; b.gt = 99; b.state = 'tell'; b.wt = T.attacks[b.atk].wind; b.st = b.wt - 0.2; return b.id; }); // a swordsman at the end of his wind-up, in reach
  await g.until((n) => { const S = window.__engine.game.scenes.play.state; return S.lives < n || S.over; }, 300, before);
  await P(g, () => { S.fighters = []; S.shots = []; S.inv = 99; return 1; }); await g.frames(2);
  return [before, await P(g, () => S.lives)];
}
async function dawn(g) { // the clock runs out; the dawn plays to its end
  await P(g, () => { S.fighters = S.fighters.filter((e) => e.dead || e.disarmed); S.shots = []; S.clock = 0.02; return 1; });
  await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn && S.dawn.t >= S.dawn.readyAt + 0.5; }, 10500); // v0.28: night 1's first dawn waits on each panel, about 90 s untouched
  return P(g, () => ({ ...geo.dawnMarks(), lost: S.dawn.lost, lives: S.lives, kills: S.kills, home: S.disarms, saved: (E.save.get('nights', {})[S.night.id] || {}).marks || null, boxes: [...S.dawn.boxes, ...(S.dawn.markBoxes || [])] }));
}
const overlap = (b) => { for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) { const [a, c] = [b[i], b[j]]; if (a[0] < c[2] - 1 && c[0] < a[2] - 1 && a[1] < c[3] - 1 && c[1] < a[3] - 1) return [a, c]; } return null; };

export default async function (t) {
  // 1: night 2, three hearts never lost, one man sent home, nobody fallen: both marks, the first-time lines, nothing overlapping at dawn
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await t.boot({ lean: true, slug: 'ronin', w, h });
    await night(g, 2); await home(g);
    const d = await dawn(g); await shot(g, 'both');
    t.ok(`${w}x${h}: night 2, untouched and one sent home by a real stroke: both marks, both first-time lines, saved on night 2`, !d.lost && d.home === 1 && d.kills === 0 && JSON.stringify(d.marks) === '["untouched","bloodless"]' && JSON.stringify(d.fresh) === '["untouched","bloodless"]' && d.saved && d.saved.untouched && d.saved.bloodless, JSON.stringify(d));
    t.ok(`${w}x${h}: at dawn the seal, its name, the marks, their names and the lines do not overlap and stay on the screen`, !overlap(d.boxes) && d.boxes.every((b) => b[0] >= 0 && b[2] <= 874 && b[1] >= 0 && b[3] <= 402), JSON.stringify(overlap(d.boxes)));
    t.ok(`${w}x${h}: the marks come after the seal is stamped`, d.at[0] > (await P(g, () => S.dawn.sealAt[0])));
    // 3: replayed and worse (a man cut, a heart lost): both kept, no first-time line again
    await P(g, () => { E.setScene('play'); return 1; }); await g.frames(2); await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; return 1; });
    await fell(g); await struck(g);
    const e = await dawn(g);
    t.ok(`${w}x${h}: night 2 again with a man cut and a heart lost: no mark this run, both still kept, no first-time line`, !e.lost && e.kills >= 1 && e.lives === 2 && e.marks.length === 0 && e.fresh.length === 0 && e.saved.untouched && e.saved.bloodless, JSON.stringify(e));
    // kept across a reload; a tap on night 2's seals opens the card of the seven (v0.26: no marks' places, no rows)
    const keep = await g.ev(() => localStorage.getItem('game:ronin'));
    const g2 = await t.boot({ lean: true, slug: 'ronin', w, h, raw: JSON.parse(keep) });
    t.ok(`${w}x${h}: after a reload night 2 keeps both marks; stored as version 15 (v0.45; v0.29: the smith; v0.30: the duel)`, await P(g2, () => { const n = E.save.get('nights', {})[2]; return !!(n && n.marks && n.marks.untouched && n.marks.bloodless); }) && JSON.parse(keep).__v === 15);
    await P(g2, () => { E.save.set('last', 2); E.setScene('journey'); return 1; }); await g2.frames(30);
    const r = await P(g2, () => J.sealsRect(1, E));
    await shot(g2, 'road');
    t.ok(`${w}x${h}: the road: night 2's seals are on the screen`, r.x > 0 && r.x + r.w < w && r.y > 0 && r.y + r.h < h, JSON.stringify(r));
    await g2.tap(r.x + r.w - 10, r.y + r.h / 2); await g2.frames(3);
    t.eq(`${w}x${h}: a tap on night 2's third seal opens the card of night 2`, await P(g2, () => geo.jCard()), 2);
    await shot(g2, 'card');
    await g2.tap(w / 2, h / 2); await g2.frames(3);
    t.eq(`${w}x${h}: a touch closes the card and the road is still there`, [await P(g2, () => geo.jCard()), await g2.ev(() => window.__engine.sceneName)], [null, 'journey']);
    t.eq(`${w}x${h}: no console errors`, [...g.errors(), ...g2.errors()], []);
    await g.close(); await g2.close();
  }
  // 2: night 4, a man cut by a real stroke, no heart lost: untouched only (one CUT and bloodless is gone)
  {
    const g = await t.boot({ lean: true, slug: 'ronin' });
    await night(g, 4); await fell(g); await home(g, -120);
    const d = await dawn(g); await shot(g, 'untouched');
    t.ok('night 4, a man cut and one sent home, no heart lost: untouched only, its line', !d.lost && d.kills >= 1 && JSON.stringify(d.marks) === '["untouched"]' && JSON.stringify(d.fresh) === '["untouched"]', JSON.stringify(d));
    t.eq('no console errors', g.errors(), []);
    await g.close();
  }
  // night 3, a heart lost to a real blow, one sent home, nobody fallen: bloodless only
  {
    const g = await t.boot({ lean: true, slug: 'ronin' });
    await night(g, 3); const hl = await struck(g); await home(g);
    const d = await dawn(g); await shot(g, 'bloodless');
    t.ok('night 3, a heart lost, one sent home and nobody fallen: bloodless only, its line', hl[1] === 2 && !d.lost && d.struck && JSON.stringify(d.marks) === '["bloodless"]' && JSON.stringify(d.fresh) === '["bloodless"]', JSON.stringify({ hl, d }));
    t.eq('no console errors', g.errors(), []);
    await g.close();
  }
  // the blood power (v0.27: BLOOD reached by a real butchery from -32 on night 2, its 35): a heart lost, given back, three at the end: not untouched
  {
    const g = await t.boot({ lean: true, slug: 'ronin' });
    await night(g, 2, {}); await P(g, () => { S.bal = -32; return 1; }); await g.frames(70);
    const hl = await struck(g);
    const id = await put(g, { kit: 'throw', dx: 150, tell: 0.05 }), m = await P(g, () => geo.marks(S.fighters.find((e) => e.id === arg)).chest, id);
    const flick = (p, dir) => into(g, [p[0] - dir[0] * 70, p[1] - dir[1] * 70], p, 70, 3);
    await flick(m, [1, 0.15]); await g.frames(4); await flick([m[0], m[1] + 10], [0, 1]); await g.frames(4); await flick([m[0], m[1] + 20], [1, -0.4]); await g.frames(90);
    const back = await P(g, () => [S.lives, geo.power().given]);
    const d = await dawn(g);
    t.ok('a heart lost, given back when a real butchery reaches BLOOD (three hearts at dawn): no untouched', hl[1] === 2 && back[0] === 3 && back[1] === 1 && d.lives === 3 && !d.marks.includes('untouched'), JSON.stringify({ hl, back, d }));
    t.eq('no console errors', g.errors(), []);
    await g.close();
  }
  // night 1 never earns bloodless, and the road there has one place; a lost night earns neither
  {
    const g = await t.boot({ lean: true, slug: 'ronin' });
    await night(g, 1); await home(g);
    const d = await dawn(g);
    t.ok('night 1 cleared with no heart lost: untouched, never bloodless', !d.lost && JSON.stringify(d.marks) === '["untouched"]', JSON.stringify(d));
    await night(g, 3); await P(g, () => { S.lives = 1; return 1; }); await home(g); await struck(g);
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn && S.dawn.t >= S.dawn.readyAt; }, 3500);
    const l = await P(g, () => ({ ...geo.dawnMarks(), lost: S.dawn.lost, saved: (E.save.get('nights', {})[3] || {}).marks || null }));
    t.ok('night 3 lost (his last heart to a real blow) with one sent home and nobody fallen: neither mark, nothing saved', l.lost && l.marks.length === 0 && !l.saved, JSON.stringify(l));
    t.eq('no console errors', g.errors(), []);
    await g.close();
  }
  // 4: a version-10 save loads with everything kept and no marks; the road and the card draw with none held
  {
    const V10 = { __v: 10, data: { lessonDone: true, dawnSeen: true, roadSeen: [2, 3], memGlow: [], last: 2, nights: { 1: { best: 5, seals: { fire: 'sword' } }, 2: { best: 900, seals: { void: 'light', earth: 'earth' } } } } };
    const g = await t.boot({ lean: true, slug: 'ronin', w: 667, h: 375, raw: V10 });
    await P(g, () => { E.save.set('probe', 1); return 1; });
    const s = await g.ev(() => JSON.parse(localStorage.getItem('game:ronin')));
    t.ok('a version-10 save: nights and seals kept, no marks, no first-time line seen, stored as version 15 (v0.45; v0.29; v0.30)', s.__v === 15 && JSON.stringify(s.data.nights) === JSON.stringify(V10.data.nights) && s.data.untouchedSeen === false && s.data.bloodlessSeen === false && s.data.dawnSeen === true, JSON.stringify(s));
    await P(g, () => { E.setScene('journey'); return 1; }); await g.frames(30); await shot(g, 'road-none');
    const r = await P(g, () => J.sealsRect(0, E)); await g.tap(r.x + r.w - 8, r.y + r.h / 2); await g.frames(3);
    t.eq('a tap on night 1\'s third seal opens its card', await P(g, () => geo.jCard()), 1);
    await shot(g, 'card-n1');
    t.eq('no console errors', g.errors(), []);
    await g.close();
  }
}
