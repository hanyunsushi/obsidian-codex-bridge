# AGENTS.md

## Project Rules

- Keep the bridge as an Obsidian plugin, not a Docker service.
- Do not add a direct Codex spawn path to this bridge. Delegate answer generation to the enabled `codex-ai-agent` plugin through `bridgeAsk()`.
- Keep `scripts/patch-codex-ai-agent.mjs` repeatable because upstream `codex-ai-agent` updates can overwrite the installed bundle.
- Keep core behavior in `src/core` testable without Obsidian.
- Run `npm run verify` before publishing or installing a new build.
- After each update/release, clean temporary files and test servers.
- Preserve scope safety: no scope path may escape the vault root.
- Keep QA write-back inside the selected scope.

## Release Checklist

1. Run `npm run verify`.
2. Run `node scripts/patch-codex-ai-agent.mjs` if `codex-ai-agent` was freshly installed or updated.
3. Copy `dist/main.js`, `dist/manifest.json`, and `dist/styles.css` into the vault plugin directory.
4. Restart or reload the Obsidian plugins.
5. Verify `GET /api/health`.
6. Commit and push the source repo.
7. Clean temporary test folders, stopped services, and obsolete gateway artifacts.
