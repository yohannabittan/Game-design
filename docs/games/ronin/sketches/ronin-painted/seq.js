const ease = (u) => u * u * (3 - 2 * u);
const TL = [];
const S = (p, m = 1, o = {}) => Object.assign({ p, m, bob: 0 }, o);
function hold(st, n, o = {}) { for (let i = 0; i < n; i++) TL.push(Object.assign({ st: Object.assign({}, st), sp: 1, dark: 0 }, typeof o === 'function' ? o(i, n) : o)); }
function snap(from, to, n, o = {}) { for (let i = 0; i < n; i++) TL.push(Object.assign({ st: Object.assign({}, to), sp: 1, dark: 0, smear: Object.assign({}, from), sa: n === 1 ? 1 : (i === 0 ? 1 : 0.6) }, o)); }
const R1 = S('ready'), R2 = S('ready', -1);
const mark = {};
// 1. standing 2 s
mark.stand = TL.length; hold(R1, 36);
// 2. diagonal cut
mark.diag = TL.length; hold(R1, 6);
snap(R1, S('windup'), 1); hold(S('windup'), 6);
mark.cut1 = TL.length; snap(S('windup'), S('down'), 2, { tr: 1 }); hold(S('down'), 5, { tr: 1 });
snap(S('down'), S('follow'), 1, { tr: 1 }); hold(S('follow'), 8, { tr: 1 });
mark.diagEnd = TL.length; snap(S('follow'), R1, 1); hold(R1, 8);
// 3. rising cut, mirrored
mark.rise = TL.length; snap(R1, R2, 1); hold(R2, 6);
snap(R2, S('up', -1), 1, { tr: 1 }); hold(S('up', -1), 9, { tr: 1 });
snap(S('up', -1), R2, 1); hold(R2, 6);
// 4. bullet time
mark.bullet = TL.length; snap(R2, R1, 1); hold(R1, 4);
snap(R1, S('across'), 1, { tr: 1 }); hold(S('across'), 3, { tr: 1 });
for (let i = 0; i < 48; i++) TL.push({ st: S('across', 1, { glint: 0.5 + 0.4 * Math.sin(i / 6) }), sp: 0.2, dark: ease(Math.min(1, i / 6)) * (i > 41 ? 1 - (i - 41) / 7 : 1), tr: 1, slow: 1 });
snap(S('across'), R1, 1); hold(R1, 6);
// 5. the sheathe
mark.sheathe = TL.length; snap(R1, S('sheathe', 1, { L: 46 }), 1); hold(S('sheathe', 1, { L: 46 }), 8);
for (let i = 0; i < 40; i++) { const u = ease(i / 39); TL.push({ st: S('sheathe', 1, { L: 46 * (1 - u), codeA: 46 * (1 - u) < 7 ? 46 * (1 - u) / 7 : 1 }), sp: 1, dark: 0 }); }
hold(S('sheathe', 1, { L: 0, codeA: 0 }), 40);
TL.forEach((f, i) => { const b = 0.006 * Math.sin(i * 2 * Math.PI / 54); if (f.st.p === 'ready') f.st.bob = b; });
