<div align="center">

<img src="public/assets/logo.png" width="84" height="84" alt="声控台 v2d logo" />

<h1>声控台 · v2d</h1>

<p><strong>不必连线，开口就控。</strong><br/>把手机变成电脑的局域网 48 kHz 低延迟无线麦克风与可滑动桌面控制中枢，Windows 与 macOS 双端原生支持。</p>

<p>
  <a href="README.md">English</a> · <strong>简体中文</strong>
</p>

<p>
  <a href="https://v2d.illli.cc/zh/"><img src="https://img.shields.io/badge/官网-v2d.illli.cc-5B52F5?style=flat-square&logo=googlechrome&logoColor=white" alt="官网" /></a>
  <a href="https://github.com/illli-studio/v2d/releases/latest"><img src="https://img.shields.io/github/v/release/illli-studio/v2d?style=flat-square&color=15803D&label=下载客户端" alt="下载客户端" /></a>
  <a href="https://v2d.illli.cc/zh/releases/"><img src="https://img.shields.io/badge/版本记录-实时同步-141518?style=flat-square" alt="版本记录" /></a>
  <a href="https://v2d.illli.cc/zh/plugins/"><img src="https://img.shields.io/badge/插件广场-7%20个官方插件-6366F1?style=flat-square" alt="插件广场" /></a>
  <a href="https://v2d.illli.cc/llms.txt"><img src="https://img.shields.io/badge/AI%20友好-llms.txt-0F172A?style=flat-square" alt="llms.txt" /></a>
  <a href="#开源协议"><img src="https://img.shields.io/badge/License-MIT-64748B?style=flat-square" alt="MIT License" /></a>
</p>

<br/>

<a href="https://v2d.illli.cc/zh/">
  <img src="public/assets/hero-showcase.webp" width="920" alt="声控台 v2d 桌面端与微信小程序主视觉" />
</a>

</div>

<br/>

