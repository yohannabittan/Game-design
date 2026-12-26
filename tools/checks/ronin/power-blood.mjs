// Verifier, ronin-v53 (prd-v0.27): BLOOD and the powers at the edges of a night. The cut that reaches BLOOD within a frame or two of the blow
// that would take his last heart; BLOOD reached by a bullet-time replay after his last heart went in that bullet time; a pause while the
// hearts fly; a lost night after LIGHT and FIRE, then "again": a clean night with no circle, no power, three hearts.
// Set up directly (and said here): the save (lessonDone), night 2 picked, the waves off, the night's number one cut short of BLOOD, his hearts,
// his invulnerability (taken away where a blow must land), the men placed and held (a swordsman set late in his wind-up with the game's own
// wind), the shuriken filled. Every act on a man is a real stroke; pause and "again" are real taps.
import { duel, put, again, tapShu } from './_kit.mjs';

const P = (g, fn, arg) => g.ev(`(() => { const E = window.__engine, P = E.game.scenes.play, S = P.state, geo = P.geo, T = E.game.TUNING, arg = ${JSON.stringify(arg ?? null)}; return (${fn})(); })()`);
const night = async (g, id = 2) => {
  await P(g, () => { E.save.set('lessonDone', true); geo.pickNight(arg); E.setScene('play'); return 1; }, id); await g.frames(1);
  await P(g, () => { S.waves = []; S.pending = []; S.wtimer = 1e9; S.inv = 99; return 1; });
};
const chestStroke = async (g, id, frames = 3) => { const m = await P(g, () => geo.marks(S.fighters.find((e) => e.id === arg)).chest, id); const v = await P(g, () => [geo.toScreen(arg[0] - 60, arg[1] - 8), geo.toScreen(arg[0] + 40, arg[1] + 6)], m); await g.stroke(v[0].x, v[0].y, [[0, 0, 0], [frames, v[1].x - v[0].x, v[1].y - v[0].y], [frames + 3, v[1].x - v[0].x, v[1].y - v[0].y]]); };
// a swordsman whose blow lands `lead` frames from now (his wind-up's last moments, then the strike's own `hit`)
const blowIn = (g) => P(g, () => { S.inv = 0; const b = geo.spawn({ kit: 'slash', s: -1 }); b.x = 437 - 80; b.speed = 0; b.gt = 99; b.state = 'tell'; b.wt = T.attacks[b.atk].wind; b.st = b.wt - 0.1; return b.id; });

