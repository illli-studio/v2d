<p align="center">
  <img src="public/assets/logo.png" width="88" alt="声控台 Logo" />
</p>

<h1 align="center">声控台 (v2d) — 官网与开放插件广场</h1>

<p align="center">
  <a href="README.md">English</a> · 简体中文
</p>

<p align="center">
  <a href="https://v2d.illli.cc"><img src="https://img.shields.io/badge/%E5%AE%98%E7%BD%91-v2d.illli.cc-554AF5?style=flat-square" alt="官网" /></a>
  <a href="https://v2d.illli.cc/zh/plugins/"><img src="https://img.shields.io/badge/%E6%8F%92%E4%BB%B6%E5%B9%BF%E5%9C%BA-%E7%AB%8B%E5%8D%B3%E6%B5%8F%E8%A7%88-167C2C?style=flat-square" alt="插件广场" /></a>
  <a href="https://v2d.illli.cc/zh/create/"><img src="https://img.shields.io/badge/%E5%88%B6%E4%BD%9C%E6%8F%92%E4%BB%B6-30%E7%A7%92%E4%B8%8A%E6%89%8B-141522?style=flat-square" alt="插件制作器" /></a>
  <a href="https://github.com/illli-studio/v2d/actions"><img src="https://img.shields.io/github/actions/workflow/status/illli-studio/v2d/validate-plugins.yml?style=flat-square&label=CI" alt="CI" /></a>
</p>

<p align="center">
  把手机变成电脑的低延迟局域网无线麦克风与可滑动声控中枢。<br />
  客户端零硬编码 —— 所有插件均通过开放广场一键安装、自由制作与离线分享。
</p>

---

## 核心特色

- **开放插件广场** —— 在桌面端或官网 [v2d.illli.cc/zh/plugins](https://v2d.illli.cc/zh/plugins/) 浏览插件，点一下即可安装并自动同步到微信小程序，客户端与小程序均无需发版。
- **单文件 `.v2dplugin`** —— 图标、窗口识别、按键动作与 Hook 配置全部封装进一个 JSON 文件，离线也能一键导入或发给朋友。
- **Emoji 或图片皆可做图标** —— 不会画矢量图标？打开 [可视化插件制作器](https://v2d.illli.cc/zh/create/)，点选一个 Emoji（如 `🎬`、`🎵`、`📊`）或上传任意 PNG/SVG 图片，30 秒做出好看的插件。
- **纯声明式、透明安全** —— 基于 `schemaVersion: 2` 声明式协议，内置 `focus`、`hotkey`、`send_text`、`compose`、`uia`、`reset` 通用动作原语，不含任何黑盒可执行脚本。
- **中英双语 & 全球边缘加速** —— 官网根据浏览器语言自动进入中文或英文站并支持随时一键切换，零第三方构建依赖，通过 Cloudflare Pages 极速上线。

---

## 已收录插件

| 插件 | 分类 | Hook 联动 | 单文件下载 |
| --- | --- | :---: | --- |
| **ChatGPT** | AI 助手 | 支持 | [chatgpt.v2dplugin](https://v2d.illli.cc/downloads/chatgpt.v2dplugin) |
| **WorkBuddy** | AI 助手 | 支持 | [workbuddy.v2dplugin](https://v2d.illli.cc/downloads/workbuddy.v2dplugin) |
| **Claude Code** | AI 助手 | 支持 | [claude-code.v2dplugin](https://v2d.illli.cc/downloads/claude-code.v2dplugin) |
| **Cursor** | AI 助手 | 支持 | [cursor.v2dplugin](https://v2d.illli.cc/downloads/cursor.v2dplugin) |

插件广场统一索引地址：

```text
https://v2d.illli.cc/registry.json
```

---

## 30 秒制作并投稿你的插件

1. 打开 [可视化插件制作器](https://v2d.illli.cc/zh/create/)，选一个模板或 Emoji 图标，添加你常用的快捷键按钮。
2. 点击 **「下载 .v2dplugin」**，在声控台桌面端点 **「应用插件 → 导入插件」** 实测手机端效果。
3. 两种方式投稿上架官方广场：
   - **提交 PR（最快）**：在 `plugins/<id>/` 放入 `plugin.json`（可选 `icon.svg`），运行 `npm run build` 后提交 Pull Request。
   - **不会 Git**：直接打开 [插件投稿表单](https://github.com/illli-studio/v2d/issues/new?template=plugin-submission.yml) 粘贴生成的 JSON。

---

## 本地构建与 Cloudflare Pages 部署

无需安装任何第三方依赖（Node.js 18+）：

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
