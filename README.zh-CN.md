<p align="center">
  <img src="public/assets/logo.png" width="88" alt="声控台 Logo" />
</p>

<h1 align="center">声控台 (v2d) — 官网与开放插件广场</h1>

<p align="center">
  <a href="README.md">English</a> · 简体中文
</p>

<p align="center">
  <a href="https://v2d.illli.cc"><img src="https://img.shields.io/badge/%E5%AE%98%E7%BD%91-v2d.illli.cc-554AF5?style=flat-square" alt="官网" /></a>
  <a href="https://v2d.illli.cc/plugins/"><img src="https://img.shields.io/badge/%E6%8F%92%E4%BB%B6%E5%B9%BF%E5%9C%BA-7%20%E6%AC%BE%E6%8F%92%E4%BB%B6-167C2C?style=flat-square" alt="插件广场" /></a>
  <a href="https://v2d.illli.cc/create/"><img src="https://img.shields.io/badge/AI%20%E5%88%B6%E4%BD%9C-%E5%A4%8D%E5%88%B6%E6%8F%90%E7%A4%BA%E8%AF%8D%E7%BB%99%20AI-141522?style=flat-square" alt="AI 制作插件" /></a>
  <a href="https://v2d.illli.cc/llms.txt"><img src="https://img.shields.io/badge/AI%20%E8%A7%84%E8%8C%83-llms.txt-6366F1?style=flat-square" alt="llms.txt" /></a>
</p>

<p align="center">
  把手机变成电脑的低延迟局域网无线麦克风与可滑动声控中枢。<br />
  客户端零硬编码 —— 插件托管于官网广场，一键安装，或直接交给你的 AI Agent 自动生成。
</p>

---

## 核心特色

- **开放插件广场** —— 在桌面端或 [v2d.illli.cc/plugins](https://v2d.illli.cc/plugins/) 浏览插件，点一下即可安装并自动同步至微信小程序，无需更新客户端。
- **AI-Native 制作体验** —— 人类不需要手写 JSON 或填繁琐表单。打开 [v2d.illli.cc/create](https://v2d.illli.cc/create/) 一键复制提示词（配套 [`llms.txt`](https://v2d.illli.cc/llms.txt) 与 [`plugin-spec.md`](https://v2d.illli.cc/plugin-spec.md)）发给 Cursor、Claude Code、ChatGPT 或 Codex，10 秒生成 `.v2dplugin` 或自动提 PR 上架。
- **Emoji 或矢量图标皆可** —— 支持 Emoji（如 `🎬`、`📊`、`🎵`）或 SVG/PNG，打包为单个便携 `.v2dplugin` 文件，离线也能随手分享。
- **纯声明式、透明安全** —— 仅包含安全的桌面原语（`focus`、`hotkey`、`send_text`、`compose`、`uia`、`reset`），不含任何黑盒脚本。
- **中英双语 & 边缘加速** —— 官网自动根据浏览器语言切换中/英文（`/zh/` 与 `/en/`），零依赖构建，Cloudflare Pages 全球分发。

---

## 已收录插件

| 插件 | 分类 | Hook 联动 | 单文件下载 |
| --- | --- | :---: | --- |
| **ChatGPT** | AI 助手 | 支持 | [chatgpt.v2dplugin](https://v2d.illli.cc/downloads/chatgpt.v2dplugin) |
| **WorkBuddy** | AI 助手 | 支持 | [workbuddy.v2dplugin](https://v2d.illli.cc/downloads/workbuddy.v2dplugin) |
| **Claude Code** | AI 助手 | 支持 | [claude-code.v2dplugin](https://v2d.illli.cc/downloads/claude-code.v2dplugin) |
| **Cursor** | AI 助手 | 支持 | [cursor.v2dplugin](https://v2d.illli.cc/downloads/cursor.v2dplugin) |
| 🎬 **OBS Studio** | 影音直播 | — | [obs-studio.v2dplugin](https://v2d.illli.cc/downloads/obs-studio.v2dplugin) |
| 📊 **PPT 演示遥控** | 办公演示 | — | [powerpoint.v2dplugin](https://v2d.illli.cc/downloads/powerpoint.v2dplugin) |
| 🎵 **音乐遥控** | 影音直播 | — | [music-remote.v2dplugin](https://v2d.illli.cc/downloads/music-remote.v2dplugin) |

开放接口地址：
- **插件广场索引**：`https://v2d.illli.cc/registry.json`
- **AI Agent 规范**：`https://v2d.illli.cc/llms.txt` 与 `https://v2d.illli.cc/plugin-spec.md`

---

## 让 AI Agent 帮你制作并投稿插件

1. 打开 [v2d.illli.cc/create](https://v2d.illli.cc/create/)，输入你想控制的软件名，点击 **「一键复制给 AI」**。
2. 粘贴发给 **Cursor / Claude Code / ChatGPT / Codex**。
3. 把 AI 回复的 JSON 粘贴回页面即可校验并下载 `.v2dplugin` 立即自用；或让 AI Coding Agent 运行 `npm run build` 并提交 PR 到 `illli-studio/v2d`。

---

## 本地构建与 Cloudflare Pages 部署

零第三方 npm 依赖（Node.js 18+）：

```bash
npm run build
```

Cloudflare Pages 配置：
- **构建命令**：`npm run build`
- **输出目录**：`dist`
- **绑定域名**：`v2d.illli.cc`

---

## 开源协议

MIT © [illli-studio](https://github.com/illli-studio)
