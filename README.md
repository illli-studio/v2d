<div align="center">

<img src="public/assets/logo.png" width="84" height="84" alt="v2d logo" />

<h1>v2d · 声控台</h1>

<p><strong>Zero cables, speak to control.</strong><br/>Turn your smartphone into a 48 kHz local Wi-Fi wireless microphone &amp; swipeable desktop control deck for Windows and macOS.</p>

<p>
  <strong>English</strong> · <a href="README.zh-CN.md">简体中文</a>
</p>

<p>
  <a href="https://v2d.illli.cc/en/"><img src="https://img.shields.io/badge/Website-v2d.illli.cc-5B52F5?style=flat-square&logo=googlechrome&logoColor=white" alt="Website" /></a>
  <a href="https://github.com/illli-studio/v2d/releases/latest"><img src="https://img.shields.io/github/v/release/illli-studio/v2d?style=flat-square&color=15803D&label=Download" alt="Latest Release" /></a>
  <a href="https://v2d.illli.cc/en/releases/"><img src="https://img.shields.io/badge/Changelog-Live%20Sync-141518?style=flat-square" alt="Changelog" /></a>
  <a href="https://v2d.illli.cc/en/plugins/"><img src="https://img.shields.io/badge/Plugins-7%20Official-6366F1?style=flat-square" alt="Official Plugins" /></a>
  <a href="https://v2d.illli.cc/llms.txt"><img src="https://img.shields.io/badge/AI%20Ready-llms.txt-0F172A?style=flat-square" alt="llms.txt" /></a>
  <a href="#license"><img src="https://img.shields.io/badge/License-MIT-64748B?style=flat-square" alt="MIT License" /></a>
</p>

<br/>

<a href="https://v2d.illli.cc/en/">
  <img src="public/assets/hero-showcase.webp" width="920" alt="v2d Desktop & WeChat Mini Program showcase" />
</a>

</div>

<br/>

