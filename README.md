<p align="center">
  <img src="public/assets/logo.png" width="88" alt="v2d logo" />
</p>

<h1 align="center">v2d — Wireless Voice Deck & Open Plugin Marketplace</h1>

<p align="center">
  English · <a href="README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <a href="https://v2d.illli.cc"><img src="https://img.shields.io/badge/Website-v2d.illli.cc-554AF5?style=flat-square" alt="Website" /></a>
  <a href="https://v2d.illli.cc/en/plugins/"><img src="https://img.shields.io/badge/Marketplace-Browse%20Plugins-167C2C?style=flat-square" alt="Marketplace" /></a>
  <a href="https://v2d.illli.cc/en/create/"><img src="https://img.shields.io/badge/Studio-Build%20a%20Plugin-141522?style=flat-square" alt="Visual Studio" /></a>
  <a href="https://github.com/illli-studio/v2d/actions"><img src="https://img.shields.io/github/actions/workflow/status/illli-studio/v2d/validate-plugins.yml?style=flat-square&label=CI" alt="CI" /></a>
</p>

<p align="center">
  Turn your phone into a low-latency local Wi-Fi microphone and swipeable desktop remote.<br />
  Zero hardcoded integrations — browse, install, build, and share declarative plugins openly.
</p>

---

## Highlights

- **Open Plugin Marketplace** — Browse plugins right inside v2d Desktop or at [v2d.illli.cc/en/plugins](https://v2d.illli.cc/en/plugins/). One click to install; cards sync immediately to your phone with zero client rebuilds.
- **Portable `.v2dplugin` Files** — Each plugin bundles its icon, window matching rules, hooks, and buttons into a single JSON file you can import or share offline.
- **Emoji or Image Icons** — Don't have an SVG? Pick any Emoji (like `🎬`, `🎵`, `📊`) or upload a PNG/SVG in [Visual Plugin Studio](https://v2d.illli.cc/en/create/) — ready in 30 seconds.
- **Declarative & Transparent** — Pure `schemaVersion: 2` JSON with universal desktop primitives (`focus`, `hotkey`, `send_text`, `compose`, `uia`, `reset`). No arbitrary executable scripts.
- **Bilingual Website & Edge Delivery** — Auto-detects English & Chinese (`v2d.illli.cc/en/` & `v2d.illli.cc/zh/`), zero-dependency build, deployed globally on Cloudflare Pages.

---

## Official Plugins

| Plugin | Category | Hook Sync | Download |
| --- | --- | :---: | --- |
| **ChatGPT** | AI Assistants | Yes | [chatgpt.v2dplugin](https://v2d.illli.cc/downloads/chatgpt.v2dplugin) |
| **WorkBuddy** | AI Assistants | Yes | [workbuddy.v2dplugin](https://v2d.illli.cc/downloads/workbuddy.v2dplugin) |
| **Claude Code** | AI Assistants | Yes | [claude-code.v2dplugin](https://v2d.illli.cc/downloads/claude-code.v2dplugin) |
| **Cursor** | AI Assistants | Yes | [cursor.v2dplugin](https://v2d.illli.cc/downloads/cursor.v2dplugin) |

Live Marketplace Index API:

```text
https://v2d.illli.cc/registry.json
```

---

## Build & Submit a Plugin in 30 Seconds

1. Open [Visual Plugin Studio](https://v2d.illli.cc/en/create/), pick a template or Emoji icon, and add your shortcut buttons.
2. Click **Download `.v2dplugin`** and import it into v2d Desktop (**Plugins → Import**) to test on your phone.
3. Publish to the official marketplace via:
   - **Pull Request**: Add `plugins/<id>/plugin.json` (+ optional `icon.svg`), run `npm run build`, and open a PR.
   - **No Git?**: Paste your JSON into the [Plugin Submission Form](https://github.com/illli-studio/v2d/issues/new?template=plugin-submission.yml).

---

## Local Build & Cloudflare Pages

Zero npm dependencies required (Node.js 18+):

```bash
npm run build
```

Cloudflare Pages settings:
- **Build command**: `npm run build`
- **Build output directory**: `dist`
- **Custom domain**: `v2d.illli.cc`

---

## License

MIT © [illli-studio](https://github.com/illli-studio)
