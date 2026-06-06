# AGENTS.md

## Project Rules

- Keep the bridge as an Obsidian plugin, not a Docker service.
- Do not add a long-running Codex process. Start Codex only for a request and stop it when the turn completes.
- Keep core behavior in `src/core` testable without Obsidian.
- Run `npm run verify` before publishing or installing a new build.
- After each update/release, clean temporary files and test servers.
- Preserve scope safety: no scope path may escape the vault root.
- Keep QA write-back inside the selected scope.

## Release Checklist

1. Run `npm run verify`.
2. Copy `dist/main.js`, `dist/manifest.json`, and `dist/styles.css` into the vault plugin directory.
3. Restart or reload the Obsidian plugin.
4. Verify `GET /api/health`.
5. Commit and push the source repo.
6. Clean temporary test folders, stopped services, and obsolete gateway artifacts.
