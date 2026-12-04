<div align="center">

<br/>

<img src="public/assets/readme/logo-rounded.png" width="76" height="76" alt="声控台 v2d logo" />

<h1>声控台 · v2d</h1>

<p>
  <strong>不必连线，开口就控。</strong><br/>
  <sub>把手机变成电脑的局域网 48 kHz 低延迟无线麦克风与可滑动桌面控制中枢，Windows 与 macOS 双端原生支持。</sub>
</p>

<p>
  <a href="https://github.com/illli-studio/v2d/releases/latest"><img src="public/assets/readme/btn-dl-zh.svg" height="38" alt="下载客户端" /></a>&nbsp;&nbsp;
  <a href="https://v2d.illli.cc/zh/"><img src="public/assets/readme/btn-site-zh.svg" height="38" alt="官网 v2d.illli.cc" /></a>&nbsp;&nbsp;
  <a href="https://v2d.illli.cc/zh/releases/"><img src="public/assets/readme/btn-rel-zh.svg" height="38" alt="版本记录" /></a>&nbsp;&nbsp;
  <a href="https://v2d.illli.cc/llms.txt"><img src="public/assets/readme/btn-ai-zh.svg" height="38" alt="AI 规范 llms.txt" /></a>
</p>

<p>
  <sub>
    <a href="README.md">English</a> ·
    <strong>简体中文</strong> ·
    <a href="https://v2d.illli.cc/zh/plugins/">插件广场 (13)</a> ·
    <a href="https://v2d.illli.cc/zh/create/">AI 插件说明书</a> ·
    <a href="https://v2d.illli.cc/zh/docs/">使用文档</a> ·
    MIT License
  </sub>
</p>

</div>

## 核心特色

<table>
  <tr>
    <td width="25%" valign="top">
      <strong>🎙️ 48 kHz 局域网无线麦</strong><br/><br/>
      <sub>本地 Wi-Fi 直传无压缩 PCM 音频至 <code>VB-Cable</code>（Win）或内置 <code>V2DMicrophone</code>（Mac），<strong>零云端中转、超低延迟</strong>。</sub>
    </td>
    <td width="25%" valign="top">
      <strong>📱 微信扫码免装 App</strong><br/><br/>
      <sub>打开 <strong>微信小程序</strong> 扫桌面码即连。远程放行 AI Agent、控 OBS 录播、PPT 翻页或切歌，一划搞定。</sub>
    </td>
    <td width="25%" valign="top">
      <strong>⚡ Win / Mac 原生引擎</strong><br/><br/>
      <sub>原生打通 Windows UIA 与 macOS Accessibility / CGEvent，语义键 <code>Mod</code> 自动适配 <code>Ctrl</code> / <code>⌘</code>。</sub>
    </td>
    <td width="25%" valign="top">
      <strong>🤖 AI 现场写插件</strong><br/><br/>
      <sub>纯声明式 JSON（<code>schemaVersion: 2</code>），把 <code>llms.txt</code> 发给 Cursor 或 Claude Code，几秒写入本机插件目录即用。</sub>
    </td>
  </tr>
</table>

<div align="center">
  <a href="https://v2d.illli.cc/zh/">
    <img src="public/assets/readme/hero-rounded.webp" width="100%" alt="声控台 v2d 桌面端与微信小程序主视觉" />
  </a>
</div>

## 典型使用场景

<table>
  <tr>
    <td align="center" width="20%">
      <img src="public/assets/readme/scenario-1.webp" width="100%" alt="AI 编程审批" /><br/>
      <strong>AI 编程审批</strong><br/>
      <sub>离开工位一键放行 Agent</sub>
    </td>
    <td align="center" width="20%">
      <img src="public/assets/readme/scenario-2.webp" width="100%" alt="局域网无线麦" /><br/>
      <strong>无缆无线麦</strong><br/>
      <sub>48 kHz 本地 Wi-Fi 收音</sub>
    </td>
    <td align="center" width="20%">
      <img src="public/assets/readme/scenario-3.webp" width="100%" alt="OBS 录课与直播" /><br/>
      <strong>录课与直播</strong><br/>
      <sub>不切窗口隔空控 OBS</sub>
    </td>
    <td align="center" width="20%">
      <img src="public/assets/readme/scenario-4.webp" width="100%" alt="无线演示翻页" /><br/>
      <strong>演示翻页</strong><br/>
      <sub>通吃 PPT / WPS / Keynote</sub>
    </td>
    <td align="center" width="20%">
      <img src="public/assets/readme/scenario-5.webp" width="100%" alt="AI 原生插件" /><br/>
      <strong>AI 写插件</strong><br/>
      <sub>现场生成 <code>plugin.json</code></sub>
    </td>
  </tr>
