#!/usr/bin/env node
// /context-builder setup: is this machine ready for the skill? Prints the final output, word for word.
// The agent passes what only it knows (tool, model, Atlassian tools) and shows the output as it is.
//
// Usage: node setup.mjs --tool claude-code|copilot-cli|vscode [--model <id>]
//          [--atlassian ok|not-loaded|auth|no-site|none|skip] [--jira <project>]... [--confluence <space>]...
//          [--source <type>=<link>]...   (each flag may repeat; any type, e.g. shared-repo, slack, figma, dashboard)
//          [--save] [--brief] [--json] [--os mac|windows|linux] [--repo <path>] [related owner/repo or folder ...]
//   --atlassian: what the agent saw. ok = tools loaded and the site is listed. not-loaded = no Atlassian tools
//                in its tool list. auth = sign-in error. no-site = signed in, the team's site is missing.
//                none = the team doesn't use Jira or Confluence (with --save, remembered in sources.md, so later
//                runs don't check or warn again). skip = not now, this run only. Not given: judged from config files only.
//   --save:  write docs/context-builder/sources.md (the only file this script ever writes).
//   --brief: one line if everything is ready, else the full output (start, audit and resume use this).
// Same machine and flags give the same output: no times, no versions. Exit code 1 when start can't run.
// Node built-ins only.

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { homedir, platform } from 'node:os';
import { join, resolve, isAbsolute } from 'node:path';

// ---------- arguments ----------
const argv = process.argv.slice(2);
const opt = { repo: '.', tool: '', model: '', atlassian: '', os: '', save: false, brief: false, json: false };
const related = [];
// Repeatable source flags. Comma-separated values work too: --jira ABC,DEF.
const jira = [], confluence = [], other = [];
const many = (v) => (v ?? '').split(',').map((s) => s.trim()).filter(Boolean);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--save') opt.save = true;
  else if (a === '--brief') opt.brief = true;
  else if (a === '--json') opt.json = true;
  else if (a === '--jira') jira.push(...many(argv[++i]));
  else if (a === '--confluence') confluence.push(...many(argv[++i]));
  else if (a === '--source') {
    const v = argv[++i] ?? ''; const eq = v.indexOf('=');
    if (eq > 0) other.push({ type: v.slice(0, eq).trim(), link: v.slice(eq + 1).trim() });
    else if (v) other.push({ type: 'Other', link: v.trim() });
  }
  else if (a.startsWith('--') && a.slice(2) in opt) opt[a.slice(2)] = argv[++i] ?? '';
  else related.push(a);
}
const repo = resolve(opt.repo);
const HOME = homedir();
const WIN = platform() === 'win32';

const OS = { mac: 'mac', macos: 'mac', windows: 'windows', win: 'windows', linux: 'linux' }[opt.os.toLowerCase()]
  ?? (platform() === 'darwin' ? 'mac' : WIN ? 'windows' : 'linux');
const OS_LABEL = { mac: 'macOS', windows: 'Windows', linux: 'Linux' }[OS];
const KEY = OS === 'mac' ? 'Cmd' : 'Ctrl';
const TOOL = { 'claude-code': 'claude-code', claude: 'claude-code', 'copilot-cli': 'copilot-cli', copilot: 'copilot-cli', vscode: 'vscode', 'vs-code': 'vscode' }[opt.tool.toLowerCase()]
  ?? (process.env.COPILOT_CLI === '1' ? 'copilot-cli' : process.env.CLAUDECODE === '1' ? 'claude-code' : process.env.TERM_PROGRAM === 'vscode' ? 'vscode' : 'unknown');
const TOOL_LABEL = { 'claude-code': 'Claude Code', 'copilot-cli': 'Copilot CLI', vscode: 'VS Code Copilot', unknown: 'unknown tool' }[TOOL];

