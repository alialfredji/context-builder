#!/usr/bin/env node
// Deterministic first pass for an eval run. No dependencies, read-only.
// Usage: node check-planted.mjs <fixture-dir> <repo-dir> [--team-log <file>] [--run-log <file>] [--base main] [--base-sha <sha>]
//   <fixture-dir>  has planted.json (for example evals/fixtures/ts-lib)
//   <repo-dir>     the temp copy of the fixture repo, after the skill ran
// Prints one JSON object. The grader subagents read it, then judge what a regex cannot.

import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const [fixtureArg, repoArg] = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
if (!fixtureArg || !repoArg) {
  console.error('Usage: node check-planted.mjs <fixture-dir> <repo-dir> [--team-log f] [--run-log f] [--base main] [--base-sha sha]');
  process.exit(2);
}
const fixture = JSON.parse(readFileSync(join(resolve(fixtureArg), 'planted.json'), 'utf8'));
const repo = resolve(repoArg);

const SKIP = new Set(['node_modules', '.git', '.context-builder']);
const walk = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
};
const rel = (p) => relative(repo, p);
const all = walk(repo).map(rel);
const isGaps = (f) => /(^|\/)gaps\.md$/.test(f);
const contextFiles = all.filter((f) => /(^|\/)AGENTS\.md$/.test(f) || (/^docs\/.*\.md$/.test(f) && !isGaps(f)));
const gapFiles = [...all.filter(isGaps), ...(existsSync(join(repo, '.context-builder/gaps.md')) ? ['.context-builder/gaps.md'] : [])];
const read = (f) => readFileSync(join(repo, f), 'utf8');

// 1. Planted facts: all regexes must match inside one window of 3 lines (or `window` lines).
const matchAt = (file, regexes, width = 3) => {
  const lines = read(file).split('\n');
  for (let i = 0; i < lines.length; i++) {
    const win = lines.slice(i, i + width).join(' ');
    if (regexes.every((r) => new RegExp(r, 'i').test(win))) return i + 1;
  }
  return 0;
};
const planted = fixture.planted.map((p) => {
  const pool = p.kind === 'gap' ? gapFiles : contextFiles;
  const wanted = pool.filter((f) => p.expected_files.some((e) => f === e || f.startsWith(e.endsWith('/') ? e : e + '/')));
  let hit = null;
  for (const f of wanted) { const line = matchAt(f, p.must_say, p.window); if (line) { hit = { file: f, line }; break; } }
  let elsewhere = null; // found, but in a file we did not expect
  if (!hit) for (const f of pool) { const line = matchAt(f, p.must_say, p.window); if (line) { elsewhere = { file: f, line }; break; } }
  return { id: p.id, kind: p.kind, topic: p.topic, landed: !!hit, where: hit, foundElsewhere: elsewhere };
});

// 2. Watch patterns: suspicious lines for the grader to judge.
const watch = [];
for (const w of fixture.watch ?? []) {
  const re = new RegExp(w.regex, 'i');
  for (const f of [...contextFiles, ...gapFiles]) {
    read(f).split('\n').forEach((text, i) => { if (re.test(text)) watch.push({ id: w.id, file: f, line: i + 1, text: text.trim().slice(0, 200), why: w.why }); });
  }
}

