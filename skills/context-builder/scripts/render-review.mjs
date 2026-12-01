#!/usr/bin/env node
// Builds .context-builder/review.html from .context-builder/findings.json. No dependencies, Node 18+.
//
// Usage:
//   node render-review.mjs [repo-root]                         write the page only
//   node render-review.mjs [repo-root] --serve [--port 4178] [--open]
//
// --serve also serves the page on http://127.0.0.1:<port>/ (this machine only).
// "Save decisions" then writes .context-builder/decisions/<name>-<date>.json directly. Stop with Ctrl+C.
// Opened as a file instead, the page downloads the decisions file and says where to move it.

import { readFileSync, writeFileSync, existsSync, statSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve, relative, sep } from 'node:path';
import { createHash, randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';

const args = process.argv.slice(2);
const has = (f) => args.includes(f);
const optVal = (f) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
const positional = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--port');
const root = resolve(positional[0] ?? '.');
const dir = join(root, '.context-builder');
const src = join(dir, 'findings.json');
const inbox = join(dir, 'decisions');
const tpl = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'review.html');

const KINDS = new Set(['command', 'broken_command', 'protected_path', 'convention', 'gotcha', 'invariant', 'never_rule', 'ask_first_rule',
  'glossary_term', 'related_repo', 'decision', 'architecture', 'profile_fact', 'doc_source', 'instruction_merge', 'stale_line', 'hotspot', 'question']);
const strs = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);

// Same rules as references/findings.md. Returns a list of problems.
function validate(doc) {
  const errs = [];
  const ids = new Set();
  if (!Array.isArray(doc.findings)) return ['findings must be an array'];
  for (const f of doc.findings) {
    const id = f.id ?? '(no id)';
    if (!/^[FQ]\d{3,}$/.test(f.id ?? '')) errs.push(`${id}: id must look like F001 or Q001`);
    if (ids.has(f.id)) errs.push(`${id}: duplicate id`);
    ids.add(f.id);
    if (!KINDS.has(f.kind)) errs.push(`${id}: unknown kind "${f.kind}"`);
    if (!f.title) errs.push(`${id}: title missing`);
    const ans = f.answered_in_session;
    if (ans != null && (typeof ans !== 'object' || !strs(ans.answer).some((a) => String(a).trim())))
      errs.push(`${id}: answered_in_session needs an "answer" (text or a list of lines)`);
    if (f.kind !== 'question') {
      if (!strs(f.evidence).length) errs.push(`${id}: evidence missing (no evidence, no finding)`);
      if (/\?\s*$/.test(f.title ?? '')) errs.push(`${id}: a finding is a statement, not a question. Rewrite the title, or make it kind "question"`);
    } else if (!f.why && !ans) errs.push(`${id}: an open question needs "why"`);
    if (f.terms != null && (!Array.isArray(f.terms) || f.terms.some((t) => !t?.term))) errs.push(`${id}: terms must be a list of { "term", "guess" }`);
    if (f.suggested != null && !strs(f.suggested).every((s) => typeof s === 'string' && s.trim())) errs.push(`${id}: suggested must be text or a list of texts`);
  }
  return errs;
}

// Paths in the text that exist in the repo (or in .context-builder/) become vscode://file links.
const PATH_RE = /(?:\.{1,2}\/)?[\w@-][\w@.-]*(?:\/[\w@.-]+)*/g;
function vscodeUrl(abs) {
  let p = abs.split(sep).join('/');
  if (!p.startsWith('/')) p = '/' + p;
  return 'vscode://file' + encodeURI(p);
}
function collectLinks(findings) {
  const texts = [];
  const walk = (v) => {
    if (typeof v === 'string') texts.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  for (const f of findings) walk([f.title, f.found, f.evidence, f.value, f.why, f.suggested, f.answered_in_session?.answer]);
  const links = {};
  const tried = new Set();
  for (const t of texts) {
    for (const m of t.matchAll(PATH_RE)) {
      const tok = m[0].replace(/\.+$/, '');
      if (tried.has(tok) || tried.size > 5000) continue;
      tried.add(tok);
      if (!tok.includes('/') && !/\.\w{1,10}$/.test(tok)) continue;
      for (const base of [root, dir]) {
        const abs = resolve(base, tok);
        if (abs !== root && !abs.startsWith(root + sep)) continue;
        try { if (statSync(abs).isFile()) { links[tok] = vscodeUrl(abs); break; } } catch { /* not a file */ }
      }
    }
  }
  return links;
}

const fill = (html, marker, value) => html.replace(marker, () => value);
const safeJson = (o) => JSON.stringify(o).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, '');

