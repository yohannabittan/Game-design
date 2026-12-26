// v0.7, the first lesson (prd-v0.7.md, acceptance 1 to 9): who meets it and how it is left; each step waits for its own pass and a wrong
// stroke resets only that step's fighter; nothing costs a heart, scores or writes to the export; lesson 3's ring on the fist and none in a
// night; lesson 4 (v0.10.1) is a throw held in the air, then again at two-thirds speed, and moves on kindly after three misses; lesson 5 resolves through bullet time and offers a
// bloodless try once more; the words fit above the fighters at both sizes; night 1 begins fresh, and plays the same after the lesson.
import { noLesson, tapStage, tapShu, into } from './_kit.mjs';
import { L, scene, menuReady, toNight1, waitStep, man, cutBody, cutKunai, cutSteel, cutHand, shot, cutShotAt } from './_lesson-kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const run = (g) => P(g, () => ({ lives: S.lives, score: S.score, clock: S.clock, focus: S.focus, results: E.ledger.entries.filter((e) => e.k === 'result').length, bestBT: E.save.get('bestBT', 0) }));
const fresh = async (t, w = 844, h = 390, o = {}) => { const g = await t.boot({ lean: true, slug: 'ronin', w, h, ...o }); return g; };

export default async function (t) {
  // 1: who meets it, the button, skip
  {
    const g = await fresh(t); await toNight1(g);
    const l = await L(g);
    t.ok('a fresh save starting night 1 from the journey meets the lesson', (await scene(g)) === 'play' && l && l.i === 0 && l.line === 'DRAW THROUGH HIM.', JSON.stringify(l));
    t.eq('the lesson is on night 1\'s rooftop', await P(g, () => S.night.id), 1);
    const r = await P(g, () => geo.lessonSkip(E)); await g.tapRect(r); await g.frames(2);
    const s = await P(g, () => ({ lesson: !!S.lesson, night: S.night.id, lives: S.lives, score: S.score, clock: S.clock, secs: S.night.secs, done: geo.lessonDone() }));
    t.ok('skip ends it at once and night 1 begins fresh, and counts as done', !s.lesson && s.night === 1 && s.lives === 3 && s.score === 0 && Math.abs(s.clock - s.secs) < 0.1 && s.done, JSON.stringify(s));
    t.ok('skip is 44 px tall, top right inside the screen', r.h >= 44 && r.w >= 44 && r.x + r.w <= 844 && r.y >= 0, JSON.stringify(r));
    await g.ev(() => window.__engine.setScene('journey')); await g.frames(20);
    const b = await P(g, () => geo.jLesson(E));
    await g.tapRect(b); await g.frames(2);
    t.ok('the journey\'s "lesson" button starts it, even once it is done', (await L(g)) && (await L(g)).i === 0, '');
    await g.ev(() => window.__engine.setScene('journey')); await g.frames(20);
    await toNight1(g); // from the title
    t.eq('a save with lessonDone goes straight to night 1', await L(g), null);
    // a stroke that starts on the skip button does not skip and does not cut
    await g.close();
    const c = await fresh(t, 844, 390, { raw: { __v: 4, data: { nights: { 1: { best: 120, seals: { ronin: true } } } } } });
    t.eq('a v0.6 save that has cleared a night counts the lesson done', await c.ev(() => window.__engine.save.get('lessonDone', false)), true);
    await toNight1(c); t.eq('and starts night 1 without it', await L(c), null);
    const d = await fresh(t, 844, 390, { raw: { __v: 4, data: { nights: {}, impact: false } } });
    t.eq('a v0.6 save with nothing earned still meets it', await d.ev(() => window.__engine.save.get('lessonDone', false)), false);
    const e2 = await fresh(t, 844, 390, { raw: { __v: 3, data: { best: 900, seals: {} } } });
    t.eq('a v0.5 save with a best counts it done', await e2.ev(() => window.__engine.save.get('lessonDone', false)), true);
  }

  // 1, 7 at both sizes: the journey's button clear of the rooftops; every line fits above the fighters and the ronin
  for (const [w, h] of [[667, 375], [844, 390]]) {
    const g = await fresh(t, w, h); await menuReady(g); await g.tap(w / 2, h / 2); await g.frames(20);
    const j = await P(g, () => { const b = geo.jLesson(E), s = Math.min(E.w / 874, E.h / 402), ox = (E.w - 874 * s) / 2, oy = (E.h - 402 * s) / 2; return { b, moon4: [668 * s + ox, (184 - 98) * s + oy, 31 * s], castle: [808 * s + ox, (192 - 104) * s + oy] }; });
    const clear = j.b.y + j.b.h < j.moon4[1] - j.moon4[2] - 4 && j.b.y + j.b.h < j.castle[1] && j.b.h >= 44 && j.b.x + j.b.w <= w;
    t.ok(`${w}x${h}: the lesson button is 44 px and clear of the rooftops, their moons and the castle`, clear, JSON.stringify(j));
    await g.tapRect(j.b); await g.frames(30);
    const LW = await P(g, () => geo.LW);
    const bad = [];
    for (const str of Object.values(LW)) {
      const bx = await P(g, () => { const b = geo.lessonBox(arg), q0 = geo.toScreen(437 - b.w / 2, b.y - b.h / 2), q1 = geo.toScreen(437 + b.w / 2, b.y + b.h / 2); return { ...b, q0, q1, cap: b.h / 1.3 * P.view.s }; }, str);
      if (bx.q0.x < 4 || bx.q1.x > w - 4 || bx.q0.y < 0 || bx.cap < 11 || bx.w / str.split(' ').length > 400) bad.push([str, bx]);
    }
    t.eq(`${w}x${h}: every line is on screen, its capitals at least 11 px tall`, bad, []);
    t.ok(`${w}x${h}: no line is longer than eight words`, Object.values(LW).every((s) => s.split(' ').length <= 8), '');
    const tops = [];
    for (const i of [0, 1, 2, 3, 4]) {
      await P(g, () => geo.lessonGo(arg), i); await g.frames(i === 4 ? 160 : i === 3 ? 30 : 10);
      tops.push(await P(g, () => { let top = 1e9; for (const e of S.fighters) if (geo.painted(e)) for (const p of geo.paintPts(e, 300)) top = Math.min(top, p[1]); const b = geo.lessonBox(S.lesson.line.str); return { top, low: b.y + b.h / 2 + 12, ron: 326 - 165 }; }));
    }
    t.ok(`${w}x${h}: in every step the words (and the dots under them) sit above every fighter and the ronin's hat`, tops.every((q) => q.low < q.top && q.low < q.ron), JSON.stringify(tops));
  }

  // 2, 3: each step waits for its own pass; a wrong stroke resets only that step's fighter; no heart, no score, no export line
  {
    const g = await fresh(t); await toNight1(g); await waitStep(g, 0);
    const r0 = await run(g);
    await g.frames(600);
    t.eq('lesson 1 waits: ten seconds pass and nothing moves on', (await L(g)).i, 0);
    let m = await man(g); await cutHand(g, m); await g.frames(4);
    t.ok('lesson 1: a stroke on his hand disarms him, as in a night', await P(g, () => S.disarms === 1), '');
    await waitStep(g, 0); t.ok('lesson 1: a wrong stroke gives a new ninja and the same step', (await L(g)).i === 0 && (await L(g)).e !== m.id, JSON.stringify(await L(g)));
    m = await man(g); await cutBody(g, m); await waitStep(g, 1);
    t.eq('lesson 1 passes on a cut through his body', (await L(g)).line, 'HIS BLADE STOPS YOURS.');
    // lesson 2: going round first asks for the blade; the clank shows "you are open", and his blow does nothing
    m = await man(g); await cutBody(g, m); await g.frames(3);
    t.eq('lesson 2: a cut that goes round it first asks for his blade', (await L(g)).next || (await L(g)).line, 'NOW STRIKE HIS BLADE.');
    await waitStep(g, 1); m = await man(g); await cutSteel(g, m); await g.frames(10); // the clank's hit-stop first
    const op = await P(g, () => ({ line: geo.lesson().line, exp: S.rn.exp > 0 }));
    t.ok('lesson 2 (v0.37.1: a swordsman): a stroke on his sword clanks, the ronin is open, and the words say so', op.exp && op.line === 'STEEL BLOCKS. YOU ARE OPEN.', JSON.stringify(op));
    await waitStep(g, 2);
    t.eq('lesson 2 passes once both are seen', (await L(g)).line, 'STRIKE HIS HAND, AND HE RUNS.');
    // lesson 3
    m = await man(g); await cutBody(g, m); await g.frames(3);
    t.ok('lesson 3: a kill is the wrong stroke: same step', (await L(g)).i === 2, '');
    await waitStep(g, 2); m = await man(g); await cutHand(g, m); await g.frames(3);
    t.ok('lesson 3 passes on a disarm, and says so', await P(g, () => S.disarms === 2 && geo.lesson().i === 2), '');
    await waitStep(g, 3); await g.frames(30);
    // lesson 4 (v0.10.1): he throws; the kunai is held in the air; cut from the air it is a parry; then again, slower than a night
    m = await man(g);
    t.ok('lesson 4: a thrower stands a few steps off', m.state !== 'fly' && Math.abs(m.x - 437) > 150, JSON.stringify(m));
    await g.until(() => window.__engine.game.scenes.play.state.lesson.f.held, 300);
    let k = await shot(g);
    t.ok('lesson 4: his kunai is held in the air, the words say to cut it', k && k.held && (await L(g)).line === 'CUT HIS KUNAI FROM THE AIR.', JSON.stringify({ k, l: await L(g) }));
    await g.frames(300); t.ok('and it waits there', (await shot(g)).held && (await L(g)).sub === 'held', '');
    await cutShotAt(g, k); await g.frames(3);
    const l4 = await L(g); t.ok('lesson 4: cut from the air, it is a parry; then again, in time', l4.i === 3 && l4.sub === 'full' && l4.line === 'AGAIN, IN TIME.', JSON.stringify(l4));
    t.ok('lesson 4 (v0.11.3): the lesson holds its thrower; his first kunai cut, he stays for the step', await P(g, () => { const e = geo.lesson().e; return !!e && !S.fighters.find((f) => f.id === e).disarmed && S.disarms === 2; }), '');
    const ts = await P(g, () => S.ts);
    t.ok('lesson 4 then runs slower than a night (about two-thirds)', ts > 0.6 && ts < 0.72, String(ts));
    for (let n = 0; n < 2; n++) await g.until((n) => window.__engine.game.scenes.play.geo.lesson().miss > n, 900, n);
    const s4 = await P(g, () => ({ l: geo.lesson(), lives: S.lives }));
    t.ok('lesson 4: two kunai get through, no heart is lost, the step stays', s4.l.miss === 2 && s4.lives === 3 && s4.l.i === 3 && (s4.l.line === 'CUT IT AS IT COMES.' || s4.l.next === 'CUT IT AS IT COMES.'), JSON.stringify(s4));
    await g.until(() => { const l = window.__engine.game.scenes.play.geo.lesson(); return !l.busy && window.__engine.game.scenes.play.geo.shots().length; }, 600);
    await g.until(() => { const k = window.__engine.game.scenes.play.geo.shots()[0]; return k && Math.abs(k.x - 437) < 150; }, 300);
    const k4 = await P(g, () => S.kills);
    k = await shot(g); await cutShotAt(g, k, 2); await g.frames(3);
    await g.frames(8); const p4 = await P(g, () => ({ l: geo.lesson(), cut: S.kunaiCut, lv: S.lv }));
    t.ok('lesson 4 passes on a kunai cut from the air at the easy speed; he leans a little, unspoken', p4.cut === 2 && p4.l.busy && p4.l.line === 'CUT IT AS IT COMES.' && p4.lv > 0, JSON.stringify(p4));
    const r4 = await P(g, () => { const e = S.fighters.find((f) => !f.dead); return { kills: S.kills, e: e && { d: !!e.disarmed, st: e.state } }; });
    // (this stroke, close to his hand as he lets go, also fells him, as it did before v0.11.3; standing, he must be running)
    t.ok('lesson 4 (v0.11.3): passed, his thrower runs off like the others (or lies felled by the same stroke)', r4.e ? r4.e.d && (r4.e.st === 'reel' || r4.e.st === 'flee') : r4.kills === k4 + 1, JSON.stringify(r4));
    await waitStep(g, 4);
    // lesson 5: no strokes in bullet time: it fizzles and is offered once more; then three hands: no blood
    t.eq('lesson 5: the shuriken is full', (await run(g)).focus, 1);
    await g.until(() => window.__engine.game.scenes.play.state.fighters.filter((f) => f.held).length === 3, 600);
    await tapStage(g, [437, 120]); await g.frames(3);
    const off = await P(g, () => ({ pk: !!S.pk, focus: S.focus }));
    t.ok('lesson 5 (v0.37): a tap in the field does not begin bullet time and costs nothing', !off.pk && off.focus === 1, JSON.stringify(off));
    const shu = await P(g, () => { const r = geo.shu(), v = E.game.scenes.play.view, sx = (v.hud.l + 28) * v.s + v.ox, sy = (v.hud.t + 66) * v.s + v.oy; return { r, in: sx > r.x && sx < r.x + r.w && sy > r.y && sy < r.y + r.h }; });
    t.ok('lesson 5: its ring and ghost tap are on the shuriken, inside its button', shu.in, JSON.stringify(shu));
    await tapShu(g); await g.frames(3);
    t.ok('lesson 5: a tap on the shuriken begins bullet time with the three held where they stand', await P(g, () => !!S.pk && S.pk.total === 3 && S.fighters.every((f) => f.held)), '');
    await g.until(() => !window.__engine.game.scenes.play.state.pk, 900); await g.frames(2);
    t.eq('lesson 5: nobody disarmed: "try for the hands", once more', (await L(g)).next || (await L(g)).line, 'TRY FOR THE HANDS.');
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.focus === 1 && S.fighters.filter((f) => f.held).length === 3; }, 900);
    await tapShu(g); await g.frames(30); // v0.37: the shuriken is the button
    const hands = await P(g, () => S.fighters.map((e) => geo.handW(e)));
    // v0.12: two on one side and one on the other (on the roof two stand right; at the hermitage two stand left): one stroke through the pair, nearest first, then the one
    const rt = hands.filter((p) => p[0] > 437), lf = hands.filter((p) => p[0] < 437), sd = rt.length === 2 ? 1 : -1, two = (sd > 0 ? rt : lf).sort((a, b) => sd * (a[0] - b[0])), one = sd > 0 ? lf : rt;
    await into(g, [two[0][0] - sd * 20, two[0][1] - 10], two[1], 25, 8); await g.frames(4); await into(g, [one[0][0] + sd * 40, one[0][1] - 30], one[0], 25, 6);
    let sawZip = false, sawRest = false;
    for (let k = 0; k < 200; k++) { await g.frames(1); const ph = await P(g, () => S.pk && S.pk.ph); if (ph === 'zip') sawZip = true; if (ph === 'rest') sawRest = true; if (!ph && k > 5) break; }
    const nb = await P(g, () => ({ d: S.disarms, noBlood: S.noBlood > 0 }));
    t.ok('lesson 5 resolves with the replay and the sheathe; all three disarmed shows "no blood"', sawZip && sawRest && nb.d === 5 && nb.noBlood, JSON.stringify({ sawZip, sawRest, nb }));
    const r1 = await run(g);
    t.ok('through the whole lesson: no heart lost, no score, the incense unburnt, no export line, no best bullet time', r1.lives === 3 && r1.score === 0 && r1.clock === r0.clock && r1.results === 0 && r1.bestBT === 0, JSON.stringify({ r0, r1 }));
    await waitStep(g, 5); t.eq('lesson 6 begins with the first of the designer\'s two lines', (await L(g)).line, 'MERCY OR REVENGE, THAT IS YOUR CHOICE.');
    await g.until(() => /WEIGHT/.test(window.__engine.game.scenes.play.geo.lesson().line), 300);
    t.eq('then the second, then "now the night"', (await L(g)).line, 'YOU BEAR THE WEIGHT OF ITS CONSEQUENCES.');
    await g.until(() => /NIGHT\./.test(window.__engine.game.scenes.play.geo.lesson().line), 300);
    t.eq('then the night', (await L(g)).line, 'NOW THE NIGHT.');
    await g.until(() => !window.__engine.game.scenes.play.state.lesson, 300);
    const n = await P(g, () => ({ night: S.night.id, lives: S.lives, score: S.score, clock: S.clock, secs: S.night.secs, kills: S.kills, done: geo.lessonDone(), wi: S.wi }));
    t.ok('after the lesson night 1 begins fresh: full hearts, an unburnt stick, score 0', n.night === 1 && n.lives === 3 && n.score === 0 && n.kills === 0 && n.secs - n.clock < 0.05 && n.done && n.wi === 0, JSON.stringify(n));
  }

  // v0.10.1: a player who never parries still reaches the night: after three kunai get through, the lesson says so and moves on; the three
  // leanings are named with their ticks as the kill, the disarm and the parry happen
  {
    const g = await fresh(t); await toNight1(g); await waitStep(g, 0);
    let m = await man(g); await cutBody(g, m); await g.frames(12);
    const k1 = await P(g, () => ({ l: geo.lesson(), c: geo.calls().at(-1), lv: S.lv }));
    t.ok('the first kill: no line about it; with the brush (v0.12) it is MARKED in black, no tick, and he leans nowhere', k1.l.line === 'DRAW THROUGH HIM.' && !k1.l.next && k1.c.kind === 'mark' && k1.c.str === 'MARKED' && k1.c.ticks === 0 && Math.abs(k1.lv) < 0.01, JSON.stringify(k1));
    await P(g, () => geo.lessonGo(2)); await waitStep(g, 2); m = await man(g); await cutHand(g, m); await g.frames(4);
    const d1 = await P(g, () => ({ c: geo.calls().at(-1) }));
    await g.frames(20);
    const d2 = await P(g, () => ({ l: geo.lesson(), lv: S.lv }));
    t.ok('the first disarm: DISARMED pale with two ticks, no line about it, and he leans that way', d1.c.ink === 'void' && d1.c.ticks === 2 && d2.l.line === 'DISARMED. NO BLOOD.' && d2.lv > 0, JSON.stringify({ d1, d2 }));
    await P(g, () => geo.lessonGo(3)); await waitStep(g, 3);
    await g.until(() => window.__engine.game.scenes.play.state.lesson.f.held, 300);
    await cutShotAt(g, await shot(g)); await g.frames(3);
    const c3 = await P(g, () => geo.calls().at(-1));
    t.ok('a kunai cut from the air in the lesson: PARRY, pale, one tick', c3.str === 'PARRY' && c3.ink === 'void' && c3.ticks === 1, JSON.stringify(c3));
    const went = await g.until(() => window.__engine.game.scenes.play.geo.lesson().i === 4, 1800);
    const l = await P(g, () => ({ l: geo.lesson(), lives: S.lives }));
    t.ok('never parrying at speed: three kunai get through, the lesson says "it will come" and moves on; no heart lost', went && l.lives === 3, JSON.stringify(l));
    await P(g, () => geo.lessonGo(5)); await g.until(() => !window.__engine.game.scenes.play.state.lesson, 600);
    t.eq('and night 1 begins', await P(g, () => S.night.id), 1);
  }

  // 4: lesson 3's ring sits on the fist; a night with the same man in the same place shows none
  {
    const ring = async (g) => P(g, () => { const e = S.fighters.find((f) => !f.dead), h = geo.handW(e), out = []; for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * Math.PI, q = geo.toScreen(h[0] + Math.cos(a) * (T.hand.r + 1), h[1] + Math.sin(a) * (T.hand.r + 1)), d = E.ctx.getImageData(Math.round(q.x * E.dpr), Math.round(q.y * E.dpr), 1, 1).data; out.push(d[0] + d[1] + d[2]); } return { h, px: out }; });
    const a = await fresh(t); await toNight1(a); await P(a, () => { geo.lessonGo(2); return 1; }); await a.frames(30);
    const inL = await ring(a);
    const b = await fresh(t); await menuReady(b); await noLesson(b); await toNight1(b);
    await P(b, () => { S.waves = []; S.pending = []; const e = geo.spawn({ kit: 'throw', s: 1 }); e.x = 437 + T.lesson.guard; e.f = -1; e.speed = 0; e.gt = 99; e.state = 'adv'; e.ph = T.lesson.ph; e.held = true; return 1; }); await b.frames(30);
    const inN = await ring(b);
    const diff = inL.px.reduce((s, v, i) => s + Math.abs(v - inN.px[i]), 0) / 12;
    t.ok('lesson 3 draws a ring round his fist; the same man in a night has none', Math.hypot(inL.h[0] - inN.h[0], inL.h[1] - inN.h[1]) < 6 && diff > 60, JSON.stringify({ diff, inL, inN }));
  }

  // 9: the same strokes in night 1 do the same with or without the lesson played first: a body cut, a hand, a kunai, a parry, on the same men
  // in the same places. (Whole seeded nights are not compared: the fake clock's frame lengths differ in the last bit between two paths into a
  // night, so a wave can arrive a frame apart; that is the clock, not the lesson.)
  {
    const night = async (lessonFirst) => {
      const g = await fresh(t); await menuReady(g);
      if (!lessonFirst) await noLesson(g);
      await toNight1(g);
      if (lessonFirst) { await P(g, () => { geo.lessonGo(5); return 1; }); await g.until(() => !window.__engine.game.scenes.play.state.lesson, 400); await g.frames(3); }
      if (await P(g, () => !!(S.line && S.line.held))) { await g.tap(g.w / 2, g.h * 0.6); await g.frames(2); } // v0.15: night 1's first entry shows its line; a touch ends it (and is not a stroke)
      await P(g, () => { S.waves = []; S.pending = []; S.fighters = []; for (const [dx, seed] of [[-185, 5], [185, 6], [330, 7]]) { const e = geo.spawn({ kit: 'throw', s: Math.sign(dx), seed }); e.x = 437 + dx; e.speed = 0; e.gt = 99; e.ph = 4; } return 1; });
      await g.frames(2);
      const ids = await P(g, () => S.fighters.map((e) => e.id)), out = [];
      const snap = () => P(g, () => [S.score, S.kills, S.disarms, S.exposures || 0, S.parries, S.chain, S.lives, S.focus]);
      await cutBody(g, await man(g, ids[0])); await g.frames(20); out.push(await snap());
      await cutHand(g, await man(g, ids[1])); await g.frames(20); out.push(await snap());
      await cutKunai(g, await man(g, ids[2])); await g.frames(60); out.push(await snap());
      return out;
    };
    const a = await night(true), b = await night(false);
    t.eq('night 1 after the lesson judges the same strokes exactly as without it', a, b);
    t.ok('and they were a kill, a disarm and (v0.37: a kunai in the fist is his hand; it was a clank) a second disarm, no clank', b[0][1] === 1 && b[1][2] === 1 && b[2][2] === 2 && b[2][3] === 0, JSON.stringify(b));
  }
}
