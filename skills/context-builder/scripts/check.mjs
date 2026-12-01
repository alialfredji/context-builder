#!/usr/bin/env node
// Machine checks for /context-builder check. Read-only: it writes nothing and changes nothing.
// Usage: node check.mjs [--repo <path>] [--json] [related ...]
//   related: owner/repo (checked with gh) or a local folder (checked with git).
// Exit code 1 if any check fails. Node built-ins only.

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { homedir, platform } from 'node:os';
import { join, resolve, isAbsolute } from 'node:path';

const argv = process.argv.slice(2);
let repo = '.';
let asJson = false;
const related = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--repo') repo = argv[++i];
  else if (argv[i] === '--json') asJson = true;
  else related.push(argv[i]);
}
repo = resolve(repo);
const isLocal = (x) => /^[.~/]/.test(x) || isAbsolute(x) || existsSync(resolve(repo, x));
const isGhName = (x) => !isLocal(x) && /^[\w-][\w.-]*\/[\w.-]+$/.test(x);

const WIN = platform() === 'win32';
const HOME = homedir();
const rows = [];
const add = (check, status, detail, fix = '') => rows.push({ check, status, detail, fix });

function run(cmd, args, { cwd = repo, timeout = 20000 } = {}) {
  const r = spawnSync(cmd, args, {
    cwd, timeout, encoding: 'utf8', shell: WIN,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GH_PROMPT_DISABLED: '1', NO_COLOR: '1' },
  });
  const missing = r.error?.code === 'ENOENT';
  const timedOut = r.error?.code === 'ETIMEDOUT' || r.signal === 'SIGTERM';
  return { ok: r.status === 0, out: (r.stdout ?? '').trim(), err: (r.stderr ?? '').trim(), missing, timedOut };
}
const firstLine = (s) => s.split('\n').find((l) => l.trim()) ?? '';
const read = (p) => { try { return readFileSync(p, 'utf8'); } catch { return null; } };

// JSON with comments (VS Code settings). Strip comments outside strings, then trailing commas.
function parseJsonc(text) {
  let out = '', inStr = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i], n = text[i + 1];
    if (inStr) { out += c; if (c === '\\') { out += n ?? ''; i++; } else if (c === '"') inStr = false; continue; }
    if (c === '"') { inStr = true; out += c; continue; }
    if (c === '/' && n === '/') { while (i < text.length && text[i] !== '\n') i++; out += '\n'; continue; }
    if (c === '/' && n === '*') { i += 2; while (i < text.length && !(text[i] === '*' && text[i + 1] === '/')) i++; i++; continue; }
    out += c;
  }
  try { return JSON.parse(out.replace(/,(\s*[}\]])/g, '$1')); } catch { return null; }
}

// 1. Node
{
  const major = Number(process.versions.node.split('.')[0]);
  if (major >= 18) add('Node', 'PASS', `v${process.versions.node}`);
  else add('Node', 'FAIL', `v${process.versions.node}, needs 18 or newer`, 'Install Node 18 or newer (nodejs.org, or your version manager), then run this again.');
}

