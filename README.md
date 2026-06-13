# Obsidian Codex Bridge

Obsidian Codex Bridge is an Obsidian desktop plugin that exposes a local web UI and API for asking scoped questions over the active vault through the existing `codex-ai-agent` Obsidian plugin.

It replaces the retired Docker-based `obsi-codex-gateway`. The bridge runs inside Obsidian, reads the vault through the local filesystem path, delegates answers to `codex-ai-agent.bridgeAsk()`, streams responses over SSE, and routes confirmed QA captures into the selected scope's Knowledge Triage flow. The bridge does not spawn Codex directly.

## Features

- Local web UI and API at `http://127.0.0.1:43110`.
- Scope-restricted Markdown retrieval.
- SSE streaming for long Codex answers.
- Desktop-prototype-based full-height chat workspace with a scoped sidebar, admin-only System Settings page, Sub2/Creeperxco-backed login/register, account management, and internal chat scrolling.
- Knowledge scope selection is available from a composer bottom-left popup, while scope management, QA, account management, and disaster backup live under System Settings; the topbar stays free of scope/model/share controls.
- Desktop-sourced black-background logo assets are bundled under `dist/assets`; the sidebar brand, welcome mark, assistant avatar, favicon, and iOS Web App icon all use `/assets/bridge-logo.png`. Knowledge Triage uses the canvas mascot ported from `/Users/hinaw/Desktop/creepee.html`: idle by default, waves once on click, and loops its charge animation while an agent request is running.
- Local bridge sessions via `X-Bridge-Session`; asking and rating require a logged-in Sub2/Creeperxco user.
- Persistent per-user chat history in the sidebar, filtered by the logged-in user and their allowed scopes.
- Sub2 admin users can manage each user's allowed knowledge scopes from System Settings.
- Sub2 admin users can configure and run Cloudflare R2 disaster backups from System Settings; the R2 token is stored in macOS Keychain, not in vault JSON.
- Assistant messages expose icon-only copy, rating, and QA write-back actions. Rating and QA confirmation panels stay hidden until the user opens them from the message tools.
- Five-star answer rating.
- User-confirmed QA capture whenever retrieval finds no direct knowledge-base source; confirmation first runs duplicate/conflict preflight, then creates a QA-sourced Knowledge Triage record.
- Dedicated Knowledge Triage route for conversational inbox-style knowledge capture. It delegates to `codex-ai-agent.bridgeAsk()` with a loaded `knowledge-triage` skill context, while Sub2 admin confirmation still controls ordinary-user writes and promotions.
- Legacy direct QA Markdown rotation remains available for older records at 4 MB per file; new QA confirmations follow the Knowledge Triage inbox flow.
- Triage inbox Markdown rotation at 4 MB per file.
- Risk review block when a captured QA answer later drops below the rating threshold.
- Per-user trust score with outlier penalty.
- Obsidian settings tab for port, token, target agent plugin id, QA rotation settings, and scopes.
- Repeatable patch script for adding `bridgeAsk()` to the installed `codex-ai-agent` bundle.

## Project Layout

```text
/Users/hinaw/obsidian-codex-bridge
├── src/core        # Tested core logic
├── src/main.js     # Obsidian plugin entry
├── src/web         # Built-in web UI assets
├── test            # Node tests
├── dist            # Built plugin files
└── scripts         # Build/install/backup helpers
```

Installed plugin files:

```text
/Users/hinaw/Library/Mobile Documents/com~apple~CloudDocs/obsidian vault/knowledge vault/.obsidian/plugins/obsidian-codex-bridge
```

Plugin data is stored by Obsidian under the plugin id in the active vault.

The bridge depends on the installed Codex agent plugin:

```text
/Users/hinaw/Library/Mobile Documents/com~apple~CloudDocs/obsidian vault/knowledge vault/.obsidian/plugins/codex-ai-agent
```

## Development

```bash
cd /Users/hinaw/obsidian-codex-bridge
npm install
npm run verify
```

Patch the installed `codex-ai-agent` bundle after a fresh install or upstream update:

```bash
node scripts/patch-codex-ai-agent.mjs
```

Install the built plugin into the active vault:

```bash
VAULT="/Users/hinaw/Library/Mobile Documents/com~apple~CloudDocs/obsidian vault/knowledge vault"
PLUGIN_DIR="$VAULT/.obsidian/plugins/obsidian-codex-bridge"
mkdir -p "$PLUGIN_DIR"
cp dist/main.js dist/manifest.json dist/styles.css "$PLUGIN_DIR/"
rm -rf "$PLUGIN_DIR/assets"
cp -R dist/assets "$PLUGIN_DIR/assets"
node scripts/enable-plugin.mjs "$VAULT/.obsidian/community-plugins.json" obsidian-codex-bridge
```

Restart Obsidian or disable/enable the plugin after installing a new build. After each release, append the verified change record to the maintenance document at `dev/obsidian-codex-bridge.md`.

## API

```text
GET  /api/health
GET  /api/auth/me
POST /api/auth/register
POST /api/auth/login
POST /api/auth/send-verify-code
POST /api/auth/login/2fa
POST /api/auth/logout
GET  /api/settings
GET  /api/state
GET  /api/history
GET  /api/admin/users
PUT  /api/admin/users/:id/permissions
GET  /api/admin/backup
PUT  /api/admin/backup
POST /api/admin/backup/run
POST /api/ask/stream
POST /api/rate
POST /api/qa/confirm
GET  /api/triage/records
POST /api/triage/agent
POST /api/triage/propose
POST /api/triage/:id/confirm
POST /api/triage/:id/promote
```

If a server token is configured in Obsidian settings, API calls must include:

