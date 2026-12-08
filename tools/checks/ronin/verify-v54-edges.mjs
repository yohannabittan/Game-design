// Verifier, v54 (prd-v0.28): the corner mark on a tall phone held sideways (932x430), night 4's waiting panels among the dawn's other
// notices, and old saves. Set up directly (and said here): the saves, the night picked, the waves off, his invulnerability, the number
// (S.bal: night 4's light is 65), the clock run down; one man is sent home by a real stroke. Panels are turned by real taps.
import { put, cut } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, J = E.game.scenes.journey, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const over = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const capBand = (g) => P(g, () => { const Pn = T.scene.panel, C = T.scene.caption, v = P.view, y = Pn.y + Pn.h / 2 + C.below; return { top: (y - C.cap) * v.s + v.oy, bot: (y + C.cap) * v.s + v.oy, panelBot: (Pn.y + Pn.h / 2) * v.s + v.oy, panelR: (Pn.x + Pn.w / 2) * v.s + v.ox }; });
async function night(g, id, bal) {
  await P(g, () => { geo.pickNight(arg); E.setScene('play', { story: true }); return 1; }, id); await g.frames(3);
  await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; S.line = null; return 1; });
  const fid = await put(g, { kit: 'slash', dx: -110 }); const h = await P(g, () => geo.handW(S.fighters.find((e) => e.id === arg)), fid);
  await cut(g, h, Math.PI / 2 + 0.5, 70); await g.frames(30);
  await P(g, () => { S.bal = arg; S.fighters = S.fighters.filter((e) => e.dead || e.disarmed); S.shots = []; S.clock = 0.02; return 1; }, bal);
}