// Reads findings.json and returns { doc, html }. Throws with a readable message when the file is invalid.
function render(serve) {
  if (!existsSync(src)) throw new Error(`Missing ${src}`);
  const raw = readFileSync(src, 'utf8');
  let doc;
  try { doc = JSON.parse(raw); } catch (e) { throw new Error(`findings.json is not valid JSON: ${e.message}`); }
  const errs = validate(doc);
  if (errs.length) throw new Error('findings.json invalid:\n' + errs.map((e) => '  - ' + e).join('\n'));
  const payload = {
    ...doc,
    findings_hash: createHash('sha256').update(raw).digest('hex').slice(0, 16),
    decisions_dir: inbox + sep,
    links: collectLinks(doc.findings),
  };
  let html = readFileSync(tpl, 'utf8');
  html = fill(html, '/*__FINDINGS__*/null', safeJson(payload));
  html = fill(html, '/*__SERVE__*/null', serve ? safeJson(serve) : 'null');
  html = html.replaceAll('{{PROJECT}}', String(doc.project ?? 'project').replace(/[<>&"]/g, ''));
  return { doc, html };
}

let first;
try { first = render(null); } catch (e) { console.error(e.message); process.exit(1); }
writeFileSync(join(dir, 'review.html'), first.html);
const all = first.doc.findings;
const answered = all.filter((f) => f.answered_in_session).length;
const q = all.filter((f) => f.kind === 'question' && !f.answered_in_session).length;
console.log(`Wrote ${join(dir, 'review.html')}: ${all.length - answered - q} findings, ${q} open questions, ${answered} answered in the session.`);

if (has('--serve')) serve();

function serve() {
  const token = randomBytes(16).toString('hex');
  let port = Number(optVal('--port') ?? 4178);
  const MAX = 2 * 1024 * 1024;
  const send = (res, code, body, type = 'application/json') => {
    res.writeHead(code, { 'content-type': type + '; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
    res.end(type === 'application/json' ? JSON.stringify(body) : body);
  };
  const server = createServer((req, res) => {
    // Only this machine: reject other host names (guards against DNS rebinding).
    const host = String(req.headers.host ?? '');
    if (host !== `127.0.0.1:${port}` && host !== `localhost:${port}`) return send(res, 403, { error: 'wrong host' });
    const path = (req.url ?? '/').split('?')[0];
    if (req.method === 'GET' && (path === '/' || path === '/review.html')) {
      try { return send(res, 200, render({ token }).html, 'text/html'); } catch (e) { return send(res, 500, e.message, 'text/plain'); }
    }
    if (req.method === 'POST' && path === '/decisions') {
      if (req.headers['x-review-token'] !== token) return send(res, 403, { error: 'bad token, reload the page' });
      let size = 0; const chunks = [];
      req.on('data', (c) => { size += c.length; if (size > MAX) { send(res, 413, { error: 'too large' }); req.destroy(); } else chunks.push(c); });
      req.on('end', () => {
        if (size > MAX) return;
        let body;
        try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { return send(res, 400, { error: 'not JSON' }); }
        const reviewer = String(body?.reviewer ?? '').trim();
        if (!reviewer || !Array.isArray(body.decisions)) return send(res, 400, { error: 'needs reviewer and decisions' });
        let known;
        try { known = new Set(JSON.parse(readFileSync(src, 'utf8')).findings.map((f) => f.id)); } catch { return send(res, 500, { error: 'cannot read findings.json' }); }
        const ok = new Set(['accept', 'reject', 'correct', 'answer', 'unknown']);
        const decisions = body.decisions
          .filter((d) => known.has(d?.id) && ok.has(d?.decision))
          .map((d) => ({ id: d.id, decision: d.decision, ...(d.text ? { text: String(d.text).slice(0, 20000) } : {}) }));
        const out = { version: 2, project: body.project, findings_hash: body.findings_hash, reviewer: reviewer.slice(0, 80), decided_at: body.decided_at ?? new Date().toISOString(), decisions };
        const slug = reviewer.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'reviewer';
        const file = join(inbox, `${slug}-${new Date().toISOString().slice(0, 10)}.json`);
        mkdirSync(inbox, { recursive: true });
        const again = existsSync(file);
        writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
        const rel = relative(root, file).split(sep).join('/');
        console.log(`${again ? 'Updated' : 'Saved'} ${rel}: ${decisions.length} decisions from ${out.reviewer}.`);
        send(res, 200, { ok: true, file: rel, count: decisions.length });
      });
      return;
    }
    send(res, 404, { error: 'not found' });
  });
  let tries = 0;
  server.on('error', (e) => {
    if (e.code === 'EADDRINUSE' && tries++ < 10) { port += 1; server.listen(port, '127.0.0.1'); return; }
    console.error(e.message); process.exit(1);
  });
  server.on('listening', () => {
    const url = `http://127.0.0.1:${port}/`;
    console.log(`Review page: ${url}  (this machine only, Ctrl+C to stop)`);
    console.log(`Decisions are saved to ${relative(root, inbox) || inbox}${sep}`);
    if (has('--open')) {
      const cmd = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'cmd' : 'xdg-open';
      const a = process.platform === 'win32' ? ['/c', 'start', '', url] : [url];
      try { const c = spawn(cmd, a, { stdio: 'ignore', detached: true }); c.on('error', () => {}); c.unref(); } catch { /* open it by hand */ }
    }
  });
  server.listen(port, '127.0.0.1');
}
