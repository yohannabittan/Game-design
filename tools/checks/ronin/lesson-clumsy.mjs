// Verifier v65: the first lesson as a clumsy first-time player, by real taps and strokes. Set up by hand (said): a fresh save, the lesson entered
// as the road's first tap on night 1 does; each step reached by geo.lessonGo(i) once step 1 is showing (the steps before it are the walkthrough's).
import { tap, line, scr } from './_tap-kit.mjs';

async function at(t, i) {
  const g = await t.boot({ lean: true, slug: 'ronin', w: 874, h: 402 });
  await g.ev(() => { const E = window.__engine; E.game.scenes.play.geo.pickNight(1); E.setScene('play', { lesson: true, story: true }); return 1; });
  await g.until(() => window.__engine.game.scenes.play.geo.art().nin.ok, 900);
  await g.until(() => { const l = window.__engine.game.scenes.play.geo.lesson(); return l && l.i === 0 && !l.busy; }, 600);
  if (i) { await g.ev((i) => { window.__engine.game.scenes.play.geo.lessonGo(i); return 1; }, i); await g.until((i) => { const l = window.__engine.game.scenes.play.geo.lesson(); return l && l.i === i && !l.busy; }, 600, i); }
  await g.frames(5);
  g.L = () => g.ev(() => { const P = window.__engine.game.scenes.play, S = P.state, l = P.geo.lesson(); return l ? { hint: l.hint, i: l.i, line: l.line, busy: l.busy, k: S.kills, d: S.disarms, x: S.exposures || 0, pk: S.pk && S.pk.ph, lives: S.lives } : { gone: true, scene: window.__engine.sceneName }; });
  g.man = () => g.ev(() => { const P = window.__engine.game.scenes.play, S = P.state, e = S.fighters.find((f) => !f.dead && !f.disarmed); return e ? { x: e.x, hand: P.geo.handW(e), body: P.geo.bodySeg(e) } : null; });
  g.untilFree = () => g.until(() => { const l = window.__engine.game.scenes.play.geo.lesson(); return !l || !l.busy; }, 600);
  return g;
}
async function taps(g, n) { for (let k = 0; k < n; k++) await tap(g, 120 + (k * 97) % 640, 60 + (k * 53) % 300, { hold: 1 + (k % 3) }); }
async function handStroke(g) { const m = await g.man(); if (!m || !m.hand) return false; const a = await scr(g, m.hand[0] - 12, m.hand[1] - 14), b = await scr(g, m.hand[0] + 12, m.hand[1] + 14); await line(g, [a.x, a.y], [b.x, b.y], 3); await g.frames(25); await g.untilFree(); await g.frames(5); return true; }
async function bodyLow(g) { const m = await g.man(); const y = Math.max(m.body[1], m.body[3]) - 15, a = await scr(g, m.x + 60, y), b = await scr(g, m.x - 50, y); await line(g, [a.x, a.y], [b.x, b.y], 5); await g.frames(25); await g.untilFree(); await g.frames(5); }

