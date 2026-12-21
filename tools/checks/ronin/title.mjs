// v0.22 (prd-v0.22): the title is his home. The hermitage as night 1 draws it, with one hanging scroll a night: a cleared night's character
// dressed by its deepest seal (mercy's on a tie), blank before it is cleared; the brush before the first dawn, the katana after. A tap anywhere,
// a scroll too, opens the journey; the corner buttons work; the count shows. Old saves show the right scrolls; with the place's paintings
// blocked the title is the rooftop; the scrolls are made once, not each frame; the night the journey picks is not changed by the title.
const M = (g, fn) => g.ev(`(() => { const E = window.__engine, m = E.game.scenes.menu; return (${fn})(); })()`);
const ready = (g) => g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400);
const open = async (t, o) => { const g = await t.boot({ slug: 'ronin', ...o }); await ready(g); await g.frames(10); return g; };
const scene = (g) => g.ev(() => window.__engine.scene === window.__engine.game.scenes.journey ? 'journey' : window.__engine.scene === window.__engine.game.scenes.menu ? 'menu' : 'other');
const MIXED = { lessonDone: true, dawnSeen: true, last: 3, nights: { 1: { best: 10, seals: { earth: 'earth' } }, 2: { best: 10, seals: { fire: 'blood', earth: 'earth' } }, 3: { best: 9, seals: { void: 'void', fire: 'sword' } } } };
const FIRE = { lessonDone: true, dawnSeen: true, last: 4, nights: Object.fromEntries([1, 2, 3, 4].map((n) => [n, { best: 9, seals: { fire: 'fire' } }])) };

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    let g = await open(t, { w, h, save: {} });
    let m = await M(g, () => ({ home: m.home, scrolls: m.scrolls, held: m.held, shown: m.shown }));
    t.ok(`${w}x${h} fresh save: the hermitage, seven blank scrolls (v0.31: the gate's the fifth; v0.36: the palace's the sixth; v0.42: the theatre's the seventh), the brush, no count`, m.home === true && JSON.stringify(m.scrolls) === '[null,null,null,null,null,null,null]' && m.held === 'brush' && m.shown === 0, JSON.stringify(m));
    await g.close();
    g = await open(t, { w, h, save: MIXED });
    m = await M(g, () => ({ home: m.home, scrolls: m.scrolls, held: m.held }));
    t.ok(`${w}x${h} night 1 earth, night 2 blood (and earth), night 3 void (and sword), night 4 not cleared; the katana after the first dawn`, JSON.stringify(m.scrolls) === '["earth","blood","void",null,null,null,null]' && m.held === 'katana', JSON.stringify(m));
    // a tap on a scroll begins, as a tap anywhere does
    const p = await M(g, () => m.scrollPt(1, E));
    await g.tap(p.x, p.y); await g.frames(4);
    t.eq(`${w}x${h}: a tap on the second scroll opens the journey`, await scene(g), 'journey');
    await g.close();
  }

  // ties go to mercy; a deeper blood beats a shallower mercy; fire everywhere
  let g = await open(t, { save: { lessonDone: true, nights: { 1: { best: 3, seals: { fire: 'fire', void: 'void' } }, 2: { best: 3, seals: { fire: 'blood', void: 'wind' } }, 3: { best: 3, seals: { fire: 'sword', void: 'wind', earth: 'earth' } }, 4: { best: 3, seals: { bogus: 'nothing' } } } } });
  let m = await M(g, () => m.scrolls);
  t.eq('fire and void held: void (mercy on a tie); blood beats wind; wind beats sword on a tie; an unknown seal is no seal', JSON.stringify(m), '["void","blood","wind",null,null,null,null]');
  await g.close();
  g = await open(t, { w: 667, h: 375, save: FIRE });
  t.eq('everything at fire (nights 1 to 4): four scrolls of fire, the gate\'s, the palace\'s and the theatre\'s blank', JSON.stringify(await M(g, () => m.scrolls)), '["fire","fire","fire","fire",null,null,null]');
  // the scrolls are made once: 60 frames add none
  const made = await M(g, () => m.made()); await g.frames(60);
  t.ok('the scrolls are made once and only laid down after (seven made, none in 60 frames)', made === 7 && (await M(g, () => m.made())) === made, JSON.stringify({ made }));
  // the title does not change the night a plain play scene gets (night 4), nor the one the journey picked
  const nt = await g.ev(() => { const E = window.__engine; E.setScene('play'); return E.game.scenes.play.state.night.id; });
  t.eq('after the title, a plain play scene is still night 4', nt, 4);
  await g.close();

  // the corner buttons: sound and flashes still switch; the count shows
  g = await open(t, { save: { ...MIXED, roadSeen: [1, 2] } });
  const sb = await M(g, () => m.soundRect(E)), mu0 = await g.ev(() => window.__engine.audio.muted);
  await g.tapRect(sb); await g.frames(3);
  const ir = await g.ev(() => window.__engine.game.scenes.play.geo.impactRect(window.__engine)), im0 = await g.ev(() => window.__engine.save.get('impact', true));
  await g.tapRect(ir); await g.frames(3);
  const st = await g.ev(() => ({ mu: window.__engine.audio.muted, im: window.__engine.save.get('impact', true) }));
  t.ok('the sound and flashes buttons switch, and the title stays', st.mu !== mu0 && st.im !== im0 && (await scene(g)) === 'menu', JSON.stringify({ mu0, im0, st }));
  t.ok('the memories count shows as before', (await M(g, () => m.shown)) > 0, String(await M(g, () => m.shown)));
  await g.close();

  // an old save (version 9, before the memories' glows) shows its scrolls
  g = await open(t, { raw: { __v: 9, data: { lessonDone: true, dawnSeen: true, nights: { 1: { best: 5, seals: { earth: 'earth' } }, 3: { best: 5, seals: { fire: 'blood' } } }, roadSeen: [], linesSeen: [], crestSeen: false, dawn4Seen: false } } });
  t.eq('a version-9 save: night 1 earth, night 3 blood', JSON.stringify(await M(g, () => m.scrolls)), '["earth",null,"blood",null,null,null,null]');
  await g.close();

  // the hermitage's paintings blocked: the rooftop title, no scrolls, the tap still begins
  g = await t.boot({ slug: 'ronin', save: MIXED });
  await g.page.route('**/assets/hermitage-*.webp', (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' })); await g.page.reload(); await g.page.waitForFunction(() => !!window.__engine);
  await ready(g); await g.frames(10);
  m = await M(g, () => ({ home: m.home, scrolls: m.scrolls }));
  t.ok('blocked: the rooftop as before, no scrolls', m.home === false && m.scrolls === null, JSON.stringify(m));
  await g.tap(g.w / 2, g.h / 2); await g.frames(4);
  t.eq('blocked: a tap opens the journey', await scene(g), 'journey');
  await g.close();
}
