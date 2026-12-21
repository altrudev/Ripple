// Keeps the page's Content-Security-Policy in step with its one inline script.
// The CSP allows inline script only by SHA-256 hash, so ANY edit to the script needs this run again.
//
//   node tools/csp-hash.js           # rewrite the hash in index.html
//   node tools/csp-hash.js --check   # exit 1 if the hash is stale (tests and CI use this)
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const file = path.join(__dirname, '..', 'index.html');

function scriptHash(html) {
  const open = html.indexOf('<script>\n'), close = html.indexOf('</script>\n</body>');
  if (open < 0 || close < open) throw new Error('inline script not found');
  const body = html.slice(open + '<script>'.length, close);
  return 'sha256-' + crypto.createHash('sha256').update(body, 'utf8').digest('base64');
}
function cspHash(html) {
  const m = html.match(/script-src '(sha256-[A-Za-z0-9+/=]+|sha256-PENDING)'/);
  return m ? m[1] : null;
}
module.exports = { scriptHash, cspHash };

if (require.main === module) {
  const html = fs.readFileSync(file, 'utf8'), want = scriptHash(html), have = cspHash(html);
  if (!have) { console.error('No script-src hash in the CSP.'); process.exit(2); }
  if (process.argv.includes('--check')) {
    if (have !== want) { console.error('CSP script hash is stale: run node tools/csp-hash.js'); process.exit(1); }
    console.log('CSP script hash ok'); process.exit(0);
  }
  if (have === want) { console.log('CSP script hash already current'); process.exit(0); }
  fs.writeFileSync(file, html.replace("script-src '" + have + "'", "script-src '" + want + "'"));
  console.log('CSP script hash updated: ' + want);
}
