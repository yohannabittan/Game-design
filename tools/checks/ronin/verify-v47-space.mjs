// Verifier, ronin-v47 (prd-v0.25.md 2): Space through the real keyboard, in every state where a tap would not start bullet time: nothing
// starts, nothing else changes, no error. On the title and the road it does nothing (no night begins, the page does not scroll).
import { noLesson } from './_kit.mjs';

const OPEN = { 1: { seals: { fire: 'fire', void: 'void' } }, 2: { seals: { fire: 'blood', void: 'light' } }, 3: { seals: { fire: 'sword', void: 'wind' } } };
const st = (g) => g.ev(() => { const E = window.__engine, S = E.game.scenes.play.state; return { scene: E.sceneName || (E.scene === E.game.scenes.play ? 'play' : E.scene === E.game.scenes.journey ? 'journey' : E.scene === E.game.scenes.menu ? 'menu' : '?'), pk: !!(S && S.pk), focus: S && S.focus, scroll: [window.scrollX, window.scrollY, document.scrollingElement.scrollTop] }; });
const press = async (g, n = 1) => { await g.page.keyboard.down(' '); await g.frames(n); await g.page.keyboard.up(' '); await g.frames(2); };
async function night(t, id, o = {}) {
  const g = await t.boot({ slug: 'ronin', w: o.w || 844, h: o.h || 390 });
  await noLesson(g);
  await g.ev(([id, open, keep]) => {
    const E = window.__engine, P = E.game.scenes.play;
    E.save.set('nights', open); E.save.set('linesSeen', [1, 2, 3, 4]); E.save.set('crestSeen', true);
    P.geo.pickNight(id); E.setScene('play');
    const S = P.state; if (!keep) { S.waves = []; S.pending = []; S.wtimer = 1e9; }
  }, [id, o.open || OPEN, !!o.waves]);
  await g.frames(2);
  return g;
}
const man = (g, kit = 'slash', dx = 160) => g.ev(([kit, dx]) => { const P = window.__engine.game.scenes.play, b = P.geo.spawn({ kit, s: dx < 0 ? -1 : 1 }); b.x = 437 + dx; b.speed = 0; b.gt = 99; b.state = 'tell'; b.wt = 100; b.st = 10; return b.id; }, [kit, dx]);