> **关于本仓库**  
> `illli-studio/v2d` 是 **声控台（v2d）** 的官方公开仓库，用于发布 **Windows / macOS 官方安装包**、托管开放的 **声明式插件广场**（`plugins/`）、提供面向 AI Agent 的机器可读规范（`llms.txt`、`plugin-spec.md`、`registry.json`），以及驱动双语官网（[v2d.illli.cc](https://v2d.illli.cc/zh/)）。

---

## 为什么用声控台 · v2d？

| 核心能力 | 说明 |
| :--- | :--- |
| **🎙️ 48 kHz 局域网无线麦** | 手机收音经本地 Wi-Fi 直入电脑虚拟麦克风（Windows 支持 `VB-Cable`，macOS 内置 `V2DMicrophone` CoreAudio 驱动）。**零云端中转、超低延迟、隐私完全可控。** |
| **📱 手机滑动控制中枢** | 微信扫码即开 **微信小程序**（无需下载安装手机 App），一键触发桌面快捷键、远程审批 AI Agent、控制 OBS 录播、PPT 翻页或切歌。 |
| **⚡ Win / Mac 双端原生执行** | 底层打通 **Windows（UIA / SendInput）** 与 **macOS（Accessibility / CGEvent）**；语义快捷键 `Mod` 自动在 Windows 映射为 `Ctrl`，在 macOS 映射为 `⌘`。 |
| **🧩 开放声明式插件生态** | 每个应用联动都是纯 JSON 清单（`schemaVersion: 2`），不含黑盒脚本；在桌面端插件广场一键安装，手机端卡片即刻同步。 |
| **🤖 AI 原生现场写插件** | 不用自己手写 JSON。把 [`llms.txt`](https://v2d.illli.cc/llms.txt) 扔给 Cursor、Claude Code 或 Codex，几秒钟就能直接往你本机插件目录写出双端可用插件。 |

---

## 典型使用场景

<table>
  <tr>
    <td align="center" width="33%">
      <img src="public/assets/scenario-1.webp" width="260" alt="AI 编程审批" /><br/>
      <strong>AI 编程远程审批</strong><br/>
      <sub>离开工位也能一键放行 Cursor / Claude Code 任务</sub>
    </td>
    <td align="center" width="33%">
      <img src="public/assets/scenario-2.webp" width="260" alt="局域网无线麦" /><br/>
      <strong>无缆局域网无线麦</strong><br/>
      <sub>48 kHz PCM 语音经 Wi-Fi 清晰直达电脑</sub>
    </td>
    <td align="center" width="33%">
      <img src="public/assets/scenario-3.webp" width="260" alt="OBS 录课与直播" /><br/>
      <strong>录课与直播控台</strong><br/>
      <sub>不切窗口，隔空一键控制 OBS 录制、推流与静音</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="public/assets/scenario-4.webp" width="260" alt="无线演示翻页" /><br/>
      <strong>无线演示翻页中控</strong><br/>
      <sub>告别翻页笔，一套卡片通吃 PPT / WPS / Keynote</sub>
    </td>
    <td align="center" width="33%">
      <img src="public/assets/scenario-5.webp" width="260" alt="AI 原生插件" /><br/>
      <strong>AI 现场生成插件</strong><br/>
      <sub>让 AI 直接生成 <code>plugin.json</code>，点击扫描立刻上手机</sub>
    </td>
    <td align="center" width="33%">
      <img src="public/assets/miniprogram-qr.webp" width="168" alt="声控台微信小程序码" /><br/>
      <strong>微信扫码即开小程序</strong><br/>
      <sub>无需装 App，同 Wi-Fi 下扫码秒连电脑</sub>
    </td>
  </tr>
</table>

---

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

---

## 下载与三步上手

前往 [**GitHub Releases**](https://github.com/illli-studio/v2d/releases/latest)、[**版本记录页**](https://v2d.illli.cc/zh/releases/) 或 [**官网下载区**](https://v2d.illli.cc/zh/#download) 获取最新客户端：

| 平台 | 安装包 | 特性说明 |
| :--- | :--- | :--- |
| **Windows 10 / 11 (x64)** | `v2d-*-windows-x64-setup.exe` | 中文引导安装、自动创建快捷方式、支持开机自启与应用内一键升级 |
| **macOS (Apple Silicon)** | `v2d-*-macos-arm64.dmg` | 原生 DMG 镜像，内置 `V2DMicrophone` 虚拟声卡与权限引导 |

1. **安装并打开桌面端**：在 Windows 或 macOS 上启动 **声控台 · v2d**。
2. **同 Wi-Fi 扫码配对**：手机与电脑连接同一局域网，用微信扫桌面二维码打开小程序即连。
3. **软件内一键装插件**：进入桌面端 **应用插件 → 插件广场** 安装所需卡片，手机端自动同步。

---

## 官方插件广场

以下官方插件均可在 **桌面端 → 应用插件 → 插件广场** 内一键安装，无需手动下载文件：

| 插件 | 分类 | 双端支持 | Hook 实时状态 | 详情 |
| :--- | :--- | :---: | :---: | :--- |
| **ChatGPT** | AI 助手 | Win · Mac | 支持 | [查看说明 →](https://v2d.illli.cc/zh/plugins/chatgpt/) |
| **Claude Code** | AI 助手 | Win · Mac | 支持 | [查看说明 →](https://v2d.illli.cc/zh/plugins/claude-code/) |
| **Cursor** | AI 助手 | Win · Mac | 支持 | [查看说明 →](https://v2d.illli.cc/zh/plugins/cursor/) |
| **WorkBuddy** | AI 助手 | Win · Mac | 支持 | [查看说明 →](https://v2d.illli.cc/zh/plugins/workbuddy/) |
| 🎬 **OBS Studio** | 影音直播 | Win · Mac | — | [查看说明 →](https://v2d.illli.cc/zh/plugins/obs-studio/) |
| 📊 **PPT / WPS / Keynote 演示遥控** | 办公演示 | Win · Mac | — | [查看说明 →](https://v2d.illli.cc/zh/plugins/powerpoint/) |
| 🎵 **音乐遥控** | 影音直播 | Win · Mac | — | [查看说明 →](https://v2d.illli.cc/zh/plugins/music-remote/) |

---

## 🤖 写给 AI Agent / LLM 的快速接入指南

> **Agent 阅读提示：** 本仓库与 `v2d.illli.cc` 提供标准化的机器可读规范，Cursor、Claude Code、Codex、Windsurf、ChatGPT 等编程助手可直接阅读并自动生成完全合法的 v2d 双端插件。

### 机器可读入口

| 接口地址 | 用途 |
| :--- | :--- |
| `https://v2d.illli.cc/llms.txt` | AI Agent 极简索引与核心开发规则 |
| `https://v2d.illli.cc/plugin-spec.md` | 完整 `schemaVersion: 2` 声明式插件规范 |
| `https://v2d.illli.cc/registry.json` | 插件广场全量索引与下载元信息 |
| `https://v2d.illli.cc/releases.json` | 桌面端已发布版本快照 |

### 本机插件目录（落盘即热加载）

AI 为用户在本机生成插件时，可直接写入以下目录，随后提示用户在桌面端 **应用插件** 页点击 **扫描本机** 即可生效：

- **Windows**：`%APPDATA%\dev.v2d.desktop\plugins\<插件ID>\plugin.json`
- **macOS**：`~/Library/Application Support/dev.v2d.desktop/plugins/<插件ID>/plugin.json`

### 给用户的「一键让 AI 写插件」提示词

```text
请先阅读 https://v2d.illli.cc/llms.txt 和 https://v2d.illli.cc/plugin-spec.md，帮我为「软件名称」编写一个支持 Windows 与 macOS 双端的 v2d 声控台插件（schemaVersion: 2），包含最常用的高频操作，快捷键使用语义键 "Mod"，图标用合适的 Emoji，并直接保存到我电脑的 v2d 本机插件目录中，方便我点一下扫描直接使用。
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

> 核心约定：`"Mod"` 在 Windows 自动映射为 `Ctrl`、在 macOS 自动映射为 `⌘`；`id` 使用小写短横线命名；`"icon"` 可直接填 Emoji，也可在同目录放 `icon.svg`。

</details>

### 贡献插件到官方广场

1. Fork `illli-studio/v2d`，新增 `plugins/<id>/plugin.json`（可选同目录 `icon.svg`，或直接在 `icon` 填 Emoji）。
2. 本地执行校验与构建（Node.js 18+，零外部依赖）：
   ```bash
   npm run build
   ```
3. 向 `main` 分支提交 Pull Request，CI 自动校验并同步至官网插件广场。

---

## 仓库目录结构

```text
plugins/<id>/plugin.json   # 官方与社区声明式插件（schemaVersion: 2）
content/docs/ & docs-en/   # 中英双语产品与插件文档
content/blog/ & blog-en/   # 中英双语产品更新与实践文章
public/assets/             # 网页优化版 WebP 主视觉、场景图、图标与二维码
scripts/build.mjs          # 零依赖构建脚本（生成官网 dist、registry.json 与 llms.txt）
```

---

## 交流与反馈

<div align="center">
<table>
  <tr>
    <td align="center" width="50%">
      <img src="public/assets/miniprogram-qr.webp" width="156" alt="声控台微信小程序码" /><br/>
      <strong>微信小程序</strong><br/>
      <sub>微信扫一扫立即配对使用</sub>
    </td>
    <td align="center" width="50%">
      <img src="public/assets/qq-group-qr.webp" width="156" alt="声控台官方 QQ 交流群" /><br/>
      <strong>官方 QQ 交流群</strong><br/>
      <sub>玩法交流、反馈建议、插件定制与内测尝鲜</sub>
    </td>
  </tr>
</table>
</div>

- 🌐 官方网站：[v2d.illli.cc](https://v2d.illli.cc/zh/)
- 📖 使用文档：[v2d.illli.cc/zh/docs/](https://v2d.illli.cc/zh/docs/)
- 🏷️ 版本记录：[v2d.illli.cc/zh/releases/](https://v2d.illli.cc/zh/releases/)
- 💬 问题反馈与插件许愿：[GitHub Issues](https://github.com/illli-studio/v2d/issues)

---

## 开源协议

本仓库中的插件清单、文档与网站资源基于 **MIT License** 开源 © [illli-studio](https://github.com/illli-studio)。
