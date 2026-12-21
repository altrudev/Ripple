// Ripple browser checks — run before every deploy, after `node tests/core.test.js`.
//
//   node tests/browser.check.js                      # checks ./index.html
//   node tests/browser.check.js https://altru.dev/apps/ripple/try   # checks the live page (offline parts only)
//
// Needs Playwright (`playwright` or `playwright-core`) and a Chromium. Not a project dependency:
// install it wherever you run checks (e.g. `npm i -g playwright-core` + `npx playwright install chromium`).
// Set CHROME=/path/to/chrome to choose the browser binary.
//
// Uses only the built-in example and a made-up account, so it needs no GitHub calls.
// Real-data checks (your account, a real repo) are separate: they spend GitHub's hourly allowance.
'use strict';
const path = require('path'), fs = require('fs');
let pw; try { pw = require('playwright'); } catch (e) { try { pw = require('playwright-core'); } catch (e2) { console.error('Install playwright or playwright-core first.'); process.exit(2); } }

function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const base = path.join(process.env.HOME || '', '.cache/ms-playwright');
  if (!fs.existsSync(base)) return undefined;
  return fs.readdirSync(base).flatMap(d => [path.join(base, d, 'chrome-linux64/chrome'), path.join(base, d, 'chrome-linux/chrome'), path.join(base, d, 'chrome-win/chrome.exe')]).find(fs.existsSync);
}

const target = process.argv[2] || 'file://' + path.resolve(__dirname, '..', 'index.html');
let passed = 0, failed = 0;
const ok = (cond, what) => { if (cond) { passed++; console.log('ok  ', what); } else { failed++; process.exitCode = 1; console.log('FAIL', what); } };

// A made-up account: five purposes, READMEs that overlap, a few health problems.
function fakeAccount() {
  const now = Date.now(), DAYMS = 86400000, repos = [];
  const T = ['eye gaze aac webgazer calibration board accessibility', 'signed receipts ledger evidence wallet agent assurance', 'godot tactical board game units', 'encrypted relay messenger phone hosting privacy', 'developer tools cli terminal diff proof'];
  for (let i = 0; i < 40; i++) repos.push({
    name: ['gaze', 'receipt', 'tactics', 'relay', 'tool'][i % 5] + '-' + i, description: i % 4 ? T[i % 5].split(' ').slice(0, 3).join(' ') : '',
    topics: [], language: ['Go', 'Python', 'GDScript', 'JavaScript', 'Rust'][i % 5], size: 100 * i, stargazers_count: 0,
    created_at: new Date(now - (300 - i * 7) * DAYMS).toISOString(), pushed_at: new Date(now - i * 9 * DAYMS).toISOString(),
    html_url: 'https://github.com/test/r' + i, license: i % 3 ? { spdx_id: 'MIT' } : null, open_issues_count: i === 5 ? 12 : 0,
    _f: { 'README.md': T[i % 5] + (i % 6 === 0 ? ' see receipt-1' : '') }
  });
  return repos;
}

