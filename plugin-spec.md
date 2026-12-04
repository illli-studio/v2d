# v2d Declarative Plugin Specification (schemaVersion: 2)

Official Site: https://v2d.illli.cc
Marketplace Registry: https://v2d.illli.cc/registry.json
Public Repository & Releases: https://github.com/illli-studio/v2d

## Local Plugin Directories (AI Agents Can Write Directly Here!)
- **Windows**: `%APPDATA%\dev.v2d.desktop\plugins\<id>\plugin.json`
- **macOS**: `~/Library/Application Support/dev.v2d.desktop/plugins/<id>/plugin.json`

After saving `plugin.json` to the folder above, click **Plugins → Scan** inside v2d Desktop (or restart) to load and sync the card to mobile immediately.

## Required Fields
- `schemaVersion`: `2`
- `id`: lowercase slug matching `/^[a-z0-9][a-z0-9-_]{0,48}$/`
- `name`: display name shown in desktop & mobile
- `version`: semver string, e.g. `"1.0.0"`
- `author`: GitHub handle
- `category`: `"ai"` | `"media"` | `"office"` | `"tools"`
- `description`: concise Chinese description (plus optional `descriptionEn` for English)
- `icon`: Emoji string (e.g. `"🎬"`, `"📊"`, `"🎵"`) OR `data:image/svg+xml;base64,...` OR inline `<svg ...>` (or place `icon.svg` next to `plugin.json`)
- `iconBg`: hex background color, e.g. `"#eef2ff"`
- `detect`:
  - `aliases`: string[]
  - `windowPatterns`: string[] (lowercase substrings matched against Windows & macOS desktop windows / app names)
  - `startAppPatterns`: string[] (matches Windows StartApps and macOS `/Applications/*.app` names)
  - `exePaths`: string[] (include BOTH Windows paths like `$LOCALAPPDATA/...` AND macOS paths like `/Applications/<App>.app`)
  - `cliNames`: string[]
  - `sessionDirs`: string[]
  - `alwaysShowRunning`: boolean (set `true` for hotkey-driven or CLI apps)
- `hook`: `{ "schema": "none" | "nested" | "cursor", "configPaths": [], "events": [] }`
- `actions`: array of mobile deck buttons (100% cross-platform on Windows & macOS):
  - `id`, `label`, `hint?`, `hintMac?` (optional macOS display hint; `Mod +` auto-renders as `Ctrl +` on Windows and `⌘ +` on macOS), `icon?` (`window`|`voice`|`mic`|`check`|`stop`|`spark`|`send`|`refresh`|`left`|`right`|`translate`|`pen`|`command`), `kind` (`primary`|`secondary`|`danger`), `when` (`always`|`stopped`|`running`|`waiting_approval`|`running_or_wait`|`voice_active`|`running_no_voice`), `ui?` (`"compose"`), `autoMic?` (boolean)
  - `exec`:
    - `{ "type": "focus" }`
    - `{ "type": "hotkey", "chord": "Mod + Shift + R", "chordMac?": "Option + Cmd + P" }` (`Mod` automatically resolves to `Ctrl` on Windows and `Cmd` on macOS!)
    - `{ "type": "send_text", "text": "继续" }` (omit `text` when `ui: "compose"`)
    - `{ "type": "uia", "target": "approve" | "stop" | "new_chat" | "voice" | "dictate" | "composer" }` (Windows UIA & macOS Accessibility AXUIElement)
    - `{ "type": "reset" }`

## Built-in `v2d` CLI & Localhost Diagnostic API (Self-Healing Loop for AI Agents)
Install the zero-dependency `v2d` CLI in one click via **v2d Desktop → Settings → v2d CLI**, or call `http://127.0.0.1:39472` directly while v2d Desktop is running:

| CLI Command | Localhost Endpoint | Purpose |
| :--- | :--- | :--- |
| `v2d status` | `GET /v1/status` | Desktop version, OS/arch, plugins directory path |
| `v2d doctor` | `GET /v1/doctor` | Full health check of installed plugins, paths & live status |
| `v2d windows [query]` | `GET /v1/windows?q=...` | List real visible desktop windows seen by v2d's native engine |
| `v2d apps [query]` | `GET /v1/apps?q=...` | List installed Windows StartApps / macOS `.app` bundles |
| `v2d plugins` | `GET /v1/plugins` | Full JSON state of installed plugins |
| `v2d validate <file>` | `POST /v1/plugins/validate` | Validate `plugin.json` schema, `when`, `uia.target`, and `chord` / `chordMac` against the real Rust parser |
| `v2d reload` | `POST /v1/plugins/reload` | Hot-reload all plugins from disk & push updated cards to phone |
| `v2d test <id> <action> [text]` | `POST /v1/plugins/:id/action` | Live-execute a plugin action for immediate end-to-end verification |
| `v2d toggle <id> on\|off` | `POST /v1/plugins/:id/toggle` | Enable or disable a plugin |

Recommended AI Agent workflow:
1. Run `v2d windows <app>` and `v2d apps <app>` to capture real window titles, process names, and AppIDs (never guess!).
2. Write `plugin.json` into the local plugins folder (returned by `v2d status`).
3. Run `v2d validate <path/to/plugin.json>` until `ok: true`.
4. Run `v2d reload` and verify with `v2d test <id> focus` (or another action).

## Contributing to the Official Marketplace
1. Fork https://github.com/illli-studio/v2d
2. Add `plugins/<id>/plugin.json` (and optional `icon.svg`)
3. Run `npm run build` (Node.js 18+, zero dependencies)
4. Open a Pull Request to `main`.
