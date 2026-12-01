---
title: 插件开发指南
description: 完整了解 schemaVersion 2 声明式插件规范、动作原语与条件显示规则
order: 2
category: 插件开发
---

# 插件开发指南

声控台的插件完全采用 **声明式 JSON（`schemaVersion: 2`）**，**不需要写一行 Rust 或小程序代码**，就能为任意桌面软件打造专属的手机控制卡片。

## 插件目录结构

每个插件位于仓库 `plugins/<id>/` 目录下，包含 2 个文件：

```text
plugins/
└── my-app/
    ├── plugin.json   # 插件配置（必填）
    └── icon.svg      # 矢量图标（推荐 24x24 viewBox，也可放 icon.png）
```

构建后会自动打包为一个自包含的单文件 `plugins/dist/my-app.v2dplugin`（内联图标），可直接分享给朋友或上传到插件广场。

## `plugin.json` 字段完整说明

```json
{
  "schemaVersion": 2,
  "id": "obs",
  "name": "OBS Studio",
  "version": "1.0.0",
  "author": "your-github-id",
  "category": "media",
  "tags": ["直播", "录屏"],
  "description": "手机一键控制 OBS 开始/停止录制、切换场景与静音",
  "homepage": "https://obsproject.com",
  "iconBg": "#ffffff",
  "detect": {
    "aliases": ["obs-studio"],
    "windowPatterns": ["obs"],
    "startAppPatterns": ["obs studio"],
    "exePaths": ["$PROGRAMFILES/obs-studio/bin/64bit/obs64.exe"],
    "cliNames": [],
    "sessionDirs": [],
    "alwaysShowRunning": false
  },
  "hook": {
    "schema": "none",
    "configPaths": [],
    "events": []
  },
  "actions": [
    {
      "id": "launch",
      "label": "启动 OBS",
      "hint": "打开并置顶",
      "icon": "window",
      "kind": "primary",
      "when": "stopped",
      "exec": { "type": "focus" }
    },
    {
      "id": "rec",
      "label": "开始/停止录制",
      "hint": "Ctrl + Shift + R",
      "icon": "mic",
      "kind": "primary",
      "when": "running",
      "exec": { "type": "hotkey", "chord": "Ctrl + Shift + R" }
    },
    {
      "id": "compose",
      "label": "发文字指令",
      "icon": "send",
      "kind": "secondary",
      "when": "always",
      "ui": "compose",
      "exec": { "type": "send_text" }
    }
  ]
}
```

## 路径环境变量

`detect.exePaths`、`detect.sessionDirs` 与 `hook.configPaths` 支持跨平台路径变量：

- `$HOME`：当前用户主目录（Windows `USERPROFILE` / macOS `HOME`）
- `$LOCALAPPDATA`：Windows 本地应用数据目录
- `$APPDATA`：Windows 漫游应用数据目录
- `$PROGRAMFILES` / `$PROGRAMFILES86`：Windows 程序安装目录
- 任意其他系统环境变量（如 `$CODEX_HOME`）

## 通用动作原语 (`exec`)

| `exec.type` | 说明 | 参数 |
| --- | --- | --- |
| `focus` | 窗口已打开时切到前台，未打开时启动 `appPath` | 无 |
| `hotkey` | 切到目标窗口并发送任意组合键 | `chord`: 如 `"Ctrl + Enter"`、`"Alt + Tab"`、`"F5"` |
| `send_text` | 聚焦窗口输入框并粘贴发送文字 | `text`: 预设文字；配合 `"ui": "compose"` 时读取用户在手机输入的内容 |
| `uia` | 调用原生 UI 自动化能力 | `target`: `"approve"` / `"stop"` / `"new_chat"` / `"voice"` / `"dictate"` / `"composer"` |
| `reset` | 清除等待审批/异常状态并立即重新扫描窗口 | 无 |

## 按钮条件显示 (`when`) 与界面属性

- `when` 可选值：`always`、`stopped`、`running`、`waiting_approval`、`running_or_wait`、`voice_active`、`running_no_voice`
- `kind` 可选值：`primary`（深色主推荐砖）、`secondary`（标准玻璃砖）、`danger`（警示红砖）
- `icon` 可选值：`window`、`voice`、`mic`、`check`、`stop`、`spark`、`send`、`refresh`、`left`、`right`、`translate`、`pen`、`command`
- `ui`: 设为 `"compose"` 时，手机端点击该按键会弹出紧贴键盘的文字输入框，发送时携带 `text`
- `autoMic`: 设为 `true` 时，手机端点击后若当前未开麦将自动开启语音收音

> 不想手写 JSON？直接使用在线 [可视化插件制作器](/create/)，填完表单就能导出 `.v2dplugin` 立即导入桌面端实测！
