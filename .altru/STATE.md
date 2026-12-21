# STATE - Ripple
Updated: 2026-12-21 by Claude (chat) on the VPS

## Now
Branch altru/audit-fixes (PR #1) fixes all 10 findings of the 2026-12-21 DDC full-sweep audit. CI green. Not merged, not deployed yet.

## Last session
- 47f3b05 .altru + spec; c720f82 fixes F1-F10 (see specs/audit-fixes.md)
- Evidence: core 41/41, browser 32/32, audit attack suite 14/14, 21/21 mutants caught by core tests alone; browser race check also catches the race mutant
- Audit evidence + scripts: VPS ~/audits/ripple-20261221/

## Next
1. Merge PR #1, deploy index.html + deploy/ripple.htaccess (as the ripple folder's .htaccess), verify live headers + sha256
2. Real-data check on the live page (HANDOVER §5.3)

## Gotchas
- ANY edit to the inline script: run `node tools/csp-hash.js` (CSP allows the script only by hash; stale hash = blank page). CI and core tests check it.
- Fonts are base64 in the page (DM Sans latin variable 400-700, Syne 800 subset to "Ripple"). Source + subsetting: ~/tmp/ripple-fonts on the VPS.
- Weight-600 text now renders true semibold (before: the browser substituted 700).
- Core tests pull the loader block (parseRepo .. buildAccountGraph) out of the UI section; keep a comment-safe line break if moving functions.

## Rollback
- (after deploy) restore from ~/altru-backups/ripple-index-before-audit-fixes-*.html and ripple-htaccess-before-audit-fixes-*
