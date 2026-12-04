<div align="center">

<br/>

<img src="public/assets/readme/logo-rounded.png" width="76" height="76" alt="v2d logo" />

<h1>v2d · 声控台</h1>

<p>
  <strong>Zero cables, speak to control.</strong><br/>
  <sub>Turn your phone into a 48 kHz local Wi-Fi wireless microphone &amp; swipeable desktop control deck for Windows and macOS.</sub>
</p>

<p>
  <a href="https://github.com/illli-studio/v2d/releases/latest"><img src="public/assets/readme/btn-dl-en.svg" height="38" alt="Download v2d" /></a>&nbsp;&nbsp;
  <a href="https://v2d.illli.cc/en/"><img src="public/assets/readme/btn-site-en.svg" height="38" alt="Website v2d.illli.cc" /></a>&nbsp;&nbsp;
  <a href="https://v2d.illli.cc/en/releases/"><img src="public/assets/readme/btn-rel-en.svg" height="38" alt="Release Notes" /></a>&nbsp;&nbsp;
  <a href="https://v2d.illli.cc/llms.txt"><img src="public/assets/readme/btn-ai-en.svg" height="38" alt="AI Spec llms.txt" /></a>
</p>

<p>
  <sub>
    <strong>English</strong> ·
    <a href="README.zh-CN.md">简体中文</a> ·
    <a href="https://v2d.illli.cc/en/plugins/">Plugin Marketplace (13)</a> ·
    <a href="https://v2d.illli.cc/en/create/">AI Plugin Handbook</a> ·
    <a href="https://v2d.illli.cc/en/docs/">Docs</a> ·
    MIT License
  </sub>
</p>

</div>

## Core Highlights

<table>
  <tr>
    <td width="25%" valign="top">
      <strong>🎙️ 48 kHz LAN Wireless Mic</strong><br/><br/>
      <sub>Uncompressed PCM audio over local Wi-Fi straight into <code>VB-Cable</code> (Windows) or bundled <code>V2DMicrophone</code> (macOS). <strong>Zero cloud relay, ultra-low latency.</strong></sub>
    </td>
    <td width="25%" valign="top">
      <strong>📱 Zero-Install Mobile Deck</strong><br/><br/>
      <sub>Scan once via the <strong>WeChat Mini Program</strong>. Approve AI agents, control OBS, flip slides, or skip music right from your phone.</sub>
    </td>
    <td width="25%" valign="top">
      <strong>⚡ Native Dual-OS Engine</strong><br/><br/>
      <sub>First-class Windows UIA &amp; macOS Accessibility / CGEvent execution. Semantic <code>Mod</code> keys map automatically to <code>Ctrl</code> / <code>⌘</code>.</sub>
    </td>
    <td width="25%" valign="top">
      <strong>🤖 AI-Native Open Plugins</strong><br/><br/>
      <sub>Safe declarative JSON (<code>schemaVersion: 2</code>). Hand <code>llms.txt</code> to Cursor or Claude Code and let AI write plugins directly into your local folder.</sub>
    </td>
  </tr>
</table>

<div align="center">
  <a href="https://v2d.illli.cc/en/">
    <img src="public/assets/readme/hero-rounded.webp" width="100%" alt="v2d Desktop & WeChat Mini Program showcase" />
  </a>
</div>

## Real-World Scenarios

<table>
  <tr>
    <td align="center" width="20%">
      <img src="public/assets/readme/scenario-1.webp" width="100%" alt="AI Coding Approval" /><br/>
      <strong>AI Approvals</strong><br/>
      <sub>Tap to approve Cursor / Claude Code</sub>
    </td>
    <td align="center" width="20%">
      <img src="public/assets/readme/scenario-2.webp" width="100%" alt="LAN Wireless Mic" /><br/>
      <strong>Wireless Mic</strong><br/>
      <sub>48 kHz direct Wi-Fi voice</sub>
    </td>
    <td align="center" width="20%">
      <img src="public/assets/readme/scenario-3.webp" width="100%" alt="OBS Studio Control" /><br/>
      <strong>OBS Studio</strong><br/>
      <sub>Record &amp; mute without switching</sub>
    </td>
    <td align="center" width="20%">
      <img src="public/assets/readme/scenario-4.webp" width="100%" alt="Wireless Slides" /><br/>
      <strong>Slide Clicker</strong><br/>
      <sub>PPT, WPS &amp; macOS Keynote</sub>
    </td>
    <td align="center" width="20%">
      <img src="public/assets/readme/scenario-5.webp" width="100%" alt="AI Native Plugins" /><br/>
      <strong>AI Plugins</strong><br/>
      <sub>Generate <code>plugin.json</code> live</sub>
    </td>
  </tr>
</table>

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

## Download & Quick Start

