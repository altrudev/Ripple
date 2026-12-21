# DECISIONS - Ripple
- 2026-12-21: CSP allows the inline script by SHA-256 hash, not 'unsafe-inline' - because an HTML sink would otherwise run code despite the CSP (audit F8); tools/csp-hash.js + CI keep it current.
- 2026-12-21: fonts embedded as base64 instead of Google Fonts - privacy (no third-party call per visit) and the page stays one self-contained file; Syne cut to the letters of "Ripple" (1 KB).
- 2026-12-21: framing limited to altru.dev (SAMEORIGIN / frame-ancestors 'self'), not DENY - keeps a possible same-site embed working.
