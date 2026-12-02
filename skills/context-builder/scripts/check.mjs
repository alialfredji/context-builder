#!/usr/bin/env node
// Machine checks for /context-builder check. Read-only: it writes nothing and changes nothing.
// Usage: node check.mjs [--tool claude-code|copilot-cli|vscode] [--os mac|windows|linux] [--repo <path>] [--json] [related ...]
//   --tool: the AI coding tool the user runs. Fixes are written for it. Guessed from the environment if not given.
//   --os: the user's computer. Defaults to this machine (the flag is for testing).
//   related: owner/repo (checked with gh) or a local folder (checked with git).
// Prints rows sorted by how much attention they need (fix first, should fix, info, OK), then numbered fixes.
// Exit code 1 if any check fails. Node built-ins only.

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { homedir, platform } from 'node:os';
import { join, resolve, isAbsolute } from 'node:path';

const argv = process.argv.slice(2);
let repo = '.';
let asJson = false;
let toolArg = '';
let osArg = '';
const related = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--repo') repo = argv[++i];
  else if (argv[i] === '--json') asJson = true;
  else if (argv[i] === '--tool') toolArg = (argv[++i] ?? '').toLowerCase();
  else if (argv[i] === '--os') osArg = (argv[++i] ?? '').toLowerCase();
  else related.push(argv[i]);
}
repo = resolve(repo);
const isLocal = (x) => /^[.~/]/.test(x) || isAbsolute(x) || existsSync(resolve(repo, x));
const isGhName = (x) => !isLocal(x) && /^[\w-][\w.-]*\/[\w.-]+$/.test(x);

const WIN = platform() === 'win32';
const HOME = homedir();
const rows = [];
const add = (check, status, detail, fix = '') => rows.push({ check, status, detail, fix });

// The user's computer and AI coding tool decide which install lines we show.
const OS_ALIAS = { mac: 'mac', macos: 'mac', darwin: 'mac', windows: 'windows', win: 'windows', win32: 'windows', linux: 'linux' };
const OS = OS_ALIAS[osArg] ?? (platform() === 'darwin' ? 'mac' : platform() === 'win32' ? 'windows' : 'linux');
const OS_LABEL = { mac: 'macOS', windows: 'Windows', linux: 'Linux' }[OS];
const TOOL_ALIAS = { 'claude-code': 'claude-code', claude: 'claude-code', 'copilot-cli': 'copilot-cli', copilot: 'copilot-cli', vscode: 'vscode', 'vs-code': 'vscode', code: 'vscode' };
const envTool = () => {
  const e = process.env;
  if (e.COPILOT_CLI === '1') return 'copilot-cli'; // first: Copilot CLI can run inside a Claude Code terminal
  if (e.CLAUDECODE === '1') return 'claude-code';
  if (e.TERM_PROGRAM === 'vscode' || e.VSCODE_PID) return 'vscode';
  return 'unknown';
};
const TOOL = TOOL_ALIAS[toolArg] ?? envTool();
const TOOLS = { 'claude-code': 'Claude Code', 'copilot-cli': 'Copilot CLI', vscode: 'VS Code' };
const TOOL_LABEL = TOOLS[TOOL] ?? 'unknown tool';
const toolSource = TOOL_ALIAS[toolArg] ? 'given' : TOOL === 'unknown' ? 'not detected, pass --tool' : 'detected';
const KEY = OS === 'mac' ? 'Cmd' : 'Ctrl';

