# Audit fixes (DDC full sweep 2026-12-21)
Date: 2026-12-21   Size: Big (token handling, live site)   Status: approved ("lets fix it all")

## Goal
Close every open finding from the 2026-12-21 audit (F1-F10) without changing what Ripple does for users.

## What the user sees
- Loading a second repo while one is still loading shows the second repo, never the first.
- Clear messages: a token without access is no longer called "the hourly limit".
- Same look; fonts now come from the page itself, not Google.

## Constraints
- One self-contained index.html, vanilla JS, no build step, no npm, no new dependencies.
- Fonts self-hosted inline (OFL), so the page makes no calls except GitHub and the JSZip CDN.
- CSP: inline script allowed by sha256 hash only (no 'unsafe-inline' for scripts); tools/csp-hash.js keeps it in step.
- Live headers set only in assets/labs/ripple/.htaccess (does not touch the rest of altru.dev).

## Acceptance checks
- [ ] node tests/core.test.js passes, incl. new tests: newest-load-wins, token custody (behavioural), file cap, repo link check, CSP hash matches, no Google origins, 403/401 wording, zip size enforced by Ripple
- [ ] node tests/browser.check.js passes (incl. new race check)
- [ ] audit suite ~/audits/ripple-20261221/adversarial.js: 15/15 pass
- [ ] mutation run: M1-M12 all caught by tests/core.test.js or browser.check.js alone
- [ ] GitHub Action runs core tests on push and passes
- [ ] live: curl -I shows X-Frame-Options, CSP frame-ancestors, nosniff; live sha256 = repo
- [ ] visual: page looks the same at 1366x768 and 390x844 (screenshots before/after)

## Out of scope
- New features; changing the agent brief format beyond one rule line.