// ---------- helpers ----------
function run(cmd, args, { cwd = repo, timeout = 20000 } = {}) {
  const r = spawnSync(cmd, args, { cwd, timeout, encoding: 'utf8', shell: WIN,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GH_PROMPT_DISABLED: '1', NO_COLOR: '1' } });
  return { ok: r.status === 0, out: (r.stdout ?? '').trim(), err: (r.stderr ?? '').trim(),
    missing: r.error?.code === 'ENOENT', timedOut: r.error?.code === 'ETIMEDOUT' || r.signal === 'SIGTERM' };
}
const read = (p) => { try { return readFileSync(p, 'utf8'); } catch { return null; } };
const isLocal = (x) => /^[.~/]/.test(x) || isAbsolute(x) || existsSync(resolve(repo, x));
const isGhName = (x) => !isLocal(x) && /^[\w-][\w.-]*\/[\w.-]+$/.test(x);

// Every result is one of: ok (a ✓ name), warn (a step, start still runs) or bad (a step, start can't run).
const oks = [];
const steps = []; // { level: 'bad'|'warn', title, lines[], short }
const ok = (name) => oks.push(name);
const step = (level, title, lines, short) => steps.push({ level, title, lines, short });
const IN_TERMINAL = OS === 'windows' ? 'In a terminal (PowerShell), in this folder, run:' : 'In a terminal, in this folder, run:';

const INSTALL = {
  node: { mac: 'brew install node', windows: 'winget install OpenJS.NodeJS.LTS', linux: 'sudo apt install nodejs npm' },
  git: { mac: 'xcode-select --install', windows: 'winget install Git.Git', linux: 'sudo apt install git' },
  gh: { mac: 'brew install gh', windows: 'winget install GitHub.cli', linux: 'sudo apt install gh' },
};

// ---------- 1. Node ----------
if (Number(process.versions.node.split('.')[0]) >= 18) ok('Node');
else step('bad', 'Update Node', ['Node 18 or newer is needed.', IN_TERMINAL, `   ${INSTALL.node[OS]}`]);

// ---------- 2. Git ----------
const top = run('git', ['rev-parse', '--show-toplevel']);
let base = '';
if (top.missing) step('bad', 'Install git', [IN_TERMINAL, `   ${INSTALL.git[OS]}`]);
else if (!top.ok) {
  if (opt.json) { console.log(JSON.stringify({ tool: TOOL, os: OS, level: 'bad', verdict: "🔴 Start can't run here. 1 step.", steps: [{ level: 'bad', title: 'Open the repo' }] }, null, 2)); process.exit(1); }
  console.log(`Context Builder setup · ${TOOL_LABEL} · ${OS_LABEL}\n🔴 Start can't run here. 1 step.\n\nStep 1. Open the repo\n  This folder is not a git repo.\n  Open the repo you want to work on, at its root, and run /context-builder setup there.`);
  process.exit(1);
}
else {
  const SKILL_PATHS = ['.agents/skills/context-builder', '.claude/skills/context-builder', 'skills-lock.json', 'docs/context-builder/'];
  const changed = run('git', ['diff', '--name-only', 'HEAD']).out.split('\n').filter(Boolean)
    .filter((f) => !SKILL_PATHS.some((p) => f.startsWith(p))).sort();
  const curBranch = run('git', ['rev-parse', '--abbrev-ref', 'HEAD']).out;
  const ownRun = curBranch.startsWith('context-builder/'); // a stopped run's own changes are fine for resume
  if (changed.length && !ownRun) {
    const shown = changed.slice(0, 5).join(', ') + (changed.length > 5 ? `, and ${changed.length - 5} more` : '');
    step('bad', 'Park your changes', [
      `${changed.length} changed file${changed.length > 1 ? 's' : ''}: ${shown}`,
      'This run makes a new branch, so these must be put away first.',
      IN_TERMINAL,
      '   git stash',
      'Get them back later with: git stash pop',
    ]);
  }
  base = ['main', 'master'].find((b) => run('git', ['show-ref', '--verify', '--quiet', `refs/heads/${b}`]).ok
    || run('git', ['show-ref', '--verify', '--quiet', `refs/remotes/origin/${b}`]).ok) || '';
  const hasOrigin = run('git', ['remote', 'get-url', 'origin']).ok;
  const remote = hasOrigin ? run('git', ['ls-remote', '--heads', 'origin']) : { ok: false };
  if (!hasOrigin) step('bad', 'Add a remote', ['This repo has no origin remote. The run needs one to start from an up-to-date main and to push its branch.', 'Push the repo to GitHub first, then run /context-builder setup again.']);
  else if (!remote.ok) step('bad', 'Reach the remote', [
    remote.timedOut ? 'origin did not answer in time.' : 'origin can\'t be reached.',
    'Connect the VPN if your company needs it.', IN_TERMINAL,
    '   git fetch origin',
    'It must work without errors.',
  ]);
  else if (!base) step('warn', 'Name the main branch', ['No main or master branch found.', 'Start will ask which branch to begin from.'], 'no main branch');
  if ((!changed.length || ownRun) && remote.ok) ok('Git');
}