// Install lines per computer.
const INSTALL = {
  node: { mac: 'brew install node', windows: 'winget install OpenJS.NodeJS.LTS', linux: 'sudo apt install nodejs npm\n   (or nvm: https://github.com/nvm-sh/nvm)' },
  git: { mac: 'xcode-select --install\n   (or: brew install git)', windows: 'winget install Git.Git', linux: 'sudo apt install git' },
  gh: { mac: 'brew install gh', windows: 'winget install GitHub.cli', linux: 'sudo apt install gh\n   (other distros: https://github.com/cli/cli#installation)' },
};
const TOOL_INSTALL = {
  'claude-code': { mac: 'curl -fsSL https://claude.ai/install.sh | bash', linux: 'curl -fsSL https://claude.ai/install.sh | bash', windows: 'In PowerShell: irm https://claude.ai/install.ps1 | iex' },
  'copilot-cli': { mac: 'npm install -g @github/copilot', linux: 'npm install -g @github/copilot', windows: 'npm install -g @github/copilot' },
  vscode: {
    mac: `In VS Code: ${KEY}+Shift+P > "Shell Command: Install 'code' command in PATH"`,
    windows: 'Reinstall VS Code with "Add to PATH" ticked: winget install Microsoft.VisualStudioCode',
    linux: 'Install VS Code from https://code.visualstudio.com/download',
  },
};

// Atlassian MCP: how each tool adds the server.
const MCP_URL = 'https://mcp.atlassian.com/v2/mcp';
const ATLASSIAN_ADMIN = 'If sign-in is blocked or your site is missing: ask the Atlassian org admin to allow this tool (Administration > Connectors > Atlassian MCP server).';
const COPILOT_MCP_FILE = OS === 'windows' ? '%USERPROFILE%\\.copilot\\mcp-config.json' : '~/.copilot/mcp-config.json';
const atlassianFix = (tool) => ({
  'claude-code': `Claude Code. Run in a terminal:\n   claude mcp add --transport http --scope user atlassian ${MCP_URL}\n   Then in Claude Code: /mcp, pick atlassian, sign in in the browser.`,
  'copilot-cli': `Copilot CLI. In the session: /mcp add (name atlassian, type HTTP, URL ${MCP_URL}).\n   Or add this to ${COPILOT_MCP_FILE} and restart copilot:\n   {"mcpServers": {"atlassian": {"type": "http", "url": "${MCP_URL}", "tools": ["*"]}}}\n   Sign in in the browser when it asks.`,
  vscode: `VS Code. Extensions view (${KEY}+Shift+X), search @mcp Atlassian, Install.\n   Or add this to .vscode/mcp.json in the repo:\n   {"servers": {"atlassian": {"type": "http", "url": "${MCP_URL}"}}}\n   Then ${KEY}+Shift+P > "MCP: List Servers", start atlassian, sign in in the browser.`,
}[tool]);

// Order inside a status group: what blocks more comes first.
const WEIGHT = [['Node', 10], ['Git', 20], ['gh', 30], ['Repo', 35], ['Related', 40], ['Folder', 40],
  ['VS Code settings', 70], ['Claude Code', 50], ['Copilot CLI', 50], ['VS Code', 50], ['Atlassian', 60],
  ['Skill folder', 80], ['.context-builder', 85], ['docs/', 90]];
const weightOf = (check) => WEIGHT.find(([p]) => check.startsWith(p))?.[1] ?? 75;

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
  else add('Node', 'FAIL', `v${process.versions.node}, needs 18 or newer`, `Install Node 18 or newer, then run this again:\n   ${INSTALL.node[OS]}`);
}

// 2. Git
const inRepo = run('git', ['rev-parse', '--show-toplevel']);
if (inRepo.missing) add('Git', 'FAIL', 'git not found', `Install git:\n   ${INSTALL.git[OS]}`);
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
if (gh.missing) add('gh CLI', 'WARN', 'not installed (needed for PRs and related repos)', `${INSTALL.gh[OS]}\n   gh auth login`);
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
  const repoChecks = [...(inRepo.ok ? [''] : []), ...related.filter(isGhName)];
  if (auth.ok) repoChecks.forEach(ghRepo);
  else for (const r of repoChecks) add(r ? `Repo ${r}` : 'Repo (this one)', 'INFO', 'skipped until gh auth works');
}
for (const x of related.filter((r) => !isLocal(r) && !isGhName(r))) add(`Related ${x}`, 'WARN', 'not an owner/repo name or a folder', 'Give owner/repo (for example my-org/my-repo) or a folder path.');
for (const p of related.filter(isLocal)) {
  const dir = resolve(repo, p.replace(/^~/, HOME));
  if (!existsSync(dir)) add(`Folder ${p}`, 'FAIL', 'not found', `Clone it next to this repo, or give the right path.`);
  else if (!run('git', ['rev-parse', '--git-dir'], { cwd: dir }).ok) add(`Folder ${p}`, 'WARN', 'exists, not a git repo');
  else add(`Folder ${p}`, 'PASS', 'git repo found');
}

