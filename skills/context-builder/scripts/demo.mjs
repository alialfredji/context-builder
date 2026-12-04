#!/usr/bin/env node
// Sets up the context-builder demo in a new folder. No dependencies, Node 18+.
//
// Usage:
//   node demo.mjs [target-dir]
//
// Default target: <tmp>/context-builder-demo-<yyyy-mm-dd> (adds -2, -3 if it exists).
// Creates: parcel-tracker/ (sample git repo, local bare origin, skill installed for
// Claude Code and for tools that read .agents/skills), sample-review/ (a rendered
// review page), TEAM-CHEAT-SHEET.md, DEMO.md, reset.sh. Never touches the current repo.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync, appendFileSync, chmodSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const skillDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const assets = join(skillDir, 'assets', 'demo');

const today = new Date().toISOString().slice(0, 10);
let target = process.argv[2] ? resolve(process.argv[2]) : null;
if (!target) {
  const base = join(tmpdir(), `context-builder-demo-${today}`);
  target = base;
  for (let i = 2; existsSync(target); i++) target = `${base}-${i}`;
}
if (existsSync(target) && readdirSync(target).length > 0) {
  console.error(`Stopped: ${target} exists and is not empty. Pick an empty or new folder.`);
  process.exit(1);
}

const git = (cwd, ...args) => execFileSync('git', args, { cwd, stdio: ['ignore', 'pipe', 'pipe'] }).toString().trim();
const id = ['-c', 'user.name=demo', '-c', 'user.email=demo@example.com'];

mkdirSync(target, { recursive: true });
const repo = join(target, 'parcel-tracker');
const origin = join(target, 'origin.git');

// 1. Sample repo with a local origin.
cpSync(join(assets, 'repo'), repo, { recursive: true });
git(repo, 'init', '-q', '-b', 'main');
git(repo, 'add', '-A');
git(repo, ...id, 'commit', '-qm', 'parcel-tracker: sample repo for the context-builder demo');
git(target, 'init', '-q', '--bare', origin);
git(repo, 'remote', 'add', 'origin', origin);
git(repo, 'push', '-q', '-u', 'origin', 'main');

// 2. Install the skill (a copy, without the demo assets) for Claude Code and for .agents/skills tools.
for (const where of ['.claude', '.agents']) {
  const dest = join(repo, where, 'skills', 'context-builder');
  cpSync(skillDir, dest, { recursive: true, filter: (src) => src !== assets && !src.startsWith(assets + '/') });
}
// Not excluded from git: same as a real install, so phase 8 commits the skill folder as usual.

// 3. Sample review page.
const review = join(target, 'sample-review');
mkdirSync(join(review, '.context-builder'), { recursive: true });
cpSync(join(assets, 'findings.json'), join(review, '.context-builder', 'findings.json'));
execFileSync(process.execPath, [join(skillDir, 'scripts', 'render-review.mjs'), review], { stdio: ['ignore', 'pipe', 'pipe'] });

// 4. Guide, cheat sheet, reset script.
cpSync(join(assets, 'DEMO.md'), join(target, 'DEMO.md'));
cpSync(join(assets, 'TEAM-CHEAT-SHEET.md'), join(target, 'TEAM-CHEAT-SHEET.md'));
const reset = join(target, 'reset.sh');
writeFileSync(reset, `#!/bin/sh
# Puts parcel-tracker back to the start: no run, no extra branches, skill still installed.
cd "$(dirname "$0")/parcel-tracker" || exit 1
git checkout -q main && git reset -q --hard && git clean -qfd -e .claude -e .agents
rm -rf .context-builder .context-builder-old-*
for b in $(git branch --format='%(refname:short)' | grep -v '^main$'); do git branch -qD "$b"; done
echo "Reset. Start again in: $(pwd)"
`);
chmodSync(reset, 0o755);

const page = join(review, '.context-builder', 'review.html');
console.log(`Demo ready: ${target}

1. Look at a review page:
   open "${page}"
2. Run a session (you play the team, answers in TEAM-CHEAT-SHEET.md):
   cd "${repo}" && claude
   then type: /context-builder start quick
3. Start over any time:
   "${reset}"

More to try: ${join(target, 'DEMO.md')}`);
