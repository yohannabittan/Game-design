// Verifier, v56 (prd-v0.29): the save, version 12. Every older shape comes through with nothing lost and his katana worn; a v12 save whose
// wear.sword is unknown, null, a number, a name that is a property of every object, or not an object at all, reads as his katana with no error;
// a save edited to wear a sword not yet open (what does the game do: it is recorded here as found); a sword worn, then a night lost, then the
// road: still worn. Set up directly (and said here): the saves (literals), the night picked and entered, the waves off, a placed swordsman's
// blow (as in verify-v43-save). Every touch on the smith's screen is a real tap.
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, J = E.game.scenes.journey, M = E.game.scenes.smith, geo = P.geo, sm = M.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const rawOf = (g) => g.ev(() => { window.__engine.save.set('probe', 1); return JSON.parse(localStorage.getItem('game:ronin')); });
const BASE = { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4], linesSeen: [1, 2, 3, 4], crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: true, bloodlessSeen: true, last: 2 };
async function toSmith(g) {
  await P(g, () => { E.setScene('journey'); return 1; }); await g.frames(20);
  const r = await P(g, () => { const l = geo.jLesson(E); return { x: l.x, y: l.y + l.h + 8, w: l.w, h: l.h }; });
  await g.tapRect(r); await g.frames(3);
  await g.until(() => window.__engine.game.scenes.smith.geo.rows().every((r) => r.art), 600); await g.frames(10);
}
async function fight(g) { // night 2 entered, the waves off; what he holds in the ready pose and what a stroke draws
  await P(g, () => { geo.pickNight(2); E.setScene('play'); const s = P.state; s.waves = []; s.pending = []; s.wtimer = 1e9; s.inv = 99; return 1; });
  await g.until(() => window.__engine.game.scenes.play.geo.art().kat.ok, 600); await g.frames(30);
  const v = await P(g, () => geo.toScreen(560, 150));
  await g.down(v.x, v.y); for (let i = 1; i <= 5; i++) { await g.frames(1); await g.move(v.x + 30 * i, v.y + 25 * i); }
  await g.frames(1); const L = await P(g, () => geo.cutLine()), kd = await P(g, () => geo.kd()); await g.up(v.x + 150, v.y + 125); await g.frames(10);
  return { file: kd && kd.file, line: L && [L.fam, L.lv] };
}