> **What is this repository?**  
> `illli-studio/v2d` is the official public hub for **v2d (声控台)** — hosting official **Windows & macOS releases**, the open **declarative plugin marketplace** (`plugins/`), machine-readable **AI Agent specifications** (`llms.txt`, `plugin-spec.md`, `registry.json`), and the bilingual product website ([v2d.illli.cc](https://v2d.illli.cc)).

---

## Why v2d?

| Capability | What It Does |
| :--- | :--- |
| **🎙️ 48 kHz LAN Wireless Mic** | Streams uncompressed PCM audio from your phone directly over local Wi-Fi into `VB-Cable` (Windows) or the bundled `V2DMicrophone` CoreAudio driver (macOS). **Zero cloud relay, ultra-low latency, full privacy.** |
| **📱 Swipeable Control Deck** | Pair once via QR code in the **WeChat Mini Program** (no mobile app install needed). Trigger shortcuts, approve AI agents, control OBS, skip slides, or manage music from anywhere in the room. |
| **⚡ Native Dual-OS Engine** | First-class execution on **Windows (UIA / SendInput)** and **macOS (Accessibility / CGEvent)**. Semantic `Mod` shortcuts map automatically to `Ctrl` on Windows and `⌘` on macOS. |
| **🧩 Open Declarative Plugins** | Every app integration is a single transparent JSON manifest (`schemaVersion: 2`) — zero opaque scripts. Install with one click in-app and sync instantly to your phone. |
| **🤖 AI-Native Extensibility** | Don't write JSON by hand. Give [`llms.txt`](https://v2d.illli.cc/llms.txt) to Cursor, Claude Code, or Codex — your AI writes a dual-OS plugin straight into your local v2d plugins directory in seconds. |

---

## Real-World Scenarios

<table>
  <tr>
    <td align="center" width="33%">
      <img src="public/assets/scenario-1.webp" width="260" alt="AI Coding Approval" /><br/>
      <strong>AI Agent Approvals</strong><br/>
      <sub>Approve Cursor / Claude Code tasks away from your desk.</sub>
    </td>
    <td align="center" width="33%">
      <img src="public/assets/scenario-2.webp" width="260" alt="LAN Wireless Mic" /><br/>
      <strong>Cable-Free Wireless Mic</strong><br/>
      <sub>48 kHz PCM voice straight into your computer over Wi-Fi.</sub>
    </td>
    <td align="center" width="33%">
      <img src="public/assets/scenario-3.webp" width="260" alt="OBS Studio Control" /><br/>
      <strong>Live &amp; Studio Deck</strong><br/>
      <sub>Record, stream, and mute OBS without switching windows.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="public/assets/scenario-4.webp" width="260" alt="Wireless Slides" /><br/>
      <strong>Wireless Slide Clicker</strong><br/>
      <sub>Walk freely across PowerPoint, WPS, and macOS Keynote.</sub>
    </td>
    <td align="center" width="33%">
      <img src="public/assets/scenario-5.webp" width="260" alt="AI Native Plugins" /><br/>
      <strong>AI-Generated Plugins</strong><br/>
      <sub>Let your AI write <code>plugin.json</code> and sync it live.</sub>
    </td>
    <td align="center" width="33%">
      <img src="public/assets/miniprogram-qr.webp" width="168" alt="WeChat Mini Program QR" /><br/>
      <strong>Scan to Open Mini Program</strong><br/>
      <sub>No mobile app install — scan with WeChat on the same Wi-Fi.</sub>
    </td>
  </tr>
</table>

---

## Architecture at a Glance

```mermaid
flowchart LR
  Phone["📱 WeChat Mini Program\n(Voice Capture + Swipeable Deck)"]
  LAN(("Local Wi-Fi\nDirect · Zero Cloud"))
  Desktop["💻 v2d Desktop\n(Windows / macOS)"]
  Audio["🎙️ Virtual Microphone\nVB-Cable / V2DMicrophone HAL"]
  Engine["⚡ Declarative Plugin Engine\nWindows UIA / macOS CGEvent"]
  Hooks["🔗 AI Agent Hook Sync\nCursor · Claude Code · ChatGPT"]

  Phone <-->|"48 kHz PCM Audio\n+ Control Events"| LAN
  LAN <--> Desktop
  Desktop --> Audio
  Desktop --> Engine
  Desktop <--> Hooks
```

---

## Download & Quick Start

Get the latest signed installers from [**GitHub Releases**](https://github.com/illli-studio/v2d/releases/latest), the [**Release Notes**](https://v2d.illli.cc/en/releases/), or the [**Official Website**](https://v2d.illli.cc/en/#download):

| Platform | Artifact | Highlights |
| :--- | :--- | :--- |
| **Windows 10 / 11 (x64)** | `v2d-*-windows-x64-setup.exe` | Guided NSIS installer, auto-start, in-app one-click updates, works with `VB-Cable` |
| **macOS (Apple Silicon)** | `v2d-*-macos-arm64.dmg` | Native DMG with bundled `V2DMicrophone` CoreAudio driver & Accessibility guide |

1. **Install & Launch** **v2d Desktop** on Windows or macOS.
2. **Pair Over Wi-Fi** — Keep phone and computer on the same LAN, scan the desktop QR code using the **WeChat Mini Program**.
3. **Install Plugins In-App** — Open **Plugins → Marketplace** in v2d Desktop; enabled cards appear automatically on your phone.

---

## Official Plugin Marketplace

All official plugins are available for one-click installation inside **v2d Desktop → Plugins → Marketplace**:

| Plugin | Category | Dual-OS | Hook Sync | Spec |
| :--- | :--- | :---: | :---: | :--- |
| **ChatGPT** | AI Assistants | Win · Mac | Yes | [Details →](https://v2d.illli.cc/en/plugins/chatgpt/) |
| **Claude Code** | AI Assistants | Win · Mac | Yes | [Details →](https://v2d.illli.cc/en/plugins/claude-code/) |
| **Cursor** | AI Assistants | Win · Mac | Yes | [Details →](https://v2d.illli.cc/en/plugins/cursor/) |
| **WorkBuddy** | AI Assistants | Win · Mac | Yes | [Details →](https://v2d.illli.cc/en/plugins/workbuddy/) |
| 🎬 **OBS Studio** | Media & Live | Win · Mac | — | [Details →](https://v2d.illli.cc/en/plugins/obs-studio/) |
| 📊 **Slide Deck (PPT / WPS / Keynote)** | Office & Slides | Win · Mac | — | [Details →](https://v2d.illli.cc/en/plugins/powerpoint/) |
| 🎵 **Music Remote** | Media & Live | Win · Mac | — | [Details →](https://v2d.illli.cc/en/plugins/music-remote/) |

---

## 🤖 For AI Agents & LLMs

> **Agent Instructions:** This repository and `v2d.illli.cc` expose clean, machine-readable specifications so coding agents (Cursor, Claude Code, Codex, Windsurf, ChatGPT) can author valid v2d plugins autonomously.

### Machine-Readable Endpoints

| Endpoint | Purpose |
| :--- | :--- |
| `https://v2d.illli.cc/llms.txt` | Concise entry index & rules for AI agents |
| `https://v2d.illli.cc/plugin-spec.md` | Full `schemaVersion: 2` declarative plugin specification |
| `https://v2d.illli.cc/registry.json` | Live JSON index of all marketplace plugins & download URLs |
| `https://v2d.illli.cc/releases.json` | Build-time snapshot of published desktop releases |

### Local Plugin Directories (Instant Hot-Load)

When creating a plugin for the user locally, write `plugin.json` directly into their local v2d plugins directory, then tell them to click **Plugins → Scan** in v2d Desktop:

- **Windows:** `%APPDATA%\dev.v2d.desktop\plugins\<plugin-id>\plugin.json`
- **macOS:** `~/Library/Application Support/dev.v2d.desktop/plugins/<plugin-id>/plugin.json`

### Copy-Paste Prompt for Users

```text
Read https://v2d.illli.cc/llms.txt and https://v2d.illli.cc/plugin-spec.md, then create a dual-OS (Windows + macOS) v2d plugin (schemaVersion: 2) for <APP_NAME> with its most useful actions, using semantic "Mod" shortcuts and an Emoji icon. Write it directly to my local v2d plugins folder so I can click Scan in v2d Desktop right away.
```

<details>
<summary><strong>Minimal Valid <code>plugin.json</code> Example (<code>schemaVersion: 2</code>)</strong></summary>

```json
{
  "schemaVersion": 2,
  "id": "my-app",
  "name": "My App",
  "version": "1.0.0",
  "category": "productivity",
  "icon": "✨",
  "description": "Quick remote controls for My App on Windows and macOS.",
  "match": {
    "windows": { "processNames": ["MyApp.exe"] },
    "macos": { "bundleIds": ["com.example.myapp"] }
  },
  "actions": [
    {
      "id": "toggle-play",
      "label": "Play / Pause",
      "kind": "primary",
      "hint": "Space",
      "exec": { "type": "hotkey", "keys": ["Space"] }
    },
    {
      "id": "quick-search",
      "label": "Quick Search",
      "kind": "secondary",
      "hint": "Mod + K",
      "exec": { "type": "hotkey", "keys": ["Mod", "K"] }
    }
  ]
}
```

> Key rules: use `"Mod"` for `Ctrl` (Windows) / `⌘` (macOS), keep `id` lowercase kebab-case, and use either a single Emoji string in `"icon"` or a sibling `icon.svg`.

</details>

### Contributing a Plugin to the Marketplace

1. Fork `illli-studio/v2d` and create `plugins/<id>/plugin.json` (optional `icon.svg`, or use an Emoji in `icon`).
2. Validate and rebuild locally with Node.js 18+ (zero external dependencies):
   ```bash
   npm run build
   ```
3. Open a Pull Request to `main`. CI automatically validates schemas and rebuilds the site.

---

## Repository Structure

```text
plugins/<id>/plugin.json   # Official & community declarative plugins (schemaVersion: 2)
content/docs/ & docs-en/   # Bilingual user & plugin documentation
content/blog/ & blog-en/   # Bilingual product updates & guides
public/assets/             # Web-optimized WebP visuals, icons & QR codes
scripts/build.mjs          # Zero-dependency static site, registry.json & llms.txt generator
```

---

## Community & Support

<div align="center">
<table>
  <tr>
    <td align="center" width="50%">
      <img src="public/assets/miniprogram-qr.webp" width="156" alt="v2d WeChat Mini Program" /><br/>
      <strong>WeChat Mini Program</strong><br/>
      <sub>Scan with WeChat to pair &amp; control</sub>
    </td>
    <td align="center" width="50%">
      <img src="public/assets/qq-group-qr.webp" width="156" alt="v2d Official QQ Group" /><br/>
      <strong>Official QQ Community</strong><br/>
      <sub>Feedback, tips, early updates &amp; custom plugins</sub>
    </td>
  </tr>
</table>
</div>

- 🌐 Website: [v2d.illli.cc](https://v2d.illli.cc/en/)
- 📖 Documentation: [v2d.illli.cc/en/docs/](https://v2d.illli.cc/en/docs/)
- 🏷️ Release Notes: [v2d.illli.cc/en/releases/](https://v2d.illli.cc/en/releases/)
- 💬 Issues & Plugin Requests: [GitHub Issues](https://github.com/illli-studio/v2d/issues)

---

## License

Plugin manifests, documentation, and website assets in this repository are released under the **MIT License** © [illli-studio](https://github.com/illli-studio).
