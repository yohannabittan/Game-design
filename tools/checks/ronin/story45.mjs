// v0.45 (prd-v0.45.md, acceptance 1, 2, 3, 8): what he feels at a won dawn, by the road the night was won on. Real taps turn the panels.
// The forest and the gate here, the other three in story45-stops.mjs. Set up directly: the save, the night (entered as from the road), its number (0 EARTH, 32 WIND, -32 SWORD) and its incense run down.
import { P, sized, winOn, endOn, rd, toRun, ready, turnAll, rows, again, dawnRoads } from './_story45-kit.mjs';
import { DAWNS, LINES, PAST, ARRIVE } from './_story45-words.mjs';

export default async function (t) {
  // 1: no line of the story says YOU or YOUR but the student's, to him, and his own to the boy; the seven night lines
  { const g = await sized(t, 844, 390, null);
    const W = await P(g, () => ({ lines: geo.STORY.lines, past: Object.fromEntries(['plain', 'mercy', 'blood'].map((k) => [k, geo.memCaps('twenty', k)])), stops: Object.fromEntries(['forest', 'pass', 'down', 'gate', 'hall', 'theatre'].map((k) => [k, geo.memCaps(k, 'plain')[0]])) }));
    t.eq('the seven night lines', W.lines, LINES);
    t.eq('the first night\'s three, then the thirteen captions, plain', W.past.plain.slice(3, 16), PAST.map((p) => p[1]));
    t.eq('the thirteen, mercy', W.past.mercy.slice(0, 13), PAST.map((p) => p[2])); t.eq('the thirteen, vengeance', W.past.blood.slice(0, 13), PAST.map((p) => p[3]));
    t.eq('the six arrival lines', W.stops, Object.fromEntries(Object.entries(ARRIVE).map(([k, a]) => [k, a[1]])));
    t.eq('every letter and mark of every dawn\'s words has a brushed glyph (none shows as a gap)', await P(g, () => [...new Set(Object.values(geo.READ).flatMap((r) => Object.values(r).flat()).flatMap(([, say]) => [...[say || ''].flat().join('').toUpperCase()]))].filter((c) => !geo.GL[c])), []);
    t.eq('none of them says YOU or YOUR', JSON.stringify(W).match(/\bYOUR?S?\b/g), null);
    t.eq('no console errors', g.errors(), []); await g.close(); }

  await dawnRoads(t, ['forest', 'gate']);
  // 3: the gate on mercy before the confession: the three earth panels, once; after hearing it, the mercy panels
  { const g = await sized(t, 844, 390, null); await winOn(g, 5, 32); await toRun(g); t.eq('the gate on mercy, no confession: the earth panels', rows(await rd(g)), DAWNS.gate.earth); await turnAll(g, 3); await ready(g);
    await again(g); await endOn(g, 32); await g.frames(4); t.eq('again: none', await rd(g), null);
    await P(g, () => { E.save.set('readings', { ...E.save.get('readings'), student: { mercy: 'seen' } }); return 1; }); await ready(g); await again(g); await endOn(g, 32); await toRun(g); t.eq('the confession heard: the mercy panels', rows(await rd(g)), DAWNS.gate.mercy); await g.close(); }
}