export default async function (t) {
  // 1: every older shape to 12, nothing lost, his katana
  const OLD = [
    ['v11', { __v: 11, data: { ...BASE, nights: { 2: { best: 900, seals: { void: 'light', earth: 'earth' }, marks: { untouched: true } } }, bestBT: 4, impact: false } }],
    ['v10', { __v: 10, data: { lessonDone: true, dawnSeen: true, roadSeen: [1, 2, 3, 4], linesSeen: [1, 2, 3, 4], crestSeen: true, dawn4Seen: true, memGlow: ['students'], last: 3, bestBT: 5, impact: true, nights: { 1: { best: 1240, seals: { void: 'light' } }, 3: { best: 2875, seals: { fire: 'fire', void: 'void' } } } } }],
    ['v9', { __v: 9, data: { lessonDone: true, dawnSeen: true, roadSeen: [2], linesSeen: [1], crestSeen: false, dawn4Seen: false, last: 2, bestBT: 3, nights: { 1: { best: 500, seals: { earth: 'earth' } }, 2: { best: 900, seals: { fire: 'blood' } } } } }],
    ['v8', { __v: 8, data: { lessonDone: true, dawnSeen: true, roadSeen: [1], nights: { 3: { best: 70, seals: { void: 'void' } } } } }],
    ['v5', { __v: 5, data: { lessonDone: true, bestBT: 4, nights: { 4: { best: 300, seals: { ronin: true, saint: true } } } } }],
    ['v3', { __v: 3, data: { best: 7600, bestBT: 4, seals: { ronin: true, samurai: true }, impact: false } }],
  ];
  const WANT_NIGHTS = { v11: { 2: { best: 900, seals: { void: 'light', earth: 'earth' }, marks: { untouched: true } } }, v10: { 1: { best: 1240, seals: { void: 'light' } }, 3: { best: 2875, seals: { fire: 'fire', void: 'void' } } },
    v9: { 1: { best: 500, seals: { earth: 'earth' } }, 2: { best: 900, seals: { fire: 'blood' } } }, v8: { 3: { best: 70, seals: { void: 'void' } } }, v5: { 4: { best: 300, seals: { earth: 'earth', void: 'wind' } } }, v3: { 4: { best: 7600, seals: { earth: 'earth', fire: 'sword' } } } };
  for (const [name, raw] of OLD) {
    const g = await t.boot({ slug: 'ronin', w: 667, h: 375, raw });
    await g.frames(30); const s = await rawOf(g);
    const keep = name === 'v11' || name === 'v10' ? Object.keys(raw.data) : [];
    t.ok(`${name}: stored as 15 (v0.45), wear.sword his katana, its seals kept${keep.length ? ', every field kept but the crest\'s, night 4\'s and the glow for his students (v0.45)' : ''}`, s.__v === 15 && JSON.stringify(s.data.wear) === '{"sword":"e1"}' && JSON.stringify(s.data.nights) === JSON.stringify(WANT_NIGHTS[name]) && keep.every((k) => (['crestSeen', 'dawn4Seen'].includes(k) ? !(k in s.data) : JSON.stringify(s.data[k]) === JSON.stringify(k === 'memGlow' ? [] : raw.data[k]))), JSON.stringify(s.data));
    await toSmith(g);
    t.eq(`${name}: the smith opens on earth with his katana worn and in his hands`, await P(g, () => [sm.lad(), sm.worn(), sm.him()]), ['earth', 'e1', 'katana']);
    t.eq(`${name}: no console errors`, g.errors(), []);
    await g.close();
  }
  // 2: odd wear values in a v12 save: his katana, no error, on the smith's screen and in a fight
  const ALL = { 2: { seals: { fire: 'fire', void: 'void', earth: 'earth' } }, 3: { seals: { fire: 'fire', void: 'void', earth: 'earth' } }, 4: { seals: { fire: 'fire', void: 'void', earth: 'earth' } } };
  const odd = [['unknown name', { sword: 'z9' }], ['null', { sword: null }], ['a number', { sword: 3 }], ['wear null', null], ['wear a string', 'r3'], ['wear an array', ['r3']],
    ['constructor', { sword: 'constructor' }], ['__proto__', { sword: '__proto__' }], ['toString', { sword: 'toString' }]];
  for (const [what, wear] of odd) {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: { __v: 12, data: { ...BASE, nights: ALL, wear } } });
    await toSmith(g);
    const at = await P(g, () => [sm.lad(), sm.worn(), sm.him(), sm.rows().filter((r) => r.worn).map((r) => r.id)]);
    const f = await fight(g);
    t.eq(`wear ${what}: he wears his katana (the smith on earth, his katana's row lit, his katana in his hands, in the fight, the plain line)`, [at, f], [['earth', 'e1', 'katana', ['e1']], { file: 'katana', line: ['plain', 0] }]);
    t.eq(`wear ${what}: no console errors`, g.errors(), []);
    await g.close();
  }
  // 3: a save edited to wear a sword not yet open (the flame blade on a fresh save): recorded as found
  {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: { __v: 12, data: { ...BASE, nights: {}, wear: { sword: 'r3' } } } });
    await toSmith(g);
    const at = await P(g, () => ({ lad: sm.lad(), worn: sm.worn(), him: sm.him(), row: sm.rows().find((r) => r.id === 'r3'), lit: sm.rows().filter((r) => r.worn).map((r) => r.id) }));
    const f = await fight(g);
    // v0.29.1 (prd-v0.29.1, item 5): this line recorded the oddity as found (he wore it); the PRD's new line replaces it
    t.ok('a v12 save wearing a sword whose rung is closed: the smith opens on earth with his katana\'s row lit and in his hands, he fights with his katana, and the save\'s wear.sword is untouched', at.lad === 'earth' && at.worn === 'e1' && JSON.stringify(at.lit) === '["e1"]' && at.him === 'katana' && f.file === 'katana' && (await rawOf(g)).data.wear.sword === 'r3', JSON.stringify({ at, f }));
    // one tap on his katana's row takes it back; a tap on the closed flame blade's row does not wear it again
    await P(g, () => { E.setScene('smith'); return 1; }); await g.until(() => window.__engine.game.scenes.smith.geo.rows().every((r) => r.art), 600); await g.frames(10);
    const m = (await P(g, () => sm.marks())).find((q) => q.key === 'earth'); await g.tapRect(m); await g.frames(3);
    const k = (await P(g, () => sm.rows()))[0]; await g.tap(k.x + k.w / 2, k.y + k.h / 2); await g.frames(3);
    const m2 = (await P(g, () => sm.marks())).find((q) => q.key === 'red'); await g.tapRect(m2); await g.frames(3);
    const r3 = (await P(g, () => sm.rows())).find((r) => r.id === 'r3'); await g.tap(r3.x + r3.w / 2, r3.y + r3.h / 2); await g.frames(3);
    t.eq('then his katana tapped, then the closed flame blade tapped: his katana stays worn and saved', [await P(g, () => sm.worn()), (await rawOf(g)).data.wear.sword], ['e1', 'e1']);
    t.eq('no console errors', g.errors(), []);
    await g.close();
  }
  // 4: worn, a reload, a night lost, the road, the title: still worn
  {
    let g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: { __v: 12, data: { ...BASE, nights: ALL, wear: { sword: 'e1' } } } });
    await toSmith(g);
    const m = (await P(g, () => sm.marks())).find((q) => q.key === 'white'); await g.tapRect(m); await g.frames(3);
    const r = (await P(g, () => sm.rows())).find((q) => q.id === 'w5'); await g.tap(r.x + r.w / 2, r.y + r.h / 2); await g.frames(3);
    const st = await rawOf(g); await g.close();
    t.eq('moonstone tapped: saved', st.data.wear, { sword: 'w5' });
    g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: st });
    await P(g, () => { geo.pickNight(2); E.setScene('play'); const S2 = P.state; S2.waves = []; S2.pending = []; S2.wtimer = 1e9; S2.inv = 0; S2.lives = 1; const b = geo.spawn({ kit: 'slash', s: 1 }); b.x = 437 + 60; b.speed = 0; b.gt = 99; b.state = 'tell'; b.wt = T.attacks[b.atk].wind; b.st = b.wt - 0.2; return 1; });
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn && S.dawn.t >= S.dawn.readyAt; }, 3000);
    const lost = await P(g, () => ({ lost: S.dawn.lost, kd: geo.kd() && geo.kd().file }));
    t.eq('the night lost; at its dawn he still holds moonstone', lost, { lost: true, kd: 'sword-w5' });
    await P(g, () => { E.setScene('journey'); return 1; }); await g.frames(30);
    await P(g, () => { E.setScene('menu'); return 1; }); await g.frames(30);
    t.eq('after the lost night, the road and the title: moonstone still worn and saved', [await P(g, () => geo.worn()), (await rawOf(g)).data.wear], ['w5', { sword: 'w5' }]);
    t.eq('no console errors', g.errors(), []);
    await g.close();
  }
}
