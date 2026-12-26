// The v72 verifier: the save from version 13 to 14 (v0.44): several kinds, every field kept; answers kept over a reload mid-card; the release
// channel's own key; the home-screen icons and the about scroll run from the home screen. Set up directly: the stored save, the page's channel
// meta tag (rewritten on its way in), navigator.standalone and matchMedia.
import { readFileSync } from 'node:fs';
import { P, open, SEEN, stored, friends, card, rects, press, about, scene, share, sent } from './_verify-v72-kit.mjs';
import { ROOT } from '../arena.mjs';
const EMPTY = { stars: 0, enjoy: [], spoil: [], again: '', offers: 0, refused: 0, answered: false, seen: false };
const SEALS = { void: 'void', light: 'light', wind: 'wind', earth: 'earth', sword: 'sword', blood: 'blood', fire: 'fire' };
const N = (b) => ({ best: b, seals: { void: 'void', earth: 'earth', fire: 'fire' }, marks: { untouched: true, bloodless: true } });
const KINDS = {
  'just after the lesson': { lessonDone: true, last: 1 },
  'every night sealed': { ...SEEN, nights: Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((i) => [i, N(1000 * i)])), wear: { sword: 'e5' }, duels: { spear: 'mercy' }, duelSeen: ['a', 'b'], memGlow: ['crest'], best: 999, last: 7, impact: false, __muted: true, __tune: { 'theatre.cut': 1, 'exposed.katana': 0.45 }, __ledger: { entries: [{ t: 5, k: 'result', d: { night: 7, bal: 80, lv: 3, kills: 0, disarms: 31, secs: 60, score: 1 } }] } },
};
// v0.45, version 15: every field as it was but the crest's and night 4's flags, gone, and the glow owed for the crest
const GONE = ['crestSeen', 'dawn4Seen'], lost = (a, b) => [...Object.keys(a).filter((k) => !GONE.includes(k) && k !== 'memGlow' && JSON.stringify(b[k]) !== JSON.stringify(a[k])), ...GONE.filter((k) => k in b), ...(b.memGlow.length ? ['memGlow'] : [])];
export default async function (t) {
  for (const [name, data] of Object.entries(KINDS)) {
    const g = await open(t, { data }); const s = await stored(g), bad = lost(data, s.data);
    t.eq(`version 13, ${name}: version 15, every field as it was but what v0.45 took out, the empty answers`, [s.__v, bad, s.data.friends], [15, [], EMPTY]);
    await g.close();
  }
  // answers given, the page gone mid-question, and what is left
  { let g = await open(t); await about(g); await press(g, 'tell'); await press(g, 'star5'); await g.frames(25); await press(g, 'chip1'); await press(g, 'chip4');
    const raw = await stored(g); await g.close(); g = await open(t, { raw }); const k = await friends(g);
    t.eq('a reload mid-question: the stars and the two chips are in the save', [k.stars, k.enjoy, k.answered], [5, ['DISARMING THEM', 'THE BOSS DUEL'], true]);
    await about(g); await press(g, 'tell'); const c = await card(g); t.eq('reopened after a reload: the card shows what the save holds', [c.stars, c.enjoy], [5, ['DISARMING THEM', 'THE BOSS DUEL']]); await press(g, 'star3'); await g.frames(25); const k2 = await friends(g); t.eq('a new star keeps the other answers', [k2.stars, k2.enjoy], [3, ['DISARMING THEM', 'THE BOSS DUEL']]); await g.close(); }
  // a damaged or odd friends entry
  for (const odd of [null, 5, 'x', [], { stars: 'two', enjoy: 'x', again: 3 }]) { const g = await open(t, { v: 14, data: { ...SEEN, friends: odd } }); await about(g); await press(g, 'tell'); await press(g, 'star2'); await g.frames(25); t.eq(`an odd friends entry (${JSON.stringify(odd)}): the card works`, [(await card(g)).level, (await friends(g)).stars, g.errors().length], ['q1', 2, 0]); await g.close(); }
  // the release channel's own key
  { const g = await open(t); await g.page.route('**/games/ronin/', async (r) => { const q = await r.fetch(); r.fulfill({ response: q, body: (await q.text()).replace('</title>', '</title><meta name="channel" content="release"><meta name="release-version" content="2026.12.22">') }); });
    const rel = { __v: 13, data: KINDS['every night sealed'] }; await g.ev((r) => localStorage.setItem('game:ronin.release', JSON.stringify(r)), rel);
    await g.page.reload({ waitUntil: 'load' }); await g.page.waitForFunction(() => !!window.__engine); await g.until(() => window.__engine.game.scenes.play.geo.menuReady(window.__engine), 600);
    const s = await g.ev(() => { window.__engine.save.flush(); return [window.__engine.channel, JSON.parse(localStorage.getItem('game:ronin.release'))]; });
    const bad = lost(rel.data, s[1].data);
    t.eq('the release channel\'s version-13 save: version 15 under its own key, every field as it was', [s[0], s[1].__v, bad, s[1].data.friends], ['release', 15, [], EMPTY]);
    await share(g); await about(g); await press(g, 'tell'); await press(g, 'star4'); await g.frames(25); await press(g, 'send'); await g.frames(2); const m = await sent(g);
    t.eq('its message names the release', m[0] && m[0].text.split('\n').slice(0, 2), ['Ronin 2026.12.22 (release), 874x402', 'stars: 4 of 5']); if (process.env.OUT) await g.page.screenshot({ path: `${process.env.OUT}/release.png` }); await g.close(); }
  // from the home screen
  for (const how of ['standalone', 'mode', 'tab']) for (const [w, h] of [[874, 402], [667, 375]]) { const g = await open(t, { w, h });
    await g.ev((how) => { if (how === 'standalone') Object.defineProperty(navigator, 'standalone', { configurable: true, value: true }); if (how === 'mode') { const m = window.matchMedia.bind(window); window.matchMedia = (q) => (/standalone/.test(q) ? { matches: true } : m(q)); }
      window.__words = []; for (const C of [CanvasRenderingContext2D]) { const f = C.prototype.fillText; C.prototype.fillText = function (s, ...a) { window.__words.push(String(s)); return f.call(this, s, ...a); }; } }, how);
    await about(g); const said = await g.ev(() => window.__words.join('|')); t.ok(`${how} ${w}x${h}: KEEP IT ON YOUR PHONE is ${how === 'tab' ? '' : 'not '}drawn, the first lines are`, /KEEP IT ON YOUR PHONE/.test(said) === (how === 'tab') && /TAP SHARE/.test(said) === (how === 'tab') && /RONIN IS STILL/.test(said), said.slice(0, 300));
    if (process.env.OUT) await g.page.screenshot({ path: `${process.env.OUT}/about-${how}-${w}.png` }); await press(g, 'tell'); t.eq(`${how} ${w}x${h}: TELL US opens the stars`, (await card(g)).level, 'stars'); await g.close(); }
  // the icons
  { const dir = `${ROOT}/games/ronin/`, html = readFileSync(dir + 'index.html', 'utf8'), man = JSON.parse(readFileSync(dir + 'manifest.webmanifest', 'utf8'));
    for (const n of [180, 192, 512]) { const b = readFileSync(`${dir}icons/icon-${n}.png`); t.eq(`icon-${n}.png is ${n} by ${n}`, [b.readUInt32BE(16), b.readUInt32BE(20)], [n, n]); }
    t.ok('index.html and the manifest point at them', /apple-touch-icon" href="icons\/icon-180\.png"/.test(html) && man.icons.map((i) => i.src).join() === 'icons/icon-192.png,icons/icon-512.png' && man.display === 'standalone'); }
}
