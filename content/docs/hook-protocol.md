---
title: Hook 与本地事件协议
description: 让你的 AI 工具、脚本或任意外部程序通过 HTTP 实时推送卡片状态到手机
order: 4
category: 进阶协议
---

# Hook 与本地事件协议

声控台桌面端启动后会在本机回环地址监听 **仅限本机访问** 的轻量 HTTP 服务：

```text
http://127.0.0.1:39472
```

任意外部工具（AI Agent、CLI、编译脚本、监控程序）都可以向该地址 POST 一段 JSON，即可实时更新微信小程序上对应插件卡片的状态、标题与审批提醒。

## 接口列表

- `GET /v1/health`：健康检查
- `GET /v1/plugins`：查询当前已安装插件列表与探测状态
- `GET /v1/cards`：查询当前推送给手机的卡片快照
- `POST /v1/event` 或 `POST /v1/hook/<pluginId>`：推送事件更新卡片

## 推送示例

```bash
curl -X POST http://127.0.0.1:39472/v1/event \
  -H "Content-Type: application/json" \
  -d '{
    "pluginId": "cursor",
    "event": "PermissionRequest",
    "toolName": "Bash",
    "title": "请求执行命令 · npm test",
    "subtitle": "点击允许立即在电脑端放行",
    "cwd": "C:/Projects/v2d"
  }'
```

## 内置事件状态映射

| `event` 字段（不区分大小写） | 映射状态 (`status`) | 手机端效果 |
| --- | --- | --- |
| `PermissionRequest` / `waiting_approval` | `waiting_approval` | 橙色呼吸指示灯 + 卡片置顶 + 审批按钮高亮 |
| `PreToolUse` / `PostToolUse` / `UserPromptSubmit` | `running` | 紫色运行状态 + 实时显示正在调用的工具名 |
| `Stop` / `TaskCompleted` / `done` | `done` | 绿色已完成状态 |
| `PostToolUseFailure` / `error` / `failed` | `error` | 红色异常状态提醒 |
| `SessionEnd` / `idle` / `reset` | `idle` | 恢复待机状态 |

## 声明式一键安装 Hook

如果目标软件支持配置文件写入 Hook（如 Claude Code、ChatGPT/Codex、WorkBuddy、Cursor），只需在 `plugin.json` 的 `hook` 字段声明 `schema`（`"nested"` 或 `"cursor"`）、`configPaths` 和 `events`，桌面端就会自动提供 **「开启状态同步（Hook）」** 一键注入与备份回滚按钮。
