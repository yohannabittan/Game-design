// Verifier v67 (prd-v0.38, acceptance 1, 3, 9): the second button's taps the way a thumb makes them. Set up by hand (said at each use): the
// night picked with no waves, a side's path and filling, men placed, the shuriken filled, his hearts and number.
import { night, p2, rect2, shuR, tap, tapP2, tapShu, key, fill, put, man, cutChest, disarmHand } from './_verify-v67-kit.mjs';

export default async function (t) {
  // before a path: its square is the field; a tap there does nothing at all, even with the shuriken full
  {
    const g = await night(t, 2);
    await g.S(() => { S.focus = 1; return 1; });
    await put(g, { kit: 'slash', dx: 150 });
    const r = await rect2(g); await tap(g, r.x + r.w / 2, r.y + r.h / 2); await g.frames(2);
    const s = await g.S(() => ({ pk: !!S.pk, focus: S.focus, exp: S.rn.exp, q: geo.p2() }));
    t.ok('EARTH, shuriken full: a tap where the second button will be starts nothing and shows nothing', !s.pk && s.focus === 1 && s.exp === 0 && !s.q.shown, JSON.stringify(s));
    t.eq('no console errors (before a path)', g.errors(), []); await g.close();
  }
  // sloppy taps on a full button: moved 12 px, held 0.3 s, on its far corner, in the gap between the two buttons, held too long
  {
    const g = await night(t, 4, { w: 874, h: 402 });
    const r = await rect2(g), sh = await shuR(g);
    const tries = [
      ['moved 12 px before the lift', () => tapP2(g, { jx: 12, jy: 0 }), true],
      ['held 0.3 s', () => tapP2(g, { hold: 18 }), true],
      ['on its bottom-right corner, 3 px in', () => tap(g, r.x + r.w - 3, r.y + r.h - 3), true],
      ['in the 6 px gap between the buttons', () => tap(g, sh.x + sh.w + 3, r.y + r.h / 2), false],
      ['held 0.5 s (no tap)', () => tapP2(g, { hold: 30 }), false],
      ['moved 20 px (a stroke)', () => tapP2(g, { jx: 0, jy: 20 }), false],
      ['just right of it', () => tap(g, r.x + r.w + 4, r.y + r.h / 2), false],
    ];
    for (const [what, act, want] of tries) {
      await fill(g, 'mercy', 1); await g.S(() => { S.p2.stz = 0; return 1; }); await g.frames(2);
      const n0 = (await p2(g)).n.stz; await act(); await g.frames(2); const q = await p2(g);
      t.eq(`874x402, full: a tap ${what} ${want ? 'uses it' : 'does not use it'}`, q.n.stz - n0, want ? 1 : 0);
    }
    t.eq('no console errors (sloppy taps)', g.errors(), []); await g.close();
  }
  // a second thumb: while a stroke is in flight, a tap on the full button
  {
    const g = await night(t, 4);
    await fill(g, 'mercy', 1); await g.frames(2);
    const r = await rect2(g);
    await g.down(500, 250, 7); await g.frames(1); await g.move(540, 260, 7); await g.frames(1);
    await g.down(r.x + r.w / 2, r.y + r.h / 2, 9); await g.frames(2); await g.up(r.x + r.w / 2, r.y + r.h / 2, 9); await g.frames(1);
    await g.move(600, 270, 7); await g.frames(1); await g.up(600, 270, 7); await g.frames(2);
    const a = await p2(g);
    await tapP2(g); await g.frames(2); const b = await p2(g);
    t.ok('a tap on it with a second thumb while a stroke is down does nothing (one thumb at a time, as the shuriken); lifted, the next tap uses it', a.n.stz === 0 && a.mercy === 1 && b.n.stz === 1, JSON.stringify({ a, b }));
    t.eq('no console errors (second thumb)', g.errors(), []); await g.close();
  }
  // in bullet time (v0.41, prd-v0.41 item 6: it was refused here before; the second button now works in bullet time, `power2bt.mjs`): a tap on it uses it and bullet time goes on; E does the same
  {
    const g = await night(t, 4);
    await fill(g, 'mercy', 1); await g.S(() => { S.focus = 1; return 1; });
    await put(g, { kit: 'slash', dx: 120, tell: 0.05 }); await g.frames(2);
    await tapShu(g); await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 60);
    await tapP2(g); await g.frames(2);
    const a = await p2(g), pk = await g.S(() => S.pk && S.pk.ph);
    t.ok('in bullet time a tap on it uses it, its filling emptied, bullet time still open', a.n.stz === 1 && a.mercy === 0 && pk === 'draw', JSON.stringify({ a, pk }));
    await fill(g, 'mercy', 1); await key(g, 'e'); await g.frames(2); const c = await p2(g);
    t.ok('and E does the same', c.n.stz === 2 && c.mercy === 0, JSON.stringify(c));
    await g.until(() => !window.__engine.game.scenes.play.state.pk, 900); await g.frames(5);
    await fill(g, 'mercy', 1); await tapP2(g); await g.frames(2); const b = await p2(g);
    t.ok('when bullet time has gone, a tap on it uses it', b.n.stz === 3, JSON.stringify(b));
    t.eq('no console errors (bullet time)', g.errors(), []); await g.close();
  }
  // paused: a tap where it is and E do nothing; resumed, a tap uses it
  {
    const g = await night(t, 4);
    await fill(g, 'mercy', 1); await g.frames(2);
    const pr = await g.ev(() => window.__engine.game.scenes.play.geo.pauseRect(window.__engine)); await tap(g, pr.x + pr.w / 2, pr.y + pr.h / 2); await g.frames(2);
    const paused = await g.ev(() => window.__engine.game.scenes.play.geo.paused());
    await tapP2(g); await key(g, 'e'); await g.frames(2);
    const a = await p2(g), still = await g.ev(() => window.__engine.game.scenes.play.geo.paused());
    const rows = await g.ev(() => window.__engine.game.scenes.play.geo.pauseRows(window.__engine)); const res = rows.find((q) => q.k === 'resume');
    await tap(g, res.x + res.w / 2, res.y + res.h / 2); await g.frames(3);
    await tapP2(g); await g.frames(2); const b = await p2(g);
    t.ok('paused: a tap on it and E do nothing (still paused); resumed, a tap uses it', paused && still && a.n.stz === 0 && b.n.stz === 1, JSON.stringify({ paused, still, a, b }));
    // paused in a stasis: its clock waits
    const z0 = b.stz; await tap(g, pr.x + pr.w / 2, pr.y + pr.h / 2); await g.frames(120);
    const z1 = (await p2(g)).stz; const rows2 = await g.ev(() => window.__engine.game.scenes.play.geo.pauseRows(window.__engine)); const r2 = rows2.find((q) => q.k === 'resume');
    await tap(g, r2.x + r2.w / 2, r2.y + r2.h / 2); await g.frames(2);
    t.ok('paused in a stasis: 2 s paused take nothing from its time', Math.abs(z0 - z1) < 0.06, JSON.stringify({ z0, z1 }));
    t.eq('no console errors (pause)', g.errors(), []); await g.close();
  }
  // while he eats a heart: a tap on the full button is kept, and uses it the moment the eating ends
  {
    const g = await night(t, 4, { inv: 0 });
    await fill(g, 'mercy', 1); await g.S(() => { S.lives = 2; S.bal = -44; S.p2.show = 'mercy'; return 1; });
    const id = await put(g, { kit: 'throw', dx: -150, tell: 0.05 }); await cutChest(g, id, [-1, 0.15]);
    const e0 = await g.ev(() => window.__engine.game.scenes.play.geo.eat());
    const q0 = await p2(g);
    await g.S(() => { S.p2.blood = { f: 1 }; S.p2.show = 'blood'; return 1; });
    await tapP2(g); await g.frames(1); const a = await p2(g);
    await g.until(() => !window.__engine.game.scenes.play.geo.eat(), 200); await g.frames(2); const z = await p2(g);
    t.ok('BLOOD reached: he eats; a tap on the full bloodlusty icon during it does nothing yet, and is kept: it fires once as the eating ends', !!e0 && a.n.cor === 0 && z.n.cor === 1 && z.blood === 0, JSON.stringify({ e0, q0, a, z }));
    t.eq('no console errors (tap while eating)', g.errors(), []); await g.close();
  }
  // E key: held down (key repeat) uses it once; the night's last man cut and the button tapped in the same breath
  {
    const g = await night(t, 4);
    await fill(g, 'mercy', 1); await g.frames(1);
    await g.page.keyboard.down('e'); for (let i = 0; i < 6; i++) { await g.page.keyboard.down('e'); await g.frames(1); } await g.page.keyboard.up('e'); await g.frames(2);
    const a = await p2(g);
    t.ok('E held (with key repeats) uses it once', a.n.stz === 1 && a.mercy === 0, JSON.stringify(a));
    await g.S(() => { S.p2.stz = 0; S.p2.mercy.f = 1; S.clock = 0.01; S.wtimer = 1e9; return 1; });
    const id = await put(g, { kit: 'throw', dx: 150, tell: 0.05 }); await cutChest(g, id);
    await tapP2(g); await g.frames(120);
    const s = await g.S(() => ({ over: !!S.over, r: (E.ledger.entries.filter((e) => e.k === 'result').at(-1) || {}) }));
    const d = s.r.d || s.r.data || s.r;
    t.ok('the night\'s last man cut, then the button tapped: dawn comes, the export\'s power counts are numbers', s.over && typeof d.stasis === 'number' && typeof d.stasisMen === 'number' && typeof d.corrode === 'number' && typeof d.corrodeMen === 'number', JSON.stringify(s));
    t.eq('no console errors (E and the last man)', g.errors(), []); await g.close();
  }
}
