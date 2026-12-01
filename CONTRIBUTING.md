# 贡献指南

感谢你参与共建声控台（v2d）开放插件生态！

## 贡献新插件

1. 在 `plugins/` 下创建文件夹 `plugins/<your-plugin-id>/`（ID 仅允许小写字母、数字、`-`、`_`）。
2. 添加 `plugin.json`（`schemaVersion: 2`）和 `icon.svg`（推荐 24x24 矢量图标）。
3. 运行 `npm run build` 自动校验并更新 `registry.json` 与 `plugins/dist/<id>.v2dplugin`。
4. 在声控台桌面端点击「应用插件」→「导入插件」，导入 `plugins/dist/<id>.v2dplugin` 实测按键有效。
5. 提交 Pull Request 到 `main` 分支，合并后 Cloudflare Pages 与客户端广场将自动同步上线！

## 贡献文档与博客

- 文档位于 `content/docs/*.md`，头部 Frontmatter 支持 `title`、`description`、`order`、`category`。
- 博客位于 `content/blog/YYYY-MM-DD-slug.md`，头部 Frontmatter 支持 `title`、`date`、`author`、`tags`、`description`。
- 修改后执行 `npm run build` 即可验证页面生成。
