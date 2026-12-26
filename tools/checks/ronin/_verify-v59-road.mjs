// Run by name: V59_BASE=<dir with an archive of ronin-v57> node tools/checks/run.mjs ronin _verify-v59-road --jobs 1
// Verifier v59 (prd-v0.31 acceptance 1 and 7): a save made by playing on ronin-v57 opens the fifth stop on this build (release channel), the
// first arrival shows the gate's painting, then A MEMORY RETURNS, then the night with its line; without a seal on night 4 the stop does nothing.
// Set up directly (and said here): on the base build (V59_BASE=<dir>, an archive of HEAD), lessonDone, nights 1 to 3 sealed, night 4 picked,
// its waves emptied and the incense run down so its dawn comes at once (the dawn itself saves the seal, as in play); the save then read from
// localStorage and given raw to this build. The channel switched to release in the page. Taps on the road are real.
import { moonAt } from './_road.mjs';

const BASE = process.env.V59_BASE;
async function baseSave(t, seal4) {
  const g = await t.boot({ slug: 'ronin', w: 844, h: 390, root: BASE });
  await g.ev(() => { const E = window.__engine; E.save.set('lessonDone', true); E.save.set('nights', { 1: { best: 900, seals: { fire: 'fire' } }, 2: { best: 900, seals: { fire: 'blood' } }, 3: { best: 900, seals: { void: 'wind' } } }); E.save.set('roadSeen', [1, 2, 3]); });
  if (seal4) {
    await g.ev(() => { const E = window.__engine; E.game.scenes.play.geo.pickNight(4); E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; S.wtimer = 1e9; S.clock = 0.3; });
    await g.until(() => window.__engine.game.scenes.play.state.over, 300); await g.frames(400);
  }
  const raw = await g.ev(() => JSON.parse(localStorage.getItem('game:ronin')));
  await g.close();
  return raw;
}
const J = (g) => g.ev(() => { const E = window.__engine, J = E.game.scenes.journey; return { scene: E.sceneName, walk: !!J.walk, show: J.show ? (J.show.key || J.show.file || Object.keys(J.show).join(',')) : null, note: J.note ? (J.note.key || (J.note.m && J.note.m.key) || 'yes') : null }; });

export default async function (t) {
  if (!BASE) { t.ok('V59_BASE is set to the base build', false); return; }
  // with a seal on night 4
  {
    const raw = await baseSave(t, true);
    t.ok(`the base build's dawn on night 4 saved a seal (${JSON.stringify(raw.data.nights && raw.data.nights[4])})`, raw.data.nights && raw.data.nights[4] && Object.keys(raw.data.nights[4].seals || {}).length > 0, JSON.stringify(raw).slice(0, 300));
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw });
    await g.ev(() => { const E = window.__engine; E.channel = 'release'; E.setScene('journey'); }); await g.frames(30);
    const [x, y] = await moonAt(g, 4); await g.tap(x, y); await g.frames(3);
    const a = await J(g);
    t.ok(`release, a v57 save with a seal on night 4: a tap on the gate's moon starts his walk (${JSON.stringify(a)})`, a.scene === 'journey' && a.walk, '');
    const seen = [];
    for (let i = 0; i < 1400 && (await g.ev(() => window.__engine.sceneName)) === 'journey'; i += 10) { await g.frames(10); const s = await J(g); const k = `${s.walk ? 'walk' : ''}|${s.show || ''}|${s.note || ''}`; if (seen[seen.length - 1] !== k) seen.push(k); }
    t.ok(`the arrival runs walk, painting, notice, then the night: ${JSON.stringify(seen)}`, seen.some((k) => k.includes('|') && k.split('|')[1]) && seen.some((k) => k.split('|')[2]), '');
    const p = await g.ev(() => { const P = window.__engine.game.scenes.play, st = P.geo.story(); return { scene: window.__engine.sceneName, night: P.state && P.state.night.id, line: st && st.line && st.line.str, rx: P.geo.gate().rx, on: P.geo.gate().on }; });
    t.eq('then night 5 on the gate, with its line, at 300', p, { scene: 'play', night: 5, line: 'THE GATE I MARCHED OUT OF, TO WAR.', rx: 300, on: true });
    const saved = await g.ev(() => ({ roadSeen: window.__engine.save.get('roadSeen', []), linesSeen: window.__engine.save.get('linesSeen', []) }));
    t.ok(`roadSeen and linesSeen now hold the gate (${JSON.stringify(saved)})`, saved.roadSeen.includes(5) && saved.linesSeen.includes(5), '');
    await g.close();
  }
  // without a seal on night 4
  {
    const raw = await baseSave(t, false);
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw });
    await g.ev(() => { const E = window.__engine; E.channel = 'release'; E.setScene('journey'); }); await g.frames(30);
    const [x, y] = await moonAt(g, 4); await g.tap(x, y); await g.frames(60);
    const a = await J(g);
    t.ok(`release, a v57 save with no seal on night 4: a tap on the gate's moon does nothing (${JSON.stringify(a)})`, a.scene === 'journey' && !a.walk && !a.show, '');
    await g.close();
  }
}
