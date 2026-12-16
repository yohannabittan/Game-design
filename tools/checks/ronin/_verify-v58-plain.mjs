// Verifier, v58 (prd-v0.30), acceptance 2, 7, 8, 10 and the brief's point 7: can a plain player win and lose, and how long does it take?
// A plain player (the kit's `plain`: every blow parried at the middle of its window with a short stroke across the far part of his pole,
// knives cut, TAP when told, the lessons learnt as the ghost strokes show; then in each opening one stroke at his hand (white), his pole
// (pole), or a plate and then the body where one is gone (red)) is driven through whole duels, several tries in one page. "stubborn": a
// player who strikes his hand in every opening, the lessons' too. Set up directly: the saves (night 4 open, no duel yet; or every lesson
// passed), the duel entered by setScene as the road's tap would, and for the stage-3 run, his stage set to 3 (said where). Every touch in
// the fight is a real stroke or tap. The numbers are printed (VERIFY lines) for the report.
import { plain, enterDuel, D, FRESH4, ALLSEEN } from './_verify-v58-kit.mjs';

export default async function (t) {
  const rows = [];
  for (const [policy, tries, o] of [['white', 3, {}], ['red', 3, {}], ['pole', 1, {}], ['white', 2, { stubborn: true }], ['red', 2, { stubborn: true }]]) {
    const g = await t.boot({ slug: 'ronin', w: 874, h: 402, raw: FRESH4 });
    await g.frames(20);
    for (let k = 0; k < tries; k++) {
      await enterDuel(g);
      const seen3 = new Set(), tells = []; let bars = null; // v0.30.1 (builder): what stage 3 brought, every tell's length, the bars when the first real blow began
      const r = await plain(g, policy, { ...o, onFrame: (d) => { if (d.stage === 3 && !d.intro && d.ph !== 'idle') seen3.add(d.tk);
        if (d.tk !== 'lesson' && !d.intro) { if (d.ph === 'swing') tells.push(d.wdur); if (d.ph === 'tellK') tells.push(d.tdur); if (d.ph === 'feint' && d.fs === 0) tells.push(d.feintT); }
        if (!bars && d.ph === 'swing' && d.tk !== 'lesson') bars = [d.white, d.red, d.stage]; } });
      const d = await D(g);
      const want = policy === 'red' ? 'fell' : 'spared';
      const moves = [...new Set(r.blows.map((b) => b.tk))].join(',');
      rows.push({ policy: policy + (o.stubborn ? ' stubborn' : ''), try: k + 1, end: r.end, secs: r.secs && +r.secs.toFixed(1), hearts: r.hearts, stages: r.stages.join(''), realBlows: r.blows.filter((b) => b.tk !== 'lesson').length, lessonBlows: r.blows.filter((b) => b.tk === 'lesson').length, moves, stage3: [...seen3].join(','), minTell: tells.length ? +Math.min(...tells).toFixed(3) : null, barsAtFight: bars, knives: r.knives.length, white: r.white, red: r.red, minWind: +r.minWind.toFixed(3), stuck: r.stuck, state: r.state });
      t.eq(`${policy}${o.stubborn ? ' stubborn' : ''} try ${k + 1}: the plain player ends the duel ${want}`, r.end, want);
      if (!o.stubborn) t.ok(`${policy} try ${k + 1}: some real blow (not a lesson) was faced before the end`, r.blows.some((b) => b.tk !== 'lesson'), JSON.stringify(rows[rows.length - 1]));
      else t.ok(`${policy} stubborn try ${k + 1}: the duel is not over inside the lessons (real blows faced)`, r.blows.some((b) => b.tk !== 'lesson'), JSON.stringify(rows[rows.length - 1])); // v0.30.1 (builder): was t.known, the fault fixed
      if (k === 0) t.eq(`${policy}${o.stubborn ? ' stubborn' : ''} try 1: the fight's first real blow finds both bars empty at stage 1`, bars, [0, 0, 1]); // v0.30.1 (builder): added
      if (!o.stubborn && r.end === want) t.ok(`${policy} try ${k + 1}: no tell under 0.55 s`, Math.min(...[r.minWind, rows[rows.length - 1].minTell ?? 9]) >= 0.55 - 1e-6, JSON.stringify(rows[rows.length - 1].minTell)); // v0.30.1 (builder): added
      const rec = await g.ev(() => window.__engine.save.get('duels'));
      t.eq(`${policy} try ${k + 1}: tries counted`, rec['4'].tries, k + 1);
      await g.until(() => window.__engine.game.scenes.play.geo.duel().ready, 400);
    }
    const seenNow = await g.ev(() => window.__engine.save.get('duelSeen'));
    rows.push({ policy, duelSeen: seenNow });
    t.ok(`${policy}: duelSeen holds every lesson afterwards`, ['parry', 'white', 'plate', 'body'].every((k) => seenNow.includes(k)), JSON.stringify(seenNow)); // v0.30.1 (builder): added
    await g.close();
  }
  // stage 3 endurance: every lesson passed, his stage set to 3 directly, the player only parries and cuts knives for 90 s
  for (const seed of [1, 2]) {
    const g = await t.boot({ slug: 'ronin', w: 874, h: 402, raw: { ...FRESH4, data: { ...FRESH4.data, duelSeen: ALLSEEN, duels: { 4: { tries: seed } } } } });
    await g.frames(20); await enterDuel(g);
    await g.ev(() => { window.__engine.game.scenes.play.state.duel.stage = 3; });
    const r = await plain(g, 'none', { maxFrames: 60 * 90 });
    const d = await D(g);
    const kfl = r.knives.map((k) => +((Math.abs(k.x - 437) - 22) / Math.abs(k.vx)).toFixed(2));
    rows.push({ stage3: true, try: seed + 1, secs: d.fightT && +d.fightT.toFixed(1), end: r.end, hearts: d.lives, parries: d.n.parries, hits: d.n.hits, cuts: d.n.cuts, thrown: d.n.thrown, early: d.n.early, fooled: d.n.fooled, moves: [...new Set(r.blows.map((b) => b.tk))].join(','), minWind: +r.minWind.toFixed(3), knifeFlight: [Math.min(...kfl), Math.max(...kfl)] });
    t.ok(`stage 3, try ${seed + 1}: a plain parrier loses no heart in 90 s`, d.n.hits === 0, JSON.stringify(rows[rows.length - 1]));
    t.ok(`stage 3, try ${seed + 1}: no wind-up under 0.55 s`, r.minWind >= 0.55 - 1e-6, String(r.minWind));
    await g.close();
  }
  for (const r of rows) console.log('VERIFY ' + JSON.stringify(r));
}