// ---------- 3. GitHub ----------
const originUrl = top.ok ? run('git', ['remote', 'get-url', 'origin']).out : '';
const onGitHub = /github\.com[:/]/i.test(originUrl);
const ghLevel = onGitHub || !top.ok ? 'bad' : 'warn';
const repoAccess = {}; // owner/repo -> true | false (never checked = missing)
const notes = [];
if (top.ok && originUrl && !onGitHub) notes.push('Note: origin is not on GitHub. The run prints the push and PR commands instead of opening the PR.');
const gh = run('gh', ['--version']);
if (gh.missing) step(ghLevel, 'Install the GitHub CLI', ['Start reads PRs and opens its own PR with it.', IN_TERMINAL, `   ${INSTALL.gh[OS]}`, '   gh auth login', 'Pick: GitHub.com, HTTPS, Login with a web browser.']);
else if (!run('gh', ['auth', 'status']).ok) step(ghLevel, 'Sign in to GitHub', [IN_TERMINAL.replace(', in this folder', ''), '   gh auth login', 'Pick: GitHub.com, HTTPS, Login with a web browser.']);
else {
  const repoCheck = (name) => {
    const r = run('gh', name ? ['repo', 'view', name, '--json', 'nameWithOwner'] : ['repo', 'view', '--json', 'nameWithOwner']);
    if (r.ok) return { ok: true };
    if (/SAML|SSO/i.test(r.err)) return { ok: false, sso: true };
    return { ok: false };
  };
  const ssoStep = () => step('bad', 'Allow GitHub access to your org', ['Your GitHub login is not approved for the org (SSO).', 'In a terminal, run:', '   gh auth refresh -h github.com -s repo', 'Then approve the org in the browser.']);
  if (top.ok && onGitHub) {
    const r = repoCheck('');
    if (r.ok) ok('GitHub');
    else if (r.sso) ssoStep();
    else step('bad', 'Get access to this repo on GitHub', ['GitHub says no to this repo with your login.', 'Ask the repo owner for read access, then run /context-builder setup again.']);
  } else ok('GitHub CLI');
  for (const name of related.filter(isGhName)) {
    const short = name.split('/')[1];
    const r = repoCheck(name);
    repoAccess[name] = r.ok;
    if (r.ok) ok(short);
    else step('warn', `Get access to ${name}`, [r.sso ? 'Your GitHub login is not approved for that org (SSO). In a terminal, run:' : 'GitHub says no to this repo with your login.',
      ...(r.sso ? ['   gh auth refresh -h github.com -s repo', 'Then approve the org in the browser.'] : ['Ask its owner for read access, or check the name.'])], `can't read ${short}`);
  }
}
for (const p of related.filter(isLocal)) {
  const dir = resolve(repo, p.replace(/^~/, HOME));
  const name = p.replace(/\/$/, '').split('/').pop();
  repoAccess[p] = existsSync(dir) && run('git', ['rev-parse', '--git-dir'], { cwd: dir }).ok;
  if (repoAccess[p]) ok(name);
  else step('warn', `Find ${p}`, ['That folder is not there, or it is not a git repo.', 'Clone it next to this repo, or give the right path.'], `can't read ${name}`);
}
for (const x of related.filter((r) => !isLocal(r) && !isGhName(r))) {
  step('warn', `Fix the name ${x}`, ['Give other repos as owner/repo (for example my-org/my-repo) or as a folder path.'], `can't read ${x}`);
}

// ---------- 4. Jira and Confluence (Atlassian MCP) ----------
const MCP_URL = 'https://mcp.atlassian.com/v2/mcp';
const ADMIN = 'Sign-in blocked? Ask your Atlassian admin to allow "Atlassian MCP server" (Administration > Connectors).';
const codeUserDirs = ['Code', 'Code - Insiders'].map((app) => OS === 'mac' ? join(HOME, 'Library', 'Application Support', app, 'User')
  : WIN ? join(process.env.APPDATA ?? join(HOME, 'AppData', 'Roaming'), app, 'User') : join(HOME, '.config', app, 'User'));