export default async function (t) {
  // 1: the cut that reaches BLOOD against the blow that would end the night, the stroke's crossing moved a frame at a time across the blow
  {
    const g = await duel(t, {});
    // find the frame the blow lands with nothing else going on
    await night(g); await P(g, () => { S.lives = 3; return 1; }); await blowIn(g); let land = -1;
    for (let i = 0; i < 60 && land < 0; i++) { await g.frames(1); if (await P(g, () => S.lives < 3)) land = i; }
    t.ok(`the blow lands ${land} frames after it is set`, land > 0, String(land));
    const rows = [];
    for (let off = -4; off <= 3; off++) {
      await night(g); await P(g, () => { S.lives = 1; S.bal = -34; return 1; });
      const n = await put(g, { kit: 'throw', dx: 150, tell: 0.05 }); await blowIn(g);
      // the stroke takes 3 frames to cross; its crossing frame lands at land + off
      const wait = Math.max(0, land + off - 2); await g.frames(wait); await chestStroke(g, n);
      await g.frames(40);
      rows.push(await P(g, () => ({ off: arg, over: S.over, lives: S.lives, blood: geo.power().on.blood, kills: S.kills }), off));
    }
    const early = rows.filter((r) => r.off <= -2), sw = rows.findIndex((r) => r.over);
    t.ok('BLOOD reached two or more frames before the blow: he lives (v0.38: three hearts, the blow does not land while he eats the heart)', early.every((r) => r.blood && !r.over && r.lives === 3), JSON.stringify(rows));
    t.ok('each crossing frame gives one of two clean outcomes, switching once: alive with three hearts and BLOOD on (v0.38: before, two), or (after the blow) lost, no BLOOD, the late stroke judging nothing', sw > 0 && rows.every((r, i) => (i < sw ? r.blood && !r.over && r.lives === 3 : r.over && r.lives === 0 && !r.blood && r.kills === 0)), JSON.stringify(rows));
    const same = rows.filter((r) => r.off === 0 || r.off === -1);
    t.ok(`the frames where they meet: ${same.map((r) => `${r.off}:${r.over ? 'lost' : 'lives ' + r.lives}${r.blood ? ' (BLOOD on)' : ''}`).join(', ')}; a cut that kills and reaches BLOOD never leaves him dead with BLOOD on and a heart given`,
      rows.every((r) => !(r.over && r.blood && r.lives > 0)), JSON.stringify(rows));
    t.eq('no console errors (the same frame)', g.errors(), []);
    await g.close();
  }
  // 2: bullet time: his last heart goes inside it, then the replay's cut reaches BLOOD. RULES 7: the marks are replayed and score, then the night ends
  {
    const g = await duel(t, {});
    await night(g); await P(g, () => { S.lives = 1; S.bal = -34; S.focus = 1; return 1; });
    const n = await put(g, { kit: 'throw', dx: 150, tell: 0.05 });
    await tapShu(g); // v0.37: the shuriken is the button
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.pk && S.pk.ph === 'draw'; }, 60);
    await chestStroke(g, n, 5); await g.frames(2);
    await blowIn(g); // in bullet time the world runs at a fifth: wait for his blow
    await g.until(() => window.__engine.game.scenes.play.state.lives <= 0, 600);
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over; }, 900); await g.frames(10);
    const r = await P(g, () => ({ over: S.over, lives: S.lives, bal: S.bal, blood: geo.power().on.blood, given: geo.power().given, kills: S.kills }));
    t.ok('last heart lost in bullet time, the replay\'s cut reaches BLOOD: the cut scores (-35, BLOOD named), no heart comes back, the night is lost (RULES 7: "then the night ends")', r.over && r.lives === 0 && r.kills === 1 && r.bal === -35 && r.given === 0, JSON.stringify(r));
    t.eq('no console errors (bullet time)', g.errors(), []);
    await g.close();
  }
  // 3: pause while the hearts fly; resume; they land; and pause, then the road's way out is not tested here
  {
    const g = await duel(t, {});
    await night(g); await P(g, () => { S.lives = 1; S.bal = -34; return 1; });
    const n = await put(g, { kit: 'throw', dx: 150, tell: 0.05 }); await chestStroke(g, n); await g.frames(2);
    const a = await P(g, () => ({ lives: S.lives, fly: geo.power().fly }));
    const r = await P(g, () => geo.pauseRect(E)); await g.tap(r.x + r.w / 2, r.y + r.h / 2); await g.frames(3);
    const b = await P(g, () => ({ paused: geo.paused(), lives: S.lives, fly: geo.power().fly }));
    await g.frames(120);
    const b2 = await P(g, () => ({ paused: geo.paused(), lives: S.lives, fly: geo.power().fly }));
    const row = (await P(g, () => geo.pauseRows(E)))[0]; await g.tap(row.x + row.w / 2, row.y + row.h / 2); await g.frames(90);
    const d = await P(g, () => ({ paused: geo.paused(), lives: S.lives, fly: geo.power().fly, given: geo.power().given }));
    t.ok('BLOOD at one heart: three counted at once, two sparks flying', a.lives === 3 && a.fly === 2, JSON.stringify(a));
    t.ok('paused mid-flight: still three, the sparks wait in the air for 2 s of pause', b.paused && b.lives === 3 && b2.fly === 2 && b2.lives === 3, JSON.stringify({ b, b2 }));
    t.ok('resumed: they land, three hearts, nothing in the air, nothing given twice', !d.paused && d.lives === 3 && d.fly === 0 && d.given === 2, JSON.stringify(d));
    t.eq('no console errors (pause)', g.errors(), []);
    await g.close();
  }
  // 4: a night lost after LIGHT then FIRE (both reached by real strokes), then "again": nothing carried over
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const g = await duel(t, { w, h });
    await night(g); await P(g, () => { S.bal = 43; return 1; });
    const s = await put(g, { kit: 'slash', dx: -110 }); const hd = await P(g, () => geo.handW(S.fighters.find((e) => e.id === arg)), s), an = Math.PI / 2 + 0.5;
    const v = await P(g, () => [geo.toScreen(arg.h[0] - Math.cos(arg.a) * 35, arg.h[1] - Math.sin(arg.a) * 35), geo.toScreen(arg.h[0] + Math.cos(arg.a) * 35, arg.h[1] + Math.sin(arg.a) * 35)], { h: hd, a: an });
    await g.stroke(v[0].x, v[0].y, [[0, 0, 0], [4, v[1].x - v[0].x, v[1].y - v[0].y], [7, v[1].x - v[0].x, v[1].y - v[0].y]]); await g.frames(4);
    const late = await put(g, { kit: 'slash', dx: 140 }); await g.frames(30);
    const l1 = await P(g, () => ({ on: geo.power().on, circles: geo.power().circles.length }));
    await P(g, () => { S.bal = -64; return 1; });
    const n = await put(g, { kit: 'throw', dx: 150, tell: 0.05 }); await chestStroke(g, n); await g.frames(4);
    const f1 = await P(g, () => ({ on: geo.power().on, circles: geo.power().circles.length, bal: S.bal }));
    t.ok(`${w}x${h}: LIGHT then FIRE on one night: the circles were there, FIRE takes them away`, l1.on.light && l1.circles === 1 && f1.on.fire && f1.on.light && f1.circles === 0, JSON.stringify({ l1, f1 }));
    await P(g, () => { S.lives = 1; return 1; }); await blowIn(g);
    await g.until(() => { const S = window.__engine.game.scenes.play.state; return S.over && S.dawn && S.dawn.t > S.dawn.readyAt + 0.2; }, 900);
    const lost = await P(g, () => ({ over: S.over, lives: S.lives, lost: !!S.dawn.lost, marks: S.dawn.marks }));
    t.ok(`${w}x${h}: the night is lost at FIRE: no seal, no marks`, lost.over && lost.lives === 0 && lost.lost && lost.marks.length === 0, JSON.stringify(lost));
    await again(g); await g.frames(3); await put(g, { kit: 'slash', dx: 130 }); await g.frames(3);
    const nx = await P(g, () => ({ over: S.over, lives: S.lives, bal: S.bal, on: geo.power().on, circles: geo.power().circles.length, given: geo.power().given }));
    t.eq(`${w}x${h}: "again" after the lost night: three hearts, 0, no power, no circle`, [nx.over, nx.lives, nx.bal, Object.values(nx.on).some(Boolean), nx.circles, nx.given], [false, 3, 0, false, 0, 0]);
    t.eq(`${w}x${h}: no console errors (lost night)`, g.errors(), []);
    await g.close();
  }
}
