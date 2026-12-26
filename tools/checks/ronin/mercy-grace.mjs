// Verifier v60 (prd-v0.32 item 2, acceptance 2): the breath after bullet time. A bullet time is opened with a real tap, one man's hand marked by a
// real line, and left to resolve. Then a swordsman's blow, or a thrower's kunai, is made to land at a set time measured from the moment bullet
// time is gone (S.pk null): which hurt?
// Set up directly (and said here): night 4's ground with the waves off; the shuriken filled (S.focus = 1); his hearts held (S.inv) until the
// blow is due, then let go (S.inv = 0); the striker placed (_kit.put) inside his range at that moment, already in his blow one frame before it
// lands (state strike, st just under its hit time); a thrower likewise, his kunai leaving his hand that frame.
import { put, tapShu } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, G = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
async function stroke(g, a, b, fr = 4) { const A = await P(g, () => G.toScreen(arg[0], arg[1]), a), B = await P(g, () => G.toScreen(arg[0], arg[1]), b); await g.stroke(A.x, A.y, [[0, 0, 0], [fr, B.x - A.x, B.y - A.y]]); }

async function oneBT(g, w, h) {
  await g.ev(() => { const E = window.__engine; E.setScene('play'); const S = E.game.scenes.play.state; S.waves = []; S.pending = []; S.inv = 999; });
  await g.frames(2);
  const id = await put(g, { kit: 'slash', dx: -170 });
  await P(g, () => { S.focus = 1; return 1; });
  await tapShu(g); // v0.37: the shuriken is the button
  await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.pk && S.pk.ph === 'draw'; }, 120);
  const hd = await P(g, () => G.marks(S.fighters.find((q) => q.id === arg)).hand, id);
  await stroke(g, [hd[0] - 10, hd[1] - 40], [hd[0] + 4, hd[1] + 14]);
  await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.pk && S.pk.ph === 'fall'; }, 900);
  return P(g, () => S.now);
}

export default async function (t) {
  const w = 874, h = 402, g = await t.boot({ lean: true, slug: 'ronin', w, h });
  await g.ev(() => window.__engine.save.set('lessonDone', true));
  const rows = [];
  for (const kind of ['blow', 'kunai']) for (const tau of [-1.2, -0.6, -0.2, 0, 0.1, 0.2, 0.3, 0.4, 0.45, 0.5, 0.55, 0.6, 0.7, 0.8]) {
    const fallAt = await oneBT(g, w, h);
    const ok = await g.until((at) => { const S = window.__engine.game.scenes.play.state; return S.now >= at; }, 600, fallAt + 1.5 + tau + (kind === 'kunai' ? -0.22 : 0));
    const id = await P(g, () => {
      const kind = arg, b = G.spawn({ kit: kind === 'blow' ? 'slash' : 'throw', s: 1 }); b.touchAt = -9; b.speed = 0; b.gt = 99;
      const A = T.attacks[b.atk]; b.x = 437 + (kind === 'blow' ? G.rangeOf(b) - 6 : 140); b.state = 'strike'; b.st = A.hit - 0.0005; b.done = false;
      S.inv = 0; window.__L0 = S.lives; window.__at = S.now; window.__pkGone = S.pk ? null : 1; return b.id; }, kind);
    const end = fallAt + 1.5; let row = null;
    for (let f = 0; f < 90 && !row; f++) {
      await g.frames(1);
      const r = await P(g, () => { const k = S.shots.find((k) => k.by && k.by.id === arg); return { l: S.lives, l0: window.__L0, now: S.now, pass: !!(k && k.pass), st: (S.fighters.find((q) => q.id === arg) || {}).state }; }, id);
      if (r.l < r.l0) row = { kind, tau, hurt: true, at: +(r.now - end).toFixed(3) };
      else if (kind === 'blow' && f === 2) row = { kind, tau, hurt: false, at: +(r.now - end).toFixed(3), after: r.st };
      else if (kind === 'kunai' && r.pass) row = { kind, tau, hurt: false, at: +(r.now - end).toFixed(3) };
    }
    rows.push(row || { kind, tau, hurt: null });
  }
  const graceLast = rows.filter((r) => !r.hurt && r.at != null).reduce((m, r) => Math.max(m, r.at), -9);
  const firstHurt = rows.filter((r) => r.hurt && r.at != null).reduce((m, r) => Math.min(m, r.at), 9);
  t.ok(`grace table (time after bullet time is gone: hurt?): ${rows.map((r) => `${r.kind}@${r.at ?? r.tau}:${r.hurt ? 'HURT' : 'no'}${r.after ? '/' + r.after : ''}`).join(' ')}`, true);
  t.ok(`a blow landing 0.2 s after does not hurt and its man winds up again`, rows.some((r) => r.kind === 'blow' && r.tau === 0.2 && !r.hurt && r.after === 'tell'), JSON.stringify(rows.filter((r) => r.kind === 'blow')));
  t.ok(`a blow landing 0.7 s after does hurt`, rows.some((r) => r.kind === 'blow' && r.tau === 0.7 && r.hurt), JSON.stringify(rows.filter((r) => r.kind === 'blow')));
  t.ok(`no blow or kunai is withheld past 0.5 s after (last withheld ${graceLast}, first hurt ${firstHurt})`, graceLast <= 0.52, JSON.stringify(rows));
  t.ok(`a kunai landing ~0.2 s after passes`, rows.some((r) => r.kind === 'kunai' && !r.hurt && r.at > 0.1 && r.at < 0.35), JSON.stringify(rows.filter((r) => r.kind === 'kunai')));
  await g.close();
}