const CONFIG = {
  'claude-code': [join(repo, '.mcp.json'), join(HOME, '.claude.json'), join(HOME, '.claude', 'settings.json')],
  'copilot-cli': [join(HOME, '.copilot', 'mcp-config.json'), join(repo, '.mcp.json'), join(repo, '.github', 'mcp.json')],
  vscode: [join(repo, '.vscode', 'mcp.json'), ...codeUserDirs.flatMap((d) => [join(d, 'mcp.json'), join(d, 'settings.json')])],
};
const PLUGINS = { 'claude-code': [join(HOME, '.claude', 'plugins')], 'copilot-cli': [join(HOME, '.copilot', 'installed-plugins')], vscode: [] };
const tools = TOOL === 'unknown' ? Object.keys(CONFIG) : [TOOL];
const findDir = (dir, depth) => {
  if (depth < 0 || !existsSync(dir)) return null;
  let names = []; try { names = readdirSync(dir).sort(); } catch { return null; }
  for (const n of names) {
    const p = join(dir, n);
    let s; try { s = statSync(p); } catch { continue; }
    if (!s.isDirectory()) continue;
    if (/atlassian/i.test(n)) return p;
    const hit = findDir(p, depth - 1);
    if (hit) return hit;
  }
  return null;
};
const configIn = [];
const staleIn = [];
for (const f of [...new Set(tools.flatMap((t) => CONFIG[t]))]) {
  const t = read(f);
  if (t && /mcp\.atlassian\.com|"atlassian"/i.test(t)) {
    configIn.push(f.replace(HOME, '~'));
    if (/mcp\.atlassian\.com\/v1\/sse/.test(t)) staleIn.push(f.replace(HOME, '~'));
  }
}
for (const d of tools.flatMap((t) => PLUGINS[t])) { const hit = findDir(d, 3); if (hit) configIn.push(hit.replace(HOME, '~')); }

const INSTALL_MCP = {
  'claude-code': [
    'a) In a terminal (not inside Claude Code), run:',
    `     claude mcp add --transport http --scope user atlassian ${MCP_URL}`,
    'b) Restart Claude Code.',
    'c) Type /mcp, pick atlassian, press Enter, sign in in the browser.',
  ],
  'copilot-cli': [
    'a) Inside Copilot CLI, type /mcp add and fill in:',
    '     Name  atlassian',
    '     Type  HTTP',
    `     URL   ${MCP_URL}`,
    'b) Quit (/exit) and start copilot again.',
    'c) Sign in in the browser when it opens.',
  ],
  vscode: [
    `a) Press ${KEY}+Shift+X, search @mcp Atlassian, click Install.`,
    `b) Press ${KEY}+Shift+P, run "MCP: List Servers", pick atlassian, Start.`,
    'c) Sign in in the browser when it opens.',
    'd) Open a new chat.',
  ],
};
const RESTART = {
  'claude-code': ['a) Quit Claude Code and open it again in this folder.', 'b) Type /mcp. If atlassian says "needs auth", pick it and sign in.'],
  'copilot-cli': ['a) Quit (/exit) and start copilot again in this folder.', 'b) Type /mcp. If atlassian is not connected, sign in in the browser.'],
  vscode: [`a) Press ${KEY}+Shift+P, run "MCP: List Servers", pick atlassian, Restart.`, 'b) Sign in in the browser if it asks.', 'c) Open a new chat.'],
};
const perTool = (map) => TOOL === 'unknown'
  ? Object.entries(map).flatMap(([t, lines]) => [`In ${{ 'claude-code': 'Claude Code', 'copilot-cli': 'Copilot CLI', vscode: 'VS Code' }[t]}:`, ...lines.map((l) => '  ' + l)])
  : map[TOOL];
