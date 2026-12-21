#!/usr/bin/env node
// Refreshes the built-in example: a saved copy of a real public GitHub repo, so the page opens on a real map
// without spending the visitor's GitHub allowance. Usage: node tools/make-example.js altrudev/RadialD
// Writes between the EXAMPLE START / EXAMPLE END markers in index.html. Needs git and network.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const { execFileSync } = require('child_process');
const repo = process.argv[2] || 'altrudev/RadialD';
if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new Error('owner/repo expected');
const page = path.join(__dirname, '..', 'index.html');
const html = fs.readFileSync(page, 'utf8');
const script = html.split('<script>\n')[1].split('</script>\n</body>')[0];
const core = script.split('// ===== CORE START =====')[1].split('// ===== UI =====')[0];
const R = {}; new Function('R', core + ';R.wanted=wanted;R.MAX_FILES=MAX_FILES;')(R);

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ripple-example-'));
const git = (...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
execFileSync('git', ['clone', '-q', '--filter=blob:none', 'https://github.com/' + repo + '.git', dir]);
const sha = git('rev-parse', 'HEAD').trim();
const files = {};
for (const p of git('ls-files', '-z').split('\0').filter(Boolean)) {
  const abs = path.join(dir, p), st = fs.lstatSync(abs);
  if (!st.isFile() || !R.wanted(p, st.size) || Object.keys(files).length >= R.MAX_FILES) continue;
  const t = fs.readFileSync(abs, 'utf8'); if (t.includes('\0')) continue;
  files[p] = t;
}
const commits = [];
const log = git('log', '-n', '40', '--no-renames', '--format=%x01%H%x02%ct%x02%s', '--name-status');
for (const block of log.split('\x01').filter(Boolean)) {
  const [head, ...rest] = block.split('\n');
  const [h, ct, msg] = head.split('\x02');
  const changed = rest.filter(Boolean).map((l) => { const [s, p] = l.split('\t'); return { p, s: s === 'A' ? 'added' : s === 'D' ? 'removed' : 'modified' }; }).filter((f) => files[f.p] != null || f.s === 'removed');
  commits.push({ sha: h, t: +ct * 1000, msg: msg.slice(0, 120), files: changed });
}
commits.reverse();
const example = { repo, sha, savedAt: new Date().toISOString().slice(0, 10), files, commits };
// JSON inside a <script>: "</" and line separators must not end or break it
const json = JSON.stringify(example).replace(/<\//g, '<\\/').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const start = '// ===== EXAMPLE START =====', end = '// ===== EXAMPLE END =====';
const a = html.indexOf(start), b = html.indexOf(end);
if (a < 0 || b < a) throw new Error('example markers missing');
fs.writeFileSync(page, html.slice(0, a + start.length) + '\nvar EXAMPLE = ' + json + ';\n' + html.slice(b));
fs.rmSync(dir, { recursive: true, force: true });
console.log(repo, sha.slice(0, 7), Object.keys(files).length, 'files', commits.length, 'commits', Math.round(json.length / 1024), 'KB');
