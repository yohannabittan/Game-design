// Verifier, build B (impact frames): many kills in a second show at most three impact frames, none when "Flashes" is off, the switch is
// saved, and a frame never stays up longer than its two frames.
import { boot, put, cut, S } from './_kit.mjs';

async function tally(g, kills, gapFrames) {
  await g.ev(() => {
    const p = window.__engine.game.scenes.play; window.__shown = []; window.__starts = []; let prev = -1, prevObj = null;
    const raf = window.requestAnimationFrame;
    const f = () => { const s = p.state; if (s && s.imp) { if (s.imp !== prevObj) { window.__starts.push(s.now); prevObj = s.imp; prev = s.imp.left; } if (s.imp.left < prev) { window.__shown.push(s.now); prev = s.imp.left; } } raf(f); };
    raf(f);
  });
  const ids = [];
  for (let i = 0; i < kills; i++) ids.push(await put(g, { kit: i % 2 ? 'slash' : 'throw', dx: (i % 2 ? 1 : -1) * (60 + 20 * Math.floor(i / 2)) }));
  await S(g, (S) => { S.inv = 99; return true; });
  for (const id of ids) {
    const sh = await g.ev((id) => { const P = window.__engine.game.scenes.play, e = P.state.fighters.find((f) => f.id === id); return e ? P.geo.bodySeg(e) : null; }, id);
    if (sh) { await cut(g, [(sh[0] + sh[2]) / 2, (sh[1] + sh[3]) / 2], sh[2] > sh[0] ? 0.3 : Math.PI - 0.3, 120, 3); await g.frames(gapFrames); }
  }
  await g.frames(60);
  return g.ev(() => ({ shown: window.__shown, starts: window.__starts, kills: window.__engine.game.scenes.play.state.kills }));
}
const maxIn1s = (a) => a.reduce((m, x, i) => Math.max(m, a.filter((y) => y >= x && y < x + 1).length), 0);

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    for (const on of [true, false]) {
      const g = await boot({ slug: 'ronin', w, h, raw: { __v: 3, data: { best: 0, seals: {}, impact: on } } });
      await g.ev(() => { window.__engine.setScene('play'); }); await g.frames(2);
      await g.ev(() => { const S = window.__engine.game.scenes.play.state; S.waves = []; S.pending = []; });
      const r = await tally(g, 8, 1);
      t.ok(`${w}x${h} flashes ${on}: ${r.kills} kills happened`, r.kills >= 5, JSON.stringify(r));
      if (on) {
        t.ok(`${w}x${h}: at least one impact frame shown (shown ${r.shown.length}, starts ${r.starts.length}: ${r.starts.map((x) => x.toFixed(2))})`, r.shown.length >= 1, JSON.stringify(r));
        t.ok(`${w}x${h}: never more than three impact frames started a second`, maxIn1s(r.starts) <= 3, JSON.stringify(r));
        t.ok(`${w}x${h}: never more than 3 flashes' frames (two each) a second`, maxIn1s(r.shown) <= 6, JSON.stringify(r));
      } else t.ok(`${w}x${h}: none when off`, r.shown.length === 0 && r.starts.length === 0, JSON.stringify(r));
      await g.close();
    }
  }
  // the menu's switch: a tap on it flips it (and does not start a night), it is saved and remembered after a reload
  const m = await boot({ slug: 'ronin', w: 667, h: 375 }); await m.frames(90);
  const r = await m.ev(() => window.__engine.game.scenes.play.geo.impactRect(window.__engine));
  await m.tap(r.x + r.w / 2, r.y + r.h / 2); await m.frames(3);
  t.ok('tapping the Flashes switch stays on the menu and turns it off', await m.ev(() => window.__engine.sceneName === 'menu' && window.__engine.save.get('impact', true) === false), '');
  const stored = await m.ev(() => JSON.parse(localStorage.getItem('game:ronin')));
  const m2 = await boot({ slug: 'ronin', w: 667, h: 375, raw: stored }); await m2.frames(5);
  t.eq('the switch is remembered after a reload', await m2.ev(() => window.__engine.save.get('impact', true)), false);
  // the incense's ash and smoke are per night: a retry starts them afresh
  const k = await boot({ slug: 'ronin', w: 844, h: 390 }); await k.ev(() => window.__engine.setScene('play')); await k.frames(2);
  await k.ev(() => { const S = window.__engine.game.scenes.play.state; S.waves = []; S.pending = []; S.clock = 20; }); await k.frames(5);
  await k.ev(() => { window.__engine.setScene('play'); }); await k.frames(300);
  const f = await k.ev(() => { const S = window.__engine.game.scenes.play.state; return { clock: S.clock, flakes: window.__engine.game.scenes.play.geo.incense() }; });
  t.ok('a fresh night after a long one still shows the incense full length', f.flakes && f.flakes.len > 100, JSON.stringify(f));
}
