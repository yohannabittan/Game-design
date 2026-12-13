// Verifier, v56 (prd-v0.29): the fight is judged the same whatever sword he wears, if it is not blunt (v0.32, prd-v0.32 item 7: the practice
// sword, w0, SWORDS.w0.blunt, cuts nobody; played the same way it kills none and the night goes otherwise). One seeded night 2, waves on, the same 120 recorded strokes and
// taps (a tap every few strokes, so bullet time starts whenever the shuriken is full, and taps go on inside it), played wearing his katana and
// each of the longest and widest swords. After every input the night is dumped (score, kills, sent home, hearts, clock, wave, the number, the
// calls, every man and kunai, bullet time's phase and marks); the dumps must be identical. Set up directly (and said here): the save (wear.sword
// and the seals that open it), the night picked (as a tap on its moon would) and entered once the sword's painting is in (so it is drawn).
// Every stroke and tap is real input. Takes about two minutes, so the suite skips it; run it by name.
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const ALL = { 1: { seals: { void: 'void', earth: 'earth' } }, 2: { seals: { void: 'void', earth: 'earth', fire: 'fire' } }, 3: { seals: { void: 'void', earth: 'earth', fire: 'fire' } }, 4: { seals: { void: 'void', earth: 'earth', fire: 'fire' } } };
const save = (wear) => ({ __v: 12, data: { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4], linesSeen: [1, 2, 3, 4], crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: true, bloodlessSeen: true, last: 2, nights: ALL, wear: { sword: wear } } });

async function night(t, w, h, id) {
  const g = await t.boot({ slug: 'ronin', w, h, raw: save(id) });
  await P(g, () => { E.setScene('journey'); return 1; });
  await g.until((id) => { const G = window.__engine.game.scenes.play.geo; return G.swordReady(id) && G.art().kat.ok && G.art().ron.ok && G.art().forest.ok; }, 900, id);
  await P(g, () => { geo.pickNight(2); E.setScene('play'); return 1; }); await g.frames(2);
  const dumps = [], files = new Set(); let bt = 0;
  for (let k = 0; k < 160; k++) {
    // aimed as a player aims: at the nearest man who can be touched (read from the screen's state), through his body, or every third at his hand
    const aim = await P(g, (k) => { const L = S.fighters.filter((e) => !e.dead && !e.disarmed && !e.gone && !e.hid && geo.inView(e)).sort((a, b) => Math.abs(a.x - 437) - Math.abs(b.x - 437))[0];
      if (!L) return null; const b = geo.bodySeg(L), hp = geo.handW(L), p = k % 3 === 2 && hp ? hp : [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], a = geo.toScreen(p[0], p[1] - 45), c = geo.toScreen(p[0] + 12, p[1] + 45); return [a.x, a.y, c.x - a.x, c.y - a.y]; }, k);
    if (k % 5 === 4 || !aim) await g.tap(w * 0.5, h * 0.3); // a tap: bullet time if full, the sheathe inside it
    else await g.stroke(aim[0], aim[1], [[0, 0, 0], [2 + (k % 3), aim[2] * 0.5, aim[3] * 0.5], [4 + (k % 3), aim[2], aim[3]]]);
    await g.frames(10 + (k % 4) * 4);
    const d = await P(g, () => { const r = (v) => Math.round(v * 100) / 100, k = geo.kd(); return { kd: k && k.file, d: [S.score, S.kills, S.disarms, S.lives, r(S.clock), S.wi, S.over ? 1 : 0, geo.balance().bal, S.pk ? [S.pk.ph, (S.pk.marks || []).length] : 0, geo.calls().map((c) => c.kind + c.str), S.fighters.map((e) => [e.kit, r(e.x), r(e.y), e.state, !!e.dead, !!e.disarmed]), S.shots.map((s) => [r(s.x), r(s.y)])] }; });
    if (d.kd) files.add(d.kd); if (d.d[8]) bt++;
    dumps.push(d.d);
    if (d.d[6]) break;
  }
  t.eq(`${w}x${h} ${id}: no console errors`, g.errors(), []);
  await g.close();
  return { dumps, files: [...files], bt };
}

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const base = await night(t, w, h, 'e1');
    t.ok(`${w}x${h}: his katana's night is a real one (kills, a bullet time, some inputs)`, base.dumps.length > 20 && base.dumps.at(-1)[1] > 3 && base.bt > 0, JSON.stringify({ n: base.dumps.length, last: base.dumps.at(-1).slice(0, 8), bt: base.bt }));
    for (const id of ['r3', 'r4', 'e8', 'w6', 'w4', 'e6']) {
      const r = await night(t, w, h, id);
      t.ok(`${w}x${h} ${id}: it was drawn in his hands during the night`, r.files.includes(`sword-${id}`), JSON.stringify(r.files));
      const at = r.dumps.findIndex((d, i) => JSON.stringify(d) !== JSON.stringify(base.dumps[i]));
      t.ok(`${w}x${h} ${id}: every call, number, heart, kill and sent-home is the same as with his katana at every step (${r.dumps.length} inputs, ${r.bt} in bullet time)`, at < 0 && r.dumps.length === base.dumps.length, at < 0 ? '' : JSON.stringify({ at, katana: base.dumps[at], sword: r.dumps[at] }));
    }
    const b = await night(t, w, h, 'w0'); // v0.32: the blunt one
    t.ok(`${w}x${h} w0 (blunt): the same strokes kill nobody, and the night is not the katana's`, b.dumps.every((d) => d[1] === 0) && JSON.stringify(b.dumps) !== JSON.stringify(base.dumps), JSON.stringify({ kills: b.dumps.at(-1)[1], home: b.dumps.at(-1)[2] }));
  }
}
