// v0.12.1 (prd-v0.12.1): the seven seals are paintings, wherever a seal is drawn: stamped at dawn, on the journey's rooftops, on the card of the
// seven. The images load and are the ones drawn (not the icons); each is made once at its drawn pixels, so a frame makes none; with the seal
// images blocked the code-drawn icons appear and nothing errors but the blocked requests.
import { moonAt } from './_road.mjs';
const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const mid = (r) => [r.x + r.w / 2, r.y + r.h / 2];
const SAVE = { 1: { best: 0, seals: { fire: 'sword', earth: 'earth', void: 'wind' } }, 2: { best: 0, seals: { void: 'light' } }, 3: { best: 0, seals: { fire: 'fire', earth: 'earth', void: 'void' } }, 4: { best: 0, seals: { fire: 'blood' } } };

async function open(t, w, h, block) {
  const g = await t.boot({ slug: 'ronin', w, h });
  if (block) { await g.page.route('**/assets/seal-*.webp', (r) => r.fulfill({ status: 200, contentType: 'image/webp', body: 'not a picture' })); await g.page.reload(); await g.page.waitForFunction(() => !!window.__engine); }
  for (let i = 0; i < 300 && !(await g.ev(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine))); i++) await g.frames(1);
  return g;
}
async function dawn(g) { // a night ended on light, the seal pressed down
  await g.ev(() => { const E = window.__engine; E.save.set('lessonDone', true); E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; });
  await g.frames(2);
  await P(g, () => { S.bal = 80; S.deep = { fire: 3, void: 3 }; S.fighters = []; S.clock = 0.01; return 1; });
  await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn; }, 600);
  await P(g, () => { const D = S.dawn; D.skip = true; D.t = Math.max(D.t, D.readyAt); S.hs = 0; S.overAt = S.now - T.over.wait + 0.3; return 1; });
  await g.frames(40);
}
const count = (g) => P(g, () => geo.sealN());

export default async function (t) {
  for (const [w, h] of [[844, 390], [667, 375]]) {
    for (const block of [false, true]) {
      const tag = `${w}x${h}${block ? ', seal images blocked' : ''}`;
      const g = await open(t, w, h, block);
      const art = await P(g, () => geo.art().seals);
      t.ok(`${tag}: the seals' images ${block ? 'did not load, and the session knows it' : 'loaded'}`, block ? art.bad && !art.ok : art.ok && !art.bad, JSON.stringify(art));
      const pick = (c) => (block ? c.icon > 0 && c.art === 0 : c.art > 0 && c.icon === 0);
      const what = block ? 'the code-drawn icons are drawn, no painting' : 'the painted seal is drawn, not the icon';

      let c0 = await count(g);
      await dawn(g);
      let c1 = await count(g);
      t.ok(`${tag}: at dawn ${what}`, pick({ art: c1.art - c0.art, icon: c1.icon - c0.icon }), JSON.stringify([c0, c1]));
      const m0 = (await count(g)).made; await g.frames(30); const m1 = (await count(g)).made;
      t.eq(`${tag}: a dawn frame makes no sized seal (they are made once, at the drawn pixels)`, m1, m0);

      c0 = await count(g);
      await g.ev((sv) => { const E = window.__engine; E.save.set('nights', sv); E.setScene('journey'); }, SAVE);
      await g.frames(25); c1 = await count(g);
      const n = c1.art - c0.art + c1.icon - c0.icon;
      t.ok(`${tag}: on the journey ${what} (21 places over 7 nights: the gate, the palace and, since v0.42, the theatre are open and show their three places)`, pick({ art: c1.art - c0.art, icon: c1.icon - c0.icon }) && n === 21, JSON.stringify([c0, c1]));

      c0 = c1; await moonAt(g, 3); await g.tap(...mid(await P(g, () => geo.jSeals(3)))); await g.frames(3); c1 = await count(g); // v0.13: night 4's stop brought into view first
      t.ok(`${tag}: on the card of the seven ${what} (7 each frame)`, (await P(g, () => geo.jCard())) === 4 && pick({ art: c1.art - c0.art, icon: c1.icon - c0.icon }) && (c1.art + c1.icon - c0.art - c0.icon) % 7 === 0, JSON.stringify([c0, c1]));
      t.eq(`${tag}: no console errors${block ? ' (the images are refused, and nothing else complains)' : ''}`, g.errors(), []);
    }
  }
}
