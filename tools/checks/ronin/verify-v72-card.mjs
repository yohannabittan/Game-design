// The v72 verifier: ABOUT and the feedback card from the title (v0.44): slips of the thumb, two fingers, "back" and "skip" at every level,
// the message's exact words, a share sheet that is closed, refused, thrown or missing, and the title alive afterwards.
// Set up directly: the save, navigator.share replaced, the seals and the last night's result (through the save, as stored).
import { P, mid, open, SEEN, friends, scene, card, rects, press, about, share, sent, turn, hide } from './_verify-v72-kit.mjs';
const SIZES = [[874, 402], [844, 390], [667, 375]];
const C = (view, level, stars = 0, enjoy = [], spoil = [], again = '') => ({ view, level, stars, enjoy, spoil, again });
const toCard = async (g) => { await about(g); await press(g, 'tell'); };
const stars = async (g, n) => { await press(g, 'star' + n); await g.frames(25); };

export default async function (t) {
  for (const [w, h] of SIZES) { const T = `${w}x${h}`;
    const g = await open(t, { w, h });
    const R = await P(g, () => ({ a: M.aboutRect(E), s: M.soundRect(E), begin: { x: E.w / 2 }, tune: E._tuneTab, exp: E._exportTab, art: E._artTab }));
    const flash = { x: 10, y: h - 52, w: 120, h: 44 }, gap = (a, b) => Math.max(b.x - a.x - a.w, a.x - b.x - b.w, b.y - a.y - a.h, a.y - b.y - b.h);
    t.ok(`${T}: ABOUT is 44 px or more, on the screen, and clear of Sound, Flashes, the engine's tabs and "tap to begin"`, R.a.h >= 44 && R.a.w >= 44 && R.a.x >= 0 && R.a.y + R.a.h <= h && [R.s, flash, R.tune, R.exp, R.art].filter(Boolean).every((q) => gap(R.a, q) >= 8) && R.a.x - (R.begin.x + 65) >= 20, JSON.stringify(R));
    // a finger that slides off ABOUT, a long press on it, a finger just outside
    const [ax, ay] = mid(R.a);
    await g.down(ax, ay); await g.frames(2); await g.move(ax - 80, ay); await g.up(ax - 80, ay); await g.frames(2);
    t.eq(`${T}: a finger that slides off ABOUT opens nothing and begins nothing`, await scene(g), 'menu');
    await g.tap(R.a.x + 2, R.a.y + 2); await g.frames(1); t.eq(`${T}: ABOUT's very corner opens the scroll, not the road`, await scene(g), 'friends');
    // the paper, everywhere but on a thing
    const rr = Object.values(await rects(g)); let left = 0;
    for (let x = 12; x < w; x += 61) for (let y = 8; y < h; y += 53) { if (rr.some((q) => x > q.x - 24 && x < q.x + q.w + 24 && y > q.y - 24 && y < q.y + q.h + 24)) continue; await g.down(x, y); await g.frames(1); await g.up(x, y); if (await scene(g) !== 'friends') left++; }
    t.eq(`${T}: taps all over the scroll's paper do nothing`, [left, await card(g)], [0, C('about', '')]);
    await press(g, 'back'); t.eq(`${T}: back to the title, and that same tap does not begin the game`, await scene(g), 'menu'); await g.frames(5); t.eq(`${T}: still the title a moment later`, await scene(g), 'menu');
    const mut = await g.ev(() => window.__engine.audio.muted); await g.tapRect(R.s); t.ok(`${T}: Sound still works after the scroll`, await g.ev(() => window.__engine.audio.muted) === !mut);
    const imp = await P(g, () => E.save.get('impact', true)); await g.tapRect(flash); t.ok(`${T}: Flashes still works after the scroll`, await P(g, () => E.save.get('impact', true)) === !imp && await scene(g) === 'menu');
    // TELL US, sizes of every level's targets, and none over another
    await toCard(g); t.eq(`${T}: TELL US opens the stars, none lit`, await card(g), C('card', 'stars'));
    const sizes = async (lv) => { const q = Object.entries(await rects(g)).filter(([k]) => k !== 'bye'), bad = []; for (const [k, r] of q) { if (r.w < 44 || r.h < 44) bad.push([k, Math.round(r.w), Math.round(r.h)]); if (r.x < 0 || r.y < 0 || r.x + r.w > w || r.y + r.h > h) bad.push([k, 'off the screen']); } for (const [k, a] of q) for (const [l, b] of q) if (k < l && a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5) bad.push([k, l]); t.eq(`${T} ${lv}: every target 44 px or more, on the screen, none over another`, bad, []); };
    await sizes('stars');
    await press(g, 'star4'); t.eq(`${T}: the fourth star fills four, and the card waits`, await card(g), C('card', 'stars', 4)); await press(g, 'star1'); await g.frames(25);
    t.eq(`${T}: a hurried second star in the wait changes nothing; question 1 with four`, await card(g), C('card', 'q1', 4)); await sizes('q1');
    await press(g, 'star2'); await g.frames(25); t.eq(`${T}: a small star on question 1 changes the stars and stays`, await card(g), C('card', 'q1', 2)); await press(g, 'star4');
    // the fourth pick, two fingers, a slide between chips
    for (const c of [0, 3, 5]) await press(g, 'chip' + c, { dx: 9, dy: -7 }); await press(g, 'chip7', { frames: 90 });
    t.eq(`${T}: question 1: a fourth chip (held long) drops the first chosen`, (await card(g)).enjoy, ['THE POWERS', 'THE STORY', 'HOW IT SOUNDS']);
    const q = await rects(g), [x1, y1] = mid(q.chip1), [x2, y2] = mid(q.chip2);
    await g.down(x1, y1); await g.frames(2); await g.move(x2, y2); await g.up(x2, y2); await g.frames(1);
    t.eq(`${T}: a touch from one chip to another chooses neither`, (await card(g)).enjoy, ['THE POWERS', 'THE STORY', 'HOW IT SOUNDS']);
    await g.down(x1, y1, 3); await g.down(x2, y2, 4); await g.frames(1); await g.up(x1, y1, 3); await g.up(x2, y2, 4); await g.frames(1);
    t.eq(`${T}: two fingers, the first lifted first: the first's chip only`, (await card(g)).enjoy, ['THE STORY', 'HOW IT SOUNDS', 'DISARMING THEM']);
    await g.down(x1, y1, 3); await g.down(x2, y2, 4); await g.frames(1); await g.up(x2, y2, 4); await g.up(x1, y1, 3); await g.frames(1);
    t.eq(`${T}: two fingers, the second lifted first: the first's chip only (taken off again)`, (await card(g)).enjoy, ['THE STORY', 'HOW IT SOUNDS']);
    await press(g, 'next'); await sizes('q2'); for (const c of [0, 4]) await press(g, 'chip' + c); await press(g, 'chip6');
    t.eq(`${T}: NOTHING clears the others`, (await card(g)).spoil, ['NOTHING']); await press(g, 'chip5'); t.eq(`${T}: another clears NOTHING`, (await card(g)).spoil, ['SOMETHING BROKE']);
    await press(g, 'next'); await sizes('q3'); await press(g, 'chip1'); await g.frames(25); await sizes('send');
    t.eq(`${T}: question 3 moves on by itself, every answer held`, await card(g), C('card', 'send', 4, ['THE STORY', 'HOW IT SOUNDS'], ['SOMETHING BROKE'], 'MAYBE'));
    // back at every level, answers kept
    const path = []; for (let i = 0; i < 6; i++) { await press(g, 'back'); const c = await card(g); path.push(c ? c.level || c.view : await scene(g)); if (!c) break; }
    t.eq(`${T}: "back" from SEND IT steps up the card, to the scroll, to the title`, path, ['q3', 'q2', 'q1', 'stars', 'about', 'menu']);
    const k = await friends(g); t.eq(`${T}: the answers are in the save`, [k.stars, k.enjoy, k.spoil, k.again, k.answered], [4, ['THE STORY', 'HOW IT SOUNDS'], ['SOMETHING BROKE'], 'MAYBE', true]);
    await g.frames(12); await g.tap(w / 2, h / 2); await g.frames(3); t.ok(`${T}: then a tap on the title begins as ever`, await scene(g) === 'journey', await scene(g));
    t.eq(`${T}: no console errors`, g.errors(), []); await g.close();
  }
  // the message, for several answers
  const TWO = { ...SEEN, nights: { 1: { best: 5, seals: { earth: 'earth', void: 'light' } }, 4: { best: 6, seals: { fire: 'blood' } } } };
  const res = { entries: [{ t: 1, k: 'result', d: { night: 2, bal: 0, lv: 0, score: 1, kills: 1, disarms: 1, secs: 9 } }, { t: 2, k: 'result', d: { night: 4, bal: -50, lv: -2, score: 9, kills: 17, disarms: 3, secs: 58 } }] };
  for (const [name, data, picks, want] of [
    ['stars alone, nothing ever played', SEEN, { s: 1 }, ['stars: 1 of 5']],
    ['all three answers, seals and a last night', { ...TWO, __ledger: res }, { s: 5, a: [0, 4], b: [2, 3], c: 0 }, ['stars: 5 of 5', 'enjoyed: cutting them down, the boss duel', "spoiled it: i didn't know what to do, my cuts didn't land", 'again: yes', 'seals: night 1 light, night 4 blood', 'last night: 4, blood, 17 fell, 3 sent home, 58 s']],
    ['only the second question', SEEN, { s: 3, b: [6] }, ['stars: 3 of 5', 'spoiled it: nothing']],
    ['chosen, then skipped', SEEN, { s: 2, a: [1], skipA: true, c: 2 }, ['stars: 2 of 5', 'again: no']],
    ['a last night from before the number', { ...SEEN, __ledger: { entries: [{ t: 1, k: 'result', d: { score: 3, kills: 4, chain: 2 } }] } }, { s: 3 }, ['stars: 3 of 5']],
  ]) {
    const g = await open(t, { data }); await share(g); await toCard(g); await stars(g, picks.s);
    if (picks.a || picks.b || picks.c != null) {
      for (const i of picks.a || []) await press(g, 'chip' + i); await press(g, picks.a && !picks.skipA ? 'next' : 'skip');
      for (const i of picks.b || []) await press(g, 'chip' + i); await press(g, picks.b ? 'next' : 'skip');
      if (picks.c != null) { await press(g, 'chip' + picks.c); await g.frames(25); } else await press(g, 'skip');
    }
    await press(g, 'send'); await g.frames(2); const s = await sent(g);
    t.eq(`the message, ${name}`, s.map((q) => q.text.split('\n').slice(1)), [want]);
    t.ok(`the message, ${name}: its first line, called once, text only, inside the lift's own event`, s.length === 1 && /^Ronin (dev|v\d+) \(dev\), 874x402$/.test(s[0].text.split('\n')[0]) && s[0].keys.join() === 'text' && s[0].inUp, JSON.stringify(s));
    t.eq(`${name}: sent, it ends on WE READ EVERY ONE`, (await card(g)).level, 'bye');
    await g.tap(500, 200); await g.frames(2); t.eq(`${name}: and a touch goes back to the scroll`, await card(g).then((c) => c && c.view), 'about'); await g.close();
  }
  // SEND IT part way: what he has given so far, and no more
  { const g = await open(t); await share(g); await toCard(g); await stars(g, 4); await press(g, 'chip1'); await press(g, 'next'); await press(g, 'send'); await g.frames(2); const s = await sent(g);
    t.eq('SEND IT on question 2 sends what question 1 held, and ends on WE READ EVERY ONE', [s.map((q) => q.text.split('\n').slice(1)), (await card(g)).level], [[['stars: 4 of 5', 'enjoyed: disarming them']], 'bye']); await g.close(); }
  // a sheet closed, refused, thrown, missing
  for (const how of ['closed', 'refused', 'throw', 'none']) {
    const g = await open(t); await share(g, how); await toCard(g); await stars(g, 3); await press(g, 'send'); await g.frames(3);
    if (how === 'closed') { t.eq('a closed sheet leaves the card where it was', [await scene(g), await card(g)], ['friends', C('card', 'q1', 3)]); await share(g, 'ok'); await press(g, 'send'); await g.frames(2); t.eq('and SEND IT sends again', [(await sent(g)).length, (await card(g)).level], [2, 'bye']); await g.close(); continue; }
    const S0 = await P(g, () => ({ scene: E.sceneName, text: E.scene.text }));
    t.ok(`share ${how}: the copy panel opens with the message`, S0.scene === '__export' && /^Ronin .*\nstars: 3 of 5$/.test(S0.text), JSON.stringify(S0));
    await g.tap(400, 200); await g.frames(1); await g.tapRect(await P(g, () => E.scene.back)); await g.frames(2);
    t.eq(`share ${how}: Back leaves it for the card as it was`, [await scene(g), await card(g)], ['friends', C('card', 'q1', 3)]);
    await press(g, 'send'); await g.frames(3); await g.tapRect(await P(g, () => E.scene.copyBtn)); await g.frames(2); await g.tapRect(await P(g, () => E.scene.back)); await g.frames(2);
    t.eq(`share ${how}: copied, it ends on WE READ EVERY ONE`, [await scene(g), (await card(g)).level], ['friends', 'bye']);
    t.eq(`share ${how}: no hidden text box left behind`, await g.ev(() => document.querySelectorAll('textarea').length), 0);
    await g.tap(400, 200); await g.frames(1); await press(g, "back"); await g.frames(12); await g.tap(437, 200); await g.frames(3); t.eq(`share ${how}: and the game begins from the title after it all`, await scene(g), 'journey');
    t.eq(`share ${how}: no console errors`, g.errors(), []); await g.close();
  }
  // every screen of the card with a notch's insets (set by hand) and on a browser tab's short page
  for (const [w, h, safe] of [[874, 402, [62, 62, 20]], [844, 390, [47, 47, 21]], [667, 375, [0, 0, 0]], [874, 340, [62, 62, 0]]]) {
    const g = await open(t, { w, h }); await share(g); await P(g, () => { E._safe = { top: 0, left: arg[0], right: arg[1], bottom: arg[2] }; return 1; }, safe); await toCard(g);
    const bad = [], seen = async (lv) => { const q = Object.entries(await rects(g)).filter(([k]) => k !== 'bye');
      for (const [k, r] of q) if (r.w < 44 || r.h < 44 || r.x < safe[0] || r.x + r.w > w - safe[1] || r.y < 0 || r.y + r.h > h - safe[2]) bad.push([lv, k, r]);
      for (const [k, a] of q) for (const [l, b] of q) if (k < l && a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5) bad.push([lv, k, l]); };
    await seen('stars'); await stars(g, 4); await seen('q1'); await press(g, 'next'); await seen('q2'); await press(g, 'next'); await seen('q3'); await press(g, 'skip'); await seen('send');
    t.eq(`${w}x${h}, insets ${safe}: every screen's targets 44 px or more, inside the safe area, none over another`, [bad.slice(0, 4), (await card(g)).level], [[], 'send']); await g.close();
  }
  // turned upright with a chip under the finger; hidden likewise; the home screen
  { const g = await open(t); await toCard(g); await stars(g, 2); await press(g, 'chip2');
    const [x, y] = mid((await rects(g)).chip1); await g.down(x, y); await g.frames(1); await turn(g, 402, 874); await g.up(x, y); await g.frames(1); await g.tap(200, 400); await g.tap(40, 30); await turn(g, 874, 402);
    t.eq('turned upright and back: question 1 as it was, no touch taken', await card(g), C('card', 'q1', 2, ['SLOWING TIME']));
    await g.down(x, y); await g.frames(1); await hide(g, true); await hide(g, false); await g.frames(2); await g.up(x, y); await g.frames(1); t.eq('hidden under a finger: that touch is over', (await card(g)).enjoy, ['SLOWING TIME']);
    await press(g, 'chip1'); t.eq('and the next touch is taken', (await card(g)).enjoy, ['SLOWING TIME', 'DISARMING THEM']); await g.close(); }
}
