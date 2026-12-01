---
title: 如何贡献与投稿插件
description: 通过 GitHub PR 或 Issue 表单，3 分钟让你的插件上架官方插件广场
order: 3
category: 插件开发
---

# 如何贡献与投稿插件

本仓库（`illli-studio/v2d`）就是声控台官方插件广场的真源。只要你的插件合并进 `main` 分支，Cloudflare Pages 与 GitHub CDN 会在 **1 分钟内自动上线**，所有桌面端用户的「插件广场」都能立即搜到并一键安装，无需客户端发版！

## 方式一：提交 Pull Request（推荐，最快上架）

1. 先用在线 [插件制作器](/create/) 生成 `plugin.json` 和 `.v2dplugin`，在你的声控台桌面端点击 **「导入插件」** 实测所有按键均正常工作。
2. Fork 仓库 [illli-studio/v2d](https://github.com/illli-studio/v2d)。
3. 在 `plugins/` 下新建你的插件目录（目录名必须与 `plugin.json` 中的 `id` 一致，仅限小写字母、数字、`-`、`_`）：
   ```text
   plugins/your-plugin/
   ├── plugin.json
   └── icon.svg
   ```
4. 在本地运行一次构建验证（要求 Node.js 18+，零第三方依赖）：
   ```bash
   npm run build
   ```
5. 提交 PR 到 `main` 分支。GitHub Actions 会自动校验你的 JSON 字段、图标格式与无重复 ID，审核合并后即刻全网上线！

## 方式二：不会用 Git？用 Issue 表单直接投稿

1. 打开 [插件投稿 Issue 表单](https://github.com/illli-studio/v2d/issues/new?template=plugin-submission.yml)。
2. 粘贴由 [插件制作器](/create/) 生成的 JSON 内容（附图标 SVG 源码或图标链接）。
3. 维护者测试通过后会为你提交并署上你的 GitHub 用户名作为作者。

## 上架审核标准

- **真实可用**：按键快捷键或 UI 动作在目标软件中实际测试有效。
- **命名清晰**：`id` 简短规范，`description` 简洁说明插件用途，分类归属准确（`ai` / `media` / `office` / `tools`）。
- **安全声明**：`schemaVersion: 2` 为纯声明式配置，不包含可执行脚本，用户安装前可在广场与详情页完整预览所有按键。
- **版权规范**：图标推荐使用开源矢量图标（如 Lucide / Simple Icons / LobeHub Icons）或原创 SVG。