(async () => {
  const b = await pw.chromium.launch({ executablePath: findChrome() });
  const errs = [];
  const open = async (w, h, opts = {}) => { const pg = await b.newPage({ viewport: { width: w, height: h } }); pg.on('pageerror', e => errs.push(e.message)); await pg.goto(target); await pg.waitForTimeout(1200); if (!opts.keepExample) { await pg.evaluate(() => run(Promise.resolve({ files: SAMPLE, meta: { name: 'Test web app', ref: 'test fixture', kind: 'sample', commits: sampleCommits() } }))); await pg.waitForTimeout(600); } return pg; };
  const noScroll = pg => pg.evaluate(() => document.scrollingElement.scrollHeight - innerHeight);
  const loadAccount = pg => pg.evaluate(src => { const repos = eval(src)(); run(Promise.resolve({ graph: buildAccountGraph('test', repos), meta: { name: 'test', ref: '40 repos', kind: 'account', owner: 'test' } })); }, '(' + fakeAccount.toString() + ')');

  // 0. The page opens on a saved copy of a real GitHub repo, with its real history, and no GitHub calls
  {
    const calls = [];
    const p0 = await b.newPage({ viewport: { width: 1366, height: 768 } }); p0.on('pageerror', e => errs.push(e.message));
    p0.on('request', r => { if (/github(usercontent)?\.com/.test(r.url())) calls.push(r.url()); });
    await p0.goto(target); await p0.waitForTimeout(1500);
    const e0 = await p0.evaluate(() => ({ name: S.meta.name, files: S.nodes.filter(n => n.kind === 'file').length, links: S.edges.length, time: !document.getElementById('timebar').hidden, commits: (S.meta.commits || []).length, url: document.getElementById('url').value }));
    ok(/^[\w.-]+\/[\w.-]+$/.test(e0.name) && e0.files > 10 && e0.links > 10, 'opens on a real repo: ' + e0.name + ' (' + e0.files + ' files, ' + e0.links + ' links)');
    ok(e0.time && e0.commits > 5 && e0.url === 'github.com/' + e0.name, 'real commit history in the time bar, repo address in the box');
    ok(calls.length === 0, 'first visit makes no GitHub calls' + (calls.length ? ': ' + calls[0] : ''));
    await p0.close();
  }

  // 1. Example map + time + health
  let pg = await open(1366, 768);
  const s1 = await pg.evaluate(() => ({ unit: S.unit, n: S.nodes.length, time: !document.getElementById('timebar').hidden, rings: S.nodes.filter(n => n._h).length }));
  ok(s1.unit === 'files' && s1.n > 20, 'example map loads (' + s1.n + ' objects)');
  ok(s1.time, 'example has a time bar (built-in history)');
  ok(s1.rings > 5, 'health rings on code files');
  const brief = await pg.evaluate(() => { const l = attentionList().map(exportItem); return { n: l.length, md: attentionBrief(l, S.meta, 'files', hubList(), today()) }; });
  ok(brief.n > 0 && (brief.md.match(/^\d+\. /gm) || []).length === brief.n && /Load-bearing/.test(brief.md), 'agent brief: one task per flagged file, load-bearing files named');
  await pg.evaluate(() => { const r = document.getElementById('trange'); r.value = 1; r.dispatchEvent(new Event('input')); });
  ok(await pg.evaluate(() => S.nodes.some(n => n._hid)), 'time: files not yet added are hidden at an early commit');

  // 2. Inside a file + ripple through functions
  await pg.evaluate(() => { const r = document.getElementById('trange'); r.value = r.max; r.dispatchEvent(new Event('input')); lookInside(S.byId.get('js/ui/render.js')); });
  await pg.waitForTimeout(500);
  const s2 = await pg.evaluate(() => { setRemoved('fn:escape', true); return { unit: S.unit, hit: ['fn:row', 'fn:render', 'in:js/ui/pages/home.js'].every(id => S.depth.has(id)) }; });
  ok(s2.unit === 'functions', 'Look inside opens the function map');
  ok(s2.hit, 'switching a function off ripples to its callers, in and out of the file');
  await pg.evaluate(() => { S.removed.clear(); setRemoved('__none__', false); backToFiles(); });
  ok(await pg.evaluate(() => S.unit === 'files'), '← All files goes back');

  // 2b. Lenses: a pqdocket scan and a Living Architecture Nodes export dropped on the example map
  const os = require('os');
  const pqFile = path.join(os.tmpdir(), 'ripple-pq-' + process.pid + '.json'), lanFile = path.join(os.tmpdir(), 'ripple-lan-' + process.pid + '.json');
  fs.writeFileSync(pqFile, JSON.stringify({ schema_version: '1.0.0', scanner: { name: 'pqdocket', version: '0.6.0' }, findings: [
    { rule_id: 'PQC-SIG-001', title: '<b>RSA</b> signature', algorithm_family: 'RSA', quantum_relevance: 'vulnerable_to_large_scale_shor', severity: 'high', evidence: { path: 'js/api/auth.js', line_start: 2 } },
    { rule_id: 'PQC-SYM-001', title: 'AES reference', algorithm_family: 'AES', quantum_relevance: 'quantum_security_margin_assessment', severity: 'info', evidence: { path: 'js/store.js', line_start: 1 } },
    { rule_id: 'PQC-SIG-001', title: 'RSA key file', algorithm_family: 'RSA', quantum_relevance: 'vulnerable_to_large_scale_shor', severity: 'high', evidence: { path: 'certs/root.pem', line_start: 1 } }] }));
  fs.writeFileSync(lanFile, JSON.stringify({ generator: 'Living Architecture Nodes Core 0.1.0', sourceNodePairs: [
    { sourcePath: 'js/app.js', nodePath: 'js/app.node.md', nodeExists: true, dirty: true },
    { sourcePath: 'js/store.js', nodePath: 'js/store.node.md', nodeExists: false },
    { sourcePath: 'js/router.js', nodePath: 'js/router.node.md', nodeExists: true, dirty: false }],
    nodeContents: [{ path: 'js/app.node.md', content: '# app\n<img src=x onerror="window.__xss=1">' }] }));
  await pg.setInputFiles('#lensFile', pqFile); await pg.waitForTimeout(400);
  const q = await pg.evaluate(() => { const r = { kind: S.lens && S.lens.kind, targets: S.lens.targets.slice(), unmatched: S.lens.unmatched.length, pane: !document.getElementById('insPane').hidden && document.getElementById('insPane').textContent };
    const b = Array.from(document.querySelectorAll('#insPane button')).find(x => x.textContent === 'Switch them all off'); b.click();
    r.reach = S.depth.size; select('js/api/auth.js'); r.sel = document.getElementById('selPane').textContent; r.html = document.getElementById('selPane').innerHTML.includes('<b>RSA'); return r; });
  ok(q.kind === 'quantum' && q.targets.join() === 'js/api/auth.js' && q.unmatched === 1, 'quantum lens: vulnerable file ringed, key file outside the map listed');
  ok(q.reach > 1 && /Switch them all off|Bring them back/.test(await pg.evaluate(() => document.getElementById('insPane').textContent)), 'quantum lens: switching them all off ripples (' + q.reach + ' reached)');
  ok(/line 2 · <b>RSA<\/b> signature/.test(q.sel) && !q.html, 'quantum lens: findings shown as plain text');
  await pg.evaluate(() => { S.removed.clear(); setRemoved('__none__', false); });
  await pg.setInputFiles('#lensFile', lanFile); await pg.waitForTimeout(400);
  const n2 = await pg.evaluate(() => { select('js/app.js'); return { kind: S.lens.kind, marks: ['js/app.js', 'js/store.js', 'js/router.js'].map(id => S.lens.byId.get(id).mark).join(), text: document.getElementById('selPane').textContent.includes('onerror'), xss: !!window.__xss, imgs: document.querySelectorAll('#selPane img').length, card: Array.from(document.querySelectorAll('#insights .ins')).some(c => /NodeKeeper lens/.test(c.textContent)) }; });
  ok(n2.kind === 'nodes' && n2.marks === 'stale,missing,ok' && n2.card, 'NodeKeeper lens: stale / missing / up to date');
  ok(n2.text && !n2.xss && !n2.imgs, 'NodeKeeper lens: node text shown as text, never as HTML');
  await pg.setInputFiles('#lensFile', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":1}') }); await pg.waitForTimeout(300);
  ok(await pg.evaluate(() => /isn’t a report Ripple knows/.test(document.getElementById('insPane').textContent) && S.lens.kind === 'nodes'), 'unknown report: clear message, current lens kept');
  await pg.evaluate(() => { Array.from(document.querySelectorAll('#insPane button, #insights .ins')).forEach(() => {}); S.lens = null; renderInsights(); renderLegend(); });
  fs.unlinkSync(pqFile); fs.unlinkSync(lanFile);

  // 3. Account: purpose groups, health, suggested links, frame time
  await loadAccount(pg); await pg.waitForTimeout(2500);
  const s3 = await pg.evaluate(() => {
    const t0 = performance.now(); for (let i = 0; i < 20; i++) draw(t0); const ms = (performance.now() - t0) / 20;
    return { unit: S.unit, groups: S.groupOrder.length, ghosts: S.ghosts.length, warn: Array.from(S.health.values()).filter(h => h.level === 'warn').length, ms };
  });
  ok(s3.unit === 'repos' && s3.groups >= 4, 'account map groups by purpose (' + s3.groups + ' groups)');
  ok(s3.ghosts > 0, 'suggested links found (' + s3.ghosts + ')');
  ok(s3.warn > 0, 'health flags repos worth a look');
  ok(s3.ms < 16, 'a frame draws in under 16 ms (' + s3.ms.toFixed(2) + ' ms)');
  // 3b. Needs attention → export: every item, a fix each, real files that download
  await pg.evaluate(() => { const c = Array.from(document.querySelectorAll('.ins')).find(e => e.textContent.indexOf('Needs attention') === 0); c.click(); });
  const nAtt = await pg.evaluate(() => attentionList().length);
  ok(await pg.evaluate(() => ['exMd', 'exCsv', 'exBrief', 'exCopy'].every(id => document.getElementById(id))), 'export buttons in the Needs attention panel');
  ok(await pg.evaluate(() => { const a = Array.from(document.querySelectorAll('.fixes a')); return a.length > 0 && a.every(x => x.href.indexOf('https://github.com/') === 0 && x.rel.indexOf('noopener') >= 0); }), 'each repo offers a fix link to GitHub');
  for (const [id, re] of [['exMd', /^- \[ \]/gm], ['exCsv', /\r\n(?=\d)/g]]) {
    const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 5000 }), pg.click('#' + id)]);
    const txt = fs.readFileSync(await dl.path(), 'utf8');
    ok((txt.match(re) || []).length === nAtt && /^test-attention\.(md|csv)$/.test(dl.suggestedFilename()), id + ' downloads all ' + nAtt + ' items as ' + dl.suggestedFilename());
  }
  await pg.close();

  // 4. The page never scrolls — every size × every state that grows a panel
  let states = 0, scrolled = [];
  for (const [w, h] of [[1366, 768], [1920, 1080], [1024, 640], [390, 844]]) {
    pg = await open(w, h);
    const chk = async what => { states++; const s = await noScroll(pg); if (s > 0) scrolled.push(w + 'x' + h + ' ' + what + ' +' + s + 'px'); };
    await chk('example');
    await pg.evaluate(() => select('js/store.js')); await chk('example, file selected');
    await pg.evaluate(() => document.querySelector('.ins').click()); await chk('example, insight open');
    await pg.evaluate(() => { const L = readLensReport({ scanner: { name: 'pqdocket', version: 't' }, findings: ['js/api/auth.js', 'js/store.js', 'js/app.js'].map(p => ({ title: 'RSA', quantum_relevance: 'vulnerable_to_large_scale_shor', evidence: { path: p, line_start: 1 } })) }); const a = applyLens(L, S.nodes); S.lens = { kind: L.kind, tool: L.tool, byId: a.byId, targets: a.targets, unmatched: Array.from({ length: 30 }, (_, i) => 'not/on/map/file-' + i + '.pem') }; renderInsights(); renderLegend(); showLens(null); select('js/api/auth.js'); }); await chk('example, lens open + file selected');
    await pg.evaluate(() => { S.lens = null; renderInsights(); renderLegend(); });
    await pg.evaluate(() => lookInside(S.byId.get('js/ui/render.js'))); await pg.waitForTimeout(200); await pg.evaluate(() => select('fn:render')); await chk('inside a file, function selected');
    await loadAccount(pg); await pg.waitForTimeout(1200); await chk('account');
    await pg.evaluate(() => select('repo:gaze-0')); await chk('account, repo selected');
    for (const k of ['Needs attention', 'Suggested links', 'Standalone']) { await pg.evaluate(k => { const c = Array.from(document.querySelectorAll('.ins')).find(e => e.textContent.indexOf(k) === 0); if (c) c.click(); }, k); await chk('account, ' + k + ' open'); }
    await pg.evaluate(() => { const r = document.getElementById('trange'); r.value = 300; r.dispatchEvent(new Event('input')); }); await chk('account, time moved back');
    await pg.close();
  }
  // 5. Safety in a real browser (2026-12-21 audit): the CSP lets everything the page needs run, the
  // page's own fonts load, and a slow earlier load can't replace a newer one. GitHub is faked here.
  {
    const csp = [], seen = [];
    const p5 = await b.newPage({ viewport: { width: 1366, height: 768 } }); p5.on('pageerror', e => errs.push(e.message));
    p5.on('console', m => { if (/Content Security Policy|Refused to/i.test(m.text())) csp.push(m.text().slice(0, 160)); });
    await p5.route(/^https:\/\/(api\.github\.com|raw\.githubusercontent\.com)\//, async route => {
      const u = new URL(route.request().url()), slow = u.pathname.indexOf('/repos/t/slow') === 0;
      seen.push(u.pathname); if (slow) await new Promise(r => setTimeout(r, 1500));
      const j = o => route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'x-ratelimit-remaining': '4000' }, body: JSON.stringify(o) });
      if (u.host === 'raw.githubusercontent.com') return route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, body: 'export const a = 1;' });
      if (/\/git\/trees\//.test(u.pathname)) return j({ sha: 'b'.repeat(40), truncated: false, tree: [{ path: 'a.js', type: 'blob', size: 20 }, { path: 'b.js', type: 'blob', size: 20 }] });
      if (/\/commits$/.test(u.pathname)) return j([]);
      return j({ default_branch: 'main' });
    });
    await p5.goto(target); await p5.waitForTimeout(1500);
    const f5 = await p5.evaluate(() => document.fonts.ready.then(() => ['DM Sans', 'Syne'].map(f => Array.from(document.fonts).some(x => x.family.replace(/"/g, '') === f && x.status === 'loaded'))));
    ok(f5[0] && f5[1], 'the page\'s own fonts load (DM Sans, Syne)');
    await p5.fill('#url', 'github.com/t/slow'); await p5.press('#url', 'Enter'); await p5.waitForTimeout(200);
    await p5.fill('#url', 'github.com/t/fast'); await p5.press('#url', 'Enter');
    await p5.waitForFunction(() => S.meta && S.meta.name === 't/fast', null, { timeout: 10000 });
    await p5.waitForTimeout(6000); // the slow load finishes in here
    const r5 = await p5.evaluate(() => ({ name: S.meta.name, status: getComputedStyle(document.getElementById('status')).display }));
    ok(seen.filter(x => /\/repos\/t\/slow\/commits/.test(x)).length === 1 && r5.name === 't/fast' && r5.status === 'none', 'a slower earlier load can\'t replace the newer map or bring back its progress bar (map: ' + r5.name + ', status bar: ' + r5.status + ')');
    ok(!csp.length, 'no Content-Security-Policy refusals' + (csp.length ? ': ' + csp[0] : ''));
    await p5.close();
  }
  // Phone held sideways: the map keeps real height and nothing throws (2026-12-21: it collapsed to 30 px and drew negative circles)
  pg = await open(854, 384);
  const side = await pg.evaluate(() => ({ h: document.getElementById('stage').getBoundingClientRect().height, zip: document.querySelector('label[for=zip]').getBoundingClientRect().width > 0, scroll: document.scrollingElement.scrollHeight - innerHeight }));
  ok(side.h > 150 && side.zip && side.scroll <= 0, 'phone on its side: map ' + Math.round(side.h) + ' px tall, zip/sample/token reachable');
  await pg.close();
  pg = await open(384, 854);
  ok(await pg.evaluate(() => ['label[for=zip]', '#sample', 'details summary'].every(q => { const r = document.querySelector(q).getBoundingClientRect(); return r.width > 0 && r.right <= innerWidth; })), 'phone upright: zip, sample and token buttons shown');
  await pg.close();
  ok(!scrolled.length, 'page never scrolls (' + states + ' states)' + (scrolled.length ? ': ' + scrolled.join('; ') : ''));
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));

  await b.close();
  console.log('\n' + passed + ' passed' + (failed ? ', ' + failed + ' FAILED' : ''));
})();
