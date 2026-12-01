<p align="center">
  <img src="public/assets/logo.png" width="88" alt="v2d logo" />
</p>

<h1 align="center">v2d (声控台)</h1>

<p align="center">
  <strong>Turn your phone into a low-latency local Wi-Fi microphone & swipeable desktop remote deck.</strong>
</p>

<p align="center">
  English · <a href="README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <a href="https://v2d.illli.cc"><img src="https://img.shields.io/badge/Website-v2d.illli.cc-554AF5?style=flat-square" alt="Website" /></a>
  <a href="https://github.com/illli-studio/v2d/releases/latest"><img src="https://img.shields.io/github/v/release/illli-studio/v2d?style=flat-square&color=167C2C&label=Download" alt="Latest Release" /></a>
  <a href="https://v2d.illli.cc/plugins/"><img src="https://img.shields.io/badge/Plugins-7%20Official-6366F1?style=flat-square" alt="Plugins" /></a>
  <a href="https://v2d.illli.cc/create/"><img src="https://img.shields.io/badge/AI%20Handbook-llms.txt-141522?style=flat-square" alt="AI Handbook" /></a>
</p>

---

## What is v2d?

**v2d** pairs a lightweight desktop app (**Windows** & **macOS**) with a **WeChat Mini Program** over your local Wi-Fi network — zero cloud relays, zero cables, zero configuration:

- **Ultra-Low-Latency LAN Wireless Mic** — Stream 48 kHz PCM voice directly from your phone into a virtual microphone on your computer (`VB-Cable` on Windows / built-in `V2DMicrophone` CoreAudio driver on macOS). Works with any desktop app, voice chat, or AI voice mode.
- **Swipeable Mobile Control Deck** — Scan the QR code once and control desktop apps, global shortcuts, AI approvals, media playback, or slide decks right from your phone.
- **Open Declarative Plugin Ecosystem** — Every app integration is a single safe JSON manifest (`schemaVersion: 2`). Install plugins with one click inside v2d Desktop — no client updates required.
- **AI-Native Plugin Creation** — Don't write JSON by hand. Hand our [AI Plugin Handbook](https://v2d.illli.cc/create/) (or [`llms.txt`](https://v2d.illli.cc/llms.txt)) to Cursor, Claude Code, Codex, or ChatGPT, and your AI writes the plugin directly into your local v2d plugins folder or opens a PR to share it with everyone.

---

## Download

Get the latest desktop binaries from [**GitHub Releases**](https://github.com/illli-studio/v2d/releases/latest) or the [**Official Website**](https://v2d.illli.cc/en/#download):

| Platform | Installer | Notes |
| --- | --- | --- |
| **Windows 10 / 11 (x64)** | `v2d-*-windows-x64-setup.exe` | Guided NSIS installer with shortcuts, auto-start & in-app auto-updates |
| **macOS (Apple Silicon)** | `v2d-*-macos-arm64.dmg` | Standard DMG installer with bundled `V2DMicrophone` virtual audio driver |

### Quick Start

1. Download and open **v2d Desktop** on your Windows or macOS computer.
2. Make sure your phone and computer are on the **same Wi-Fi network**, then scan the pairing QR code with the **WeChat Mini Program**.
3. Open **Plugins → Marketplace** inside v2d Desktop to install the app cards you need — they sync to your phone automatically.

---

## Official Plugin Marketplace

All plugins below can be installed directly inside **v2d Desktop → Plugins → Marketplace** with one click.

| Plugin | Category | Hook Sync | Details |
| --- | --- | :---: | --- |
| **ChatGPT** | AI Assistants | Yes | [Overview](https://v2d.illli.cc/en/plugins/chatgpt/) |
| **WorkBuddy** | AI Assistants | Yes | [Overview](https://v2d.illli.cc/en/plugins/workbuddy/) |
| **Claude Code** | AI Assistants | Yes | [Overview](https://v2d.illli.cc/en/plugins/claude-code/) |
| **Cursor** | AI Assistants | Yes | [Overview](https://v2d.illli.cc/en/plugins/cursor/) |
| 🎬 **OBS Studio** | Media & Live | — | [Overview](https://v2d.illli.cc/en/plugins/obs-studio/) |
| 📊 **Slide Deck (PPT)** | Office & Slides | — | [Overview](https://v2d.illli.cc/en/plugins/powerpoint/) |
| 🎵 **Music Remote** | Media & Live | — | [Overview](https://v2d.illli.cc/en/plugins/music-remote/) |

---

## Let Your AI Build Plugins

You don't need to hand-edit configuration files. Open the [**AI Plugin Handbook**](https://v2d.illli.cc/en/create/) and copy a ready-made prompt into your AI Agent (Cursor, Claude Code, Codex, ChatGPT, etc.):

- **Use locally right away** — Your AI Agent writes directly to your local v2d plugins directory, then click **Plugins → Scan** in v2d Desktop:
  - **Windows**: `%APPDATA%\dev.v2d.desktop\plugins\<id>\plugin.json`
  - **macOS**: `~/Library/Application Support/dev.v2d.desktop/plugins/<id>/plugin.json`
- **Share with the community** — Contribute to this repository so every v2d user can install it in-app:
  1. Fork `illli-studio/v2d` and add `plugins/<id>/plugin.json` (plus optional `icon.svg`, or just use an Emoji in `icon`).
  2. Run `npm run build` (Node.js 18+, zero dependencies) to validate and regenerate `registry.json`.
  3. Open a Pull Request to `main`.

### Machine-Readable Endpoints

- **Marketplace Registry**: `https://v2d.illli.cc/registry.json`
- **Plugin Specification**: `https://v2d.illli.cc/plugin-spec.md`
- **Agent Index**: `https://v2d.illli.cc/llms.txt`

---

## Repository Layout

```text
plugins/<id>/plugin.json   # Official & community declarative plugins
content/docs/              # Bilingual product & plugin documentation (en / zh)
content/blog/              # Bilingual release notes & guides (en / zh)
scripts/build.mjs          # Zero-dependency builder for v2d.illli.cc & registry.json
```

---

## Documentation & Community

- Website: [v2d.illli.cc](https://v2d.illli.cc)
- Docs: [v2d.illli.cc/en/docs/](https://v2d.illli.cc/en/docs/)
- Bug Reports & Plugin Requests: [GitHub Issues](https://github.com/illli-studio/v2d/issues)

---

## License

Plugin manifests, documentation, and website assets in this repository are released under the **MIT License** © [illli-studio](https://github.com/illli-studio).