// 2. Git
const inRepo = run('git', ['rev-parse', '--show-toplevel']);
if (inRepo.missing) add('Git', 'FAIL', 'git not found', 'Install git: https://git-scm.com/downloads');
else if (!inRepo.ok) add('Git', 'FAIL', `${repo} is not a git repo`, 'Open the repo you want to work on and run this from its root.');
else {
  const SKILL_PATHS = ['.agents/skills/context-builder/', '.claude/skills/context-builder', 'skills-lock.json', 'docs/context-builder/prep.md'];
  const changed = run('git', ['status', '--porcelain', '--untracked-files=no']).out.split('\n').filter(Boolean)
    .filter((l) => !SKILL_PATHS.some((p) => l.slice(3).startsWith(p)));
  const branch = run('git', ['rev-parse', '--abbrev-ref', 'HEAD']).out;
  let base = run('git', ['symbolic-ref', '--short', 'refs/remotes/origin/HEAD']).out.replace(/^origin\//, '');
  if (!base) base = ['main', 'master'].find((b) => run('git', ['show-ref', '--verify', '--quiet', `refs/heads/${b}`]).ok) ?? '';
  if (changed.length) add('Git: clean', 'WARN', `${changed.length} changed tracked file(s)`, 'Commit or stash them before the session:\n  git stash push -m before-context-builder');
  else add('Git: clean', 'PASS', 'no changed tracked files');
  add('Git: branches', base ? 'PASS' : 'WARN', `current ${branch}, default ${base || 'unknown'}`, base ? '' : 'No main or master found. Decide which branch the run starts from.');
  const remote = run('git', ['ls-remote', '--heads', 'origin'], { timeout: 20000 });
  if (remote.ok) add('Git: remote', 'PASS', 'origin reachable');
  else add('Git: remote', 'FAIL', remote.timedOut ? 'origin timed out' : firstLine(remote.err) || 'origin not reachable', 'Check VPN and git credentials, then: git fetch origin');
}

// 3. GitHub CLI and repo access
const gh = run('gh', ['--version']);
if (gh.missing) add('gh CLI', 'WARN', 'not installed (needed for PRs and related repos)', WIN ? 'winget install GitHub.cli\n  gh auth login' : 'brew install gh\n  gh auth login');
else {
  const auth = run('gh', ['auth', 'status']);
  if (auth.ok) add('gh auth', 'PASS', firstLine(auth.out || auth.err).slice(0, 80) || 'logged in');
  else add('gh auth', 'FAIL', firstLine(auth.err) || 'not logged in', 'gh auth login');
  const ghRepo = (name) => {
    const r = run('gh', name ? ['repo', 'view', name, '--json', 'nameWithOwner,defaultBranchRef'] : ['repo', 'view', '--json', 'nameWithOwner,defaultBranchRef']);
    const label = name ? `Repo ${name}` : 'Repo (this one)';
    if (r.ok) {
      const j = JSON.parse(r.out);
      add(label, 'PASS', `${j.nameWithOwner}, default ${j.defaultBranchRef?.name ?? '?'}`);
    } else if (/SAML|SSO/i.test(r.err)) add(label, 'FAIL', 'token not authorised for the org (SSO)', 'gh auth refresh -h github.com -s repo\n  Then approve the org in the browser.');
    else add(label, 'FAIL', firstLine(r.err) || 'no access', 'Ask for read access to this repo, or check the name.');
  };
  if (inRepo.ok) ghRepo('');
  for (const r of related.filter(isGhName)) ghRepo(r);
}
for (const x of related.filter((r) => !isLocal(r) && !isGhName(r))) add(`Related ${x}`, 'WARN', 'not an owner/repo name or a folder', 'Give owner/repo (for example my-org/my-repo) or a folder path.');
for (const p of related.filter(isLocal)) {
  const dir = resolve(repo, p.replace(/^~/, HOME));
  if (!existsSync(dir)) add(`Folder ${p}`, 'FAIL', 'not found', `Clone it next to this repo, or give the right path.`);
  else if (!run('git', ['rev-parse', '--git-dir'], { cwd: dir }).ok) add(`Folder ${p}`, 'WARN', 'exists, not a git repo');
  else add(`Folder ${p}`, 'PASS', 'git repo found');
}

// 4. Agent tools (versions only)
for (const [name, cmd] of [['Copilot CLI', 'copilot'], ['Claude Code', 'claude'], ['VS Code', 'code']]) {
  const r = run(cmd, ['--version'], { timeout: 15000 });
  if (r.missing || (!r.ok && !r.out)) add(name, 'INFO', 'not found');
  else add(name, 'INFO', firstLine(r.out));
}

// 5. VS Code settings for AGENTS.md
const codeUserDirs = ['Code', 'Code - Insiders'].map((app) =>
  platform() === 'darwin' ? join(HOME, 'Library', 'Application Support', app, 'User')
    : WIN ? join(process.env.APPDATA ?? join(HOME, 'AppData', 'Roaming'), app, 'User')
      : join(HOME, '.config', app, 'User'));
{
  const sources = [...codeUserDirs.map((d) => join(d, 'settings.json')), join(repo, '.vscode', 'settings.json')]
    .map((p) => ({ p, j: read(p) && parseJsonc(read(p)) })).filter((s) => s.j);
  const val = (key, dflt) => { let v = dflt; for (const s of sources) if (key in s.j) v = s.j[key]; return v; };
  const root = val('chat.useAgentsMdFile', true);
  const nested = val('chat.useNestedAgentsMdFiles', false);
  if (!sources.length) add('VS Code settings', 'INFO', 'no settings file found');
  else if (root && nested) add('VS Code settings', 'PASS', 'chat.useAgentsMdFile and chat.useNestedAgentsMdFiles on');
  else add('VS Code settings', 'WARN', `chat.useAgentsMdFile ${root}, chat.useNestedAgentsMdFiles ${nested}. Only the Local harness needs these; the Copilot harness loads nested AGENTS.md by itself`,
    'If you use the Local harness, add to VS Code settings.json:\n  "chat.useAgentsMdFile": true,\n  "chat.useNestedAgentsMdFiles": true');
}

// 6. Atlassian MCP configuration (the agent checks that the tools are loaded)
{
  const files = [
    join(repo, '.mcp.json'), join(repo, '.github', 'mcp.json'), join(repo, '.vscode', 'mcp.json'),
    join(HOME, '.copilot', 'mcp-config.json'), join(HOME, '.claude.json'),
    ...codeUserDirs.flatMap((d) => [join(d, 'mcp.json'), join(d, 'settings.json')]),
  ];
  const found = [];
  let stale = false;
  for (const f of files) {
    const t = read(f);
    if (t && /mcp\.atlassian\.com|"atlassian"/i.test(t)) { found.push(f.replace(HOME, '~')); if (/mcp\.atlassian\.com\/v1\/sse/.test(t)) stale = true; }
  }
  const findDir = (dir, depth) => {
    if (depth < 0 || !existsSync(dir)) return null;
    for (const n of readdirSync(dir)) {
      const p = join(dir, n);
      let s; try { s = statSync(p); } catch { continue; }
      if (!s.isDirectory()) continue;
      if (/atlassian/i.test(n)) return p;
      const hit = findDir(p, depth - 1);
      if (hit) return hit;
    }
    return null;
  };
  for (const d of [join(HOME, '.claude', 'plugins'), join(HOME, '.copilot', 'installed-plugins')]) {
    const hit = findDir(d, 3);
    if (hit) found.push(`plugin: ${hit.replace(HOME, '~')}`);
  }
  if (stale) add('Atlassian MCP config', 'FAIL', 'uses the old /v1/sse URL, which stopped working', 'Change the URL to https://mcp.atlassian.com/v2/mcp and restart the tool.');
  else if (found.length) add('Atlassian MCP config', 'PASS', `found in ${found.slice(0, 3).join(', ')}`);
  else add('Atlassian MCP config', 'WARN', 'not found in the known config files (an extension may still provide it; the agent checks the loaded tools)', 'Only if you use Jira or Confluence. See references/preflight.md, "Atlassian", for the install line per tool.');
}

// 7. Skill folder and working folders
if (inRepo.ok) {
  const skill = join(repo, '.agents', 'skills', 'context-builder');
  const skillMd = read(join(skill, 'SKILL.md'));
  if (!skillMd) add('Skill folder', 'WARN', '.agents/skills/context-builder/ not found', 'npx skills add alialfredji/context-builder');
  else {
    const ver = skillMd.match(/version:\s*"?([\d.]+)/)?.[1] ?? '?';
    const tracked = run('git', ['ls-files', '--error-unmatch', '.agents/skills/context-builder/SKILL.md']).ok;
    add('Skill folder', tracked ? 'PASS' : 'INFO', `v${ver}, ${tracked ? 'committed' : 'not committed yet (the run commits it in its PR)'}`);
    const KNOWN = new Set(['SKILL.md', 'references', 'assets', 'scripts', 'evals', 'README.md', 'LICENSE']);
    const extra = readdirSync(skill).filter((n) => !KNOWN.has(n) && !n.startsWith('.'));
    if (extra.length) add('Skill folder: extra files', 'WARN', extra.join(', '), 'Run files do not belong in the skill folder. Move them to .context-builder/ or delete them.');
  }
  const scratchTracked = run('git', ['ls-files', '.context-builder']).out;
  const ignored = run('git', ['check-ignore', '-q', '.context-builder/state.md']).ok;
  if (scratchTracked) add('.context-builder/', 'WARN', 'committed in git', 'It is scratch space. Remove it from git in a normal PR:\n  git rm -r --cached .context-builder');
  else if (ignored) add('.context-builder/', 'PASS', 'ignored by git');
  else add('.context-builder/', 'INFO', 'not ignored yet (the run adds it to .git/info/exclude)');
  const home = join(repo, 'docs', 'context-builder');
  if (existsSync(home)) {
    const sessions = existsSync(join(home, 'sessions')) ? readdirSync(join(home, 'sessions')).filter((n) => n.endsWith('.md')).sort() : [];
    const gaps = (read(join(home, 'gaps.md')) ?? '').split('\n').filter((l) => /^\|/.test(l) && !/^\|\s*-/.test(l)).length;
    add('docs/context-builder/', 'INFO', `last session ${sessions.at(-1)?.replace('.md', '') ?? 'none'}, ${Math.max(gaps - 1, 0)} open gap(s), prep.md ${existsSync(join(home, 'prep.md')) ? 'yes' : 'no'}`);
  } else add('docs/context-builder/', 'INFO', 'not there yet (first run)');
}

// Output
if (asJson) console.log(JSON.stringify(rows, null, 2));
else {
  const esc = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
  console.log('| Check | Status | Detail |\n|---|---|---|');
  for (const r of rows) console.log(`| ${esc(r.check)} | ${r.status} | ${esc(r.detail)} |`);
  const fixes = rows.filter((r) => r.fix && r.status !== 'PASS' && r.status !== 'INFO');
  if (fixes.length) {
    console.log('\nFixes:');
    fixes.forEach((r, i) => console.log(`\n${i + 1}. ${r.check}\n  ${r.fix}`));
  }
}
process.exitCode = rows.some((r) => r.status === 'FAIL') ? 1 : 0;