</table>

## 工作原理一览

```mermaid
flowchart LR
  Phone["📱 微信小程序\n（无线收音 + 滑动控制卡）"]
  LAN(("本地 Wi-Fi 局域网\n直连 · 零云端中转"))
  Desktop["💻 声控台桌面端\n（Windows / macOS）"]
  Audio["🎙️ 虚拟麦克风\nVB-Cable / V2DMicrophone"]
  Engine["⚡ 声明式插件引擎\nWindows UIA / macOS CGEvent"]
  Hooks["🔗 AI Agent Hook 同步\nCursor · Claude Code · ChatGPT"]

  Phone <-->|"48 kHz PCM 音频\n+ 控制指令"| LAN
  LAN <--> Desktop
  Desktop --> Audio
  Desktop --> Engine
  Desktop <--> Hooks
```

## 下载与三步上手

前往 [**GitHub Releases**](https://github.com/illli-studio/v2d/releases/latest)、[**版本记录页**](https://v2d.illli.cc/zh/releases/) 或 [**官网下载区**](https://v2d.illli.cc/zh/#download) 获取最新客户端：

| 平台 | 安装包 | 特性说明 |
| :--- | :--- | :--- |
| **Windows 10 / 11 (x64)** | `v2d-*-windows-x64-setup.exe` | 中文引导安装、自动创建快捷方式、支持开机自启与应用内一键升级 |
| **macOS (Apple Silicon)** | `v2d-*-macos-arm64.dmg` | 原生 DMG 镜像，内置 `V2DMicrophone` 虚拟声卡与权限引导 |

1. **安装并打开桌面端**：在 Windows 或 macOS 上启动 **声控台 · v2d**。
2. **同 Wi-Fi 扫码配对**：手机与电脑连接同一局域网，用微信扫桌面二维码打开小程序即连。
3. **软件内一键装插件**：进入桌面端 **应用插件 → 插件广场** 安装所需卡片，手机端自动同步。

## 官方插件广场

以下官方插件均可在 **桌面端 → 应用插件 → 插件广场** 内一键安装，无需手动下载文件：

| 插件 | 分类 | 双端支持 | Hook 实时状态 | 详情 |
| :--- | :--- | :---: | :---: | :--- |
| **Antigravity** | AI 助手 | Win · Mac | — | [查看说明 →](https://v2d.illli.cc/zh/plugins/antigravity/) |
| **ChatGPT / Codex** | AI 助手 | Win · Mac | 支持 | [查看说明 →](https://v2d.illli.cc/zh/plugins/chatgpt/) |
| **Claude Code** | AI 助手 | Win · Mac | 支持 | [查看说明 →](https://v2d.illli.cc/zh/plugins/claude-code/) |
| **Cursor** | AI 助手 | Win · Mac | 支持 | [查看说明 →](https://v2d.illli.cc/zh/plugins/cursor/) |
| **WorkBuddy** | AI 助手 | Win · Mac | 支持 | [查看说明 →](https://v2d.illli.cc/zh/plugins/workbuddy/) |
| **VS Code** | 开发工具 | Win · Mac | — | [查看说明 →](https://v2d.illli.cc/zh/plugins/vscode/) |
| **浏览器遥控 (Chrome / Edge)** | 工具 | Win · Mac | — | [查看说明 →](https://v2d.illli.cc/zh/plugins/chrome/) |
| **飞书 Feishu** | 办公协作 | Win · Mac | — | [查看说明 →](https://v2d.illli.cc/zh/plugins/feishu/) |
| **微信桌面端** | 聊天工具 | Win · Mac | — | [查看说明 →](https://v2d.illli.cc/zh/plugins/wechat/) |
| **Notion** | 办公笔记 | Win · Mac | — | [查看说明 →](https://v2d.illli.cc/zh/plugins/notion/) |
| **PPT / WPS / Keynote 演示遥控** | 办公演示 | Win · Mac | — | [查看说明 →](https://v2d.illli.cc/zh/plugins/powerpoint/) |
| **OBS Studio** | 影音直播 | Win · Mac | — | [查看说明 →](https://v2d.illli.cc/zh/plugins/obs-studio/) |
| **音乐遥控** | 影音直播 | Win · Mac | — | [查看说明 →](https://v2d.illli.cc/zh/plugins/music-remote/) |

## 🤖 写给 AI Agent / LLM 的快速接入指南

> **Agent 阅读提示：** 本仓库与 `v2d.illli.cc` 提供标准化的机器可读规范，Cursor、Claude Code、Codex、Windsurf、ChatGPT 等编程助手可直接阅读并自动生成完全合法的 v2d 双端插件。

| 接口地址 | 用途 |
| :--- | :--- |
| `https://v2d.illli.cc/llms.txt` | AI Agent 极简索引与核心开发规则 |
| `https://v2d.illli.cc/plugin-spec.md` | 完整 `schemaVersion: 2` 声明式插件规范 |
| `https://v2d.illli.cc/registry.json` | 插件广场全量索引与下载元信息 |
| `https://v2d.illli.cc/releases.json` | 桌面端已发布版本快照 |

**本机插件目录 & 内置 `v2d` CLI（桌面端「设置 → 命令行工具」一键安装）：**
- **Windows**：`%APPDATA%\dev.v2d.desktop\plugins\<插件ID>\plugin.json`
- **macOS**：`~/Library/Application Support/dev.v2d.desktop/plugins/<插件ID>/plugin.json`
- **自助诊断与热重载闭环**：`v2d doctor`（环境体检）→ `v2d windows` / `v2d apps`（探测真实窗口与 AppID）→ `v2d validate plugin.json`（真实 Rust 解析器校验）→ `v2d reload`（热重载）→ `v2d test <id> <action>`（实测动作）

**一键让 AI 写插件 / 修插件提示词：**
```text
请先运行 v2d doctor 和 v2d windows 了解我电脑上的真实窗口与插件状态，再阅读 https://v2d.illli.cc/llms.txt 和 https://v2d.illli.cc/plugin-spec.md，帮我为「软件名称」编写或修复一个支持 Windows 与 macOS 双端的 v2d 声控台插件（schemaVersion: 2），保存到本机插件目录后运行 v2d validate 和 v2d reload 验证生效。
```

<details>
<summary><strong>最小合法 <code>plugin.json</code> 示例（<code>schemaVersion: 2</code>）</strong></summary>

```json
{
  "schemaVersion": 2,
  "id": "my-app",
  "name": "我的软件",
  "version": "1.0.0",
  "category": "productivity",
  "icon": "✨",
  "description": "面向 Windows 与 macOS 的快捷遥控面板。",
  "match": {
    "windows": { "processNames": ["MyApp.exe"] },
    "macos": { "bundleIds": ["com.example.myapp"] }
  },
  "actions": [
    {
      "id": "toggle-play",
      "label": "播放 / 暂停",
      "kind": "primary",
      "hint": "Space",
      "exec": { "type": "hotkey", "keys": ["Space"] }
    },
    {
      "id": "quick-search",
      "label": "快速搜索",
      "kind": "secondary",
      "hint": "Mod + K",
      "exec": { "type": "hotkey", "keys": ["Mod", "K"] }
    }
  ]
}
```

> `"Mod"` 在 Windows 自动映射为 `Ctrl`、在 macOS 自动映射为 `⌘`；`id` 使用小写短横线命名；`"icon"` 可直接填 Emoji 或在同目录放 `icon.svg`。

</details>

**贡献到官方广场：** Fork `illli-studio/v2d`，新增 `plugins/<id>/plugin.json`，运行 `npm run build`（Node.js 18+，零依赖），向 `main` 提 PR 即可。

## 交流与反馈

<div align="center">
<table>
  <tr>
    <td align="center" width="33%">
      <img src="public/assets/readme/qr-mp.webp" width="150" alt="声控台微信小程序码" /><br/>
      <strong>微信小程序</strong><br/>
      <sub>微信扫一扫立即配对使用</sub>
    </td>
    <td align="center" width="33%">
      <img src="public/assets/readme/qr-wechat.webp" width="150" alt="声控台官方微信交流群" /><br/>
      <strong>官方微信群（推荐）</strong><br/>
      <sub>微信扫一扫 · 交流玩法与反馈</sub>
    </td>
    <td align="center" width="33%">
      <img src="public/assets/readme/qr-qq.webp" width="150" alt="声控台官方 QQ 交流群" /><br/>
      <strong>官方 QQ 群</strong><br/>
      <sub>手机 QQ 扫一扫 · 插件定制与内测</sub>
    </td>
  </tr>
</table>
</div>

- 🌐 官网：[v2d.illli.cc](https://v2d.illli.cc/zh/) · 📖 文档：[v2d.illli.cc/zh/docs/](https://v2d.illli.cc/zh/docs/) · 🏷️ 版本记录：[v2d.illli.cc/zh/releases/](https://v2d.illli.cc/zh/releases/) · 💬 [GitHub Issues](https://github.com/illli-studio/v2d/issues)

## 开源协议

本仓库中的插件清单、文档与网站资源基于 **MIT License** 开源 © [illli-studio](https://github.com/illli-studio)。
