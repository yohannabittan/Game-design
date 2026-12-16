// The verifier's checks for Ronin v0.3 (prd-v0.3.md section 5), written from the acceptance list: the cut pose on the frame the finger
// moves, even for a short sloppy flick; the sash never changing a whole night that an auto-player fights through (bullet time included);
// a painting that arrives late or never; and a stroke that clearly crosses a running ninja's body is not punished on his kunai.
import { duel, put, fighter, tapShu } from './_kit.mjs';
import { startNight } from './_road.mjs';

const pose = (g) => g.ev(() => { const P = window.__engine.game.scenes.play, r = P.geo.ron(); return { p: r && r.p, mode: P.state.rn.mode }; });
const scr = (g, p) => g.ev((p) => window.__engine.game.scenes.play.geo.toScreen(p[0], p[1]), p);

export default async function (t) {
  // 2. the cut pose on the frame the finger moves: clean flicks and a short slow one that only just passes the tap threshold
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { w, h });
    for (const [name, dx, dy, n] of [['across', 60, 4, 1], ['down', 12, 60, 1], ['up', 10, -60, 1], ['across', 16, 2, 1], ['down', 3, 16, 1]]) {
      await g.frames(30);
      const c = await scr(g, [437 + (dx > 0 ? 60 : -60), 230]);
      await g.down(c.x, c.y, 7); await g.frames(1); await g.move(c.x + dx / n, c.y + dy / n, 7); await g.frames(1);
      const r = await pose(g);
      t.ok(`${w}x${h}: a ${Math.hypot(dx, dy).toFixed(0)} px ${name} flick shows the ${name} cut on the frame it moves`, r.p === name && r.mode === 'swing', JSON.stringify(r));
      await g.up(c.x + dx, c.y + dy, 7); await g.frames(2);
    }
  }
  // 5. a flat stroke through a running ninja's chest or belly, from either side, kills him: it is not a clank on the kunai in his fist
  {
    const g = await duel(t, {});
    let bad = [];
    for (const side of [1, -1]) for (let i = 0; i < 8; i++) for (const hgt of [45, 60, 75]) for (const dir of [1, -1]) {
      await g.ev(() => { const S = window.__engine.game.scenes.play.state; S.fighters = []; S.rn.exp = 0; S.inv = 99; });
      const id = await put(g, { kit: 'throw', dx: side * 160 });
      await g.ev(([id, ph]) => { const e = window.__engine.game.scenes.play.state.fighters.find((f) => f.id === id); e.ph = ph; e.state = 'adv'; }, [id, i * 0.785]);
      await g.frames(1);
      const x = await g.ev((id) => window.__engine.game.scenes.play.state.fighters.find((f) => f.id === id).x, id);
      const a = await scr(g, [x - dir * 45, 326 - hgt]), b = await scr(g, [x + dir * 45, 326 - hgt]);
      await g.stroke(a.x, a.y, [[0, 0, 0], [4, b.x - a.x, b.y - a.y]]); await g.frames(2);
      const f = await fighter(g, id), exp = await g.ev(() => window.__engine.game.scenes.play.state.rn.exp);
      if ((f && !f.dead) || exp > 0) bad.push(`side ${side} ph ${(i * 0.785).toFixed(1)} h ${hgt} dir ${dir}: ${exp > 0 ? 'clank' : 'alive'}`);
    }
    t.ok('a flat stroke through a running ninja\'s body (96 strokes, 8 gait phases, 3 heights, both ways, both sides) kills him every time, never a clank on his kunai', bad.length === 0, `${bad.length} of 96: ${bad.slice(0, 6).join('; ')}`);
  }
  // 8. the sash changes nothing: an auto-player cuts the nearest fighter through a whole night, with bullet time, sash on and off
  const night = async (cloth) => {
    const g = await duel(t, { waves: true });
    await g.ev((c) => { window.__engine.game.TUNING.paint.cloth = c; }, cloth);
    for (let i = 0; i < 160; i++) {
      await g.frames(12);
      // the nearest man on the ground and on the screen: on the road the perches stand so high that a stroke at a man up there, or one still
      // off the screen's edge, began on the pause button and paused the night (v0.17); he is cut once he has dropped
      const tg = await g.ev(() => { const P = window.__engine.game.scenes.play, S = P.state; if (S.over) return null; if (S.focus >= 1 && !S.pk) return { tap: true }; let b = null; for (const e of S.fighters) if (!e.dead && !P.geo.hid(e) && !['walkh', 'run', 'cr'].includes(e.state) && Math.abs(e.x - 437) < 400 && (!b || Math.abs(e.x - 437) < Math.abs(b.x - 437))) b = e; return b ? { x: b.x, y: b.y - 50 } : { idle: 1 }; });
      if (!tg) break;
      if (tg.tap) { await tapShu(g); continue; } // v0.37: the shuriken is the button
      if (tg.idle) continue;
      const a = await scr(g, [tg.x - 40, tg.y - 10]), b = await scr(g, [tg.x + 40, tg.y + 10]);
      if (await g.ev((a) => { const E = window.__engine; return E.hit(E.game.scenes.play.geo.pauseRect(E), a); }, a)) continue;
      await g.stroke(a.x, a.y, [[0, 0, 0], [3, b.x - a.x, b.y - a.y]]);
    }
    return g.ev(() => { const S = window.__engine.game.scenes.play.state; return JSON.stringify({ score: S.score, kills: S.kills, lives: S.lives, bt: S.btDone, parries: S.parries, clock: S.clock.toFixed(3), f: S.fighters.map((e) => [e.kit, e.state, Math.round(e.x * 100), Math.round(e.y * 100)]) }); });
  };
  const on = await night(true), off = await night(false);
  t.ok('a night fought by the same auto-player, bullet time included, is the same with the sash on or off', on === off && JSON.parse(on).kills > 5 && JSON.parse(on).bt > 0, `${on.slice(0, 150)} / ${off.slice(0, 150)}`);

  // 6. a painting that never comes: that figure is drawn as in v0.2 for the session, and a night can be played
  {
    const g = await duel(t, {});
    await g.page.route('**/assets/ronin-cut-up.webp', (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' }));
    await g.page.reload(); await g.page.waitForFunction(() => !!window.__engine);
    await g.frames(300);
    const art = await g.ev(() => window.__engine.game.scenes.play.geo.art());
    const c = await g.ev(() => ({ x: window.__engine.w / 2, y: window.__engine.h / 2 })); await g.tap(c.x, c.y); await g.frames(10); await startNight(g, await g.ev(() => window.__engine.game.scenes.journey.last)); await g.frames(3); // v0.6: the title, then (v0.13) his stop on the road
    const sc = await g.ev(() => window.__engine.scene === window.__engine.game.scenes.play || !!window.__engine.game.scenes.play.state.waves);
    t.ok('with one of the ronin\'s paintings blocked, he is drawn for the session, the ninja stays painted, and a tap begins the night', art.ron.bad && art.nin.ok && sc, JSON.stringify(art));
  }
  // 6. a slow painting: the menu shows no code-drawn ronin while it waits, and a tap during the wait does not begin a night of drawn figures
  {
    const g = await duel(t, {});
    await g.page.route('**/assets/ninja-strike.webp', async (r) => { await new Promise((res) => setTimeout(res, 1500)); await r.continue(); });
    await g.page.reload(); await g.page.waitForFunction(() => !!window.__engine);
    await g.frames(30);
    const c = await g.ev(() => ({ x: window.__engine.w / 2, y: window.__engine.h / 2 })); await g.tap(c.x, c.y); await g.frames(2);
    const early = await g.ev(() => ({ art: window.__engine.game.scenes.play.geo.art(), fighters: (window.__engine.game.scenes.play.state || {}).fighters?.length ?? -1 }));
    t.ok('a tap while a painting is still on its way does not start the night with a drawn ninja', !(early.art.nin.ok === false && early.art.nin.bad === false && early.fighters > 0), JSON.stringify(early));
  }
}