const NO_JIRA = "can't read Jira or Confluence";
// A team without Jira or Confluence says so once (--atlassian none --save); sources.md remembers it.
const NONE_ROW = /^\|\s*Jira and Confluence\s*\|\s*none\b/mi;
const sourcesFile = join(top.out || repo, 'docs', 'context-builder', 'sources.md');
let atl = opt.atlassian.toLowerCase();
if (atl !== 'ok' && atl !== 'none' && NONE_ROW.test(read(sourcesFile) ?? '')) atl = 'none';
if (atl === 'skip' || atl === 'none') { /* not used by the team (none), or not now (skip) */ }
else if (atl === 'ok') ok('Jira and Confluence');
else if (staleIn.length) step('warn', 'Fix the Jira address', [`Your Atlassian setup uses an old address that stopped working, in ${staleIn.join(', ')}.`,
  `Change .../v1/sse to ${MCP_URL} there.`, ...perTool(RESTART)], NO_JIRA);
else if (atl === 'auth') step('warn', 'Sign in to Jira', ['Jira is set up, but the sign-in failed or ran out.', ...perTool(RESTART), ADMIN], NO_JIRA);
else if (atl === 'no-site') step('warn', 'Get access to your Jira site', ['You are signed in, but your team\'s Atlassian site is not in your list.',
  'Ask your Atlassian admin to allow "Atlassian MCP server" for your account (Administration > Connectors).'], NO_JIRA);
else if (configIn.length && atl === 'not-loaded') step('warn', 'Restart to load Jira', [`Jira is set up (${configIn[0]}), but not loaded in this session.`, ...perTool(RESTART)], NO_JIRA);
else if (configIn.length) ok('Jira set up (not tested)');
else step('warn', 'Connect Jira and Confluence', ['Start reads your board and wiki pages with it. Without it, start reads the code only.', ...perTool(INSTALL_MCP), ADMIN], NO_JIRA);

// ---------- 5. The repo's own context-builder folders ----------
if (top.ok) {
  if (run('git', ['ls-files', '.context-builder']).out) step('warn', 'Take .context-builder/ out of git', ['It is scratch space and must not be committed.', 'In a terminal, in this folder, run:', '   git rm -r --cached .context-builder', 'Commit and push that on its own branch, and open a PR.'], '.context-builder/ is committed');
  const skill = join(repo, '.agents', 'skills', 'context-builder');
  if (existsSync(skill)) {
    const KNOWN = new Set(['SKILL.md', 'references', 'assets', 'scripts', 'evals', 'README.md', 'LICENSE']);
    const extra = readdirSync(skill).filter((n) => !KNOWN.has(n) && !n.startsWith('.')).sort();
    if (extra.length) step('warn', 'Clean the skill folder', [`Files that don't belong to the skill are in .agents/skills/context-builder/: ${extra.join(', ')}`, 'Move them to .context-builder/ or delete them.'], 'stray files in the skill folder');
  }
}

// ---------- 6. Model (a tip, never a step) ----------
const TOP = /opus[- ]?5[.-]5|gpt-6[.-]2[- ](sol|astra)/i;
const SWITCH = {
  'claude-code': 'Type /model and pick Opus 5.5.',
  'copilot-cli': 'Type /model and pick claude-opus-5.5, or restart with: copilot --model claude-opus-5.5',
  vscode: 'Pick Claude Opus 5.5 in the model menu under the chat box (not Auto).',
  unknown: 'Pick Claude Opus 5.5 in your tool\'s model menu.',
};
let tip = '';
if (opt.model && TOP.test(opt.model)) ok(`Model ${opt.model}`);
else {
  const now = !opt.model || /unknown/i.test(opt.model) ? "your model isn't known" : /auto/i.test(opt.model) ? "you're on Auto" : `you're on ${opt.model}`;
  tip = `Tip: ${now}. Start judges findings better on Claude Opus 5.5 (or GPT-6.2 Sol or Astra).\n     ${SWITCH[TOOL]}`;
}

// ---------- next mode ----------
let next = 'start';
if (top.ok) {
  const r = top.out || repo;
  const statePath = join(r, '.context-builder', 'state.md');
  // A run marked "Phase: done" is finished: don't suggest resume for it.
  let openRun = false;
  if (existsSync(statePath)) { try { openRun = !/^-\s*Phase:\s*`?done`?/mi.test(readFileSync(statePath, 'utf8')); } catch { openRun = true; } }
  if (openRun) next = 'resume';
  else if (['AGENTS.md', 'CLAUDE.md', join('.github', 'copilot-instructions.md')].some((f) => existsSync(join(r, f)))) next = 'audit';
}

