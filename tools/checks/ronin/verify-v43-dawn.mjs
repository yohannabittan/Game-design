// Verifier, v43: dawns that do everything at once. Night 1 (the short scene) that opens the light power, opens the mercy telling of TWENTY YEARS
// AGO and earns untouched for the first time; night 4 that opens light, three mercy tellings and both marks for the first time; night 1's first
// dawn ever (the whole scene) with light and untouched. Real strokes send a man home; set up directly (and said here): the save, the night
// picked, the waves off, his invulnerability, the number (S.bal: v0.27, night 1's light is 40 and night 4's 65), and the clock run down. Every notice must show,
// "again" must wait for all of it, and nothing drawn may overlap. A tap to skip must land on a whole frame with everything saved.
// Set V43_SHOTS=<dir> for stills.
import { put, cut } from './_kit.mjs';

const SHOTS = process.env.V43_SHOTS;
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const overlap = (b) => { for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) { const [a, c] = [b[i], b[j]]; if (a[0] < c[2] - 1 && c[0] < a[2] - 1 && a[1] < c[3] - 1 && c[1] < a[3] - 1) return [a, c]; } return null; };

async function night(g, id, bal) {
  await P(g, () => { E.game.scenes.play.geo.pickNight(arg); E.setScene('play'); return 1; }, id); await g.frames(2);
  await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; return 1; });
  const fid = await put(g, { kit: 'slash', dx: -110 }); const h = await P(g, () => geo.handW(S.fighters.find((e) => e.id === arg)), fid);
  await cut(g, h, Math.PI / 2 + 0.5, 70); await g.frames(30);
  await P(g, () => { S.bal = arg; S.fighters = S.fighters.filter((e) => e.dead || e.disarmed); S.shots = []; S.clock = 0.02; return 1; }, bal);
  await g.frames(60);
}
// the dawn watched frame by frame: which notices showed, when "again" became live, what overlapped
async function watch(g, name, max = 3000) {
  const seen = { notes: [], gift: null, marks: null, fresh: null, readyAtT: null, lastNoteEnd: null, overl: null, tellsLeft: null };
  for (let f = 0; f < max; f += 4) {
    const s = await P(g, () => {
      const D = S.dawn; if (!D) return null; const N = S.memNote, d = T.mem.note;
      return { t: D.t, sc: !!(D.sc && !D.sc.done), note: N ? `${N.head || 'A MEMORY RETURNS'}|${N.m.key}|${N.tell || ''}` : null, noteLive: N ? N.t < d[0] + d[1] + d[2] : false, gift: D.gift || null, marks: D.marks, fresh: D.markNew,
        ready: S.over && S.now - S.overAt > T.over.wait, tells: D.tells ? D.tells.length : 0, boxes: [...(D.boxes || []), ...(D.markBoxes || [])], p4: D.p4 ? !D.p4.done : false };
    });
    if (s) {
      if (s.note && !seen.notes.includes(s.note)) seen.notes.push(s.note);
      if (s.note && s.noteLive) seen.lastNoteEnd = s.t;
      seen.gift = s.gift; seen.marks = s.marks; seen.fresh = s.fresh;
      if (s.ready && seen.readyAtT == null) { seen.readyAtT = s.t; seen.tellsLeft = s.tells; seen.noteAtReady = s.note && s.noteLive ? s.note : null; }
      const o = overlap(s.boxes); if (o && !seen.overl) seen.overl = { t: s.t, o };
      if (SHOTS && f % 120 === 0) await g.page.screenshot({ path: `${SHOTS}/${name}-${g.w}x${g.h}-${String(f).padStart(4, '0')}.png` });
      if (seen.readyAtT != null && !s.noteLive && !s.tells && s.t > seen.readyAtT + 2) break;
    }
    await g.frames(4);
  }
  if (SHOTS) await g.page.screenshot({ path: `${SHOTS}/${name}-${g.w}x${g.h}-end.png` });
  return seen;
}

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    // A. night 1, its short scene: light first held anywhere, TWENTY YEARS AGO earned (its mercy telling opens on night 1), untouched first time
    {
      const g = await t.boot({ slug: 'ronin', w, h, raw: { __v: 11, data: { lessonDone: true, dawnSeen: true, roadSeen: [], untouchedSeen: false, bloodlessSeen: false, nights: {} } } });
      await night(g, 1, 45);
      const s = await watch(g, 'n1short');
      t.eq(`${w}x${h} night 1 short scene: light stamped and its power's line given`, [s.gift], ['light']);
      t.eq(`${w}x${h} night 1 short scene: untouched only, its first-time line`, [s.marks, s.fresh], [['untouched'], ['untouched']]);
      t.ok(`${w}x${h} night 1 short scene: ANOTHER TELLING OPENS for TWENTY YEARS AGO (mercy) is shown`, s.notes.includes('ANOTHER TELLING OPENS|twenty|mercy'), JSON.stringify(s.notes));
      t.ok(`${w}x${h} night 1 short scene: "again" waits until every notice has shown`, s.readyAtT != null && s.tellsLeft === 0 && !s.noteAtReady, JSON.stringify(s));
      t.ok(`${w}x${h} night 1 short scene: nothing at dawn overlaps`, !s.overl, JSON.stringify(s.overl));
      t.eq(`${w}x${h} night 1 short scene: no console errors`, g.errors(), []);
      await g.close();
    }
    // B. night 4: light first held, the road down, the crest and his students earned (three mercy tellings), both marks first time
    {
      const g = await t.boot({ slug: 'ronin', w, h, raw: { __v: 11, data: { lessonDone: true, dawnSeen: true, roadSeen: [1, 2, 3, 4], linesSeen: [1, 2, 3, 4], crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: false, bloodlessSeen: false, nights: { 1: { best: 5, seals: { earth: 'earth' } }, 2: { best: 5, seals: { earth: 'earth' } }, 3: { best: 5, seals: { earth: 'earth' } } } } } });
      await night(g, 4, 70);
      const s = await watch(g, 'n4all');
      t.eq(`${w}x${h} night 4: light's power, both marks, both first-time lines`, [s.gift, s.marks, s.fresh], ['light', ['untouched', 'bloodless'], ['untouched', 'bloodless']]);
      t.eq(`${w}x${h} night 4: three ANOTHER TELLING OPENS notices (the road down, the crest, his students; mercy)`, s.notes.filter((n) => n.startsWith('ANOTHER')).sort(), ['ANOTHER TELLING OPENS|crest|mercy', 'ANOTHER TELLING OPENS|down|mercy', 'ANOTHER TELLING OPENS|students|mercy']);
      t.ok(`${w}x${h} night 4: "again" waits until every notice has shown`, s.readyAtT != null && s.tellsLeft === 0 && !s.noteAtReady, JSON.stringify(s));
      t.ok(`${w}x${h} night 4: nothing at dawn overlaps`, !s.overl, JSON.stringify(s.overl));
      t.eq(`${w}x${h} night 4: no console errors`, g.errors(), []);
      await g.close();
    }
    // C. night 1's first dawn ever (the whole scene): light, untouched first time; the memory returns after the scene
    {
      const g = await t.boot({ slug: 'ronin', w, h, raw: { __v: 11, data: { lessonDone: true, dawnSeen: false, roadSeen: [], untouchedSeen: false, bloodlessSeen: false, nights: {} } } });
      await night(g, 1, 45);
      const s = await watch(g, 'n1first', 9000); // v0.28: the scene waits about 7 s on each panel, untouched
      t.eq(`${w}x${h} night 1 first dawn: light's power and untouched with its line`, [s.gift, s.marks, s.fresh], ['light', ['untouched'], ['untouched']]);
      t.ok(`${w}x${h} night 1 first dawn: A MEMORY RETURNS for TWENTY YEARS AGO is shown, and no telling notice (the memory was not yet held)`, s.notes.some((n) => n.endsWith('|twenty|') ) && !s.notes.some((n) => n.startsWith('ANOTHER')), JSON.stringify(s.notes));
      t.ok(`${w}x${h} night 1 first dawn: "again" waits until the memory's notice has shown`, s.readyAtT != null && !s.noteAtReady, JSON.stringify(s));
      t.ok(`${w}x${h} night 1 first dawn: nothing at dawn overlaps`, !s.overl, JSON.stringify(s.overl));
      t.eq(`${w}x${h} night 1 first dawn: saved: dawnSeen, untouchedSeen, night 1's light seal and its mark`, await P(g, () => [E.save.get('dawnSeen'), E.save.get('untouchedSeen'), E.save.get('nights')[1].seals, E.save.get('nights')[1].marks]), [true, true, { void: 'light' }, { untouched: true }]);
      t.eq(`${w}x${h} night 1 first dawn: no console errors`, g.errors(), []);
      await g.close();
    }
  }
  // D. the skip: night 4 as in B, a tap after the lock: the final frame is whole, the notices still come, and everything is saved
  {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: { __v: 11, data: { lessonDone: true, dawnSeen: true, roadSeen: [1, 2, 3, 4], linesSeen: [1, 2, 3, 4], crestSeen: true, dawn4Seen: true, memGlow: [], untouchedSeen: false, bloodlessSeen: false, nights: { 1: { best: 5, seals: { earth: 'earth' } }, 2: { best: 5, seals: { earth: 'earth' } }, 3: { best: 5, seals: { earth: 'earth' } } } } } });
    await night(g, 4, 70);
    await g.until(() => { const S = window.__engine.game.scenes.play.state, T = window.__engine.game.TUNING; return S.dawn && S.dawn.t > T.dawn.lock + 0.3; }, 1200);
    await g.tap(200, 120); await g.frames(3);
    const k = await P(g, () => ({ skip: !!S.dawn.skip, t: S.dawn.t, ready: S.dawn.readyAt, marksDrawn: (S.dawn.markBoxes || []).length, n: E.save.get('nights')[4], flags: [E.save.get('untouchedSeen'), E.save.get('bloodlessSeen')], tellsLeft: (S.dawn.tells || []).length, note: S.memNote ? S.memNote.m.key : null, live: S.over && S.now - S.overAt > T.over.wait }));
    t.ok('skip: lands at the end with both marks and both lines drawn (v0.26: twenty boxes: the sixteen flowers, the two names, the two lines) and night 4 saved with light and both marks', k.skip && k.t >= k.ready && k.marksDrawn === 20 && k.n.seals.void === 'light' && k.n.marks.untouched && k.n.marks.bloodless && k.flags[0] && k.flags[1], JSON.stringify(k));
    t.ok('skip: "again" is not live while a telling\'s notice is still to show (it would be lost for good: the notice is never shown again)', !(k.live && (k.tellsLeft > 0 || k.note)), JSON.stringify(k));
    t.eq('skip: no console errors', g.errors(), []);
    await g.close();
  }
}