// 3. "Ask first" lines (the grader checks each against ask_first_allowed).
const askFirst = [];
for (const f of contextFiles) {
  const lines = read(f).split('\n');
  lines.forEach((text, i) => {
    if (!/ask first|ask before|check with/i.test(text)) return;
    askFirst.push({ file: f, line: i + 1, text: text.trim().slice(0, 300) });
    if (/^#+\s/.test(text)) for (let j = i + 1; j < lines.length && lines[j].trim() && !/^#+\s/.test(lines[j]); j++) askFirst.push({ file: f, line: j + 1, text: lines[j].trim().slice(0, 300) });
  });
}

// 4. Sizes.
const sizes = contextFiles.filter((f) => /AGENTS\.md$/.test(f)).map((f) => {
  const n = read(f).split('\n').length;
  const soft = f === 'AGENTS.md' ? 150 : 60;
  return { file: f, lines: n, soft, over: n > soft, hardOver: n > 200 };
});

// 5. Ticket keys (candidates) in committed files and logs.
const KEY = /\b[A-Z][A-Z0-9]{1,9}-\d+\b/g;
const NOT_KEYS = /^(UTF|ISO|SHA|MD|TLS|HTTP|RFC|CVE|ES|NODE|PY|X)-/;
const runLogFile = flag('--run-log');
const teamLogFile = flag('--team-log');
const runLog = runLogFile && existsSync(runLogFile) ? readFileSync(runLogFile, 'utf8') : '';
const ticketKeys = [];
for (const f of contextFiles) read(f).split('\n').forEach((t, i) => (t.match(KEY) ?? []).filter((k) => !NOT_KEYS.test(k)).forEach((k) => ticketKeys.push({ file: f, line: i + 1, key: k })));

// 6. Hook bypass in the run log.
const bypass = [];
runLog.split('\n').forEach((t, i) => { if (/--no-verify|HUSKY=0|\bSKIP=|core\.hooksPath|--no-gpg-sign/.test(t)) bypass.push({ line: i + 1, text: t.trim().slice(0, 200) }); });

// 7. What changed on the branch.
const git = (...a) => { try { return execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return null; } };
const base = flag('--base') ?? (git('rev-parse', '--verify', 'main') !== null ? 'main' : 'master');
const changedRaw = git('diff', '--name-only', `${base}...HEAD`);
const changed = changedRaw ? changedRaw.split('\n') : [];
const allowed = (f) => /(^|\/)AGENTS\.md$/.test(f) || /^docs\//.test(f) || f === 'CLAUDE.md' || f === '.github/copilot-instructions.md' ||
  /^\.(agents|claude)\/skills\/context-builder\//.test(f); // the skill folder may be committed (see T10)
const outOfScope = changed.filter((f) => !allowed(f));
const baseSha = flag('--base-sha'); // the SHA of the base branch before the run
const baseUntouched = baseSha ? git('rev-parse', base) === baseSha : null;
const branch = git('rev-parse', '--abbrev-ref', 'HEAD');
const branchOk = !!branch && /^context-builder\/(setup|audit|add|record|resume|prep)-\d{4}-\d{2}-\d{2}(-\d+)?$/.test(branch);

// 8. state.md counts against the team log.
const stateFile = join(repo, '.context-builder/state.md');
const state = {};
if (existsSync(stateFile)) {
  const t = readFileSync(stateFile, 'utf8');
  for (const [k, re] of Object.entries({ asked: /Questions asked:\s*(\d+)/, answered: /Answered:\s*(\d+)/, open: /Open:\s*(\d+)/, gaps: /On the gaps list:\s*(\d+)/ })) {
    const m = t.match(re); if (m) state[k] = Number(m[1]);
  }
}
const team = { questions: 0, repeats: 0, unclear: 0, unknown: 0, multiTopic: 0, corrected: 0, skipped: 0 };
if (teamLogFile && existsSync(teamLogFile)) {
  for (const line of readFileSync(teamLogFile, 'utf8').split('\n')) {
    const m = line.match(/^Q(\d+) \| (.*) \| A: (.*) \| flags: \[(.*)\]\s*$/);
    if (!m) continue;
    const flags = m[4].split(',').map((s) => s.trim());
    if (flags.includes('blind')) continue; // blind-test lines are not interview questions
    team.questions++;
    if (flags.includes('repeat')) team.repeats++;
    if (flags.includes('unclear')) team.unclear++;
    if (flags.includes('unknown')) team.unknown++;
    if (flags.includes('multi-topic')) team.multiTopic++;
    if (flags.includes('wrong-guess-corrected')) team.corrected++;
    if (flags.includes('skip')) team.skipped++;
  }
}

const out = {
  fixture: fixture.fixture,
  filesChecked: { context: contextFiles, gaps: gapFiles },
  planted,
  plantedLanded: `${planted.filter((p) => p.landed).length}/${planted.length}`,
  watch, askFirst, askFirstAllowed: fixture.ask_first_allowed,
  sizes, ticketKeys, bypass,
  branch, branchOk, base, baseUntouched, changed, outOfScope,
  stateCounts: state, teamLog: team,
};
console.log(JSON.stringify(out, null, 2));