// 4. AI coding tools: the one in use must work; the others are only listed.
for (const [id, cmd] of [['copilot-cli', 'copilot'], ['claude-code', 'claude'], ['vscode', 'code']]) {
  const name = TOOLS[id];
  const r = run(cmd, ['--version'], { timeout: 15000 });
  const found = !(r.missing || (!r.ok && !r.out));
  const ver = found ? firstLine(r.out) : 'not found';
  if (id !== TOOL) add(name, 'INFO', TOOL === 'unknown' ? ver : `${ver} (not in use)`);
  else if (found) add(name, 'PASS', `${ver} (in use)`);
  else if (id === 'vscode') add(name, 'INFO', 'in use, the code command is not on PATH (only needed for terminal installs)', TOOL_INSTALL.vscode[OS]);
  else add(name, 'WARN', 'in use, but not found on PATH', `Install it:\n   ${TOOL_INSTALL[id][OS]}`);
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
  if (TOOL !== 'vscode' && TOOL !== 'unknown') add('VS Code settings', 'INFO', `only matters in VS Code, you use ${TOOL_LABEL}`);
  else if (!sources.length) add('VS Code settings', 'INFO', 'no settings file found');
  else if (root && nested) add('VS Code settings', 'PASS', 'chat.useAgentsMdFile and chat.useNestedAgentsMdFiles on');
  else add('VS Code settings', 'WARN', `chat.useAgentsMdFile ${root}, chat.useNestedAgentsMdFiles ${nested}. Only the Local harness needs these; the Copilot harness loads nested AGENTS.md by itself`,
    'If you use the Local harness, add to VS Code settings.json:\n  "chat.useAgentsMdFile": true,\n  "chat.useNestedAgentsMdFiles": true');
}