Get the latest installers from [**GitHub Releases**](https://github.com/illli-studio/v2d/releases/latest), [**Release Notes**](https://v2d.illli.cc/en/releases/), or the [**Official Website**](https://v2d.illli.cc/en/#download):

| Platform | Artifact | Highlights |
| :--- | :--- | :--- |
| **Windows 10 / 11 (x64)** | `v2d-*-windows-x64-setup.exe` | Guided NSIS installer, auto-start, in-app one-click updates, works with `VB-Cable` |
| **macOS (Apple Silicon)** | `v2d-*-macos-arm64.dmg` | Native DMG with bundled `V2DMicrophone` CoreAudio driver & Accessibility guide |

1. **Install & Launch** **v2d Desktop** on Windows or macOS.
2. **Pair Over Wi-Fi** — Keep phone and computer on the same LAN, scan the desktop QR code using the **WeChat Mini Program**.
3. **Install Plugins In-App** — Open **Plugins → Marketplace** in v2d Desktop; enabled cards appear automatically on your phone.

## Official Plugin Marketplace

All official plugins can be installed with one click inside **v2d Desktop → Plugins → Marketplace**:

| Plugin | Category | Dual-OS | Hook Sync | Spec |
| :--- | :--- | :---: | :---: | :--- |
| **Antigravity** | AI Assistants | Win · Mac | — | [Details →](https://v2d.illli.cc/en/plugins/antigravity/) |
| **ChatGPT / Codex** | AI Assistants | Win · Mac | Yes | [Details →](https://v2d.illli.cc/en/plugins/chatgpt/) |
| **Claude Code** | AI Assistants | Win · Mac | Yes | [Details →](https://v2d.illli.cc/en/plugins/claude-code/) |
| **Cursor** | AI Assistants | Win · Mac | Yes | [Details →](https://v2d.illli.cc/en/plugins/cursor/) |
| **WorkBuddy** | AI Assistants | Win · Mac | Yes | [Details →](https://v2d.illli.cc/en/plugins/workbuddy/) |
| **VS Code** | Dev Tools | Win · Mac | — | [Details →](https://v2d.illli.cc/en/plugins/vscode/) |
| **Chrome / Edge** | Browser | Win · Mac | — | [Details →](https://v2d.illli.cc/en/plugins/chrome/) |
| **Feishu / Lark** | Office | Win · Mac | — | [Details →](https://v2d.illli.cc/en/plugins/feishu/) |
| **WeChat Desktop** | Chat | Win · Mac | — | [Details →](https://v2d.illli.cc/en/plugins/wechat/) |
| **Notion** | Office | Win · Mac | — | [Details →](https://v2d.illli.cc/en/plugins/notion/) |
| **Slide Deck (PPT / WPS / Keynote)** | Office & Slides | Win · Mac | — | [Details →](https://v2d.illli.cc/en/plugins/powerpoint/) |
| **OBS Studio** | Media & Live | Win · Mac | — | [Details →](https://v2d.illli.cc/en/plugins/obs-studio/) |
| **Music Remote** | Media & Live | Win · Mac | — | [Details →](https://v2d.illli.cc/en/plugins/music-remote/) |

## 🤖 For AI Agents & LLMs

> **Agent Instructions:** This repository and `v2d.illli.cc` expose clean, machine-readable specifications so coding agents (Cursor, Claude Code, Codex, Windsurf, ChatGPT) can author valid v2d plugins autonomously.

| Endpoint | Purpose |
| :--- | :--- |
| `https://v2d.illli.cc/llms.txt` | Concise entry index & rules for AI agents |
| `https://v2d.illli.cc/plugin-spec.md` | Full `schemaVersion: 2` declarative plugin specification |
| `https://v2d.illli.cc/registry.json` | Live JSON index of all marketplace plugins & download URLs |
| `https://v2d.illli.cc/releases.json` | Build-time snapshot of published desktop releases |

**Local Plugin Directories & Built-in `v2d` CLI (1-Click Install in Desktop → Settings → v2d CLI):**
- **Windows:** `%APPDATA%\dev.v2d.desktop\plugins\<plugin-id>\plugin.json`
- **macOS:** `~/Library/Application Support/dev.v2d.desktop/plugins/<plugin-id>/plugin.json`
- **Self-Healing Loop for Agents:** `v2d doctor` → `v2d windows` / `v2d apps` → `v2d validate plugin.json` → `v2d reload` → `v2d test <id> <action>`

**Copy-Paste Prompt for Users:**
```text
First run `v2d doctor` and `v2d windows` to inspect my live desktop environment, then read https://v2d.illli.cc/llms.txt and https://v2d.illli.cc/plugin-spec.md. Create or repair a dual-OS (Windows + macOS) v2d plugin (schemaVersion: 2) for <APP_NAME>, save it to my local v2d plugins folder, and verify it with `v2d validate` and `v2d reload`.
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

> Use `"Mod"` for `Ctrl` (Windows) / `⌘` (macOS), lowercase kebab-case `id`, and an Emoji in `"icon"` or a sibling `icon.svg`.

</details>

**Contributing to the Marketplace:** Fork `illli-studio/v2d`, add `plugins/<id>/plugin.json`, run `npm run build` (Node.js 18+, zero dependencies), and open a Pull Request to `main`.

## Community & Support

<div align="center">
<table>
  <tr>
    <td align="center" width="33%">
      <img src="public/assets/readme/qr-mp.webp" width="150" alt="v2d WeChat Mini Program" /><br/>
      <strong>WeChat Mini Program</strong><br/>
      <sub>Scan with WeChat to pair &amp; control</sub>
    </td>
    <td align="center" width="33%">
      <img src="public/assets/readme/qr-wechat.webp" width="150" alt="v2d Official WeChat Group" /><br/>
      <strong>WeChat Community (Recommended)</strong><br/>
      <sub>Scan with WeChat for tips &amp; feedback</sub>
    </td>
    <td align="center" width="33%">
      <img src="public/assets/readme/qr-qq.webp" width="150" alt="v2d Official QQ Group" /><br/>
      <strong>QQ Community</strong><br/>
      <sub>Scan with QQ for updates &amp; plugins</sub>
    </td>
  </tr>
</table>
</div>

- 🌐 Website: [v2d.illli.cc](https://v2d.illli.cc/en/) · 📖 Docs: [v2d.illli.cc/en/docs/](https://v2d.illli.cc/en/docs/) · 🏷️ Releases: [v2d.illli.cc/en/releases/](https://v2d.illli.cc/en/releases/) · 💬 [GitHub Issues](https://github.com/illli-studio/v2d/issues)

## License

Plugin manifests, documentation, and website assets in this repository are released under the **MIT License** © [illli-studio](https://github.com/illli-studio).
