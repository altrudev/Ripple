# STATE - Ripple
Updated: 2026-12-21 (deploy) by a chat session on the VPS

## Now
Audit fixes (PR #1, merge 7a44de9) are live at altru.dev/apps/ripple/try since 2026-12-21 21:10 UTC. Live sha256 97e02ea7... = repo; frame/nosniff headers served.

## Last session
- 2026-12-24: DDC sweep 2026-12-23 fixes F1-F6 live (fbf447d, 623c143); live sha256 e93a00ad... = repo. Evidence VPS ~/audits/ripple-20261223/FINDINGS.md
- 2026-12-21 deploy: merged PR #1 (7a44de9), uploaded index.html + .htaccess; live real-data check clean (settle, inside, time: account, Lullwire-Relay relay.go, phone; no page errors)
- 47f3b05 .altru + spec; c720f82 fixes F1-F10 (see specs/audit-fixes.md)
- Evidence: core 41/41, browser 32/32, audit attack suite 14/14, 21/21 mutants caught by core tests alone; browser race check also catches the race mutant
- Audit evidence + scripts: VPS ~/audits/ripple-20261221/

## Next
1. Roadmap Phase 6 (Movement), then 7 (Homepage portfolio + VPS snapshot service) - see ROADMAP.md

## Gotchas
- ANY edit to the inline script: run `node tools/csp-hash.js` (CSP allows the script only by hash; stale hash = blank page). CI and core tests check it.
- Fonts are base64 in the page (DM Sans latin variable 400-700, Syne 800 subset to "Ripple"). Source + subsetting: ~/tmp/ripple-fonts on the VPS.
- Weight-600 text now renders true semibold (before: the browser substituted 700).
- Core tests pull the loader block (parseRepo .. buildAccountGraph) out of the UI section; keep a comment-safe line break if moving functions.

## Rollback
- 2026-12-24 sweep deploy (623c143): ssh whc cp altru-backups/ripple-index-before-sweep1223-20261224T125133Z.html altru.dev/assets/labs/ripple/index.html
- ssh whc 'cp ~/altru-backups/ripple-index-before-audit-fixes-20261221-211042.html ~/altru.dev/assets/labs/ripple/index.html && cp ~/altru-backups/ripple-htaccess-before-audit-fixes-20261221-211042 ~/altru.dev/assets/labs/ripple/.htaccess'
