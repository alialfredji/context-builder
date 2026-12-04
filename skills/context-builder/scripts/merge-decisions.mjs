#!/usr/bin/env node
// Merges the review decisions into .context-builder/decisions.json. No dependencies, Node 18+.
// Usage: node merge-decisions.mjs [repo-root] [extra decision files...]
// Reads every .json file in .context-builder/decisions/ (the review page saves there) plus any files given.
// Prints conflicts; never picks a winner.

import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, resolve, relative } from 'node:path';

const [rootArg, ...extra] = process.argv.slice(2);
const root = resolve(rootArg ?? '.');
const dir = join(root, '.context-builder');
const inbox = join(dir, 'decisions');
const files = [
  ...(existsSync(inbox) ? readdirSync(inbox).filter((n) => n.endsWith('.json')).sort().map((n) => join(inbox, n)) : []),
  ...extra.map((f) => resolve(f)),
];
if (!files.length) {
  console.error(`No decision files in ${inbox}.`);
  console.error('Run the page with "render-review.mjs --serve" so Save writes there, or move downloaded files into that folder.');
  process.exit(1);
}

const findings = JSON.parse(readFileSync(join(dir, 'findings.json'), 'utf8')).findings;
const byId = new Map(findings.map((f) => [f.id, f]));
const DECISIONS = new Set(['accept', 'reject', 'correct', 'answer', 'unknown']);
const merged = {}; // id -> [{ reviewer, decision, text, file }]
const hashes = new Set();
let used = 0;
for (const file of files) {
  const name = relative(root, file);
  let d;
  try { d = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { console.warn(`${name}: not valid JSON, skipped (${e.message})`); continue; }
  if (!Array.isArray(d?.decisions)) { console.warn(`${name}: no "decisions" list, skipped`); continue; }
  used++;
  if (d.findings_hash) hashes.add(d.findings_hash);
  // The same reviewer saving twice: the latest file wins for that reviewer.
  for (const x of d.decisions) {
    if (!byId.has(x.id)) { console.warn(`${name}: unknown id ${x.id}, skipped`); continue; }
    if (!DECISIONS.has(x.decision)) { console.warn(`${name}: ${x.id} has unknown decision "${x.decision}", skipped`); continue; }
    const reviewer = String(d.reviewer || 'unknown').trim();
    const list = (merged[x.id] ??= []);
    const at = d.decided_at ?? '';
    const prev = list.findIndex((p) => p.reviewer.toLowerCase() === reviewer.toLowerCase());
    if (prev >= 0) { if (list[prev].at > at) continue; list.splice(prev, 1); }
    list.push({ reviewer, decision: x.decision, ...(x.text ? { text: String(x.text) } : {}), file: name, at });
  }
}
if (!used) { console.error('No usable decision files.'); process.exit(1); }

// Status per item:
//   undecided            open item nobody decided
//   answered_in_session  answered live, nobody changed it on the page (counts as settled)
//   accept | reject | correct | answer | unknown   everyone agrees
//   conflict             people disagree: show both, name who decides
const out = { merged_at: new Date().toISOString(), sources: used, items: [] };
const conflicts = [];
for (const f of findings) {
  const ds = (merged[f.id] ?? []).map(({ at, ...d }) => d);
  const key = (d) => (d.decision === 'answer' || d.decision === 'correct' ? d.decision + ':' + (d.text ?? '').trim().toLowerCase() : d.decision);
  const kinds = new Set(ds.map(key));
  let status = !ds.length ? (f.answered_in_session ? 'answered_in_session' : 'undecided') : kinds.size > 1 ? 'conflict' : ds[0].decision;
  if (status === 'conflict') conflicts.push(f.id);
  const item = { id: f.id, kind: f.kind, title: f.title, status, decisions: ds };
  if (f.answered_in_session) item.answered_in_session = f.answered_in_session;
  out.items.push(item);
}
writeFileSync(join(dir, 'decisions.json'), JSON.stringify(out, null, 2) + '\n');

const live = out.items.filter((i) => i.answered_in_session);
const rest = out.items.filter((i) => !i.answered_in_session);
const count = (list, s) => list.filter((i) => i.status === s).length;
console.log(`Merged ${used} file(s) into ${relative(root, join(dir, 'decisions.json'))}.`);
console.log(`Open items: accept ${count(rest, 'accept')}, fixed ${count(rest, 'correct')}, wrong ${count(rest, 'reject')}, answered ${count(rest, 'answer')}, don't know ${count(rest, 'unknown')}, conflict ${count(rest, 'conflict')}, undecided ${count(rest, 'undecided')}.`);
if (live.length) console.log(`Answered in the session: ${live.length}. Checked as right ${count(live, 'accept')}, fixed on the page ${count(live, 'correct')}, conflict ${count(live, 'conflict')}, not touched ${count(live, 'answered_in_session')} (keep the live answer).`);
console.log(`Conflicts: ${conflicts.length}.`);
const undecided = rest.filter((i) => i.status === 'undecided');
if (undecided.length) {
  console.log(`\nNot done: ${undecided.length} undecided item(s) go back on the list. The done gate waits for them (or for "finish").`);
  for (const i of undecided) console.log(`  - ${i.id}: ${i.title}`);
}
if (hashes.size > 1) console.log('Warning: decisions were made on different versions of findings.json. Check the conflicts by hand.');
for (const id of conflicts) {
  console.log(`\nConflict ${id}: ${byId.get(id).title}`);
  if (byId.get(id).answered_in_session) console.log(`  - live answer: ${[].concat(byId.get(id).answered_in_session.answer).join(' / ')}`);
  for (const d of merged[id]) console.log(`  - ${d.reviewer}: ${d.decision}${d.text ? ': ' + d.text.replace(/\n/g, ' / ') : ''}`);
}
