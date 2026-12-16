// Verifier v65, acceptance 4: a stroke on a thrower's kunai in his fist, at every moment of his life, over whole nights. Each night is played
// from its start; whenever a thrower stands in a moment not yet tried (his state, a wind-up share, in bullet time, in the breath after it), a
// real stroke is put across his kunai near its tip (clear of his hand's disc, coming from the side away from his body), judged at the very
// moment the kunai was read (down and move sent before the next frame), and what it did is recorded. Set up by hand (said): the lessons done;
// the ronin kept from harm (S.inv held at 1) so a night runs to its end; the shuriken filled (S.focus = 1) for the bullet-time samples; the
// level set by S.bal and S.pw.at for LIGHT, FIRE and VOID. OUT=<file> writes the table.
import { open } from './_verify-v65-kit.mjs';
import { writeFileSync } from 'node:fs';

const MODES = [['plain', 1], ['plain', 2], ['plain', 3], ['plain', 4], ['plain', 5], ['light', 2], ['fire', 2], ['void', 4], ['bt', 1], ['bt', 3]];
async function sample(t, mode, night) {
  const g = await open(t, { w: 874, h: 402, night });
  await g.S(() => {
    const L = { light: [S.bal = 300, ['light']], fire: [S.bal = -300, ['blood', 'fire']], void: [S.bal = 300, ['light', 'void']] }[arg];
    if (L) for (const k of L[1]) S.pw.at[k] = 0; else S.bal = 0;
    return 1;
  }, mode);
  const out = [], tried = {};
  for (let f = 0; f < 60 * 72; f += 2) {
    const c = await g.S(() => {
      S.inv = Math.max(S.inv, 1);
      if (S.over || S.dawn) return 'over';
      if ((S.pk && S.pk.ph !== 'draw') || S.rn.exp > 0 || S.down) return null; // bullet time coming in or going out, or the ronin exposed (his strokes are ignored then): wait
      const bt = S.pk && S.pk.ph === 'draw', grace = !S.pk && S.now < (S.graceTo || -1);
      if (arg.mode === 'bt' && !S.pk && !grace) { S.focus = 1; if (S.fighters.some((e) => e.kit === 'throw' && !e.dead && !e.disarmed && !geo.hid(e) && geo.handW(e))) return 'tap'; }
      for (const e of S.fighters) {
        if (e.kit !== 'throw' || e.dead || e.disarmed || e.gone || geo.hid(e)) continue;
        const k = geo.nKunai(e), h = geo.handW(e); if (!k || !h) continue;
        if (bt && !e.peak) continue;
        const sh = e.state === 'tell' && e.wt ? Math.min(4, Math.floor(e.st / e.wt * 5)) : -1;
        const cat = (bt ? 'bt:' : grace ? 'after:' : '') + e.state + (sh >= 0 ? `@${sh * 20}%` : '') + (e.hopping ? '+hop' : '') + (e.x0 != null && e.x0 !== e.x ? '+moving' : '') + (geo.inSwing(e) ? '+swing' : '');
        if ((arg.tried[cat] || 0) >= 2) continue;
        // the tip end, and a point 20 units from the grip along the steel
        const s = k.s, d0 = Math.hypot(s[0] - h[0], s[1] - h[1]), d1 = Math.hypot(s[2] - h[0], s[3] - h[1]), tip = d1 > d0 ? [s[2], s[3]] : [s[0], s[1]];
        const L = Math.hypot(tip[0] - h[0], tip[1] - h[1]); if (L < 19) continue;
        const u = [(tip[0] - h[0]) / L, (tip[1] - h[1]) / L], p = [h[0] + u[0] * Math.min(L - 1, 20.5), h[1] + u[1] * Math.min(L - 1, 20.5)];
        const b = geo.bodySeg(e), m = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; let n = [-u[1], u[0]]; if ((p[0] - m[0]) * n[0] + (p[1] - m[1]) * n[1] < 0) n = [-n[0], -n[1]];
        const A = [p[0] + n[0] * 9, p[1] + n[1] * 9], B = [p[0] - n[0] * 9, p[1] - n[1] * 9];
        return { id: e.id, cat, a: geo.toScreen(A[0], A[1]), b: geo.toScreen(B[0], B[1]), night: arg.night, t: +(S.clock || 0).toFixed(2) };
      }
      return null;
    }, { mode, night, tried });
    if (c === 'over') break;
    if (c === 'tap') { const r = await g.shu(); await g.tap(r.x + r.w / 2, r.y + r.h / 2); continue; }
    if (!c) { await g.frames(2); continue; }
    tried[c.cat] = (tried[c.cat] || 0) + 1;
    const before = await g.S(() => ({ k: S.kills, d: S.disarms, x: S.exposures || 0, sc: S.score }));
    await g.down(c.a.x, c.a.y, 7); await g.move(c.b.x, c.b.y, 7);
    const mid = await g.S(() => { const e = S.fighters.find((f) => f.id === arg); const m = S.pk && S.pk.marks.find((q) => q.e === e); return { dis: !!e.disarmed, dead: !!e.dead, mark: m ? m.k : null, bounced: S.bouncedId === S.strokeId, exp: S.rn.exp, by: S.fighters.filter((f) => f.parry === S.strokeId).map((f) => f.kit + (f.id === e.id ? '(him)' : '')) }; }, c.id);
    await g.frames(1); await g.up(c.b.x, c.b.y, 7); await g.frames(1);
    const after = await g.S(() => ({ k: S.kills, d: S.disarms, x: S.exposures || 0, sc: S.score }));
    out.push({ mode, night, cat: c.cat, t: c.t, ...mid, kills: after.k - before.k, disarms: after.d - before.d, exposed: after.x - before.x });
    // in bullet time: sheathe at once by the button, so the marks resolve
    if (mode === 'bt') { const pk = await g.S(() => S.pk && S.pk.ph); if (pk === 'draw') { const r = await g.shu(); await g.tap(r.x + r.w / 2, r.y + r.h / 2); } }
    await g.frames(1);
  }
  await g.close();
  return out;
}
export default async function (t) {
  const all = [];
  const only = process.env.MODES ? process.env.MODES.split(',') : null;
  for (const [mode, night] of MODES.filter(([m, n]) => !only || only.includes(`${m}${n}`))) {
    const rows = await sample(t, mode, night); all.push(...rows);
    const want = mode === 'fire' ? 'dead' : 'dis';
    const bad = rows.filter((r) => (r.cat.startsWith('bt:') ? r.mark !== 'dis' : mode === 'fire' ? !r.dead : !r.dis) || (r.exposed && r.by.some((k) => k.includes('(him)'))) || r.by.some((k) => k.startsWith('throw')));
    t.ok(`${mode}, night ${night}: every stroke on a kunai in the fist ${mode === 'bt' ? 'marks him disarmed' : mode === 'fire' ? 'fells him' : 'disarms him'}; none bounces or exposes (${rows.length} strokes, ${new Set(rows.map((r) => r.cat)).size} moments)`, rows.length > 0 && bad.length === 0, JSON.stringify(bad.slice(0, 6)));
    void want;
  }
  if (process.env.OUT) writeFileSync(process.env.OUT, JSON.stringify(all, null, 0));
  const cats = {}; for (const r of all) { const k = `${r.mode}|${r.cat}`; const v = cats[k] || (cats[k] = { n: 0, dis: 0, dead: 0, mark: 0, other: 0 }); v.n++; if (r.cat.startsWith('bt:') ? r.mark === 'dis' : r.dis) v.dis++; else if (r.dead) v.dead++; else v.other++; }
  console.log('V65-FIST ' + JSON.stringify(cats));
}
