// v0.37 (prd-v0.37 acceptance 1, 2, 4, 5, 6, 7): from the designer's notes of 2026-12-16. Bullet time starts, and sheathes early, only by a tap
// on the shuriken (top left), at three sizes; a tap anywhere else, on a man, on the hearts, and sloppy short touches start and cost nothing. A
// thrower's kunai in his fist is his hand: walking, standing, winding up and swinging, a stroke on it disarms him (at FIRE fells him), never
// bounces, never exposes. A thrower's first kunai leaves his fist at least thrower.minSeen after he could first be struck and disarmed on
// screen, and nothing judged passes under the shuriken's button (the first 25 s of nights 1 to 5, and night 6's whole clock, nobody touched; a man on a stair or a rope under it is untouchable and does not act there; night 6 played to dawn). Night 2's kunai fly
// straight through a gust that is still drawn. At FIRE a felled man burns: no blood, gone by 1 s. (Acceptance 3, the lesson: `lesson.mjs`.)
// Set up directly (and said here): saves, the night picked, the waves off where men are placed, the shuriken filled, FIRE reached (S.pw.at),
// his invulnerability where a night must run untouched, the night's clock set into a gust. Every tap and stroke is real, through the input path.
import { put, fighter, shape, mid, cut, into, tapStage, tapShu, S } from './_kit.mjs';

const SIZES = [[874, 402], [844, 390], [667, 375]];
const SAVE = { lessonDone: true, dawnSeen: true, linesSeen: [1, 2, 3, 4, 5], crestSeen: true, dawn4Seen: true, roadSeen: [2, 3, 4, 5] };
async function night(t, n, { w = 844, h = 390, waves = false } = {}) {
  const g = await t.boot({ lean: true, slug: 'ronin', w, h, save: SAVE });
  await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600);
  await g.ev(([n, waves]) => { const E = window.__engine, P = E.game.scenes.play; P.geo.pickNight(n); E.setScene('play'); const S = P.state; if (!waves) { S.waves = []; S.pending = []; S.wtimer = 1e9; } S.kneel = null; }, [n, waves]);
  await g.frames(2);
  return g;
}
const bt = (g) => S(g, (S) => ({ ph: S.pk && S.pk.ph, focus: +S.focus.toFixed(3), marks: S.pk ? S.pk.marks.length : 0, chain: S.chain, exp: S.rn.exp, miss: S.missDust || 0 }));
const toScr = (g, p) => g.ev(([x, y]) => window.__engine.game.scenes.play.geo.toScreen(x, y), p);