export default async function (t) {
  const rec = {};
  // step 1: twenty taps everywhere, then nothing for 20 s
  { const g = await at(t, 0); await taps(g, 20); const a = await g.L(); await g.frames(1200); const b = await g.L(); rec.s1 = [a, b];
    t.ok('step 1: twenty taps all over do nothing and it waits (no step passed by taps)', a.i === 0 && b.i === 0 && a.k === 0, JSON.stringify([a, b])); await g.close(); }
  // step 2: the swordsman's hand, six times; then the blade, then his hand six times
  { const g = await at(t, 1); const seq = [];
    for (let k = 0; k < 6; k++) { await handStroke(g); seq.push(await g.L()); }
    rec.s2hand = seq;
    t.ok(`step 2: six strokes on the swordsman's hand: still step 2? (recorded: step ${seq[5].i}, ${seq[5].d} disarms, line ${seq[5].line})`, true);
    t.ok(`step 2: a player who keeps striking the swordsman's hand is moved on in the end, as two body cuts are (after 6: step ${seq[5].i})`, seq[5].i !== 1, JSON.stringify(seq.map((s) => [s.i, s.d, s.line])));
    await g.close(); }
  { const g = await at(t, 1); const m = await g.ev(() => { const P = window.__engine.game.scenes.play, e = P.state.fighters[0]; return P.geo.steelEdges(e)[0].s; });
    const p = [m[0] + (m[2] - m[0]) * 0.7, m[1] + (m[3] - m[1]) * 0.7], a = await scr(g, p[0], p[1] - 18), b = await scr(g, p[0], p[1] + 18); await line(g, [a.x, a.y], [b.x, b.y], 3); await g.frames(25);
    const c = await g.L(); await g.until(() => { const l = window.__engine.game.scenes.play.geo.lesson(); return l && !l.busy && l.line === 'GO ROUND IT.'; }, 600); await g.frames(5);
    const seq = [c]; for (let k = 0; k < 6; k++) { await handStroke(g); seq.push(await g.L()); }
    rec.s2clank = seq;
    t.ok(`step 2: after the clank, the ronin is not hurt by the swordsman (hearts ${seq[0].lives})`, seq.every((s) => s.lives === 3), JSON.stringify(seq.map((s) => s.lives)));
    t.ok(`step 2: after the clank, a player who keeps striking his hand is moved on in the end (after 6: step ${seq[6].i}, line ${seq[6].line})`, seq[6].i !== 1, JSON.stringify(seq.map((s) => [s.i, s.d, s.line])));
    await g.close(); }
  // step 2: cuts to the body without a clank: how many until it moves on?
  { const g = await at(t, 1); const seq = []; for (let k = 0; k < 4; k++) { await bodyLow(g); await g.frames(90); seq.push(await g.L()); if (seq[k].i !== 1) break; } rec.s2body = seq;
    t.ok(`step 2: body cuts and no clank move on in the end (after ${seq.length} cuts: step ${seq[seq.length - 1].i})`, seq[seq.length - 1].i === 2, JSON.stringify(seq)); await g.close(); }
  // step 3: body, body, body; then nothing
  { const g = await at(t, 2); const seq = []; for (let k = 0; k < 3; k++) { await bodyLow(g); seq.push(await g.L()); } rec.s3 = seq;
    t.ok(`step 3: cuts to his body say ONLY THE HAND. and do not pass (${seq.map((s) => s.line).join(' / ')})`, seq.every((s) => s.i === 2), JSON.stringify(seq)); await g.close(); }
  // step 4: nothing at all: when does it move on?
  { const g = await at(t, 3); let f = 0; while (f < 60 * 70) { await g.frames(60); f += 60; const l = await g.L(); if (l.i !== 3) break; } const l = await g.L(); rec.s4 = { secs: f / 60, l };
    t.ok(`step 4: doing nothing, it moves on in the end (${f / 60} s, step ${l.i})`, l.i === 4, JSON.stringify(l)); await g.close(); }
  // step 5: nothing at all, then taps everywhere but the shuriken, for 60 s
  { const g = await at(t, 4); await g.frames(60 * 20); const a = await g.L(); await taps(g, 40); await g.frames(60 * 30); const b = await g.L(); rec.s5 = [a, b];
    t.ok(`step 5: without the shuriken's tap it waits (step ${b.i}, bullet time ${b.pk}) — recorded`, b.i === 4 && !b.pk, JSON.stringify([a, b]));
    t.ok('step 5: a player who never finds the shuriken is shown more in the end (the line names it, bullet time still not begun, still step 5)', b.hint === true && b.i === 4 && !b.pk && b.line === 'THE SHURIKEN, TOP LEFT.', JSON.stringify(b));
    await g.close(); }
  console.log('V65-CLUMSY ' + JSON.stringify(rec));
}
