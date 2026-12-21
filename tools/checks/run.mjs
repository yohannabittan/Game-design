#!/usr/bin/env node
// The permanent check suite (docs/process.md, "Guard rails", rule 2): runs every check file in tools/checks/<slug>/, a line per check, then a count.
//   node tools/checks/run.mjs arena               every file, a few at a time
//   node tools/checks/run.mjs arena <name> ...    only those files (strike, yard, ...)
//   node tools/checks/run.mjs arena replays --accept    store the replays' new hashes (a build meant to change play)
//   node tools/checks/run.mjs ronin --set landing [name ...]   the files named in tools/checks/ronin/LANDING.txt (what
//                                                 tools/land.mjs runs at a landing) plus those names; every file when there is no list
//   node tools/checks/run.mjs ronin --set landing --list       name the files it would run, and run nothing
// Exits 1 on any failure. A check file exports `default async function (t)`; see tools/checks/README.md.
import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { boot } from './exact.mjs';
import { closeShared } from '../replay.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const jobsAt = args.indexOf('--jobs');
const JOBS = jobsAt >= 0 ? +args[jobsAt + 1] : 3; // 3, not 4: at 4 the Ronin suite (2,500 checks) fails at random on this machine (2026-12-07)
const setAt = args.indexOf('--set');
const SET = setAt >= 0 ? args[setAt + 1] : '';
const flags = new Set(args.filter((a) => a.startsWith('--')));
const [slug, ...names] = args.filter((a, i) => !a.startsWith('--') && !(jobsAt >= 0 && i === jobsAt + 1) && !(setAt >= 0 && i === setAt + 1));
if (!slug || (setAt >= 0 && !/^[a-z]+$/.test(SET || ''))) { console.error('usage: node tools/checks/run.mjs <slug> [file ...] [--set landing] [--list] [--accept] [--jobs N]'); process.exit(2); }
const dir = join(HERE, slug);
const all = readdirSync(dir).filter((f) => f.endsWith('.mjs') && !f.startsWith('_')).map((f) => f.slice(0, -4)).sort();
// a named set is a plain list beside the checks: LANDING.txt, one file's name a line, # for a comment
const setFile = SET && join(dir, `${SET.toUpperCase()}.txt`);
const setNames = setFile && existsSync(setFile) ? readFileSync(setFile, 'utf8').split('\n').map((l) => l.replace(/#.*/, '').trim().replace(/\.mjs$/, '')).filter(Boolean) : null;
const files = setNames ? [...new Set([...setNames, ...names])] : names.length && !SET ? names : all; // a name with a leading _ is skipped by the suite but runs when named
const which = `${setNames ? `the ${SET} set${files.length > setNames.length ? ` and ${files.length - setNames.length} more` : ''}` : SET ? `every file (no ${SET.toUpperCase()}.txt)` : names.length ? 'the files named' : 'every file'}: `
  + `${files.length} of ${all.length} files, ${all.filter((n) => !files.includes(n)).length} left out`;
for (const n of files) if (!all.includes(n) && !(n.startsWith('_') && existsSync(join(dir, n + '.mjs')))) { console.error(`no check file ${slug}/${n}.mjs${setNames && setNames.includes(n) ? ` (named in ${SET.toUpperCase()}.txt: take the line out, or put the file back)` : ` (have: ${all.join(', ')})`}`); process.exit(2); }

if (flags.has('--list')) { console.log(files.join('\n')); console.log(`\n${slug}: ${which}; nothing was run (--list)`); process.exit(0); }

const show = (v) => { const s = JSON.stringify(v); return s === undefined ? String(v) : s.length > 160 ? s.slice(0, 157) + '...' : s; };

async function runFile(name) {
  const lines = [], games = [];
  let pass = 0, fail = 0, known = 0, live = 0, peak = 0; // peak: the most games (a browser each) this file held open at once
  const say = (ok, what, detail) => { if (ok) pass++; else fail++; lines.push(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${what}${ok || !detail ? '' : `\n       ${detail}`}`); };
  const t = {
    flags,
    // a game on the fake clock; closed, and its console checked for errors, when the file ends
    async boot(o) { const g = await boot({ ...o, share: true }), shut = g.close; live++; peak = Math.max(peak, live); g.close = async () => { if (!g.shut) { g.shut = true; live--; } return shut(); }; games.push(g); return g; },
    ok: (what, cond, detail = '') => say(!!cond, what, detail),
    eq: (what, got, want) => say(isDeepStrictEqual(got, want), what, `expected ${show(want)}, got ${show(got)}`),
    // a predicate on a value, with the value shown when it fails: t.is('x is small', v, (v) => v < 3, 'under 3')
    is: (what, got, pred, want) => say(!!pred(got), what, `expected ${want}, got ${show(got)}`),
    // a bug reported and not yet fixed: listed as KNOWN while it fails (not a failure), and flagged once it passes, to be made a plain t.ok
    known: (what, cond, detail = '') => {
      if (cond) { pass++; lines.push(`ok   ${name}: ${what} (a known bug that now passes: make it t.ok)`); }
      else { known++; lines.push(`KNOWN ${name}: ${what}\n       ${detail}`); }
    },
  };
  const t0 = Date.now();
  try {
    const mod = await import(pathToFileURL(join(dir, `${name}.mjs`)).href);
    await mod.default(t);
  } catch (e) {
    say(false, 'ran to the end', (e && e.stack || String(e)).split('\n').slice(0, 4).join('\n       '));
  }
  for (const g of games) {
    const errs = g.errors();
    say(!errs.length, `no console errors (${g.w}x${g.h})`, errs.slice(0, 3).join(' | '));
    await g.close().catch(() => {});
  }
  return { name, lines, pass, fail, known, peak, s: (Date.now() - t0) / 1000 };
}

const t0 = Date.now(), results = new Array(files.length);
let next = 0;
await Promise.all(Array.from({ length: Math.min(JOBS, files.length) }, async () => {
  while (next < files.length) { const i = next++; results[i] = await runFile(files[i]); }
}));
let pass = 0, fail = 0, known = 0;
for (const r of results) {
  for (const l of r.lines) console.log(l);
  pass += r.pass; fail += r.fail; known += r.known;
}
const secs = ((Date.now() - t0) / 1000).toFixed(0);
console.log(`\n${slug}: ${pass} ok, ${fail} failed${known ? `, ${known} known bugs` : ''}, in ${secs} s (${results.map((r) => `${r.name} ${r.s.toFixed(0)} s`).join(', ')})`);
// a browser is about ten processes: a file that holds many open at once is what runs the machine out of memory
const heavy = results.filter((r) => r.peak > 6).sort((a, b) => b.peak - a.peak);
if (heavy.length) console.log(`games held open at once: ${heavy.map((r) => `${r.name} ${r.peak}`).join(', ')} (close each with g.close() when its part is done)`);
// the slowest files, for the next pruning of a set (seconds are wall time beside the other jobs)
if (results.length > 1) {
  console.log('slowest files:');
  for (const r of [...results].sort((a, b) => b.s - a.s).slice(0, 10)) console.log(`  ${r.s.toFixed(0).padStart(5)} s  ${String(r.pass + r.fail + r.known).padStart(5)} checks  ${r.name}`);
}
console.log(`${slug}: ${which}; ${pass} ok, ${fail} failed${known ? `, ${known} known bugs` : ''}, in ${secs} s`);
await closeShared();
process.exit(fail ? 1 : 0);