export default async function (t) {
  // A. 932x430: the mark against the caption and the panel in the first dawn, and against the tellings' seals and BACK in the replay
  {
    const g = await t.boot({ slug: 'ronin', w: 932, h: 430, raw: { __v: 11, data: { lessonDone: true, linesSeen: [1, 2, 3, 4] } } });
    await P(g, () => { geo.pickNight(1); E.setScene('play', { story: true }); return 1; }); await g.frames(3);
    await P(g, () => { S.waves = []; S.pending = []; S.fighters = []; S.clock = 0.01; S.line = null; return 1; });
    await g.until(() => { const s = window.__engine.game.scenes.play.geo.scene(); return s && s.wait && s.wait.mark; }, 900);
    const band = await capBand(g), mk = await P(g, () => geo.markRect(E));
    t.ok('932x430: the mark shows below the caption and the panel, on the screen', mk.y > band.bot + 4 && mk.y > band.panelBot && mk.x + mk.w <= g.w && mk.y + mk.h <= g.h, JSON.stringify({ mk, band }));
    await g.close();
    const r = await t.boot({ slug: 'ronin', w: 932, h: 430, raw: { __v: 11, data: { lessonDone: true, dawnSeen: true, last: 1, nights: { 1: { best: 9, seals: { void: 'light' } }, 2: { best: 9, seals: { fire: 'blood' } } } } } });
    await r.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400); await r.frames(10);
    await r.tap(466, 215); await r.frames(40);
    await r.ev(() => { const E = window.__engine, J = E.game.scenes.journey; J.off = 0; J.vel = 0; }); await r.frames(2); // the road at its start (as a drag would)
    await r.tap((172 + 74) * 430 / 402, (321 - 80) * 430 / 402); await r.frames(10);
    await r.until(() => { const m = window.__engine.game.scenes.journey.mems().play; return m && m.u > 4; }, 400);
    const m = await P(r, () => J.mems().play), mk2 = await P(r, () => geo.markRect(E)), bk = { x: 10, y: 6, w: 52, h: 44 };
    t.ok('932x430 replay: the mark clear of the tellings\' seals and BACK', m && m.seals.length === 3 && !m.seals.some((s) => over(s, mk2)) && !over(bk, mk2), JSON.stringify({ mk2, seals: m && m.seals }));
    t.eq('932x430: no console errors', r.errors(), []);
    await r.close();
  }
  // B. night 4's first won dawn with everything else at once: light's power, both marks first time, three tellings opening; the panels
  // tapped as fast as they will turn. Every notice must still show, "again" must wait for them, nothing drawn may overlap.
  for (const pace of ['fast', 'alone']) {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: { __v: 11, data: { lessonDone: true, dawnSeen: true, roadSeen: [2, 3, 4], linesSeen: [1, 2, 3, 4], crestSeen: true, dawn4Seen: false, memGlow: [], untouchedSeen: false, bloodlessSeen: false,
      nights: { 1: { best: 5, seals: { earth: 'earth' } }, 2: { best: 5, seals: { earth: 'earth' } }, 3: { best: 5, seals: { earth: 'earth' } } } } } });
    await night(g, 4, 70);
    const seen = { notes: [], p4: 0, readyAt: null, noteAtReady: null, tellsLeft: null, overl: null, noteInPanels: null };
    for (let f = 0; f < 9000; f += 4) {
      const s = await P(g, () => { const D = S.dawn; if (!D) return null; const N = S.memNote, d = T.mem.note, st = geo.story();
        return { t: D.t, p4: st.p4 ? { on: st.p4.on, done: st.p4.done, wait: st.p4.wait } : null, note: N ? `${N.head || 'A MEMORY RETURNS'}|${N.m.key}|${N.tell || ''}` : null, noteLive: N ? N.t < d[0] + d[1] + d[2] : false,
          ready: S.over && S.now - S.overAt > T.over.wait, tells: D.tells ? D.tells.length : 0, boxes: [...(D.boxes || []), ...(D.markBoxes || [])] }; });
      if (!s) { await g.frames(4); continue; }
      if (s.p4 && s.p4.on && s.note && s.noteLive && !seen.noteInPanels) seen.noteInPanels = s.note;
      if (s.p4 && s.p4.wait) seen.p4++;
      if (s.note && !seen.notes.includes(s.note)) seen.notes.push(s.note);
      if (s.ready && seen.readyAt == null) { seen.readyAt = s.t; seen.tellsLeft = s.tells; seen.noteAtReady = s.note && s.noteLive ? s.note : null; }
      for (let i = 0; i < s.boxes.length && !seen.overl; i++) for (let j = i + 1; j < s.boxes.length; j++) { const [a, c] = [s.boxes[i], s.boxes[j]]; if (a[0] < c[2] - 1 && c[0] < a[2] - 1 && a[1] < c[3] - 1 && c[1] < a[3] - 1) { seen.overl = { t: s.t, a, c }; break; } }
      if (seen.readyAt != null && !s.noteLive && !s.tells && s.t > seen.readyAt + 2) break;
      if (pace === 'fast' && s.p4 && s.p4.on) { await g.tap(500, 200); await g.frames(1); } else await g.frames(4);
    }
    t.ok(`night 4 (${pace}): the panels waited`, seen.p4 > 0, String(seen.p4));
    t.eq(`night 4 (${pace}): HIS STUDENTS returns and two tellings open (the road down, the crest; mercy: his students was not yet held when the seal fell)`, seen.notes.slice().sort(), ['A MEMORY RETURNS|students|', 'ANOTHER TELLING OPENS|crest|mercy', 'ANOTHER TELLING OPENS|down|mercy']);
    t.ok(`night 4 (${pace}): no notice shows over the panels`, !seen.noteInPanels, String(seen.noteInPanels));
    // FAILS on v54 (and v53's p4Step is the same): the panels' A MEMORY RETURNS holds the telling notices back, and readyAt does not count it
    t.ok(`night 4 (${pace}): "again" waits until every notice has shown`, seen.readyAt != null && seen.tellsLeft === 0 && !seen.noteAtReady, JSON.stringify(seen));
    t.ok(`night 4 (${pace}): nothing at dawn overlaps`, !seen.overl, JSON.stringify(seen.overl));
    t.eq(`night 4 (${pace}): saved: dawn4Seen, both marks' lines, light`, await P(g, () => [E.save.get('dawn4Seen'), E.save.get('untouchedSeen'), E.save.get('bloodlessSeen'), E.save.get('nights')[4].seals.void]), [true, true, true, 'light']);
    t.eq(`night 4 (${pace}): no console errors`, g.errors(), []);
    await g.close();
  }
  // C. old saves: a v10 save with dawnSeen unset gets the whole scene; a v10 save with dawnSeen set gets the short form, and loads whole
  for (const seen of [false, true]) {
    const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: { __v: 10, data: { lessonDone: true, dawnSeen: seen, roadSeen: [], linesSeen: [1], crestSeen: false, dawn4Seen: false, memGlow: [], nights: { 1: { best: 3, seals: { earth: 'earth' } } } } } });
    await P(g, () => { geo.pickNight(1); E.setScene('play', { story: true }); return 1; }); await g.frames(3);
    await P(g, () => { S.waves = []; S.pending = []; S.fighters = []; S.clock = 0.01; S.line = null; return 1; });
    await g.until(() => !!window.__engine.game.scenes.play.geo.scene(), 300);
    const s = await P(g, () => { const s = geo.scene(); return { short: s.short, best: E.save.get('nights')[1].best, sealed: E.save.get('nights')[1].seals.earth }; });
    t.eq(`a v10 save with dawnSeen ${seen}: its best and seal kept, ${seen ? 'the short form' : 'the whole scene'}`, [s.short, s.best, s.sealed], [seen, 3, 'earth']);
    t.eq(`v10 save (dawnSeen ${seen}): no console errors`, g.errors(), []);
    await g.close();
  }
}
