# Obsidian Codex Bridge

Obsidian Codex Bridge is an Obsidian desktop plugin that exposes a local web UI and API for asking scoped questions over the active vault through Codex.

It replaces the retired Docker-based `obsi-codex-gateway`. The bridge runs inside Obsidian, reads the vault through the local filesystem path, calls `codex app-server --listen stdio://` on demand, streams responses over SSE, and writes approved QA records back into the selected scope.

## Features

- Local web UI and API at `http://127.0.0.1:43110`.
- Scope-restricted Markdown retrieval.
- SSE streaming for long Codex answers.
- Five-star answer rating.
- QA capture for answers rated at least 4 stars and above the configured complexity threshold.
- QA Markdown rotation at 4 MB per file.
- Risk review block when a captured QA answer later drops below the rating threshold.
- Per-user trust score with outlier penalty.
- Obsidian settings tab for port, token, provider, model, QA thresholds, and scopes.

## Project Layout

```text
/Users/hinaw/obsidian-codex-bridge
├── src/core        # Tested core logic
├── src/main.js     # Obsidian plugin entry
├── src/web         # Built-in web UI assets
├── test            # Node tests
├── dist            # Built plugin files
└── scripts         # Build/install helpers
```

Installed plugin files:

```text
/Users/hinaw/Library/Mobile Documents/com~apple~CloudDocs/obsidian vault/knowledge vault/.obsidian/plugins/obsidian-codex-bridge
```

Plugin data is stored by Obsidian under the plugin id in the active vault.

## Development

```bash
cd /Users/hinaw/obsidian-codex-bridge
npm install
npm run verify
```

Install the built plugin into the active vault:

```bash
VAULT="/Users/hinaw/Library/Mobile Documents/com~apple~CloudDocs/obsidian vault/knowledge vault"
PLUGIN_DIR="$VAULT/.obsidian/plugins/obsidian-codex-bridge"
mkdir -p "$PLUGIN_DIR"
cp dist/main.js dist/manifest.json dist/styles.css "$PLUGIN_DIR/"
node scripts/enable-plugin.mjs "$VAULT/.obsidian/community-plugins.json" obsidian-codex-bridge
```

Restart Obsidian or disable/enable the plugin after installing a new build.

## API

```text
GET  /api/health
GET  /api/settings
GET  /api/state
POST /api/ask/stream
POST /api/rate
```

If a server token is configured in Obsidian settings, API calls must include:

```text
Authorization: Bearer <token>
```

## Safety

- The server binds to `127.0.0.1` by default.
- Do not expose it publicly without a token and a reverse-proxy authentication layer.
- Codex runs with read-only sandbox and no network access in this bridge.
- QA write-back is done by the plugin itself after user rating, inside the selected scope only.
