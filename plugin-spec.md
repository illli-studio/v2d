# v2d Declarative Plugin Specification (schemaVersion: 2)

Official Site: https://v2d.illli.cc
Marketplace Registry: https://v2d.illli.cc/registry.json
Repository: https://github.com/illli-studio/v2d

## Overview
A v2d plugin is a single self-contained JSON file (`<id>.v2dplugin` or `plugins/<id>/plugin.json`).
No executable scripts or binary code are allowed. The desktop client executes declarative primitives safely and syncs cards to the WeChat Mini Program automatically.

## Required Fields
- `schemaVersion`: `2`
- `id`: lowercase slug matching `/^[a-z0-9][a-z0-9-_]{0,48}$/` (must match folder name when submitting a PR to `plugins/<id>/`)
- `name`: display name shown in desktop & mobile
- `version`: semver string, e.g. `"1.0.0"`
- `author`: GitHub handle or studio name
- `category`: one of `"ai"`, `"media"`, `"office"`, `"tools"`
- `description`: concise Chinese description (and optional `descriptionEn` for English)
- `icon`: Emoji string (e.g. `"🎬"`, `"📊"`, `"🎵"`) OR `data:image/svg+xml;base64,...` / `data:image/png;base64,...` OR inline `<svg ...>` (optional; falls back to initial letter)
- `iconBg`: hex background color for the icon tile, e.g. `"#eef2ff"` or `"#ffffff"`
- `detect`:
  - `aliases`: string[]
  - `windowPatterns`: string[] (lowercase substrings matched against desktop window/process titles)
  - `startAppPatterns`: string[] (Windows StartApps matching keywords)
  - `exePaths`: string[] (supports `$HOME`, `$LOCALAPPDATA`, `$APPDATA`, `$PROGRAMFILES`, `$PROGRAMFILES86`)
  - `cliNames`: string[]
  - `sessionDirs`: string[]
  - `alwaysShowRunning`: boolean (set `true` for hotkey-driven or CLI tools that should always show action buttons)
- `hook`:
  - `schema`: `"none"` | `"nested"` | `"cursor"`
  - `configPaths`: string[]
  - `events`: string[]
- `actions`: non-empty array of button definitions:
  - `id`: unique slug within plugin
  - `label`: short button text (recommended <= 6 Chinese chars or <= 16 English chars)
  - `hint`: optional short subtitle (e.g. `"Ctrl + Shift + R"`)
  - `icon`: one of `"window"`, `"voice"`, `"mic"`, `"check"`, `"stop"`, `"spark"`, `"send"`, `"refresh"`, `"left"`, `"right"`, `"translate"`, `"pen"`, `"command"`
  - `kind`: `"primary"` | `"secondary"` | `"danger"`
  - `when`: `"always"` | `"stopped"` | `"running"` | `"waiting_approval"` | `"running_or_wait"` | `"voice_active"` | `"running_no_voice"`
  - `ui`: optional `"compose"` (tells mobile app to open keyboard-docked text input sheet and send user text)
  - `autoMic`: optional boolean (auto-starts phone mic when tapped)
  - `exec`:
    - `{ "type": "focus" }`
    - `{ "type": "hotkey", "chord": "Ctrl + Shift + R" }`
    - `{ "type": "send_text", "text": "继续" }` (omit `text` when `ui: "compose"`)
    - `{ "type": "uia", "target": "approve" | "stop" | "new_chat" | "voice" | "dictate" | "composer" }`
    - `{ "type": "reset" }`

## Example Minimal Plugin
```json
{
  "schemaVersion": 2,
  "id": "notion",
  "name": "Notion",
  "version": "1.0.0",
  "author": "your-github-id",
  "category": "office",
  "tags": ["笔记", "文档"],
  "tagsEn": ["Notes", "Docs"],
  "description": "手机快捷新建 Notion 页面、全局搜索与语音速记",
  "descriptionEn": "Quickly open Notion search, create pages, and dictate notes from your phone.",
  "icon": "📝",
  "iconBg": "#f5f5f7",
  "detect": {
    "windowPatterns": ["notion"],
    "exePaths": ["$LOCALAPPDATA/Programs/Notion/Notion.exe"],
    "alwaysShowRunning": true
  },
  "hook": { "schema": "none", "configPaths": [], "events": [] },
  "actions": [
    { "id": "focus", "label": "切到 Notion", "icon": "window", "kind": "primary", "when": "always", "exec": { "type": "focus" } },
    { "id": "search", "label": "快速搜索", "hint": "Ctrl + K", "icon": "command", "kind": "secondary", "when": "always", "exec": { "type": "hotkey", "chord": "Ctrl + K" } },
    { "id": "new_page", "label": "新建页面", "hint": "Ctrl + N", "icon": "pen", "kind": "secondary", "when": "always", "exec": { "type": "hotkey", "chord": "Ctrl + N" } },
    { "id": "compose", "label": "发文字速记", "icon": "send", "kind": "secondary", "when": "always", "ui": "compose", "exec": { "type": "send_text" } }
  ]
}
```

## Publishing a Plugin via Pull Request
1. Fork https://github.com/illli-studio/v2d
2. Create `plugins/<id>/plugin.json` (and optional `plugins/<id>/icon.svg`)
3. Run `npm run build` (Node.js 18+, zero dependencies) to validate schema and update `registry.json` + `plugins/dist/<id>.v2dplugin`
4. Open a PR to `main`.
