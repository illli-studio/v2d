<p align="center">
  <img src="public/assets/logo.png" width="88" alt="v2d logo" />
</p>

<h1 align="center">v2d — LAN Voice Deck & Open Plugin Marketplace</h1>

<p align="center">
  English · <a href="README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <a href="https://v2d.illli.cc"><img src="https://img.shields.io/badge/Website-v2d.illli.cc-554AF5?style=flat-square" alt="Website" /></a>
  <a href="https://v2d.illli.cc/plugins/"><img src="https://img.shields.io/badge/Marketplace-7%20Plugins-167C2C?style=flat-square" alt="Marketplace" /></a>
  <a href="https://v2d.illli.cc/create/"><img src="https://img.shields.io/badge/AI%20Builder-Let%20AI%20Build%20Plugins-141522?style=flat-square" alt="AI Builder" /></a>
  <a href="https://v2d.illli.cc/llms.txt"><img src="https://img.shields.io/badge/Agents-llms.txt-6366F1?style=flat-square" alt="llms.txt" /></a>
</p>

<p align="center">
  Turn your phone into a low-latency local Wi-Fi microphone and swipeable desktop remote.<br />
  Zero hardcoded integrations — browse, install, or let your AI Agent build new plugins in seconds.
</p>

---

## Highlights

- **Open Plugin Marketplace** — Browse right inside v2d Desktop or at [v2d.illli.cc/plugins](https://v2d.illli.cc/plugins/). One click to install; cards sync straight to mobile with zero client rebuilds.
- **AI-Native Plugin Creation** — Humans don't need to fill out forms or hand-write JSON. Copy our ready-to-paste prompt at [v2d.illli.cc/create](https://v2d.illli.cc/create/) (backed by [`llms.txt`](https://v2d.illli.cc/llms.txt) & [`plugin-spec.md`](https://v2d.illli.cc/plugin-spec.md)) into Cursor, Claude Code, ChatGPT, or Codex — your AI builds a valid `.v2dplugin` or opens a PR automatically.
- **Emoji or SVG Icons** — Use any Emoji (`🎬`, `📊`, `🎵`) or brand SVG inside a single portable `.v2dplugin` JSON file.
- **Pure Declarative & Safe** — Only safe desktop primitives (`focus`, `hotkey`, `send_text`, `compose`, `uia`, `reset`). Zero arbitrary executables.
- **Bilingual & Edge-Delivered** — Auto-detects English & Chinese (`/en/` & `/zh/`), zero-dependency build, deployed globally on Cloudflare Pages.

---

## Official Plugins

| Plugin | Category | Hook Sync | Single-File Download |
| --- | --- | :---: | --- |
| **ChatGPT** | AI Assistants | Yes | [chatgpt.v2dplugin](https://v2d.illli.cc/downloads/chatgpt.v2dplugin) |
| **WorkBuddy** | AI Assistants | Yes | [workbuddy.v2dplugin](https://v2d.illli.cc/downloads/workbuddy.v2dplugin) |
| **Claude Code** | AI Assistants | Yes | [claude-code.v2dplugin](https://v2d.illli.cc/downloads/claude-code.v2dplugin) |
| **Cursor** | AI Assistants | Yes | [cursor.v2dplugin](https://v2d.illli.cc/downloads/cursor.v2dplugin) |
| 🎬 **OBS Studio** | Media & Live | — | [obs-studio.v2dplugin](https://v2d.illli.cc/downloads/obs-studio.v2dplugin) |
| 📊 **Slide Deck (PPT)** | Office & Slides | — | [powerpoint.v2dplugin](https://v2d.illli.cc/downloads/powerpoint.v2dplugin) |
| 🎵 **Music Remote** | Media & Live | — | [music-remote.v2dplugin](https://v2d.illli.cc/downloads/music-remote.v2dplugin) |

Machine-readable endpoints:
- **Marketplace Registry**: `https://v2d.illli.cc/registry.json`
- **AI Agent Spec**: `https://v2d.illli.cc/llms.txt` & `https://v2d.illli.cc/plugin-spec.md`

---

## Let Your AI Agent Build & Submit a Plugin

1. Open [v2d.illli.cc/create](https://v2d.illli.cc/create/), type any desktop app name, and click **Copy Prompt for AI**.
2. Paste into **Cursor / Claude Code / ChatGPT / Codex**.
3. Either paste the output back to download a `.v2dplugin` immediately, or let your Coding Agent run `npm run build` and open a Pull Request to `illli-studio/v2d`.

---

## Local Build & Cloudflare Pages

Zero npm dependencies (Node.js 18+):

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
