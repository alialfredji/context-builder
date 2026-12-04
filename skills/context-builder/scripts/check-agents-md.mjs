#!/usr/bin/env node
// Checks that every path, package script and make target mentioned in AGENTS.md files and the repo glossary exists.
// Usage: node check-agents-md.mjs [repo-root]   (no dependencies, read-only)
// Exit code 1 if anything is missing.

import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(process.argv[2] ?? '.');
const SKIP = new Set(['node_modules', '.git', 'dist', 'build', 'coverage', '.next', '.turbo', 'cdk.out']);
const NAMES = new Set(['AGENTS.md', 'CLAUDE.md', 'copilot-instructions.md']);
// Glossary files: paths in them are checked too, but they have no line limit.
const isGlossary = (name) => /^(glossary|terms)\.md$/i.test(name);
// Folders that hold copies of other people's files, never the repo's own glossary.
const NOT_OURS = new Set(['.context-builder', '.agents', '.claude']);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    let s;
    try { s = statSync(p); } catch { continue; }
    if (s.isDirectory()) walk(p, out);
    else if (NAMES.has(name) || name.endsWith('.instructions.md')) out.push(p);
    else if (isGlossary(name) && !relative(root, p).split(/[\\/]/).some((part) => NOT_OURS.has(part))) out.push(p);
  }
  return out;
}