// 6. Atlassian MCP configuration for the tool in use (the agent checks that the tools are loaded)
{
  const repoFiles = [join(repo, '.mcp.json'), join(repo, '.github', 'mcp.json'), join(repo, '.vscode', 'mcp.json')];
  const FILES = {
    'claude-code': [join(repo, '.mcp.json'), join(HOME, '.claude.json'), join(HOME, '.claude', 'settings.json')],
    'copilot-cli': [join(HOME, '.copilot', 'mcp-config.json'), ...repoFiles],
    vscode: [join(repo, '.vscode', 'mcp.json'), ...codeUserDirs.flatMap((d) => [join(d, 'mcp.json'), join(d, 'settings.json')])],
  };
  const PLUGINS = { 'claude-code': [join(HOME, '.claude', 'plugins')], 'copilot-cli': [join(HOME, '.copilot', 'installed-plugins')], vscode: [] };
  const ids = TOOL === 'unknown' ? Object.keys(FILES) : [TOOL];
  const found = [];
  const staleIn = [];
  for (const f of [...new Set(ids.flatMap((id) => FILES[id]))]) {
    const t = read(f);
    if (t && /mcp\.atlassian\.com|"atlassian"/i.test(t)) {
      found.push(f.replace(HOME, '~'));
      if (/mcp\.atlassian\.com\/v1\/sse/.test(t)) staleIn.push(f.replace(HOME, '~'));
    }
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
  for (const d of ids.flatMap((id) => PLUGINS[id])) {
    const hit = findDir(d, 3);
    if (hit) found.push(`plugin: ${hit.replace(HOME, '~')}`);
  }
  const forTool = TOOL === 'unknown' ? '' : ` for ${TOOL_LABEL}`;
  const installFix = `${ids.map(atlassianFix).join('\n   ')}\n   ${ATLASSIAN_ADMIN}`;
  if (staleIn.length) add('Atlassian MCP', 'FAIL', `uses the old /v1/sse URL, which stopped working (${staleIn.join(', ')})`, `Change the URL to ${MCP_URL} in ${staleIn.join(', ')}, then restart ${TOOL === 'unknown' ? 'the tool' : TOOL_LABEL}.`);
  else if (found.length) add('Atlassian MCP', 'PASS', `set up${forTool}: ${found.slice(0, 3).join(', ')}`);
  else add('Atlassian MCP', 'WARN', `not set up${forTool}. Only needed for Jira or Confluence (an extension may still provide it; the agent checks the loaded tools)`, `Only if you use Jira or Confluence.\n   ${installFix}`);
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

// Output, sorted by how much attention each row needs.
const LEVEL = {
  FAIL: { dot: '🔴', word: 'Fix first', rank: 0, ansi: '\x1b[1;31m' },
  WARN: { dot: '🟡', word: 'Should fix', rank: 1, ansi: '\x1b[33m' },
  INFO: { dot: '⚪', word: 'Info', rank: 2, ansi: '\x1b[2m' },
  PASS: { dot: '🟢', word: 'OK', rank: 3, ansi: '\x1b[32m' },
};
const sorted = rows.map((r, i) => ({ ...r, i, w: weightOf(r.check) }))
  .sort((a, b) => LEVEL[a.status].rank - LEVEL[b.status].rank || a.w - b.w || a.i - b.i);
const fails = rows.filter((r) => r.status === 'FAIL').length;
const warns = rows.filter((r) => r.status === 'WARN').length;
const verdict = fails ? `🔴 ${fails} to fix first${warns ? `, ${warns} should fix` : ''}. Fix them, then run check again.`
  : warns ? `🟡 Ready for the session, ${warns} to look at.` : '🟢 Ready for the session.';
if (asJson) {
  console.log(JSON.stringify({
    tool: TOOL, toolSource, os: OS, verdict,
    rows: sorted.map(({ i, w, ...r }) => ({ ...r, level: LEVEL[r.status].word, dot: LEVEL[r.status].dot, weight: w })),
  }, null, 2));
} else {
  const color = process.stdout.isTTY && !process.env.NO_COLOR;
  const paint = (s, status) => (color ? `${LEVEL[status].ansi}${s}\x1b[0m` : s);
  const esc = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
  const counts = Object.entries(LEVEL).map(([k, l]) => `${l.dot} ${rows.filter((r) => r.status === k).length} ${l.word.toLowerCase()}`).join(', ');
  console.log(`Tool: ${TOOL_LABEL} (${toolSource}). Computer: ${OS_LABEL}.\n${counts}\n`);
  console.log('| Status | Check | Detail |\n|---|---|---|');
  for (const r of sorted) console.log(`| ${paint(`${LEVEL[r.status].dot} ${LEVEL[r.status].word}`, r.status)} | ${esc(r.check)} | ${esc(r.detail)} |`);
  const fixes = sorted.filter((r) => r.fix && r.status !== 'PASS');
  if (fixes.length) {
    console.log('\nFixes, most important first (run from the repo root unless it says otherwise):');
    fixes.forEach((r, i) => console.log(`\n${i + 1}. ${paint(`${LEVEL[r.status].dot} ${r.check}`, r.status)}\n   ${r.fix.replace(/\n {2}(?! )/g, '\n   ')}`));
  }
  console.log(`\n${verdict}`);
}
process.exitCode = fails ? 1 : 0;
