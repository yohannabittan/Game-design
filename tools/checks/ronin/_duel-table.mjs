// Run by name: node tools/checks/run.mjs ronin _duel-table --jobs 1   (about five minutes)
// v0.35 (prd-v0.35 acceptance 5): duel.mjs's careful player over five seeds (the try's count picks his strings: makeRng(seed * 1000 + tries)),
// by mercy (his hand in every break) and by blood (a plate, then the body), and a player who never parries; one fresh page each. Set up
// directly: the save (night 4 open, every lesson passed, the try's count). Every touch is a real stroke or tap. The table is printed.
import { careful, watcher, duelFrom, v13, ALL } from './duel.mjs';

export default async function (t) {
  const rows = [];
  for (const policy of ['white', 'red', 'never']) for (let seed = 1; seed <= (policy === 'never' ? 2 : 5); seed++) {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: v13(ALL, { 4: { tries: seed - 1 } }) }); await duelFrom(g);
    const w = watcher(), r = await careful(g, policy, { never: policy === 'never', onFrame: (d) => w.on(d) });
    rows.push({ policy, seed, end: r.end, secs: r.secs, breaks: r.breaks, hearts: r.hearts, parries: r.n && r.n.parries, maxStill: +(w.maxStill / 60).toFixed(2), minTell: +w.minTell.toFixed(2), rounds: (r.br || []).map((b) => `${b.side[0]} ${b.p}p ${b.secs}s ${b.st.length}`).join(' | ') });
    await g.close();
  }
  console.log('policy | seed | end | secs | breaks | hearts | parries | longest still (s) | shortest tell (s) | rounds (side, parries, round s, strokes)');
  for (const r of rows) console.log([r.policy, r.seed, r.end, r.secs, r.breaks, r.hearts, r.parries, r.maxStill, r.minTell, r.rounds].join(' | '));
  for (const r of rows) {
    if (r.policy === 'never') t.ok(`never parries, seed ${r.seed}: lost in under 20 s (${r.secs} s)`, r.end === 'lost' && r.secs < 20);
    else t.ok(`${r.policy}, seed ${r.seed}: won in 38 to 75 s with five to seven breaks (${r.secs} s, ${r.breaks})`, r.end === (r.policy === 'white' ? 'spared' : 'fell') && r.secs >= 38 && r.secs <= 75 && r.breaks >= 5 && r.breaks <= 7);
  }
}
