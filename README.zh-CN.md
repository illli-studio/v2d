<p align="center">
  <img src="public/assets/logo.png" width="88" alt="v2d 声控台" />
</p>

<h1 align="center">v2d 声控台</h1>

<p align="center">
  <strong>把手机变成电脑的局域网低延迟无线麦克风与可滑动桌面控制卡。</strong>
</p>

<p align="center">
  <a href="README.md">English</a> · 简体中文
</p>

<p align="center">
  <a href="https://v2d.illli.cc"><img src="https://img.shields.io/badge/官网-v2d.illli.cc-554AF5?style=flat-square" alt="官网" /></a>
  <a href="https://github.com/illli-studio/v2d/releases/latest"><img src="https://img.shields.io/github/v/release/illli-studio/v2d?style=flat-square&color=167C2C&label=下载客户端" alt="下载客户端" /></a>
  <a href="https://v2d.illli.cc/plugins/"><img src="https://img.shields.io/badge/插件广场-7%20个官方插件-6366F1?style=flat-square" alt="插件广场" /></a>
  <a href="https://v2d.illli.cc/create/"><img src="https://img.shields.io/badge/AI%20插件说明书-llms.txt-141522?style=flat-square" alt="AI 插件说明书" /></a>
</p>

---

## 什么是 v2d 声控台？

**v2d 声控台**由轻量级桌面端（**Windows / macOS**）与 **微信小程序** 组成，通过局域网 Wi-Fi 直连——不经云端中转、无需数据线、扫码即用：

- **局域网低延迟无线麦** — 将手机收音以 48 kHz PCM 实时送入电脑虚拟麦克风（Windows 支持 `VB-Cable`，macOS 内置 `V2DMicrophone` CoreAudio 驱动），任意软件、会议或 AI 语音模式即插即用。
- **手机端滑动控制卡** — 扫码配对后，在手机上一键触发电脑快捷键、远程审批 AI Agent、控制直播推流、PPT 翻页或音乐播放。
- **完全开放的声明式插件生态** — 所有应用联动都由单个安全 JSON 清单（`schemaVersion: 2`）描述。在桌面端插件广场一键安装，无需更新客户端即可自动同步到手机。
- **AI 原生插件制作** — 无需人工手写配置。把 [AI 插件说明书](https://v2d.illli.cc/zh/create/)（或 [`llms.txt`](https://v2d.illli.cc/llms.txt)）发给 Cursor、Claude Code、Codex 或 ChatGPT，AI 可直接把插件写入你的本机插件目录，或提交 PR 共享给所有用户。

---

## 下载客户端

前往 [**GitHub Releases**](https://github.com/illli-studio/v2d/releases/latest) 或 [**官方网站**](https://v2d.illli.cc/zh/#download) 获取最新安装包：

| 平台 | 安装包 | 说明 |
| --- | --- | --- |
| **Windows 10 / 11 (x64)** | `v2d-*-windows-x64-setup.exe` | 标准安装向导，自动创建快捷方式，支持开机自启与应用内一键自动更新 |
| **macOS (Apple Silicon)** | `v2d-*-macos-arm64.dmg` | 标准 DMG 安装镜像，内置 `V2DMicrophone` 虚拟麦克风驱动 |

### 三步上手

1. 下载并打开 Windows / macOS 版 **v2d 声控台**。
2. 确保手机与电脑处于 **同一 Wi-Fi 局域网**，使用微信小程序扫码即可完成配对。
3. 在桌面端打开 **应用插件 → 插件广场** 一键安装常用插件，手机端卡片自动出现。

---

## 官方插件广场

以下插件均可在 **v2d 桌面端 → 应用插件 → 插件广场** 内直接一键安装，无需手动下载文件。

| 插件 | 分类 | Hook 实时状态 | 详情 |
| --- | --- | :---: | --- |
| **ChatGPT** | AI 助手 | 支持 | [查看说明](https://v2d.illli.cc/zh/plugins/chatgpt/) |
| **WorkBuddy** | AI 助手 | 支持 | [查看说明](https://v2d.illli.cc/zh/plugins/workbuddy/) |
| **Claude Code** | AI 助手 | 支持 | [查看说明](https://v2d.illli.cc/zh/plugins/claude-code/) |
| **Cursor** | AI 助手 | 支持 | [查看说明](https://v2d.illli.cc/zh/plugins/cursor/) |
| 🎬 **OBS Studio** | 影音直播 | — | [查看说明](https://v2d.illli.cc/zh/plugins/obs-studio/) |
| 📊 **PPT 演示遥控** | 办公演示 | — | [查看说明](https://v2d.illli.cc/zh/plugins/powerpoint/) |
| 🎵 **音乐遥控** | 影音直播 | — | [查看说明](https://v2d.illli.cc/zh/plugins/music-remote/) |

---

## 让 AI 帮你写插件与贡献生态

打开 [**AI 插件制作说明书**](https://v2d.illli.cc/zh/create/)，复制提示词发给任意 AI Agent（Cursor / Claude Code / Codex / ChatGPT 等）：

- **本机直接生成立即可用** — 让 AI 直接写入本机插件目录，随后在软件「应用插件」页点击 **刷新/扫描** 即可生效：
  - **Windows**：`%APPDATA%\dev.v2d.desktop\plugins\<id>\plugin.json`
  - **macOS**：`~/Library/Application Support/dev.v2d.desktop/plugins/<id>/plugin.json`
- **提交到官方插件广场** — 欢迎提交社区插件，让所有 v2d 用户在软件内一键安装：
  1. Fork 本仓库，新增 `plugins/<id>/plugin.json`（图标可直接用 Emoji，或在同目录放 `icon.svg`）。
  2. 运行 `npm run build`（Node.js 18+，零依赖）完成校验并更新 `registry.json`。
  3. 向 `main` 分支提交 Pull Request。

### 机器可读接口（供软件与 AI Agent 调用）

- **插件广场索引**：`https://v2d.illli.cc/registry.json`
- **完整插件规范**：`https://v2d.illli.cc/plugin-spec.md`
- **AI Agent 入口**：`https://v2d.illli.cc/llms.txt`

---

## 仓库目录结构

```text
plugins/<id>/plugin.json   # 官方与社区声明式插件清单
content/docs/              # 中英双语产品与插件文档 (en / zh)
content/blog/              # 中英双语更新日志与教程 (en / zh)
scripts/build.mjs          # 零依赖构建脚本（生成官网 dist 与 registry.json）
```

---

## 文档与反馈

- 官方网站：[v2d.illli.cc](https://v2d.illli.cc)
- 使用文档：[v2d.illli.cc/zh/docs/](https://v2d.illli.cc/zh/docs/)
- 问题反馈与插件许愿：[GitHub Issues](https://github.com/illli-studio/v2d/issues)

---

## 开源协议

本仓库中的插件清单、文档与网站资源基于 **MIT License** 开源 © [illli-studio](https://github.com/illli-studio)。