export default async function (t) {
  // 1. the shuriken is the button, at three sizes
  for (const [w, h] of SIZES) {
    const g = await night(t, 3, { w, h });
    const th = await put(g, { kit: 'throw', dx: -200 }), sw = await put(g, { kit: 'slash', dx: 150 });
    await S(g, (S) => { S.focus = 1; return 1; }); await g.frames(20);
    const L = await S(g, (S, T, P) => { const E = window.__engine, v = P.view, r = P.geo.shu(); return { r, safe: E.safe, W: E.w, H: E.h, heart: (v.hud.t + 25) * v.s + v.oy, hx: (v.hud.l + 42) * v.s + v.ox, hy: (v.hud.t + 16) * v.s + v.oy, shu: [(v.hud.l + 28) * v.s + v.ox, (v.hud.t + 66) * v.s + v.oy] }; });
    const r = L.r;
    t.ok(`${w}x${h}: the shuriken's button is at least 64 x 64 screen px, round the shuriken, inside the safe area and below the hearts`,
      r.w >= 64 && r.h >= 64 && r.x >= L.safe.left && r.y >= L.safe.top && r.x + r.w < L.W / 2 && r.y + r.h < L.H / 2 && r.y > L.heart && L.shu[0] > r.x && L.shu[0] < r.x + r.w && L.shu[1] > r.y && L.shu[1] < r.y + r.h, JSON.stringify(L));
    const b0 = await bt(g);
    await tapStage(g, [437, 120]); await g.frames(3);
    const a1 = await bt(g);
    await tapStage(g, mid(await shape(g, th, 'body'))); await g.frames(3);
    await tapStage(g, mid(await shape(g, sw, 'body'))); await g.frames(3);
    const a2 = await bt(g);
    await g.tap(L.hx, L.hy); await g.frames(3);
    const a3 = await bt(g);
    for (let i = 0; i < 10; i++) { const x = w * (0.12 + 0.08 * i), y = h * (0.35 + 0.04 * (i % 4)); await g.stroke(x, y, [[0, 0, 0], [1, i % 2 ? 6 : 18, i % 3 ? 4 : -9]]); } // sloppy: short, some still, some a little moved
    await g.frames(3); const a4 = await bt(g);
    const kept = (a) => a.ph === null && a.focus === 1 && a.chain === b0.chain;
    t.ok(`${w}x${h}: full, a tap in the field, on a man, on the hearts, and ten quick short touches start nothing and cost nothing`, [a1, a2, a3, a4].every(kept) && !(await fighter(g, th)).dead, JSON.stringify({ b0, a1, a2, a3, a4 }));
    await tapShu(g); await g.frames(2);
    t.eq(`${w}x${h}: a tap on the shuriken starts bullet time`, (await bt(g)).ph, 'in');
    await g.until(() => !window.__engine.game.scenes.play.state.pk, 900); await g.frames(5);
    await S(g, (S) => { S.focus = 1; return 1; }); await g.frames(10);
    await tapShu(g, r.w / 2 - 6, r.h / 2 - 6); await g.frames(2);
    t.eq(`${w}x${h}: a thumb near the button's corner starts it too`, (await bt(g)).ph, 'in');
    await g.until(() => !window.__engine.game.scenes.play.state.pk, 900); await g.frames(5);
    await S(g, (S) => { S.focus = 0.5; return 1; }); await g.frames(3);
    await tapShu(g); await g.frames(3);
    const nf = await bt(g);
    t.ok(`${w}x${h}: not full, a tap on it does nothing`, nf.ph === null && nf.focus === 0.5, JSON.stringify(nf));
    t.eq(`${w}x${h}: no console errors`, g.errors(), []);
    await g.close();
  }

  // 2. in bullet time: a tap in the field never sheathes; on the shuriken it does once something is marked, and with nothing marked does nothing
  {
    const g = await night(t, 3);
    const th = await put(g, { kit: 'throw', dx: -200 }), sw = await put(g, { kit: 'throw', dx: 180 });
    await S(g, (S) => { S.focus = 1; return 1; }); await g.frames(5);
    await tapShu(g); await g.until(() => { const p = window.__engine.game.scenes.play.state.pk; return p && p.ph === 'draw'; }, 60);
    await tapStage(g, [437, 120]); await g.frames(2); const b1 = await bt(g);
    await tapShu(g); await g.frames(2); const b2 = await bt(g);
    t.ok('bullet time, nothing marked: a tap in the field and a tap on the shuriken leave it drawing', b1.ph === 'draw' && b2.ph === 'draw' && b2.marks === 0, JSON.stringify({ b1, b2 }));
    await cut(g, mid(await shape(g, sw, 'body')), Math.PI / 2, 90); await g.frames(2);
    const bb = await shape(g, th, 'body'); await cut(g, mid(bb), 0, 22, 2); await g.frames(2); // a short line, under bt.minStroke: still marks what it crossed
    const b3 = await bt(g);
    await tapStage(g, [437, 120]); await g.frames(2); const b4 = await bt(g);
    t.ok('marked: a short line still marks; a tap in the field does not sheathe', b3.marks === 2 && b4.ph === 'draw' && b4.marks === 2, JSON.stringify({ b3, b4 }));
    await tapShu(g); await g.frames(2); const b5 = await bt(g);
    t.ok('a tap on the shuriken sheathes now (the replay begins)', b5.ph && b5.ph !== 'draw' && b5.ph !== 'fall', JSON.stringify(b5));
    t.eq('bullet time: no console errors', g.errors(), []);
    await g.close();
  }

  // 4. a stroke on the kunai in his fist, past his fist's own disc, walking, standing, winding up and swinging: DISARMED (at FIRE: felled)
  for (const fire of [false, true]) {
    const g = await night(t, 3);
    const got = {};
    for (const [st, o] of [['walk', { dx: -360, move: true }], ['stand', { dx: -200 }], ['windup', { dx: -200, tell: 0.1 }], ['swing', { dx: -200, tell: 0.9 }]]) {
      await S(g, (S) => { S.fighters = []; S.shots = []; S.rn.exp = 0; return 1; });
      if (fire) await S(g, (S) => { S.pw.at.fire = 0; return 1; });
      const id = await put(g, { kit: 'throw', ...o }); await g.frames(2);
      const k = await g.ev((id) => { const P = window.__engine.game.scenes.play, e = P.state.fighters.find((f) => f.id === id), G = P.geo, n = G.nKunai(e), b = G.bodySeg(e); return { s: n.s, hand: G.handW(e), state: e.state, swing: G.inSwing(e), b }; }, id);
      const p = [k.s[0] + (k.s[2] - k.s[0]) * 0.92, k.s[1] + (k.s[3] - k.s[1]) * 0.92], L = Math.hypot(k.s[2] - k.s[0], k.s[3] - k.s[1]), n = [-(k.s[3] - k.s[1]) / L, (k.s[2] - k.s[0]) / L];
      const bm = mid(k.b), sg = (p[0] - bm[0]) * n[0] + (p[1] - bm[1]) * n[1] >= 0 ? 1 : -1, from = [p[0] + n[0] * sg * 30, p[1] + n[1] * sg * 30];
      const e0 = await S(g, (S) => ({ exp: S.exposures || 0, lives: S.lives }));
      await into(g, from, p, 4, 3); await g.frames(2);
      const f = await fighter(g, id), e1 = await S(g, (S) => ({ exp: S.exposures || 0, lives: S.lives, open: S.rn.exp }));
      got[st] = { state: k.state, swing: k.swing, off: Math.round(Math.hypot(p[0] - k.hand[0], p[1] - k.hand[1])), dis: f.disarmed, dead: f.dead, exposed: e1.exp - e0.exp, open: e1.open };
    }
    const want = (q) => q.off > 16 && (fire ? q.dead && !q.dis : q.dis && !q.dead) && q.exposed === 0 && q.open === 0;
    t.ok(`${fire ? 'at FIRE' : 'below FIRE'}: a stroke on his kunai beyond his fist ${fire ? 'fells' : 'disarms'} him walking, standing, winding up and in his swing; it never bounces or exposes`,
      Object.values(got).every(want) && got.walk.state === 'adv' && got.windup.state === 'tell' && !got.windup.swing && got.swing.swing, JSON.stringify(got));
    t.eq(`kunai ${fire ? 'at FIRE' : ''}: no console errors`, g.errors(), []);
    await g.close();
  }

  // 5. the first 25 s of each night untouched (667x375, where the button covers the most of the stage): every thrower's first kunai leaves his
  // fist at least thrower.minSeen after he could first be struck and disarmed on screen; nothing judged passes under the shuriken's button
  {
    const res = {};
    for (const n of [1, 2, 3, 4, 5]) {
      const g = await night(t, n, { w: 667, h: 375, waves: true });
      res[n] = await g.ev(() => {
        const E = window.__engine, P = E.game.scenes.play, R = window.__replay, G = P.geo, rec = new Map(); let under = 0;
        const r = G.shu(), v = P.view, box = [(r.x - v.ox) / v.s, (r.y - v.oy) / v.s, (r.x + r.w - v.ox) / v.s, (r.y + r.h - v.oy) / v.s], inB = (p) => p[0] >= box[0] && p[0] <= box[2] && p[1] >= box[1] && p[1] <= box[3];
        const VL = -v.ox / v.s, VR = (E.w - v.ox) / v.s;
        window.__noDraw = true;
        for (let f = 0; f < 1500; f++) {
          const S = P.state; S.inv = 9;
          for (const e of S.fighters) {
            if (e.dead || e.gone || e.disarmed || G.hid(e)) continue;
            if (e.kit === 'throw') { let q = rec.get(e); if (!q) rec.set(e, (q = { h: null, rel: null })); if (q.h == null && e.x > VL && e.x < VR && G.handW(e)) q.h = f; }
            if (e.x < box[2] + 120) { const pts = G.paintPts(e, 60), hd = G.handW(e); if (hd) pts.push(hd); if (pts.some(inB)) under++; }
          }
          for (const e of S.fighters) { const q = rec.get(e); if (q && q.rel == null && e.thrown) q.rel = f; }
          for (const k of S.shots) if (inB([k.x, k.y])) under++;
          R.frame([]);
        }
        window.__noDraw = false; R.frame([]);
        const ts = [...rec.values()].filter((q) => q.h != null && q.rel != null).map((q) => (q.rel - q.h) / 60);
        return { n: ts.length, min: +Math.min(...ts).toFixed(3), under };
      });
      t.eq(`night ${n}: no console errors`, g.errors(), []);
      await g.close();
    }
    t.ok('nights 1 to 5 (25 s, untouched, 667x375): every thrower waits at least thrower.minSeen (1.6 s, a frame\'s tolerance) from strikable to his first kunai',
      Object.values(res).every((q) => q.n > 0 && q.min >= 1.6 - 1 / 60), JSON.stringify(res));
    t.ok('and nothing judged (a man\'s painting or hand, a kunai) is under the shuriken\'s button', Object.values(res).every((q) => q.under === 0), JSON.stringify(res));
  }

  // 5b. night 6, the palace hall, the whole seeded night untouched (hearts kept), at three sizes: nothing judged under the shuriken's button is
  // touchable; a man under it is untouchable and does not strike or throw from there; every thrower's first kunai leaves his fist at least
  // thrower.minSeen after he could first be struck (not hidden, in view); it runs to dawn (the lord's signals and ways: `palace.mjs`)
  for (const [w, h] of [[667, 375], [844, 390], [874, 402]]) {
    const g = await night(t, 6, { w, h, waves: true });
    const q = await g.ev(() => {
      const E = window.__engine, P = E.game.scenes.play, R = window.__replay, G = P.geo, rec = new Map(); let under = 0, shots = 0, acts = 0, longest = 0, f = 0;
      const r = G.shu(), v = P.view, box = [(r.x - v.ox) / v.s, (r.y - v.oy) / v.s, (r.x + r.w - v.ox) / v.s, (r.y + r.h - v.oy) / v.s], inB = (p) => p[0] >= box[0] && p[0] <= box[2] && p[1] >= box[1] && p[1] <= box[3];
      const VL = -v.ox / v.s, VR = (E.w - v.ox) / v.s;
      window.__noDraw = true;
      for (; f < 9000; f++) {
        const S = P.state; S.inv = 9; if (S.clock <= 0) break;
        for (const e of S.fighters) {
          if (e.dead || e.gone || e.left || e.disarmed) continue;
          let q = rec.get(e); if (!q) rec.set(e, (q = { kit: e.kit, h: null, rel: null, run: 0, was: false }));
          const hd = G.hid(e);
          if (e.kit === 'throw' && q.h == null && !hd && e.x > VL && e.x < VR && G.handW(e)) q.h = f;
          let inb = false;
          if (e.x < box[2] + 120) { const pts = G.paintPts(e, 60), hw = G.handW(e); if (hw) pts.push(hw); inb = pts.some(inB); }
          if (inb && !hd && !(e.stair && e.state === 'walkh')) under++; // v0.41: a man on a stair is struck from his first frame, under the button too (`stairs41.mjs`)
          if (inb && hd) { q.run++; longest = Math.max(longest, q.run); if (G.inSwing(e) || e.state === 'strike' || (e.thrown && !q.was)) acts++; } else q.run = 0;
          q.was = !!e.thrown;
        }
        for (const e of S.fighters) { const q = rec.get(e); if (q && q.rel == null && e.thrown) q.rel = f; }
        for (const k of S.shots) if (inB([k.x, k.y])) shots++;
        R.frame([]);
      }
      window.__noDraw = false; R.frame([]);
      const S = P.state, ts = [...rec.values()].filter((z) => z.kit === 'throw' && z.h != null && z.rel != null).map((z) => (z.rel - z.h) / 60);
      return { frames: f, lives: S.lives, men: rec.size, throwers: ts.length, min: ts.length ? +Math.min(...ts).toFixed(3) : null, under, shots, acts, longest: +(longest / 60).toFixed(2) };
    });
    const F = 1 / 60;
    t.ok(`night 6 ${w}x${h} (${q.men} men, ${q.throwers} throwers, ${q.frames} frames to the clock's end, hearts kept): nothing judged (a man's painting or hand, a kunai; v0.41: not counting a man on a palace stair, who is struck from his first frame) under the shuriken's button is touchable`,
      q.men >= 50 && q.lives === 3 && q.frames < 9000 && q.under === 0 && q.shots === 0, JSON.stringify(q));
    t.ok(`night 6 ${w}x${h}: a man under the button is untouchable there (the longest ${q.longest} s, a rope's slide at most) and does not strike or throw from it`, q.longest > 0 && q.longest < 2 && q.acts === 0, JSON.stringify(q));
    t.ok(`night 6 ${w}x${h}: every thrower's first kunai leaves his fist at least thrower.minSeen (1.6 s) after he could first be struck (shortest ${q.min})`, q.throwers >= 8 && q.min >= 1.6 - F, JSON.stringify(q));
    if (w === 667) { // the clock is out: the men still there are struck by real strokes (hearts kept) and it runs to a won dawn
      await S(g, (S) => { S.inv = 1e9; return 1; });
      for (let k = 0; k < 500 && !(await S(g, (S) => !!S.dawn)); k++) {
        const p = await g.ev(() => { const P = window.__engine.game.scenes.play, G = P.geo, e = P.state.fighters.find((f) => !f.dead && !f.disarmed && !f.gone && !f.left && !G.hid(f) && G.inView(f)); if (!e) return null; const b = G.bodySeg(e); return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; });
        if (p) await cut(g, p, Math.PI / 2, 110, 4); await g.frames(p ? 6 : 20);
      }
      const d = await S(g, (S) => ({ dawn: !!S.dawn, won: !!S.dawn && !S.dawn.lost && !S.dawn.fall, lives: S.lives }));
      t.ok('night 6 at 667x375, after the whole night untouched, strokes on what is left bring a won dawn', d.dawn && d.won && d.lives === 3, JSON.stringify(d));
    }
    t.eq(`night 6 ${w}x${h}: no console errors`, g.errors(), []);
    await g.close();
  }

  // 6. night 2: a kunai thrown in a full gust flies a straight line; the gust is still drawn
  {
    const g = await night(t, 2);
    await S(g, (S, T) => { const q = S.gusts[0]; S.clock = S.night.secs - (q.t0 + 1.4); return 1; });
    const id = await put(g, { kit: 'throw', dx: 270 });
    const path = await g.ev((id) => {
      const P = window.__engine.game.scenes.play, R = window.__replay, pts = []; let k = null;
      for (let f = 0; f < 240; f++) { R.frame([]); const S = P.state; S.inv = 9; k = k || S.shots.find((q) => q.by && q.by.id === id); if (k) { if (k.dead || !S.shots.includes(k)) break; pts.push([k.x, k.y, !!k.path]); } }
      return pts;
    }, id);
    const a = path[0], b = path[path.length - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dev = Math.max(...path.map((p) => Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / L));
    const gust = await g.ev(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, c = document.querySelector('canvas'), x = c.getContext('2d'), keep = S.gusts; S.shake = 0;
      P.render(x, E); const A = x.getImageData(0, 0, c.width, c.height).data; S.gusts = []; P.render(x, E); const B = x.getImageData(0, 0, c.width, c.height).data; S.gusts = keep;
      let n = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 24) n++; return n; });
    t.ok('night 2: a kunai thrown in a gust flies a straight line (no bent path), at least 30 frames of it', path.length >= 30 && dev < 0.5 && path.every((p) => !p[2]), JSON.stringify({ n: path.length, dev }));
    t.ok('and the gust is still drawn (the frame differs with it and without it)', gust > 200, String(gust));
    t.eq('night 2: no console errors', g.errors(), []);
    await g.close();
  }

  // 7. at FIRE a felled man burns: no blood, nothing on the ground, gone by 1 s; below FIRE he bleeds as before
  {
    const drawn = (g) => g.ev(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, c = document.querySelector('canvas'), x = c.getContext('2d'), keep = [S.halves, S.burns]; S.shake = 0;
      P.render(x, E); const A = x.getImageData(0, 0, c.width, c.height).data; S.halves = []; S.burns = []; P.render(x, E); const B = x.getImageData(0, 0, c.width, c.height).data; [S.halves, S.burns] = keep;
      let n = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 24) n++; return n; });
    const got = {};
    for (const fire of [false, true]) {
      const g = await night(t, 3);
      if (fire) await S(g, (S) => { S.pw.at.fire = 0; return 1; });
      const id = await put(g, { kit: 'slash', dx: 150 }); await g.frames(2);
      await cut(g, mid(await shape(g, id, 'body')), Math.PI / 2, 120, 3);
      const q = { dead: (await fighter(g, id)).dead, blood: await S(g, (S) => ({ drops: S.parts.filter((p) => p.k === 'drop').length, decals: S.decals.length })) };
      await g.frames(18); q.at03 = await drawn(g); q.burn = await S(g, (S, T, P) => P.geo.burns());
      await g.frames(42); q.at1 = await drawn(g); q.left = await S(g, (S) => ({ decals: S.decals.length, burns: (S.burns || []).length }));
      got[fire ? 'fire' : 'below'] = q;
      t.eq(`${fire ? 'FIRE' : 'below FIRE'}: no console errors`, g.errors(), []);
      await g.close();
    }
    const F = got.fire, B = got.below;
    t.ok('below FIRE a felled man bleeds as before (drops and stains)', B.dead && B.blood.drops > 0 && B.blood.decals > 0 && B.at03 > 200, JSON.stringify(B));
    t.ok('at FIRE a felled man sheds no blood and leaves none on the ground', F.dead && F.blood.drops === 0 && F.blood.decals === 0 && F.left.decals === 0, JSON.stringify(F));
    t.ok('at FIRE he burns as he falls (black flame over his pieces at 0.3 s)', F.at03 > 200 && F.burn.length === 1 && F.burn[0].fl > 0, JSON.stringify(F));
    t.ok('and by 1 s after he falls nothing of him is drawn', F.at1 === 0 && F.left.burns === 0, JSON.stringify(F));
  }
}