```text
Authorization: Bearer <token>
```

Logged-in web users are tracked separately with:

```text
X-Bridge-Session: <local-session-token>
```

The API token protects the local service; the user session identifies which Sub2 user asked or rated an answer. This keeps trust scoring meaningful instead of relying on an editable username field.

Admin endpoints require a Sub2 user whose role is `admin`, `administrator`, or `owner`. Admin users always have access to every configured scope. Ordinary users keep full access until an admin saves an explicit scope list for them; after that, asking and QA write-back are restricted to the saved scopes.

`GET /api/history` requires a logged-in bridge session and returns only messages owned by the current Sub2 user, further filtered by the user's current scope permissions. The public `/api/state` response does not expose the recent message list.

Knowledge Triage writes follow the Codex `knowledge-triage` inbox policy. The web UI exposes `Knowledge Triage`, a dedicated conversational triage view. `POST /api/triage/agent` sends the user's message, scoped retrieval context, and a loaded `knowledge-triage` skill context to `codex-ai-agent.bridgeAsk()`. Codex returns a structured JSON decision; the bridge then performs the actual write or queue action. Ordinary-user writes stay `pending_write` until a Sub2 admin confirms them. If the current user is a Sub2 admin, accepted agent decisions write directly to the selected scope inbox. Promotions from inbox material into a formal Markdown target require admin confirmation; admin users can promote directly.

QA confirmations use the same downstream flow as Knowledge Triage. `POST /api/qa/confirm` is only available for knowledge-gap answers, searches the current scope for similar material, asks the agent for a duplicate/conflict decision, and only then creates a triage record with `sourceType: "qa"`. Admin users write that QA-sourced record directly to the selected scope inbox; ordinary users submit it to the admin confirmation queue. The QA page is therefore a management view for QA-sourced KT records, not a direct `00-qa` writer.

## Data Storage

The browser is not the source of truth. It only stores the current local bridge session token and optional API token in `localStorage`:

```text
obsidian-codex-bridge-session
obsidian-codex-bridge-api-token
```

Plugin settings are persisted by Obsidian in the active vault:

```text
.obsidian/plugins/obsidian-codex-bridge/data.json
```

High-growth runtime state is persisted in SQLite:

```text
.obsidian/plugins/obsidian-codex-bridge/bridge.sqlite
```

The SQLite database has separate tables for `users`, `sessions`, `messages`, `qa_records`, `triage_records`, and `user_permissions`, with indexes for user history, scope filtering, and triage queues. On first SQLite startup, old `data.json.state` content is migrated into `bridge.sqlite`; after migration, `data.json` keeps only `settings`. `POST /api/rate` appends a rating inside the message row, recalculates the weighted average, updates the rating user's trust stats, then persists the updated state to SQLite.

## Cloudflare Disaster Backup

Preferred flow: log in to the web UI as a Sub2 admin, open `系统设置 -> 灾备`, fill Cloudflare Account ID, R2 bucket, API Token, and repo path, then click `保存灾备配置`. The API token is written to macOS Keychain under `obsidian-codex-bridge-cloudflare-r2`; `data.json` only stores non-secret settings and returns `hasToken`, never the raw token.

The admin route can run `Dry-run 检查` first, then `立即备份到 R2`. These buttons call:

```text
GET  /api/admin/backup
PUT  /api/admin/backup
POST /api/admin/backup/run
```

The project also keeps a CLI-compatible R2 backup script for maintenance or automation:

```bash
cd /Users/hinaw/obsidian-codex-bridge
CLOUDFLARE_ACCOUNT_ID="<account-id>" \
CLOUDFLARE_API_TOKEN="<api-token-with-r2-edit>" \
CF_BACKUP_BUCKET="obsidian-codex-bridge-backup" \
npm run backup:cf
```

The script packages:

- `.obsidian/plugins/obsidian-codex-bridge/bridge.sqlite`
- `.obsidian/plugins/obsidian-codex-bridge/data.json`
- `.obsidian/community-plugins.json`
- `dev/obsidian-codex-bridge.md`
- `repo/HEAD`

It ensures the R2 bucket exists, then uploads an archive under `obsidian-codex-bridge/<timestamp>/` with Wrangler `--remote`. `npm run backup:cf -- --dry-run` validates local backup packaging without touching Cloudflare. The backend resolves common macOS `npx` locations explicitly so Obsidian's GUI launch environment does not need to inherit the user's shell PATH.

## Safety

- The server binds to `127.0.0.1` by default.
- Do not expose it publicly without a token and a reverse-proxy authentication layer.
- Requests flow as `web UI -> obsidian-codex-bridge -> codex-ai-agent.bridgeAsk() -> codex-ai-agent adapter`.
- Codex execution is owned by `codex-ai-agent`; the bridge only delegates to its public `bridgeAsk()` hook.
- Bridge requests ask `codex-ai-agent` for read-only, no-network answers.
- QA write-back is done by the plugin itself only after retrieval returns a knowledge-gap suggestion and the user confirms it, inside the selected scope only. The bridge runs duplicate/conflict preflight first, then records the QA as a Knowledge Triage item for inbox confirmation. Rating and complexity thresholds do not control whether the prompt appears.
- Triage intelligence is delegated to Codex through `codex-ai-agent.bridgeAsk()` with the `knowledge-triage` skill context loaded, but write-back is still done by the plugin itself, inside the selected scope only. Ordinary-user writes and all non-admin promotions wait for Sub2 admin confirmation.
- Login, registration, verification codes, 2FA challenges, and admin roles are delegated to Sub2/Creeperxco. The bridge stores only local session metadata, Sub2 user snapshots, ratings, trust, QA records, and optional per-user scope permissions.