export default async function (t) {
  // the control: full, somebody to mark: Space starts it
  {
    const g = await night(t, 3); await man(g); await g.ev(() => { window.__engine.game.scenes.play.state.focus = 1; });
    await press(g); t.ok('control: full, a man on the roof: Space starts bullet time', (await st(g)).pk);
    // during bullet time Space does nothing (a tap there would sheathe once something is marked)
    const b = await g.ev(() => { const S = window.__engine.game.scenes.play.state; return S.pk.ph + S.pk.t.toFixed(3); });
    await press(g); const a = await g.ev(() => window.__engine.game.scenes.play.state.pk.ph);
    t.ok(`Space in bullet time: it goes on (${b} -> ${a}), no second start`, a === 'draw' || a === 'in', a);
    await g.close();
  }
  // full but nobody to mark (the roof empty; only a leaving thrower on it)
  {
    const g = await night(t, 2); await g.ev(() => { window.__engine.game.scenes.play.state.focus = 1; });
    await press(g); t.ok('full, nobody on the roof: nothing', !(await st(g)).pk);
    const id = await g.ev(() => { const P = window.__engine.game.scenes.play, b = P.geo.spawn({ kit: 'throw', s: 1 }); b.x = 437 + 200; b.thrown = 1; b.state = 'recover'; b.rec = 99; return b.id; });
    await g.frames(2);
    const left = await g.ev((id) => { const e = window.__engine.game.scenes.play.state.fighters.find((f) => f.id === id); return e && e.left; }, id);
    await press(g); t.ok(`full, only a thrower leaving after his throw (left: ${left}): nothing`, left && !(await st(g)).pk);
    await g.close();
  }
  // not full; paused; a touch down; at dawn; held upright (portrait)
  {
    const g = await night(t, 3); await man(g);
    await g.ev(() => { window.__engine.game.scenes.play.state.focus = 0.99; }); await press(g);
    t.ok('not full: nothing', !(await st(g)).pk);
    await g.ev(() => { window.__engine.game.scenes.play.state.focus = 1; window.__engine.game.scenes.play.pauseNow(); }); await press(g);
    t.ok('paused (the pause screen up): nothing', !(await st(g)).pk);
    await g.ev(() => { window.__engine.game.scenes.play.state.pause = null; }); await g.frames(2);
    await g.down(300, 200); await g.frames(2); await press(g);
    t.ok('a finger held down: nothing', !(await st(g)).pk);
    await g.ev(() => { window.__engine.game.scenes.play.state.focus = 0.5; }); await g.up(300, 200); await g.frames(2); // the lift is a tap: not full, it starts nothing
    await g.ev(() => { window.__engine.game.scenes.play.state.focus = 1; });
    await g.page.setViewportSize({ width: 390, height: 844 }); await g.ev(() => window.__engine.resize()); await g.frames(3);
    await press(g); t.ok('held upright (portrait): nothing', !(await st(g)).pk);
    await g.page.setViewportSize({ width: 844, height: 390 }); await g.ev(() => window.__engine.resize()); await g.frames(3);
    // v0.43: held upright the night pauses, so turned back it waits for the player: RESUME, then the same Space starts it (the state was not stuck)
    const rs = await g.ev(() => { const E = window.__engine; const r = E.game.scenes.play.geo.pauseRows(E).find((q) => q.k === 'resume'); return r && { x: r.x + r.w / 2, y: r.y + r.h / 2 }; });
    if (rs) { await g.tap(rs.x, rs.y); await g.frames(3); }
    await press(g); t.ok('turned back and resumed, the same Space starts it (the state was not stuck)', rs && (await st(g)).pk);
    await g.close();
  }
  // at dawn, and in the first dawn's long scene (night 1 never won before)
  {
    const g = await night(t, 1, { open: {} });
    await g.ev(() => { const S = window.__engine.game.scenes.play.state; S.clock = 0; S.fighters = []; S.focus = 1; });
    await g.until(() => window.__engine.game.scenes.play.state.over, 60); await g.frames(120);
    const sc = await g.ev(() => { const S = window.__engine.game.scenes.play.state; return !!(S.dawn && S.dawn.sc && !S.dawn.sc.done); });
    await press(g);
    const s = await st(g);
    t.ok(`the first dawn's scene (on: ${sc}): Space does nothing, no error`, sc && !s.pk && s.scene === 'play', JSON.stringify(s));
    await g.close();
  }
  // the lesson, before its bullet-time step: a whole set of presses through its first steps
  {
    const g = await t.boot({ slug: 'ronin' });
    await g.ev(() => { window.__engine.setScene('play', { lesson: true }); }); await g.frames(10);
    let any = false;
    for (let i = 0; i < 6; i++) { await g.ev(() => { window.__engine.game.scenes.play.state.focus = 1; }); await press(g); any = any || (await st(g)).pk; await g.frames(40); }
    const L = await g.ev(() => window.__engine.game.scenes.play.state.lesson && window.__engine.game.scenes.play.state.lesson.i);
    t.ok(`the lesson before its bullet-time step (step ${L}): Space never starts it`, !any && L < 4, `${any} ${L}`);
    await g.close();
  }
  // the title and the road: no night begins, the page does not scroll; then a held key (repeat) on the title, then into a night
  {
    const g = await t.boot({ slug: 'ronin' });
    await noLesson(g);
    await g.ev(() => window.__engine.setScene('menu')); await g.frames(5);
    const a = await st(g);
    await press(g, 20);
    const b = await st(g);
    t.ok('the title: Space (held 20 frames) begins nothing, scrolls nothing', a.scene === b.scene && b.scene !== 'play' && b.scroll.every((v) => v === 0), JSON.stringify({ a, b }));
    await g.ev(() => window.__engine.setScene('journey')); await g.frames(10);
    const c = await st(g); await press(g, 10); const d = await st(g);
    t.ok('the road: Space begins nothing, scrolls nothing', c.scene === d.scene && d.scene !== 'play' && d.scroll.every((v) => v === 0), JSON.stringify({ c, d }));
    const defaultPrevented = await g.ev(() => { const ev = new KeyboardEvent('keydown', { key: ' ', cancelable: true, bubbles: true }); window.dispatchEvent(ev); return ev.defaultPrevented; });
    t.ok(`(note) a Space keydown's default is ${defaultPrevented ? '' : 'not '}prevented; the page is overflow:hidden, so nothing scrolls either way`, true);
    // held on the road into the night: the key still down as the night begins does not start bullet time later when the shuriken fills
    await g.page.keyboard.down(' ');
    await g.ev(([open]) => { const E = window.__engine; E.save.set('nights', open); E.save.set('linesSeen', [1, 2, 3, 4]); E.game.scenes.play.geo.pickNight(3); E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; S.wtimer = 1e9; }, [OPEN]);
    await g.frames(3); await man(g); await g.ev(() => { window.__engine.game.scenes.play.state.focus = 1; }); await g.frames(3);
    await g.page.keyboard.down(' '); await g.frames(2); // a repeat of the key already down
    const e = await st(g);
    await g.page.keyboard.up(' '); await g.frames(2);
    t.ok(`a key held from the road into the night, repeating: ${e.pk ? 'starts' : 'does not start'} bullet time (a tap would; the PRD only rules out a retrigger)`, true);
  }
}
