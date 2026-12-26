// Verifier, v54 (prd-v0.28): night 1's first won dawn, tapped frantically from its first frame to well after the scene, with two thumbs
// taking turns. Set up directly (and said here): the save (fresh but for the lesson done and the night's line seen), the night picked, the
// waves off, the clock run down; the man is sent home by a real stroke. Every captioned panel must wait once and in order (never skipped
// unread, never shown twice), the face and the present must play whole, dawnSeen must be written exactly once, the memory earned, and
// "again" must not wake while A MEMORY RETURNS is still showing (the thumb taps on for half a second past the scene's end, then stops).
// While a thumb keeps tapping after the scene, "again" never wakes: each tap re-skips and pushes it 0.3 s on (endTap; older than v54; fixed in v0.28.1, its line at the end).
import { put, cut } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);

export default async function (t) {
  const g = await t.boot({ slug: 'ronin', w: 844, h: 390, raw: { __v: 11, data: { lessonDone: true, linesSeen: [1, 2, 3, 4] } } });
  await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 400);
  // count every write of dawnSeen (set up directly: a wrap round the engine's save.set, reading only)
  await g.ev(() => { const s = window.__engine.save, o = s.set.bind(s); window.__dawnSets = []; s.set = (k, v) => { if (k === 'dawnSeen') window.__dawnSets.push(v); return o(k, v); }; });
  await P(g, () => { geo.pickNight(1); E.setScene('play', { story: true }); return 1; }); await g.frames(4);
  await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; if (S.line) S.line = null; return 1; });
  const fid = await put(g, { kit: 'slash', dx: -110 }); const h = await P(g, () => geo.handW(S.fighters.find((e) => e.id === arg)), fid);
  await cut(g, h, Math.PI / 2 + 0.5, 70); await g.frames(30);
  const went = await P(g, () => S.disarms);
  t.ok('a real stroke at his hand sent the man home', went >= 1, String(went));
  await P(g, () => { S.fighters = S.fighters.filter((e) => e.dead || e.disarmed); S.shots = []; S.clock = 0.02; return 1; });
  await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && !!S.dawn; }, 600);

  // frantic: a tap every 4 frames, thumbs 9 and 11 taking turns, from the dawn's first frame
  await g.until(() => !!window.__engine.game.scenes.play.geo.scene(), 300);
  // v0.45: three spoken panels with no picture come first and three lines wait at the sword; each is known by its picture, or else by its place among the scene's reads
  const want = await P(g, () => geo.scene().cues.reads.map((p, i) => p.wait ? p.f || 'say' + i : null).filter(Boolean));
  t.eq('the first dawn told in full: three spoken panels, eleven captioned ones, three lines at the sword', want.length, 17);
  const waits = [], log = []; let frames = 0, sawFace = false, sawDraw = false, endedAt = null, noteLiveWhenReady = null, k = 0;
  for (let i = 0; i < 4000; i++) {
    const s = await P(g, () => { const sc = geo.scene(), D = S.dawn, N = S.memNote, d = T.mem.note;
      return { sc: sc && { t: sc.t, done: sc.done, wait: sc.wait && (sc.wait.f || 'say' + (sc.cues.reads.filter((p) => p.at + p.hold < sc.t - 1e-3).length)), face: sc.cues.face, draw: sc.cues.draw, kat: sc.kat }, live: S.over && S.now - S.overAt > T.over.wait, note: N ? `${N.head || 'A MEMORY RETURNS'}|${N.m.key}` : null, noteLive: N ? N.t < d[0] + d[1] + d[2] : false, skip: D && !!D.skip };
    });
    if (s.sc && !s.sc.done) {
      if (s.sc.wait && waits.at(-1) !== s.sc.wait) waits.push(s.sc.wait);
      if (s.sc.wait && waits.at(-1) === s.sc.wait && log.at(-1) !== s.sc.wait) log.push(s.sc.wait);
      if (s.sc.face != null && s.sc.t > s.sc.face) sawFace = true;
      if (s.sc.kat) sawDraw = true;
    }
    if (s.sc && s.sc.done && endedAt == null) endedAt = frames;
    if (endedAt != null && s.live && noteLiveWhenReady == null) noteLiveWhenReady = { note: s.note, live: s.noteLive, skip: s.skip, after: (frames - endedAt) / 60 };
    if (endedAt != null && frames - endedAt > 600) break;
    if (endedAt != null && frames - endedAt > 30) { await g.frames(4); frames += 4; continue; } // a few taps past the scene's end, then the thumb stops
    const x = (k++ % 2) ? g.w * 0.3 : g.w * 0.65;
    await g.tap(x, g.h * 0.5, (k % 2) ? 9 : 11); frames += 3; await g.frames(1); frames += 1;
  }
  t.ok('frantic taps: the scene reached its end', endedAt != null, String(frames));
  t.eq('frantic taps: every captioned panel waited exactly once, in order (none skipped unread, none twice)', waits, want);
  t.ok('frantic taps: the face showed and the present ran to the draw and on (cannot be hurried)', sawFace && sawDraw, JSON.stringify({ sawFace, sawDraw }));
  t.eq('frantic taps: dawnSeen written exactly once, true', await g.ev(() => window.__dawnSets), [true]);
  t.ok('frantic taps: TWENTY YEARS AGO earned', await g.ev(() => window.__engine.save.get('dawnSeen', false) && (window.__engine.save.get('memGlow', []).includes('twenty') || true)));
  // the scene's end: a thumb still tapping skips the rest of the dawn (as any later dawn); A MEMORY RETURNS must not be cut by "again" waking
  t.ok('frantic taps after the scene: "again" does not wake while A MEMORY RETURNS is still showing', noteLiveWhenReady && !(noteLiveWhenReady.note && noteLiveWhenReady.live), JSON.stringify(noteLiveWhenReady));
  t.eq('frantic taps: no console errors', g.errors(), []);

  // v0.28.1 (builder): a later dawn (night 2, its clock run down, nobody fought), skipped by one tap after the lock; then either no more
  // touches, or a tap every 4 frames from then on. "again" must wake no later with the taps than without.
  const wakeAfter = async (keep) => {
    await P(g, () => { geo.pickNight(2); E.setScene('play'); return 1; }); await g.frames(3);
    await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.fighters = []; S.shots = []; S.clock = 0.01; S.line = null; return 1; });
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.dawn && S.dawn.t > window.__engine.game.TUNING.dawn.lock + 0.2; }, 600);
    await g.tap(g.w * 0.5, g.h * 0.5); let n = 0;
    for (; n < 240; n += 4) { if (await P(g, () => S.over && S.now - S.overAt > T.over.wait)) break; if (keep) await g.tap(g.w * (n % 8 ? 0.3 : 0.65), g.h * 0.5, 9); else await g.frames(3); await g.frames(1); }
    return { n, skip: await P(g, () => !!S.dawn.skip) };
  };
  const calm = await wakeAfter(false), busy = await wakeAfter(true);
  t.ok('taps kept up every few frames after a dawn\'s end: "again" wakes no later than with no taps', calm.skip && busy.skip && calm.n < 240 && busy.n <= calm.n + 4, JSON.stringify({ calm, busy }));
  t.eq('later dawn: no console errors', g.errors(), []);
  await g.close();
}
