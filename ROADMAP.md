# Ripple — Roadmap

Last updated: 2026-11-18 · Current version: **v0.8.1 (live)** · handover: [HANDOVER.md](HANDOVER.md) — Phases 0–5 done, 21 languages

Ripple's idea in one line: *code becomes visual objects; flip a switch, see the consequence.*
The goal of the next versions is to make the map feel **alive** (time, health), **meaningful** (purpose, ghost links) and **actionable** (what to fix next) — and to put it on the altru.dev homepage as a living portfolio.

---

## Where we are (v0.2 — shipped 2026-11-18)

| Area | Status |
|---|---|
| Repo mode (`github.com/owner/repo`) | ✅ Every text file is an object: code ●, script ⬢, config/workflow ▲, doc ▮, outside package/tool/action/image ◆ |
| Account mode (`github.com/owner`) | ✅ Every non-fork repo is an object (rounded square, sized by repo size), coloured by name family, linked by imports / links / mentions; shared outside packages as ◆ |
| Drill-down | ✅ Account → "Map its files" → repo map → "← All repos" back |
| Zip mode + built-in sample | ✅ Works offline, also inside sandboxed page previews |
| Ripple | ✅ Switch any object off → animated ripple through dependents, count + list of affected |
| Insights | ✅ Most relied on, nothing uses these, outside dependencies, installed-never-imported, missing references, runtime-loaded code; account: standalone repos, families |
| Engine model export | ✅ JSON: nodes, edges (typed), levers, effects, snapshot |
| Languages | ✅ 21: JavaScript, TypeScript, Python, Go, Rust, Java, Kotlin, Scala, C, C++, C#, PHP, Ruby, Swift, Dart, Lua, Solidity, GDScript, Shell, HTML, CSS (+ Vue/Svelte, workflows/YAML, Dockerfile, Markdown, Godot scenes, manifests, universal "mentions"). Listed on the page itself |
| Layout (Phase 0) | ✅ v0.3: fits the window at every size, no page scroll; compact top bar + one-line tagline + language chips; opens straight onto an example map; insight strip opens details in the side panel; phone = full map + bottom sheet |
| Time (Phase 1) | ✅ v0.4: time bar under the map. Account: slider from first repo to today, repos appear at birth (teal ring), glow = pushed in the last ~month, fade = quiet 6–18 months; Play animates the history. Repo: 1 extra call for the last 100 commits; each commit's changed files light up (1 call per commit, fetched on demand, stops before the visitor's hourly limit runs low); files appear when first added. Example map has a built-in 8-commit history |
| Health (Phase 2) | ✅ v0.5: ring around every repo/code file — green healthy · amber worth a look · grey quiet — with a one-line reason on hover and in the details. Repos: README, description, license, 10+ open issues/PRs, archived, untouched 1 year+ (no extra calls). Files: a test imports it or matches its name (`foo.test.js`, `test_foo.py`, `foo_test.go`), hub (3+ dependents) without tests, runtime loads. "Needs attention" card → riskiest-first list in the side panel (reach × what's missing). Ring level + reason included in the engine model export |
| Meaning (Phase 3) | ✅ v0.6: account maps have a *Group by* switch — **Purpose** (default) · Family · Language. Purpose is a deterministic word classifier (9 purposes + Other) over name and topics (×3), description (×2) and README start (×1, code blocks and links ignored); every repo shows what it matched. Group titles drawn on the map; labels never overlap (important ones win, the rest appear on hover/zoom); links between different groups pull gently, a dominant purpose sits in the middle with the others on a wide ring around it, so clusters stay apart. altrudev: 32 agent safety & trust · 7 developer tools · 6 web & apps · 3 games · 2 accessibility · 2 privacy & messaging · 1 money |
| Ghost links (Phase 4) | ✅ v0.7: faint dotted lines between repos that never reference each other but belong together. In-browser TF-IDF cosine over name, description, topics and README (code blocks, links, filler words and words in >40% of repos ignored) + shared packages + same name family. Each repo keeps its 2 strongest matches; a repo with none gets its single best weaker one; nothing in common → no link. Every suggestion has a reason ("Both talk about gaze, webgazer, aac"). *Suggested links* toggle + card → list; repo details show its suggestions and **Copy README snippet** ("## Related projects" markdown). Included in the engine model as `suggested` edges. altrudev (live): 58 suggestions, 37 of 38 standalone repos get a match. v0.7.1 also fixes a Phase 0 leak: with a long details panel open, hidden labels made the page taller than the window — now checked in 36 states (4 sizes × selected / insight open / time past) |
| Zoom inside a file (Phase 5) | ✅ v0.8: keep zooming into a code file (or double-click it, or *Look inside*) and it opens as a map of its functions, methods and classes; zoom far out (or *← All files*) to go back. Readers for JS/TS (+Vue/Svelte script), Python, Go, Rust, PHP, GDScript, Ruby: definitions, body extents (braces / indentation), calls, functions passed by name (`items.map(row)`), class use, methods → their class (Go: receiver type). Calls into files it imports (only when exactly one defines the name) show as ◆; files that call in show as boxes. Switching a function off ripples to its callers, in and out of the file. Real code: 203 files across 6 languages read in 110 ms (worst 9 ms for a 123 KB file) |
| Readability + resize | ✅ v0.4: numbers and headings in DM Sans (Syne kept only for the logo); map labels 13px semibold; the map follows window resizes and keeps your zoom/position centred |
| Hosting | ✅ altru.dev/apps/ripple/try (static), product page altru.dev/apps/ripple (featured) |
| Tests | ✅ `tests/core.test.js` (Node, no deps, 15 tests) + `tests/browser.check.js` (Playwright, 13 checks incl. no-scroll across 40 states). See [HANDOVER.md](HANDOVER.md) §5 |

First real-data run (altrudev, 52 repos): 11 repo-to-repo links, 37 standalone repos, 6 families, shared packages `cryptography` ×4, `react` ×2, `jsonschema` ×2.

### Known limits
- Unauthenticated GitHub API: ~60 calls/hour per visitor IP. Repo mode = 2 calls; account mode = 1 call (READMEs/manifests come from raw.githubusercontent.com, which is not API-limited).
- Static analysis only: code loaded by computed names is flagged, not followed.
- Repo mode caps at 600 source files (code first, docs last).
- Account mode reads only README + top-level manifests per repo.
- C#, Swift and Lua links are namespace/module based (approximate); Elixir, Haskell, SQL, Perl, PowerShell show as objects linked only by mentions.

---

## Hard requirement for everything below

**The app fits the window. No page scrolling.** On desktop the whole tool (input, insights, map, side panel) fits in `100dvh`. The map takes all remaining space; only side panels scroll internally. On phones: map full-screen, panels as a bottom sheet. The same applies to the portfolio embed on the altru.dev homepage.

UI rule (applies to every phase): *simple on the surface, meaningful detail on demand.* A visitor with no training should understand the map in 5 seconds.

---

## Phase 0 — App shell that fits the window (prerequisite) — ✅ shipped in v0.3

- Single-screen grid: top bar (logo · input · mode) → slim insight strip (chips, expandable) → map | side panel.
- Collapse the big hero once a map is loaded (input moves into the top bar).
- Insight cards become a one-row strip of chips; click to expand detail in the side panel.
- Side panel = tabs: *Selected · Ripple · Outside · Insights*; each scrolls internally.
- Phone: map fills the screen, panel is a draggable bottom sheet.
- **Done when:** at 1366×768, 1920×1080 and 390×844 the document never scrolls (`document.scrollingElement.scrollHeight === innerHeight`), all features reachable.

## Phase 1 — Time (the map breathes) — ✅ shipped in v0.4

- **Account:** timeline slider from first `created_at` to today. Repos appear at birth; glow intensity = recency of `pushed_at`; untouched repos fade. Play button animates the history. *(Data already in the one repo-list call.)*
- **Repo:** commit timeline from `/repos/{o}/{r}/commits?per_page=100` (1 call). File-level "first seen / last touched" needs per-commit file lists → token-only, or via the snapshot service (Phase 7).
- **Done when:** dragging the slider re-renders in <16 ms per frame for 100 repos; activity glow visible without explanation. *(Measured: under 1 ms per frame for 100 repos.)*
- Honest limit: GitHub only gives each repo's *last* push, so before that date the map makes no claim about activity (no glow, no fade).

## Phase 2 — Health (vital-sign rings) — ✅ shipped in v0.5

- Ring around each object: green / amber / grey.
- **Account signals (no extra calls):** has description, license, archived, open issues, days since push, has README (already fetched), has manifest.
- **Account signals (token or snapshot):** tests folder, CI workflow present.
- **Repo signals:** per file — test coverage hint (a test file references it), hub-without-tests warning, size, unknown runtime loads.
- "Needs attention" list in the side panel, sorted by risk = reach × missing safety.
- **Done when:** every ring has a one-line "why" on hover.
- Not yet: tests folder / CI workflow per repo in account mode (needs a token or the Phase 7 snapshot); file size signal.

## Phase 3 — Meaning (group by purpose, not by name) — ✅ shipped in v0.6

- Group toggle: *Family · Purpose · Language*.
- Purpose from repo `topics` + description keywords (deterministic classifier first: agent safety/assurance, accessibility, games, privacy tools, web apps, developer tools, research…). Optional AI labelling later, clearly marked as a guess. *(Not done — the deterministic version reads altrudev well.)*
- **Done when:** the altrudev map shows readable purpose clusters with a legend, and every label is explainable ("matched: 'assurance', 'agent'").

## Phase 4 — Ghost links (what *should* be connected) — ✅ shipped in v0.7

- Faint dotted lines between repos that never reference each other but clearly belong together: description/README similarity (TF-IDF cosine, in-browser) + shared dependencies + same family.
- Side panel: "Suggested links" with a one-click **copy README snippet** ("## Related projects …").
- Optional: suggested file links inside a repo (e.g. a doc that should mention a script). *(Not done yet.)*
- **Done when:** for altrudev it proposes links for most of the 37 standalone repos, each with a stated reason.

## Phase 5 — Zoom all the way in (semantic zoom) — ✅ shipped in v0.8

- One continuous zoom: account → repo → file → functions/classes inside a file.
- Function extraction per language (JS/TS, Python, Go, Rust, PHP first); call edges within a file; cross-file calls where imports make them unambiguous.
- **Done when:** zooming into a file shows its functions as objects and switching a function off ripples to its callers.
- Limits: static reading only — calls through variables/dynamic dispatch are not followed; `obj.name()` is matched by name; Java/Kotlin/C#/C/C++/Swift/Dart/Lua have no function reader yet; single-file HTML apps (inline `<script>`) aren't opened yet.

## Phase 6 — Movement (watch it run)

- Pick an entry point (web page, CLI script, workflow, `main`) → particles travel along edges in load/run order (BFS depth), so structure becomes behaviour.
- Workflows: show job → step → script → tool chains as a flow.
- **Done when:** picking `.github/workflows/*.yml` in PWX animates workflow → `safeaudit.sh` → gitleaks/trivy/semgrep.

## Phase 7 — Living portfolio on the altru.dev homepage

- Read-only, window-fitting embed of the altrudev account map on the homepage; click a repo → its product page (if one exists in the altru.dev products table) or GitHub.
- **Snapshot service** (hybrid, avoids visitor rate limits): a small script on the VPS (cron, using the existing `gh` login) builds `ripple-snapshot.json` (repos, links, health, timeline) a few times a day and uploads it to altru.dev. The embed loads the JSON — zero GitHub calls from visitors, instant load.
- Same snapshot unlocks token-level detail (tests, CI, commit history) for Phases 1–2 without visitors needing a token.
- **Done when:** homepage map loads in <1 s, fits the hero area without scrolling, and works on mobile.

---

## Later / ideas parked

- Compare two commits/branches → visual drift (ties into MCP DriftGuard).
- Private repos via GitHub App instead of pasted tokens.
- Engine reuse: same renderer for interactive quotes, agent-permission previews, living agreements (the original "configurator" idea).
- Export a map as an image/SVG for READMEs.

## Working rules for contributors (and AI sessions)

1. One `index.html`, vanilla JS, no build step, no frameworks. CDN only for JSZip.
2. Keep the CORE section pure (no DOM) so `tests/core.test.js` can run it in Node.
3. Every change: run `node tests/core.test.js`, then `node tests/browser.check.js`, then a real-data check after deploying (see HANDOVER.md).
4. Deploy = copy `index.html` to the live path, back up the previous file first, verify the live file's SHA-256 matches.
5. Plain language in the UI. No jargon on the surface.
