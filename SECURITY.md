# Security

Ripple runs entirely in the browser. It reads repository content you point it at, plus an optional GitHub token kept in memory for the tab only.

## Reporting a problem

Please report security issues privately through GitHub: **Security → Report a vulnerability** on this repository. Please don't open a public issue for them.

Helpful to include: what you did, what happened, and the browser you used. You'll get a reply as soon as possible.

## What counts

- Anything that lets repository content, a report file (lens) or a link run code in the page, or send data anywhere other than GitHub
- Anything that exposes or stores the GitHub token
- Anything that makes the page hang or crash on crafted input

The safety tests in `tests/core.test.js` cover the Content Security Policy (inline script allowed only by its SHA-256 hash), the pinned zip reader, text-only rendering, token handling, GitHub link checks and hostile input. They run on every push (`.github/workflows/test.yml`). `tests/browser.check.js` adds a real-browser check that the policy refuses nothing the page needs and that a slow earlier load can't replace a newer map.
