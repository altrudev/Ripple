# Ripple

**See what breaks before you touch it.** Paste a GitHub repo, switch something off, and watch the ripple.

[**Try it in your browser →**](https://altru.dev/apps/ripple/try) · no install, no account, no upload

[![Ripple: switching off weaklink.py in altrudev/RadialD — 17 files feel it](assets/ripple-demo.gif)](https://altru.dev/apps/ripple/try)

Ripple turns code into a live map. Every file (code, scripts, configs, workflows, docs) becomes an object, linked by what it imports, runs, mentions or uses. Switch any object off and a ripple spreads through everything that depends on it, closest first, with a plain count of how much would be affected.

## What you can do with it

| | |
|---|---|
| **Map a repo** | Paste `github.com/owner/repo`, or open a `.zip` of any project (read in your browser, nothing uploaded). |
| **Map a whole account** | Paste `github.com/owner`: every repo becomes one object, grouped by purpose, family or language, with health rings and suggested links between related projects. With your own token, private repos are included. |
| **Switch things off** | Turn off a file, a package, a GitHub Action or a container image and see what breaks. |
| **Replay history** | The time bar replays commits: files appear as they were added, each commit lights up what changed. |
| **Look inside a file** | Zoom into a code file to see its functions and calls, and ripple through them. |
| **Export what needs attention** | Take the riskiest-first list with you: a checklist (`.md`), a spreadsheet (`.csv`), or an **agent brief**, a step-by-step work order a coding agent can follow that names the load-bearing files to leave alone. Each repo gets a one-tap link to the GitHub page that fixes it. |
| **Add a lens** | Drop in a [pqdocket](https://github.com/altrudev/PostQuantum) scan to see quantum-vulnerable crypto, or a [Living Architecture Nodes](https://github.com/altrudev/living-architecture-nodes) export to see which files have stale or missing architecture notes. |

## What it tells you

- What everything leans on most, and how far a break would spread
- Files nothing uses (leftovers, or entry points)
- Packages installed but never imported
- References to files that don't exist
- Code loaded by name at runtime that no static map can see
- For an account: standalone repos, families, shared outside packages, repos worth a look

Every judgment shows its reason. When something can't be known from the code, Ripple says so instead of guessing.

## What it reads

**21 languages:** JavaScript, TypeScript, Python, Go, Rust, Java, Kotlin, Scala, C, C++, C#, PHP, Ruby, Swift, Dart, Lua, Solidity, GDScript (Godot), Shell, HTML, CSS, plus Vue and Svelte components and service workers.

**Also:** GitHub workflows and YAML, Dockerfiles, Markdown links, Godot scenes, and manifests (`package.json`, `pyproject.toml`, `requirements.txt`, `Cargo.toml`, `go.mod`, `pubspec.yaml`).

## Privacy

Ripple runs entirely in your browser. It has no server, no account and no tracking. The page only connects to GitHub (`api.github.com`, `raw.githubusercontent.com`), and a Content Security Policy enforces that. The page also loads its zip reader from cdnjs (pinned with an integrity hash) and its fonts from Google Fonts. An optional GitHub token stays in memory for that tab and is never stored.

## How it compares

GitHub Next once explored this idea with [Repo Visualizer](https://githubnext.com/projects/repo-visualization/), a prototype that drew a static diagram of a repository and refreshed it with a GitHub Action. That project is archived and its hosted visualizer is no longer available. Ripple picks the idea up and makes it interactive: switch things off, replay history, look inside files, map whole accounts and add lenses, all in the browser.

## How it's built

One self-contained `index.html`, vanilla JavaScript, no build step. Drop it on any static host.

- **Core** (between `// ===== CORE START =====` and `// ===== CORE END =====`): per-language readers produce one graph of nodes and edges. Pure functions, tested in Node.
- **UI**: canvas force map, panels, ripple animation, time bar, lenses.
- **Example**: the page opens on a saved copy of [altrudev/RadialD](https://github.com/altrudev/RadialD) so a first visit costs no GitHub calls. `node tools/make-example.js owner/repo` refreshes or swaps it.

```
node tests/core.test.js       # parser, graph, lens and safety tests, no dependencies
node tests/browser.check.js   # browser checks (needs Playwright + Chromium)
```

See [ROADMAP.md](ROADMAP.md) for what's next and [SECURITY.md](SECURITY.md) to report a problem.

## License

Apache-2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).

If Ripple helps you, a ⭐ helps other people find it.

— Val (ALTRU.dev)