// Nearest package.json scripts for a file, walking up to the root.
function scriptsFor(dir) {
  const found = new Set();
  let d = dir;
  while (true) {
    const pj = join(d, 'package.json');
    if (existsSync(pj)) {
      try { Object.keys(JSON.parse(readFileSync(pj, 'utf8')).scripts ?? {}).forEach((k) => found.add(k)); } catch {}
    }
    if (d === root || d === dirname(d)) break;
    d = dirname(d);
  }
  // Also scripts in package.json files below this folder: a nested AGENTS.md often
  // names commands of its subpackages (for example `cdk/`: `npm run cdk:synth`).
  const down = (dd, depth) => {
    if (depth > 4) return;
    let entries = [];
    try { entries = readdirSync(dd, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      if (!e.isDirectory() || e.name === 'node_modules' || e.name.startsWith('.')) continue;
      const sub = join(dd, e.name);
      const pj = join(sub, 'package.json');
      if (existsSync(pj)) {
        try { Object.keys(JSON.parse(readFileSync(pj, 'utf8')).scripts ?? {}).forEach((k) => found.add(k)); } catch {}
      }
      down(sub, depth + 1);
    }
  };
  down(dir, 1);
  return found;
}

// Make targets of the Makefiles from this folder up to the root. null = can't tell
// (no Makefile, or an `include` or a pattern rule that may define more targets).
function makeTargetsFor(dir) {
  const found = new Set();
  let any = false;
  let d = dir;
  while (true) {
    for (const n of ['GNUmakefile', 'makefile', 'Makefile']) {
      const mf = join(d, n);
      if (!existsSync(mf)) continue;
      any = true;
      let text = '';
      try { text = readFileSync(mf, 'utf8'); } catch { return null; }
      for (const l of text.split('\n')) {
        if (/^\s*-?include\s/.test(l)) return null;
        const m = l.match(/^([^\s:#=\t][^:#=]*?)\s*::?(?!=)/);
        if (!m) continue;
        for (const name of m[1].trim().split(/\s+/)) {
          if (name.includes('%') || name.includes('$')) return null;
          found.add(name);
        }
      }
    }
    if (d === root || d === dirname(d)) break;
    d = dirname(d);
  }
  return any ? found : null;
}

const BUILTIN = new Set(['install', 'i', 'ci', 'test', 'run', 'exec', 'dlx', 'add', 'remove', 'why', 'outdated', 'update', 'audit', 'publish', 'init', 'link', 'x', 'create', 'start']);
const looksLikePath = (t) =>
  /^[.\w@-][\w@./-]*\/[\w@./*-]*$|^[\w@.-]+\.(md|ts|tsx|js|mjs|cjs|json|ya?ml|sh|py|cs|toml|env\.example)$/.test(t) &&
  !/^https?:|^\w+:\/\/|<|>|\*\*|\$\{|[{}\[\]]/.test(t);

// Every file name in the repo, for bare names like `index.ts`.
const allNames = new Set();
const allPaths = []; // relative to root
(function index(dir) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '.git') continue;
    const p = join(dir, name);
    let s; try { s = statSync(p); } catch { continue; }
    allNames.add(name);
    allPaths.push(relative(root, p));
    // Build output (dist/, build/) exists and may be named in AGENTS.md ("dist/ is build output"), but don't index inside it.
    // Installed skills (they carry their own sample files) and the run scratch folder are not this repo's code.
    const relp = relative(root, p).split(/[\\/]/).join('/');
    const notCode = /(^|\/)\.(claude|agents)\/skills$/.test(relp) || name.startsWith('.context-builder');
    if (s.isDirectory() && !SKIP.has(name) && !notCode) index(p);
  }
})(root);

let problems = 0;
const pending = []; // missing paths, sorted into problems or notes at the end
const miss = (rel, i, line, msg, path, base) => pending.push({ where: `${rel}:${i + 1}`, line, msg, path, base });
let warnings = 0;
const files = walk(root);
for (const file of files) {
  const dir = dirname(file);
  const text = readFileSync(file, 'utf8');
  const rel = relative(root, file);
  const scripts = scriptsFor(dir);
  const targets = makeTargetsFor(dir);
  const lines = text.split('\n');
  if (isGlossary(rel.split('/').pop())) { /* no size limit for the glossary */ }
  else if (lines.length > 200) { console.log(`${rel}: ${lines.length} lines (hard limit 200)`); problems++; }
  else if (/AGENTS\.md$/.test(rel)) {
    const soft = rel === 'AGENTS.md' ? 150 : 60;
    if (lines.length > soft) { console.log(`${rel}: warning, ${lines.length} lines (aim for ${soft} or less)`); warnings++; }
  }

  lines.forEach((line, i) => {
    // Inline code spans and markdown links.
    const spans = [...line.matchAll(/`([^`]+)`/g)].map((m) => m[1].trim());
    const links = [...line.matchAll(/\]\(([^)#\s]+)(#[^)]*)?\)/g)].map((m) => m[1]);
    // Folders named on the same line, for lines like "In `x/`: run `y.sh`".
    const folders = spans.filter((sp) => /\/$/.test(sp) && existsSync(join(dir, sp)));
    for (const raw of [...spans, ...links]) {
      // Script references with an explicit "run": npm run x, pnpm run x, yarn run x, bun run x.
      // "pnpm vitest" or "yarn jest" may call a binary, so they are not checked.
      const sm = raw.match(/^(?:npm|pnpm|yarn|bun) run\s+([\w:.-]+)/);
      if (sm) {
        const s = sm[1];
        if (!BUILTIN.has(s) && scripts.size && !scripts.has(s)) {
          console.log(`${rel}:${i + 1}: script "${s}" not in package.json`); problems++;
        }
        continue;
      }
      // make targets: `make gen`, `make test lint`. Not with -C, -f or VAR=value (another Makefile or unclear).
      const mk = raw.match(/^make((?:\s+[^\s]+)*)$/);
      if (mk) {
        const words = mk[1].trim().split(/\s+/).filter(Boolean);
        if (targets && !words.some((w) => w.startsWith('-') || w.includes('=') || w.includes('<'))) {
          for (const w of words) if (!targets.has(w)) { console.log(`${rel}:${i + 1}: make target "${w}" not in the Makefile`); problems++; }
        }
        continue;
      }
      const t = raw.replace(/:\d+(-\d+)?$/, '').replace(/^\.\//, '');
      if (!looksLikePath(t) || t.includes(' ')) continue;
      if (/^[.\/]+$/.test(t) || t.startsWith('-') || t.includes('...')) continue; // fragments like `-SUMMARY.md`, `x/...`
      if (t.startsWith('@') || t.includes('*') || /^\.[\w-]+\.\w+$/.test(t)) continue; // packages, globs, suffixes like .test.ts
      const base = t.replace(/\/$/, '');
      if (!base.includes('/')) { // bare name: fine if it exists anywhere
        if (!allNames.has(base)) miss(rel, i, line, `file "${t}" not found anywhere`, relative(root, join(dir, base)));
        continue;
      }
      // `org/repo` names and secret names look like paths. Two parts, no extension, and the
      // first part is no folder in this repo: treat it as a name, not a path.
      const parts = base.split('/');
      if (parts.length === 2 && !/\.\w+$/.test(parts[1]) && !allPaths.some((q) => q === parts[0] || q.endsWith('/' + parts[0]))) continue;
      // Relative imports (`../library`) depend on the file they come from: warn, don't fail.
      if (base.startsWith('../') && !existsSync(join(dir, base))) { console.log(`${rel}:${i + 1}: warning, relative path "${t}" (check it by hand)`); warnings++; continue; }
      const candidates = [join(dir, base), join(root, base), join(dirname(dir), base), ...folders.map((f) => join(dir, f, base))];
      // Also fine: the path exists in a sub-project below this file's folder (e.g. frontend/app/src/routes).
      const under = relative(root, dir);
      const nested = !base.startsWith('..') && allPaths.some((q) => (!under || q.startsWith(under + '/')) && q.endsWith('/' + base));
      if (!candidates.some(existsSync) && !nested) miss(rel, i, line, `path "${t}" not found`, relative(root, join(dir, base)), base);
    }
  });
}

// Not counted as problems, only listed: gitignored paths (local files like `cypress.env.json`),
// and lines that say the name is old, wrong or in another repo.
const isIgnored = (() => {
  const all = pending.map((m) => m.path);
  if (!all.length) return new Set();
  const r = spawnSync('git', ['-C', root, 'check-ignore', '--no-index', '--stdin'], { input: all.join('\n'), encoding: 'utf8' });
  return new Set((r.stdout || '').split('\n').filter(Boolean));
})();
const OTHER = /\b(old|stale|renamed|removed|deleted|no longer|used to|wrong|do(es)? not exist|don't exist|gitignored|generated|copy of|other repo|another repo|in the [\w-]+ repo|in `[\w.-]+\/[\w.-]+`)\b/i;
const notes = [];
const ignoreText = allPaths.filter((q) => q.endsWith('.gitignore')).map((q) => { try { return readFileSync(join(root, q), 'utf8'); } catch { return ''; } }).join('\n');
for (const m of pending) {
  const name = m.path.split('/').pop();
  const elsewhere = m.path.includes('/') && allPaths.find((q) => q.endsWith('/' + m.base));
  if (isIgnored.has(m.path) || (name && ignoreText.includes(name)) || existsSync(join(root, m.path + '.example'))) notes.push(`${m.where}: ${m.msg} (gitignored or local file)`);
  else if (OTHER.test(m.line.replace(/`[^`]*`/g, ''))) notes.push(`${m.where}: ${m.msg} (line says it is old, generated or elsewhere)`);
  else if (elsewhere) notes.push(`${m.where}: ${m.msg} (found at ${elsewhere}, check the path)`);
  else { console.log(`${m.where}: ${m.msg}`); problems++; }
}
if (notes.length) console.log(`\nNot counted, check by eye:\n${notes.map((n) => '  ' + n).join('\n')}`);

console.log(`\nChecked ${files.length} context files. ${problems ? problems + ' problem(s).' : 'No problems.'}${warnings ? ' ' + warnings + ' size warning(s).' : ''}`);
process.exit(problems ? 1 : 0);