// ---------- sources.md ----------
let saved = '';
if (opt.save && top.ok && (jira.length || confluence.length || other.length || related.length || atl === 'none')) {
  const jiraOk = atl === 'ok' || (!atl && configIn.length && !staleIn.length);
  const rows = [
    ...(atl === 'none' ? ["| Jira and Confluence | none (the team doesn't use them) | - |"] : []),
    ...jira.map((k) => `| Jira project | ${k} | ${jiraOk ? 'yes' : 'no'} |`),
    ...confluence.map((s) => `| Confluence space | ${s} | ${jiraOk ? 'yes' : 'no'} |`),
    ...related.map((r) => `| Repo | ${r} | ${repoAccess[r] === true ? 'yes' : repoAccess[r] === false ? 'no' : 'not checked'} |`),
    // Any other type of source. A shared repo is checked like a related repo when it was checked above.
    ...other.map(({ type, link }) => `| ${type.replace(/\|/g, '/')} | ${link.replace(/\|/g, '/')} | ${repoAccess[link] === true ? 'yes' : repoAccess[link] === false ? 'no' : 'not checked'} |`),
  ];
  const dir = join(top.out || repo, 'docs', 'context-builder');
  const file = sourcesFile;
  // Keep rows people added by hand: any old row whose "Where" is not in the new rows.
  const where = (row) => row.split('|')[2]?.trim();
  const newWhere = new Set(rows.map(where));
  const kept = (read(file) ?? '').split('\n').filter((l) => /^\| (?!Source |-)/.test(l) && !newWhere.has(where(l)));
  mkdirSync(dir, { recursive: true });
  writeFileSync(file, `# Sources\n\nWritten by \`/context-builder setup\`. Start and audit read these, then find more on their own. Any source type is fine. Edit freely; setup keeps rows you add.\n\n| Source | Where | Access |\n|---|---|---|\n${[...rows, ...kept].join('\n')}\n`);
  saved = 'Sources saved in docs/context-builder/sources.md';
}

// ---------- output ----------
const bad = steps.filter((s) => s.level === 'bad');
const warn = steps.filter((s) => s.level === 'warn');
const ordered = [...bad, ...warn];
const n = ordered.length;
const plural = (k) => `${k} step${k > 1 ? 's' : ''}`;
let verdict;
if (bad.length) verdict = `🔴 Start can't run yet. ${plural(n)}${n > 1 ? ', in this order' : ''}.`;
else if (warn.length) {
  const reasons = [...new Set(warn.map((s) => s.short).filter(Boolean))];
  if (!reasons.length) reasons.push('some checks need a look');
  const said = reasons.length === 1 ? reasons[0] : `${reasons.slice(0, -1).join(', ')} and ${reasons.at(-1)}`;
  verdict = `🟡 Start works, but ${said}. ${plural(n)}.`;
} else verdict = '🟢 Ready. Nothing to do.';

if (opt.json) {
  console.log(JSON.stringify({ tool: TOOL, os: OS, level: bad.length ? 'bad' : warn.length ? 'warn' : 'ok', verdict, next, ok: oks, steps: ordered, tip, saved }, null, 2));
  process.exit(bad.length ? 1 : 0);
}
if (opt.brief && !n) {
  console.log('Setup ok.');
  process.exit(0);
}

const out = [];
out.push(`Context Builder setup · ${TOOL_LABEL} · ${OS_LABEL}`);
out.push(verdict);
ordered.forEach((s, i) => {
  out.push('', `Step ${i + 1}. ${s.title}`);
  for (const l of s.lines) out.push('  ' + l);
});
if (oks.length) out.push('', oks.map((x) => `✓ ${x}`).join('  '));
for (const x of notes) out.push(x);
if (tip) out.push(tip);
if (saved) out.push(saved);
out.push('');
if (!n) out.push(`Next: /context-builder ${next}`);
else {
  out.push('Then: /context-builder setup to check again');
  if (!bad.length) out.push(`Or go on as it is: /context-builder ${next}`);
}
console.log(out.join('\n'));
process.exitCode = bad.length ? 1 : 0;
