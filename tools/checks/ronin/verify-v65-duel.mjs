// Verifier v65, corrected by v0.38 (prd-v0.38 8c): the duel's slowed time now starts only by a tap on the shuriken's button, as in the nights (before: a tap anywhere); since the reworked duel (v0.35) that tap also breaks his guard at once, his phase `open` (RULES 13b). Set up by hand
// (said): the lessons done; the duel entered by setScene('play', { duel: true }); its lessons marked seen and the shuriken filled by geo.duelSet.
export default async function (t) {
  for (const where of ['field', 'shuriken']) {
    const g = await t.boot({ slug: 'ronin', w: 874, h: 402 });
    await g.ev(() => { const E = window.__engine; E.save.set('lessonDone', true); E.setScene('play', { duel: true }); return 1; });
    await g.frames(10);
    await g.ev(() => { const G = window.__engine.game.scenes.play.geo; G.duelSet({ seen: ['parry', 'white', 'plate', 'body', 'tap', 'knifecut', 'sweep', 'thrust', 'feint', 'knife', 'knife2', 'cross', 'leap'], focus: 1 }); return 1; });
    const ok = await g.until(() => { const d = window.__engine.game.scenes.play.geo.duel(); return d && ['idle', 'recover', 'wind'].includes(d.ph) && d.focus >= 1 && !d.word; }, 1200);
    await g.ev(() => { window.__engine.game.scenes.play.geo.duelSet({ focus: 1 }); return 1; });
    const r = where === 'field' ? { x: 600, y: 120 } : await g.ev(() => { const b = window.__engine.game.scenes.play.geo.shu(); return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; });
    await g.tap(r.x, r.y); await g.frames(2);
    const d = await g.ev(() => window.__engine.game.scenes.play.geo.duel());
    if (where === 'field') t.ok(`the duel (v0.38): with the shuriken full, a tap in the field starts nothing (reached a moment for it: ${ok}; focus ${d.focus}, phase ${d.ph})`, d.focus === 1 && d.ph !== 'open' && !d.slow, JSON.stringify({ ph: d.ph, focus: d.focus }));
    else t.ok(`the duel: with the shuriken full, a tap on the shuriken slows time and breaks his guard at once (RULES 13b: focus spent, phase open; reached a moment for it: ${ok}; focus ${d.focus}, phase ${d.ph})`, d.focus === 0 && d.ph === 'open', JSON.stringify({ ph: d.ph, focus: d.focus }));
    await g.close();
  }
}
