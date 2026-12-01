// The stills for prd-v0.11 B (acceptance 7), in the real game on the fake clock, at 844x390:
// pause.png (a night paused), seals-card.png (the seven seals from the dawn), dawn-buttons.png (the dawn's again and journey), and
// seals-small.png (the seven icons at the journey's size, in a row with their names).   node tools/checks/ronin/_film-seals.mjs [dir]
import { boot } from '../exact.mjs';

const DIR = process.argv[2] || 'docs/games/ronin/frames-v11';
const w = 844, h = 390;
const snap = (g, name) => g.page.screenshot({ path: `${DIR}/${name}` });
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);

// seals-small: each icon at the journey's size (20 stage units), then twice that, its name under it
{
  const g = await boot({ slug: 'ronin', w, h });
  await g.ev(() => { window.__engine.save.set('lessonDone', true); window.__engine.setScene('journey'); });
  await g.frames(20);
  await g.ev(() => {
    const E = window.__engine, G = E.game.scenes.play.geo, c = E.ctx, s = Math.min(E.w / 874, E.h / 402);
    E.game.scenes.journey.render = () => {};
    c.setTransform(E.dpr, 0, 0, E.dpr, 0, 0); c.fillStyle = '#2a0a12'; c.fillRect(0, 0, E.w, E.h);
    const g2 = c.createLinearGradient(0, 0, 0, E.h); g2.addColorStop(0, '#06020a'); g2.addColorStop(1, '#a91d27'); c.fillStyle = g2; c.fillRect(0, 0, E.w, E.h);
    G.LADDER.forEach((k, i) => {
      const x = E.w * (i + 0.5) / 7;
      c.save(); c.translate(x, 0); c.scale(s, s); G.sealDraw(c, k, 0, 110, 20); G.sealDraw(c, k, 0, 190, 40); c.restore();
      const I = G.sealName(k); c.drawImage(I.c, x - I.W * 0.45, 270 - I.H * 0.45, I.W * 0.9, I.H * 0.9);
    });
    c.font = '12px sans-serif'; c.fillStyle = 'rgba(255,255,255,0.6)'; c.textAlign = 'left'; c.fillText('journey size (20) · twice that', 12, E.h - 12);
  });
  await snap(g, 'seals-small.png');
  await g.close();
}

// pause.png: night 4 a few seconds in, fighters on the roof, then the pause button pressed
{
  const g = await boot({ slug: 'ronin', w, h });
  await g.ev(() => { const E = window.__engine; E.save.set('lessonDone', true); E.setScene('play'); E.game.scenes.play.state.inv = 1e9; });
  await g.frames(420);
  const r = await P(g, () => geo.pauseRect(E));
  await g.tap(r.x + r.w / 2, r.y + r.h / 2); await g.frames(3);
  await snap(g, 'pause.png');
  await g.close();
}
// dawn-buttons.png and seals-card.png: a night ended on light, another seal already held there; then a touch on the dawn's seal
{
  const g = await boot({ slug: 'ronin', w, h });
  await g.ev(() => { const E = window.__engine; E.save.set('lessonDone', true); E.save.set('nights', { 4: { best: 0, seals: { fire: 'sword' } } }); E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; });
  await g.frames(2);
  await P(g, () => { S.bal = 80; S.deep = { fire: 3, void: 3 }; S.disarms = 9; S.kills = 2; S.fighters = []; S.clock = 0.01; return 1; });
  await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn && S.now - S.overAt > window.__engine.game.TUNING.over.wait + 0.4; }, 2000);
  await snap(g, 'dawn-buttons.png');
  const r = await P(g, () => geo.sealRect(E));
  await g.tap(r.x + r.w / 2, r.y + r.h / 2); await g.frames(3);
  await snap(g, 'seals-card.png');
  await g.close();
}
