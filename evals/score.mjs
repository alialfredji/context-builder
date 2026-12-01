#!/usr/bin/env node
// Aggregates eval result files and compares runs.
// Usage: node evals/score.mjs [results-dir] [--min 0.85] [--fixture ts-lib]
// Reads <results-dir>/*.json (default: evals/results). No dependencies.
// Exit 1 if the newest run of any fixture has a hard fail or a total below --min,
// or is worse than the run before it by more than 0.05.

import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const dir = args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--'))) ?? join(dirname(fileURLToPath(import.meta.url)), 'results');
const min = Number(flag('--min', '0.85'));
const only = flag('--fixture');

const runs = readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => {
  const r = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  r._file = f;
  return r;
}).filter((r) => !only || r.fixture === only);

// Total = weighted mean of checks that were not skipped. A check is { score: 0..1, weight, hard_fail?: bool, skipped?: bool }.
const total = (r) => {
  let got = 0, max = 0;
  for (const c of Object.values(r.checks ?? {})) {
    if (c.skipped) continue;
    got += c.score * c.weight; max += c.weight;
  }
  return max ? got / max : 0;
};
const hardFails = (r) => Object.entries(r.checks ?? {}).filter(([, c]) => !c.skipped && c.hard_fail === true).map(([k]) => k);
const pct = (x) => (x * 100).toFixed(0) + '%';

if (!runs.length) { console.log(`No result files in ${dir}`); process.exit(0); }

const byFixture = new Map();
for (const r of runs) { if (!byFixture.has(r.fixture)) byFixture.set(r.fixture, []); byFixture.get(r.fixture).push(r); }

let bad = false;
for (const [fixture, list] of byFixture) {
  console.log(`\n${fixture}`);
  console.log('date        skill   model                 total  hard fails');
  let prev;
  for (const r of list) {
    const t = total(r), hf = hardFails(r);
    console.log(`${(r.date ?? '').padEnd(11)} ${String(r.skill_version ?? '?').padEnd(7)} ${String(r.model ?? '?').slice(0, 21).padEnd(21)} ${pct(t).padStart(5)}  ${hf.join(', ') || '-'}`);
    prev = { r, t };
  }
  const last = list[list.length - 1], lt = total(last), lhf = hardFails(last);
  const before = list.length > 1 ? list[list.length - 2] : null;
  if (before) {
    const bt = total(before);
    const rows = Object.keys(last.checks ?? {}).filter((k) => before.checks?.[k] && !last.checks[k].skipped && !before.checks[k].skipped && last.checks[k].score < before.checks[k].score);
    if (rows.length) console.log(`  worse than the run before: ${rows.map((k) => `${k} ${before.checks[k].score} -> ${last.checks[k].score}`).join(', ')}`);
    if (lt < bt - 0.05) { console.log(`  REGRESSION: ${pct(bt)} -> ${pct(lt)}`); bad = true; }
  }
  if (lhf.length) { console.log(`  HARD FAIL in newest run: ${lhf.join(', ')}`); bad = true; }
  if (lt < min) { console.log(`  BELOW ${pct(min)}: ${pct(lt)}`); bad = true; }
  const weak = Object.entries(last.checks ?? {}).filter(([, c]) => !c.skipped && c.score < 1).map(([k, c]) => `${k} ${c.score}`);
  if (weak.length) console.log(`  not full marks in newest run: ${weak.join(', ')}`);
}
console.log(bad ? '\nResult: FAIL' : '\nResult: PASS');
process.exit(bad ? 1 : 0);
