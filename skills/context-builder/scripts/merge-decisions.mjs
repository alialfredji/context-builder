#!/usr/bin/env node
// Merges decision files downloaded from review.html into .context-builder/decisions.json.
// Usage: node merge-decisions.mjs [repo-root] [extra decision files...]
// Reads .context-builder/decisions/*.json plus any files given. Prints conflicts; never picks a winner.

import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const [rootArg, ...extra] = process.argv.slice(2);
const root = resolve(rootArg ?? '.');
const dir = join(root, '.context-builder');
const inbox = join(dir, 'decisions');
const files = [
  ...(existsSync(inbox) ? readdirSync(inbox).filter((n) => n.endsWith('.json')).map((n) => join(inbox, n)) : []),
  ...extra.map((f) => resolve(f)),
];
if (!files.length) { console.error(`No decision files. Put them in ${inbox} or pass paths.`); process.exit(1); }

const findings = JSON.parse(readFileSync(join(dir, 'findings.json'), 'utf8')).findings;
const byId = new Map(findings.map((f) => [f.id, f]));
const merged = {}; // id -> [{reviewer, decision, text}]
const hashes = new Set();
for (const file of files) {
  const d = JSON.parse(readFileSync(file, 'utf8'));
  hashes.add(d.findings_hash);
  for (const x of d.decisions ?? []) {
    if (!byId.has(x.id)) { console.warn(`${file}: unknown id ${x.id}, skipped`); continue; }
    (merged[x.id] ??= []).push({ reviewer: d.reviewer || 'unknown', decision: x.decision, text: x.text });
  }
}

const out = { merged_at: new Date().toISOString(), sources: files.length, items: [] };
const conflicts = [];
for (const f of findings) {
  const ds = merged[f.id] ?? [];
  const kinds = new Set(ds.map((d) => d.decision === 'answer' ? 'answer:' + (d.text ?? '').trim().toLowerCase() : d.decision));
  const status = !ds.length ? 'undecided' : kinds.size > 1 ? 'conflict' : ds[0].decision;
  if (status === 'conflict') conflicts.push(f.id);
  out.items.push({ id: f.id, kind: f.kind, title: f.title, status, decisions: ds });
}
writeFileSync(join(dir, 'decisions.json'), JSON.stringify(out, null, 2) + '\n');

const count = (s) => out.items.filter((i) => i.status === s).length;
console.log(`Merged ${files.length} file(s): accept ${count('accept')}, fixed ${count('correct')}, wrong ${count('reject')}, answered ${count('answer')}, don't know ${count('unknown')}, conflict ${conflicts.length}, undecided ${count('undecided')}.`);
if (hashes.size > 1) console.log('Warning: decisions were made on different versions of findings.json. Check the conflicts by hand.');
for (const id of conflicts) {
  console.log(`\nConflict ${id}: ${byId.get(id).title}`);
  for (const d of merged[id]) console.log(`  - ${d.reviewer}: ${d.decision}${d.text ? ' : ' + d.text : ''}`);
}
