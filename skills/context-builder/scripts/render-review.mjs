#!/usr/bin/env node
// Builds .context-builder/review.html from .context-builder/findings.json.
// Usage: node render-review.mjs [repo-root]   (no dependencies)
// The page runs offline in any browser. Several people can review at once; each downloads their own decisions file.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = resolve(process.argv[2] ?? '.');
const dir = join(root, '.context-builder');
const src = join(dir, 'findings.json');
const tpl = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'review.html');

if (!existsSync(src)) { console.error(`Missing ${src}`); process.exit(1); }
const raw = readFileSync(src, 'utf8');
const doc = JSON.parse(raw);

// Minimal validation, same rules as references/findings.md
const KINDS = new Set(['command', 'broken_command', 'protected_path', 'convention', 'gotcha', 'invariant', 'never_rule', 'ask_first_rule',
  'glossary_term', 'related_repo', 'decision', 'architecture', 'profile_fact', 'doc_source', 'instruction_merge', 'stale_line', 'hotspot', 'question']);
const errs = [];
const ids = new Set();
if (!Array.isArray(doc.findings)) errs.push('findings must be an array');
for (const f of doc.findings ?? []) {
  if (!/^[FQ]\d{3}$/.test(f.id ?? '')) errs.push(`${f.id}: id must look like F001 or Q001`);
  if (ids.has(f.id)) errs.push(`${f.id}: duplicate id`);
  ids.add(f.id);
  if (!KINDS.has(f.kind)) errs.push(`${f.id}: unknown kind "${f.kind}"`);
  if (!f.title) errs.push(`${f.id}: title missing`);
  if (f.kind !== 'question' && !(f.evidence?.length)) errs.push(`${f.id}: evidence missing (no evidence, no finding)`);
  if (f.kind === 'question' && !f.why) errs.push(`${f.id}: question needs "why"`);
}
if (errs.length) { console.error('findings.json invalid:\n' + errs.map((e) => '  - ' + e).join('\n')); process.exit(1); }

const payload = { ...doc, findings_hash: createHash('sha256').update(raw).digest('hex').slice(0, 16) };
const json = JSON.stringify(payload).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, '');
const html = readFileSync(tpl, 'utf8')
  .replace('/*__FINDINGS__*/null', json)
  .replaceAll('{{PROJECT}}', String(doc.project ?? 'project').replace(/[<>&"]/g, ''));
writeFileSync(join(dir, 'review.html'), html);
const q = doc.findings.filter((f) => f.kind === 'question').length;
console.log(`Wrote ${join(dir, 'review.html')}: ${doc.findings.length - q} findings, ${q} questions.`);
