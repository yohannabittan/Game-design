// Verifier, v43: the road and the card with everything held: four nights cleared, every seal, both marks on each (night 1: untouched only).
// A tap on each stop's last mark place opens that night's card; a touch closes it. Set V43_SHOTS=<dir> for stills of each stop and card.
const SHOTS = process.env.V43_SHOTS;
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, J = E.game.scenes.journey, geo = E.game.scenes.play.geo, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const ALL = { fire: 'fire', earth: 'earth', void: 'void' }, BOTH = { untouched: true, bloodless: true };
const FULL = { __v: 11, data: { lessonDone: true, dawnSeen: true, roadSeen: [1, 2, 3, 4], linesSeen: [1, 2, 3, 4], crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: true, bloodlessSeen: true, last: 1,
  nights: { 1: { best: 9, seals: ALL, marks: { untouched: true } }, 2: { best: 9, seals: ALL, marks: BOTH }, 3: { best: 9, seals: ALL, marks: BOTH }, 4: { best: 9, seals: ALL, marks: BOTH } } } };

export default async function (t) {
  for (const [w, h] of [[667, 375], [844, 390]]) {
    const g = await t.boot({ slug: 'ronin', w, h, raw: FULL });
    for (let i = 0; i < 4; i++) {
      await P(g, () => { E.save.set('last', arg + 1); E.setScene('journey'); return 1; }, i); await g.frames(40);
      const r = await P(g, () => J.sealsRect(arg, E), i);
      t.ok(`${w}x${h} stop ${i + 1}: its seals and mark places are on the screen`, r && r.x > 0 && r.x + r.w < w && r.y > 0 && r.y + r.h < h, JSON.stringify(r));
      if (SHOTS) await g.page.screenshot({ path: `${SHOTS}/road-${w}x${h}-n${i + 1}.png` });
      await g.tap(r.x + r.w - 8, r.y + r.h / 2); await g.frames(4);
      t.eq(`${w}x${h} stop ${i + 1}: a tap on the last mark place opens night ${i + 1}'s card`, await P(g, () => geo.jCard()), i + 1);
      if (SHOTS) await g.page.screenshot({ path: `${SHOTS}/card-${w}x${h}-n${i + 1}.png` });
      await g.tap(w / 2, h / 2); await g.frames(4);
      t.eq(`${w}x${h} stop ${i + 1}: a touch closes the card; still on the road`, await P(g, () => [geo.jCard(), E.sceneName]), [null, 'journey']);
    }
    t.eq(`${w}x${h} the save is untouched by looking`, await P(g, () => E.save.get('nights')), FULL.data.nights);
    t.eq(`${w}x${h} no console errors`, g.errors(), []);
    await g.close();
  }
}
