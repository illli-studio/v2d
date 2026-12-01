# 声控台 (v2d) 官网 · 插件广场 · 文档与博客

本仓库托管 **声控台（v2d）** 的官方网站、开放插件广场数据源、开发文档与官方博客。
纯静态前端、零构建依赖、数据全部保存在 GitHub，支持 **Cloudflare Pages** 零配置一键上线。

- **桌面端与小程序源码仓库**：[ITELMN/v2d](https://github.com/ITELMN/v2d)
- **插件广场索引 API**：`registry.json`（构建同时输出至 `dist/registry.json`）
- **单文件插件包**：`plugins/dist/<id>.v2dplugin`（构建同时输出至 `dist/downloads/<id>.v2dplugin`）

## 目录结构

```text
.
├── plugins/                     # 官方与社区插件真源（每个插件一个目录）
│   ├── chatgpt/                 # plugin.json + icon.svg
│   ├── workbuddy/
│   ├── claude-code/
│   ├── cursor/
│   └── dist/*.v2dplugin         # 自动生成的单文件插件包
├── content/
│   ├── docs/                    # Markdown 文档中心
│   └── blog/                    # Markdown 官方博客
├── public/assets/               # 品牌 Logo 等静态资源
├── scripts/build.mjs            # 零依赖静态站 + 插件广场索引构建器
├── registry.json                # 根目录广场索引（供 GitHub CDN / 桌面端直连）
└── dist/                        # Cloudflare Pages 输出目录（由 npm run build 生成）
```

## Cloudflare Pages 上线步骤（1 分钟完成）

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**。
2. 选择本仓库 `illli-studio/v2d`，配置如下：
   - **Production branch**：`main`
   - **Build command**：`npm run build`
   - **Build output directory**：`dist`
   - **Node version**：`20`（默认即可，零第三方 npm 依赖，1 秒构建完成）
3. 点击 **Save and Deploy**！部署完成后可绑定你自己的自定义域名（例如 `v2d.illli.studio`）。
4. 你的插件广场 API 地址即为 `https://<你的域名>/registry.json`（自带 `Access-Control-Allow-Origin: *` 跨域头，桌面端「广场源」可直接填入）。

## 本地开发与校验

```bash
npm run build
```

会在本地生成最新的 `registry.json`、`plugins/dist/*.v2dplugin` 以及完整的 `dist/` 静态站。

## 贡献插件 / 文档

欢迎提交 PR 贡献任意软件插件或改进文档，详情请阅读 [CONTRIBUTING.md](CONTRIBUTING.md) 或使用网站内置的 **可视化插件制作器 (`/create/`)**。
