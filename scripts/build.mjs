#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const PLUGINS_DIR = path.join(ROOT, 'plugins')
const PLUGINS_DIST = path.join(PLUGINS_DIR, 'dist')
const PUBLIC_DIR = path.join(ROOT, 'public')
const DIST_DIR = path.join(ROOT, 'dist')

const SITE_REPO = 'illli-studio/v2d'
const BRANCH = 'main'
const SITE_ORIGIN = (process.env.SITE_URL || 'https://v2d.illli.cc').replace(/\/+$/, '')

const CATEGORIES = [
  { id: 'all', zh: '全部', en: 'All' },
  { id: 'ai', zh: 'AI 助手', en: 'AI Assistants' },
  { id: 'media', zh: '影音直播', en: 'Media & Live' },
  { id: 'office', zh: '办公演示', en: 'Office & Slides' },
  { id: 'tools', zh: '效率工具', en: 'Utilities' },
]

const I18N = {
  zh: {
    htmlLang: 'zh-CN',
    brand: '声控台',
    navHome: '首页',
    navPlugins: '插件广场',
    navCreate: 'AI 制作插件',
    navDocs: '文档',
    navBlog: '博客',
    switchLabel: 'EN',
    otherLang: 'en',
    homeTitle: '局域网无线麦克风与开放插件广场',
    homeDesc: '声控台 (v2d) 官方网站与开放插件广场：低延迟局域网无线麦克风、微信小程序声控卡片，支持 AI Agent 一键制作插件。',
    heroKicker: (n) => `开放插件生态 · 已收录 ${n} 款插件`,
    heroH1: '把手机变成电脑的<br><em>局域网声控中枢</em>',
    heroLead: '超低延迟局域网无线麦克风 + 微信小程序可滑动控制卡片。客户端零硬编码，所有插件均托管于官网广场，支持一键安装或直接让你的 AI Agent 自动生成。',
    ctaPlugins: (n) => `逛插件广场 (${n})`,
    ctaCreate: '让 AI 制作插件',
    ctaDocs: '快速上手',
    copyUrl: '复制广场源',
    copied: '已复制!',
    stageHint: '点击圆点体验手机卡片交互',
    stageMic: '轻触说话 · 局域网直连 48 kHz',
    featuredTitle: '精选插件',
    featuredSub: '声控台桌面端直接同步本广场列表，点击一键安装，零重启自动同步至微信小程序。',
    viewAllPlugins: '查看全部插件 →',
    flowTitle: '人类不用手写代码，让 AI 替你做插件',
    flowSub: '任何桌面软件都能在 10 秒内接入声控台，全程交给 Cursor / Claude Code / ChatGPT 完成。',
    flowSteps: [
      ['01', '复制提示词给 AI', '打开「AI 制作插件」页，输入软件名并一键复制完整提示词（附带 llms.txt 规范）。'],
      ['02', 'AI 生成 .v2dplugin', 'AI 自动查明该软件快捷键、窗口名与 Emoji 图标，直接输出合规 JSON 或提 PR。'],
      ['03', '导入或上架广场', '粘贴校验即可下载 .v2dplugin 立即自用；合并 PR 后全球用户一键安装。'],
    ],
    whyTitle: '架构透明、极致纯净',
    whySub: '没有臃肿内置，没有黑盒脚本，专为现代桌面与 AI 工作流打磨。',
    whyCards: [
      ['默认全空、按需安装', '桌面端本体不写死任何软件，只在你需要时从官网广场一键安装对应插件。'],
      ['Emoji 或 SVG 图标皆可', '社区贡献无需美工成本，选一个 Emoji 图标或传一张 SVG/PNG 就能呈现精致质感。'],
      ['纯声明式、绝对安全', '插件仅包含 JSON 规则（切窗、快捷键、发文字、Hook），不含任何可执行二进制或脚本。'],
      ['Cloudflare 全球分发', '数据托管于 GitHub，经 Cloudflare 边缘网络提供毫秒级 registry.json 与单文件下载。'],
    ],
    latestBlog: '最新文章',
    latestBlogSub: '生态架构解读、实战指南与更新动态。',
    allBlog: '全部文章 →',
    faqTitle: '常见问题',
    moreDocs: '阅读完整文档 →',
    faqs: [
      ['桌面客户端怎么拉取官网的插件？', '声控台桌面端已内置 v2d.illli.cc/registry.json 广场源（并自动备选全球 CDN），打开「应用插件」即可直接搜索与一键安装。'],
      ['我不会写 JSON，怎么给常用软件做插件？', '不需要自己写！进入「AI 制作插件」页面，把我们准备好的提示词复制发给 ChatGPT / Claude / Cursor，AI 会直接吐出可下载的 .v2dplugin。'],
      ['安装新插件后需要更新微信小程序吗？', '不需要。微信小程序完全采用服务器驱动 UI（SDUI），桌面端安装或开启新插件后，手机端立刻自动出现对应卡片。'],
    ],
    pluginsTitle: '插件广场',
    pluginsSub: (n) => `共收录 <strong>${n}</strong> 款开源声明式插件 · 桌面端一键安装，或下载 <code>.v2dplugin</code> 单文件离线导入。`,
    btnNewPlugin: '让 AI 制作插件',
    btnContribute: '投稿指南',
    searchPh: '搜索插件名称、标签或功能…',
    noMatch: '还没有这款软件的插件？ ',
    makeOne: '复制提示词让 AI 10 秒帮你做一个 →',
    cardDetail: '详情',
    cardDownload: '下载 .v2dplugin',
    backPlugins: '← 返回插件广场',
    copyInstallUrl: '复制单文件链接',
    officialSite: '软件官网 ↗',
    hookBadge: 'Hook 实时联动',
    detailActionsTitle: (n) => `手机端按键一览（${n} 个）`,
    thLabel: '按键名称',
    thId: '动作 ID',
    thWhen: '显示时机',
    thExec: '底层能力',
    detailInstallTitle: '如何安装',
    detailInstall1: (name) => `<strong>桌面端一键安装（推荐）</strong>：打开声控台 →「应用插件」→「插件广场」，找到 <strong>${name}</strong> 点「安装」。`,
    detailInstall2: '<strong>离线单文件导入</strong>：点击上方「下载 .v2dplugin」，在桌面端点「导入插件」选中即可。',
    viewSource: '展开完整 plugin.json 源码',
    docsTitle: '文档中心',
    blogTitle: '官方博客',
    blogSub: '开放生态架构、AI 自动化技巧与版本日志。',
    backBlog: '← 返回博客列表',
    footerRights: 'illli-studio · 声控台 v2d · MIT License',
    footerLlms: 'llms.txt',
    footerSpec: '插件规范',
    footerRepo: 'GitHub',
    // AI-native /create/ page
    createTitle: '让 AI Agent 帮你制作插件',
    createDesc: '无需人工填表或手写 JSON：一键复制 AI 提示词与 llms.txt 规范，让 Cursor / Claude Code / ChatGPT 自动生成 .v2dplugin 或提交 PR。',
    createBadge: 'AI-Native 工作流 · 零手工编写',
    createH1: '人类不用动手，<br>让你的 <em>AI Agent</em> 来写插件',
    createLead: '把下面这份自包含提示词复制发给 <strong>Cursor、Claude Code、ChatGPT、Codex 或任意 AI 助手</strong>，它会自动读取 <code>v2d.illli.cc/llms.txt</code> 规范，几秒钟为你生成可直接导入的 <code>.v2dplugin</code> 文件，甚至直接帮你提 PR 上架官网广场。',
    appInputLabel: '你想为哪款软件做插件？（可选，输入后提示词自动替换）',
    appInputPh: '例如：Notion、剪映、VS Code、Figma、网易云音乐…',
    modeSelf: '模式 A · 生成 .v2dplugin 立即导入自用',
    modePr: '模式 B · 让 AI Coding Agent 直接提 PR 上架广场',
    btnCopyPrompt: '一键复制给 AI',
    specLinksTitle: '给 AI Agent 直接读取的机器文档',
    pasteTitle: 'AI 生成好了？粘贴 JSON 一键校验 & 导出 .v2dplugin',
    pasteSub: '把 ChatGPT / Claude 回复的 JSON 粘贴到左侧，自动校验格式、预览手机卡片并一键导出可直接导入桌面端的单文件。',
    pastePh: '在此粘贴 AI 生成的 plugin.json 内容…',
    btnExportPkg: '下载 .v2dplugin',
    btnSubmitIssue: '去 GitHub 投稿 ↗',
    pvWaiting: '等待粘贴 JSON…',
    pvOk: '校验通过 · 可直接导入桌面端',
    pvErr: 'JSON 格式或必填字段有误',
    specRefTitle: '核心规范速览（schemaVersion: 2）',
    specRefSub: 'AI 与开发者均可直接查阅完整规范文档 plugin-spec.md。',
  },
  en: {
    htmlLang: 'en',
    brand: 'v2d',
    navHome: 'Home',
    navPlugins: 'Marketplace',
    navCreate: 'AI Builder',
    navDocs: 'Docs',
    navBlog: 'Blog',
    switchLabel: '中文',
    otherLang: 'zh',
    homeTitle: 'LAN Wireless Voice Deck & Open Plugin Marketplace',
    homeDesc: 'v2d official website & open plugin marketplace: ultra-low-latency LAN wireless mic, swipeable mobile cards, and AI-Agent-native plugin creation.',
    heroKicker: (n) => `Open Plugin Ecosystem · ${n} Plugins Ready`,
    heroH1: 'Turn Your Phone Into a<br><em>LAN Voice Control Deck</em>',
    heroLead: 'Ultra-low-latency local Wi-Fi microphone + swipeable mobile deck. Zero hardcoded apps — install from this open marketplace or let your AI Agent build new plugins in seconds.',
    ctaPlugins: (n) => `Browse Marketplace (${n})`,
    ctaCreate: 'Let AI Build a Plugin',
    ctaDocs: 'Quick Start',
    copyUrl: 'Copy Registry',
    copied: 'Copied!',
    stageHint: 'Click dots to preview swipeable mobile cards',
    stageMic: 'Tap to Talk · Direct LAN 48 kHz',
    featuredTitle: 'Featured Plugins',
    featuredSub: 'v2d Desktop fetches this exact catalog live — one click to install and sync instantly to mobile.',
    viewAllPlugins: 'Browse All Plugins →',
    flowTitle: 'Humans Don’t Write Configs — Let Your AI Do It',
    flowSub: 'Support any desktop software in 10 seconds using Cursor, Claude Code, ChatGPT, or Codex.',
    flowSteps: [
      ['01', 'Copy Prompt to Your AI', 'Open the AI Builder page, enter any app name, and copy our ready-to-paste prompt with llms.txt.'],
      ['02', 'AI Generates .v2dplugin', 'Your AI reads the schema, picks an Emoji icon & hotkeys, and outputs valid JSON or opens a PR.'],
      ['03', 'Import or Publish Live', 'Paste to validate & download .v2dplugin immediately — or merge a PR to publish globally.'],
    ],
    whyTitle: 'Clean, Transparent, Edge-Delivered',
    whySub: 'Zero bloat, zero opaque scripts, crafted for modern desktop and AI workflows.',
    whyCards: [
      ['Empty by Default', 'Zero hardcoded apps inside the desktop binary. Install only what you actually use.'],
      ['Emoji or SVG Icons', 'No design tools required — use a crisp Emoji icon or drop in any SVG/PNG.'],
      ['Pure Declarative JSON', 'Only safe declarative primitives (focus, hotkey, send_text, hooks). No arbitrary executables.'],
      ['Global Cloudflare Edge', 'Stored in GitHub, served worldwide on Cloudflare Pages with CORS-ready registry.json.'],
    ],
    latestBlog: 'Latest Articles',
    latestBlogSub: 'Architecture deep dives, AI tips, and ecosystem updates.',
    allBlog: 'All Posts →',
    faqTitle: 'Frequently Asked Questions',
    moreDocs: 'Read All Docs →',
    faqs: [
      ['How does v2d Desktop fetch plugins from this site?', 'v2d Desktop connects directly to v2d.illli.cc/registry.json (with automatic global CDN fallback) — open Plugins to search and install in one click.'],
      ['Do I have to hand-write JSON to add a new app?', 'No! Open the AI Builder page, copy the prompt into ChatGPT, Claude, or Cursor, and your AI will generate a ready-to-import .v2dplugin for you.'],
      ['Do new plugins require updating the mobile app?', 'Never. Mobile cards are 100% protocol-driven (SDUI) and render automatically the moment you enable a plugin on desktop.'],
    ],
    pluginsTitle: 'Plugin Marketplace',
    pluginsSub: (n) => `<strong>${n}</strong> open declarative plugins · One-click install in v2d Desktop or download portable <code>.v2dplugin</code> bundles.`,
    btnNewPlugin: 'Let AI Build a Plugin',
    btnContribute: 'Contribute Guide',
    searchPh: 'Search plugins by name, tag, or feature…',
    noMatch: 'Missing your favorite app? ',
    makeOne: 'Copy a prompt and let your AI build it in 10s →',
    cardDetail: 'Details',
    cardDownload: 'Download .v2dplugin',
    backPlugins: '← Back to Marketplace',
    copyInstallUrl: 'Copy Bundle URL',
    officialSite: 'Website ↗',
    hookBadge: 'Hook Live Sync',
    detailActionsTitle: (n) => `Mobile Deck Buttons (${n})`,
    thLabel: 'Button',
    thId: 'Action ID',
    thWhen: 'Condition',
    thExec: 'Primitive',
    detailInstallTitle: 'How to Install',
    detailInstall1: (name) => `<strong>One-Click in Desktop (Recommended)</strong>: Open v2d Desktop → Plugins → Marketplace, find <strong>${name}</strong> and click Install.`,
    detailInstall2: '<strong>Offline Import</strong>: Click Download .v2dplugin above, then click Import Plugin in v2d Desktop.',
    viewSource: 'View full plugin.json source',
    docsTitle: 'Documentation',
    blogTitle: 'Blog',
    blogSub: 'Open ecosystem architecture, AI workflows, and release notes.',
    backBlog: '← Back to Blog',
    footerRights: 'illli-studio · v2d · MIT License',
    footerLlms: 'llms.txt',
    footerSpec: 'Plugin Spec',
    footerRepo: 'GitHub',
    createTitle: 'Let Your AI Agent Build a Plugin',
    createDesc: 'Stop filling out manual forms: copy one AI-native prompt + llms.txt spec and let Cursor, Claude Code, or ChatGPT build a .v2dplugin or PR for you.',
    createBadge: 'AI-Native Workflow · Zero Manual Forms',
    createH1: 'Skip Manual Forms —<br>Let Your <em>AI Agent</em> Build It',
    createLead: 'Copy the self-contained prompt below into <strong>Cursor, Claude Code, ChatGPT, Codex, or any AI agent</strong>. It reads <code>v2d.illli.cc/llms.txt</code> and generates a validated <code>.v2dplugin</code> file (or opens a GitHub PR) in seconds.',
    appInputLabel: 'Which app do you want to control? (Optional — updates the prompt live)',
    appInputPh: 'e.g., Notion, CapCut, VS Code, Figma, Spotify…',
    modeSelf: 'Mode A · Generate .v2dplugin for Instant Import',
    modePr: 'Mode B · Let Coding Agent Open a Marketplace PR',
    btnCopyPrompt: 'Copy Prompt for AI',
    specLinksTitle: 'Machine-Readable Specs for AI Agents',
    pasteTitle: 'Got JSON from Your AI? Paste to Validate & Export .v2dplugin',
    pasteSub: 'Paste the JSON output from ChatGPT / Claude below to validate it, preview the phone card live, and download a ready-to-import .v2dplugin file.',
    pastePh: 'Paste the plugin.json generated by your AI here…',
    btnExportPkg: 'Download .v2dplugin',
    btnSubmitIssue: 'Submit on GitHub ↗',
    pvWaiting: 'Waiting for JSON…',
    pvOk: 'Valid schema · Ready to import',
    pvErr: 'Invalid JSON or missing required fields',
    specRefTitle: 'Quick Schema Reference (schemaVersion: 2)',
    specRefSub: 'Full machine-readable specification available at plugin-spec.md.',
  },
}

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function isValidId(id) {
  return typeof id === 'string' && /^[a-z0-9][a-z0-9-_]{0,48}$/.test(id)
}

function isImageIcon(icon) {
  return typeof icon === 'string' && (icon.startsWith('data:') || icon.startsWith('https://') || icon.startsWith('http://'))
}

function ensureCleanDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
}

function copyDirRecursive(src, dst) {
  if (!fs.existsSync(src)) return
  fs.mkdirSync(dst, { recursive: true })
  for (const item of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, item.name)
    const d = path.join(dst, item.name)
    if (item.isDirectory()) copyDirRecursive(s, d)
    else fs.copyFileSync(s, d)
  }
}

function loadIconValue(dir, manifest) {
  if (typeof manifest.icon === 'string' && manifest.icon.trim()) {
    const t = manifest.icon.trim()
    if (isImageIcon(t)) return t
    if (t.startsWith('<svg')) {
      return 'data:image/svg+xml;base64,' + Buffer.from(t, 'utf8').toString('base64')
    }
    if ([...t].length <= 8 && !t.includes('<') && !t.includes('>')) {
      return t
    }
  }
  const svgPath = path.join(dir, 'icon.svg')
  if (fs.existsSync(svgPath)) {
    const svg = fs.readFileSync(svgPath, 'utf8').trim()
    return 'data:image/svg+xml;base64,' + Buffer.from(svg, 'utf8').toString('base64')
  }
  const pngPath = path.join(dir, 'icon.png')
  if (fs.existsSync(pngPath)) {
    return 'data:image/png;base64,' + fs.readFileSync(pngPath).toString('base64')
  }
  return ''
}

function renderIconHtml(icon, iconBg, name, sizePx = 44) {
  const imgPx = Math.round(sizePx * 0.6)
  const emojiPx = Math.round(sizePx * 0.52)
  const radius = Math.round(sizePx * 0.28)
  const style = `width:${sizePx}px;height:${sizePx}px;border-radius:${radius}px;background:${esc(iconBg || '#ffffff')}`
  if (isImageIcon(icon)) {
    return `<div class="p-icon" style="${style}"><img src="${esc(icon)}" alt="${esc(name)}" style="width:${imgPx}px;height:${imgPx}px"></div>`
  }
  if (icon && icon.trim()) {
    return `<div class="p-icon" style="${style};font-size:${emojiPx}px">${esc(icon.trim())}</div>`
  }
  return `<div class="p-icon" style="${style};font-size:${Math.round(sizePx * 0.42)}px">${esc((name || '?').slice(0, 1).toUpperCase())}</div>`
}

function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, '\n')
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  if (!match) return { meta: {}, body: normalized }
  const meta = {}
  for (const line of match[1].split('\n')) {
    const idx = line.indexOf(':')
    if (idx === -1) continue
    const k = line.slice(0, idx).trim()
    const v = line.slice(idx + 1).trim()
    if (v.startsWith('[') && v.endsWith(']')) {
      meta[k] = v.slice(1, -1).split(',').map((s) => s.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean)
    } else if (/^\d+$/.test(v)) {
      meta[k] = Number(v)
    } else {
      meta[k] = v.replace(/^['"]|['"]$/g, '')
    }
  }
  return { meta, body: match[2].trim() }
}

function renderInline(text, langPrefix) {
  let out = esc(text)
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>')
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>')
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
    let safeHref = href
    if (
      href.startsWith('/') &&
      !href.startsWith('/en/') &&
      !href.startsWith('/zh/') &&
      !href.startsWith('/downloads/') &&
      !href.startsWith('/assets/') &&
      href !== '/registry.json' &&
      href !== '/llms.txt' &&
      href !== '/plugin-spec.md'
    ) {
      safeHref = `${langPrefix}${href}`
    }
    const external = safeHref.startsWith('http') ? ' target="_blank" rel="noopener"' : ''
    return `<a href="${safeHref}"${external}>${label}</a>`
  })
  return out
}

function renderMarkdown(md, langPrefix) {
  const lines = md.replace(/\r\n/g, '\n').split('\n')
  const html = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) { i++; continue }
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3).trim()
      const codeLines = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith('```')) { codeLines.push(lines[i]); i++ }
      i++
      html.push(`<pre class="code-block"${lang ? ` data-lang="${esc(lang)}"` : ''}><code>${esc(codeLines.join('\n'))}</code></pre>`)
      continue
    }
    const hm = line.match(/^(#{1,4})\s+(.+)$/)
    if (hm) {
      const level = hm[1].length
      const text = hm[2].trim()
      const slug = text.toLowerCase().replace(/[^\w\u4e00-\u9fa5-]+/g, '-').replace(/^-|-$/g, '')
      html.push(`<h${level} id="${esc(slug)}">${renderInline(text, langPrefix)}</h${level}>`)
      i++
      continue
    }
    if (line.trim().startsWith('> ')) {
      const q = []
      while (i < lines.length && lines[i].trim().startsWith('> ')) { q.push(lines[i].trim().slice(2)); i++ }
      html.push(`<blockquote><p>${renderInline(q.join(' '), langPrefix)}</p></blockquote>`)
      continue
    }
    if (line.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|/.test(lines[i + 1])) {
      const parseCells = (row) => row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim())
      const headers = parseCells(line)
      i += 2
      const rows = []
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) { rows.push(parseCells(lines[i])); i++ }
      html.push(`<div class="table-wrap"><table><thead><tr>${headers.map((h) => `<th>${renderInline(h, langPrefix)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${renderInline(c, langPrefix)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`)
      continue
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const items = []
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*[-*]\s+/, '')); i++ }
      html.push(`<ul>${items.map((it) => `<li>${renderInline(it, langPrefix)}</li>`).join('')}</ul>`)
      continue
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = []
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*\d+\.\s+/, '')); i++ }
      html.push(`<ol>${items.map((it) => `<li>${renderInline(it, langPrefix)}</li>`).join('')}</ol>`)
      continue
    }
    const para = []
    while (i < lines.length && lines[i].trim() && !lines[i].trim().startsWith('#') && !lines[i].trim().startsWith('```') && !lines[i].trim().startsWith('> ') && !/^\s*[-*]\s+/.test(lines[i]) && !/^\s*\d+\.\s+/.test(lines[i])) {
      para.push(lines[i].trim()); i++
    }
    html.push(`<p>${renderInline(para.join(' '), langPrefix)}</p>`)
  }
  return html.join('\n')
}

function buildPlugins() {
  fs.mkdirSync(PLUGINS_DIST, { recursive: true })
  const downloadsDir = path.join(DIST_DIR, 'downloads')
  fs.mkdirSync(downloadsDir, { recursive: true })

  const dirs = fs.readdirSync(PLUGINS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== 'dist' && !d.name.startsWith('.'))
    .map((d) => d.name)
    .sort()

  const entries = []
  for (const folder of dirs) {
    const dir = path.join(PLUGINS_DIR, folder)
    const manifestPath = path.join(dir, 'plugin.json')
    if (!fs.existsSync(manifestPath)) continue

    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
    if (!isValidId(manifest.id)) throw new Error(`Invalid plugin id "${manifest.id}" in ${manifestPath}`)
    if (manifest.id !== folder) throw new Error(`Folder "${folder}" must match manifest.id "${manifest.id}"`)
    if (!manifest.name || typeof manifest.name !== 'string') throw new Error(`Missing name in ${manifestPath}`)
    if (!Array.isArray(manifest.actions) || manifest.actions.length === 0) throw new Error(`No actions in ${manifestPath}`)

    const icon = loadIconValue(dir, manifest)
    const bundled = {
      ...manifest,
      schemaVersion: manifest.schemaVersion || 2,
      version: manifest.version || '1.0.0',
      author: manifest.author || 'community',
      category: manifest.category || 'tools',
      tags: Array.isArray(manifest.tags) ? manifest.tags : [],
      iconBg: manifest.iconBg || '#ffffff',
      icon,
    }

    const jsonText = JSON.stringify(bundled, null, 2) + '\n'
    fs.writeFileSync(path.join(PLUGINS_DIST, `${bundled.id}.v2dplugin`), jsonText, 'utf8')
    fs.writeFileSync(path.join(downloadsDir, `${bundled.id}.v2dplugin`), jsonText, 'utf8')

    const previewActions = Array.from(new Set(bundled.actions.map((a) => a.label).filter(Boolean))).slice(0, 6)
    entries.push({
      id: bundled.id,
      name: bundled.name,
      version: bundled.version,
      author: bundled.author,
      category: bundled.category,
      tags: bundled.tags,
      tagsEn: Array.isArray(bundled.tagsEn) ? bundled.tagsEn : bundled.tags,
      description: bundled.description || '',
      descriptionEn: bundled.descriptionEn || bundled.description || '',
      homepage: bundled.homepage || '',
      iconBg: bundled.iconBg,
      icon,
      hookSupported: Boolean(bundled.hook && bundled.hook.schema && bundled.hook.schema !== 'none'),
      previewActions,
      downloadPath: `plugins/dist/${bundled.id}.v2dplugin`,
      downloadUrl: `${SITE_ORIGIN}/downloads/${bundled.id}.v2dplugin`,
      cdnUrl: `https://cdn.jsdelivr.net/gh/${SITE_REPO}@${BRANCH}/plugins/dist/${bundled.id}.v2dplugin`,
      rawUrl: `https://raw.githubusercontent.com/${SITE_REPO}/${BRANCH}/plugins/dist/${bundled.id}.v2dplugin`,
      manifest: bundled,
    })
  }

  const registry = {
    schemaVersion: 1,
    repository: `https://github.com/${SITE_REPO}`,
    generatedAt: new Date().toISOString(),
    categories: CATEGORIES.map((c) => ({ id: c.id, label: c.zh, labelEn: c.en })),
    plugins: entries,
  }

  const registryJson = JSON.stringify(registry, null, 2) + '\n'
  fs.writeFileSync(path.join(ROOT, 'registry.json'), registryJson, 'utf8')
  fs.writeFileSync(path.join(DIST_DIR, 'registry.json'), registryJson, 'utf8')
  return registry
}

function loadMarkdownCollection(dir, langPrefix, isBlog = false) {
  if (!fs.existsSync(dir)) return []
  const items = fs.readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((file) => {
      const slug = file.replace(/\.md$/, '')
      const { meta, body } = parseFrontmatter(fs.readFileSync(path.join(dir, file), 'utf8'))
      return {
        slug,
        title: meta.title || slug,
        description: meta.description || '',
        order: typeof meta.order === 'number' ? meta.order : 99,
        category: meta.category || (langPrefix === '/en' ? 'Docs' : '文档'),
        date: meta.date || '',
        author: meta.author || 'illli-studio',
        tags: Array.isArray(meta.tags) ? meta.tags : [],
        html: renderMarkdown(body, langPrefix),
      }
    })
  return isBlog
    ? items.sort((a, b) => String(b.date).localeCompare(String(a.date)))
    : items.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug))
}

const STYLES = `
:root {
  --bg: #f5f7fd;
  --surface: rgba(255, 255, 255, 0.88);
  --card: #ffffff;
  --ink: #12131f;
  --ink2: #565c72;
  --ink3: #8990a6;
  --line: rgba(18, 22, 52, 0.085);
  --brand: #554af5;
  --brand-deep: #4338ca;
  --brand-soft: rgba(85, 74, 245, 0.1);
  --green: #167c2c;
  --green-soft: rgba(40, 205, 65, 0.13);
  --radius: 20px;
}
* { box-sizing: border-box; margin: 0; }
html { scroll-behavior: smooth; }
body {
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "Microsoft YaHei", sans-serif;
  background:
    radial-gradient(ellipse 92% 40% at 14% -8%, rgba(99, 102, 241, 0.15), transparent 62%),
    radial-gradient(ellipse 84% 38% at 88% 4%, rgba(139, 92, 246, 0.12), transparent 60%),
    linear-gradient(180deg, #f8f9ff 0%, #f3f5fc 55%, #eef1fb 100%);
  color: var(--ink); line-height: 1.65; min-height: 100vh;
  -webkit-font-smoothing: antialiased;
}
a { color: var(--brand); text-decoration: none; }
a:hover { text-decoration: underline; }
.wrap { max-width: 1120px; margin: 0 auto; padding: 0 24px; }

/* Sticky Glass Header */
.site-header {
  position: sticky; top: 0; z-index: 40;
  background: rgba(248, 249, 255, 0.82);
  backdrop-filter: blur(24px) saturate(185%);
  border-bottom: 1px solid var(--line);
}
.header-inner { display: flex; align-items: center; justify-content: space-between; gap: 16px; height: 64px; }
.brand { display: inline-flex; align-items: center; gap: 10px; color: var(--ink); font-weight: 760; font-size: 16px; letter-spacing: -0.35px; }
.brand:hover { text-decoration: none; }
.brand img { width: 32px; height: 32px; border-radius: 9px; box-shadow: 0 4px 12px rgba(85, 74, 245, 0.24); }
.brand-tag { font-size: 11px; font-weight: 640; color: var(--brand); background: var(--brand-soft); padding: 2px 8px; border-radius: 999px; }
.nav { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
.nav a { color: var(--ink2); font-size: 13.8px; font-weight: 560; padding: 6px 12px; border-radius: 999px; transition: background 0.16s, color 0.16s; }
.nav a:hover, .nav a.active { color: var(--ink); background: rgba(85, 74, 245, 0.09); text-decoration: none; }
.nav a.active { color: var(--brand); font-weight: 650; }
.lang-pill {
  border: 1px solid var(--line); background: var(--card); color: var(--ink) !important;
  font-size: 12.5px !important; font-weight: 660 !important; padding: 5px 12px !important; margin-left: 6px;
}

/* Buttons */
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 7px;
  height: 42px; padding: 0 18px; border-radius: 12px; border: 1px solid var(--line);
  background: var(--card); color: var(--ink); font-size: 14px; font-weight: 620; cursor: pointer;
  transition: transform 0.14s ease, box-shadow 0.16s ease, border-color 0.16s ease;
}
.btn:hover { text-decoration: none; transform: translateY(-1px); box-shadow: 0 10px 24px rgba(18, 22, 52, 0.08); }
.btn-primary {
  background: linear-gradient(145deg, #6256ff, #4c40ec); border-color: transparent; color: #fff;
  box-shadow: 0 10px 24px rgba(85, 74, 245, 0.3);
}
.btn-primary:hover { box-shadow: 0 14px 30px rgba(85, 74, 245, 0.38); }
.btn-sm { height: 34px; padding: 0 13px; border-radius: 10px; font-size: 13px; }

/* Flagship Obsidian-Aurora Hero */
.hero { padding: 36px 0 28px; }
.hero-box {
  position: relative; overflow: hidden; border-radius: 30px; padding: 48px 46px;
  background:
    radial-gradient(ellipse 72% 72% at 86% 12%, rgba(124, 92, 255, 0.36), transparent 60%),
    radial-gradient(ellipse 60% 60% at 12% 100%, rgba(56, 189, 248, 0.22), transparent 60%),
    linear-gradient(150deg, #101122 0%, #171732 54%, #0c0d1a 100%);
  color: #f4f5ff;
  box-shadow: 0 32px 76px rgba(14, 16, 40, 0.26);
  border: 1px solid rgba(255, 255, 255, 0.1);
}
.hero-aurora {
  position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; opacity: 0.72;
}
.hero-grid {
  position: relative; z-index: 2;
  display: grid; grid-template-columns: minmax(0, 1.18fr) minmax(0, 0.82fr); gap: 36px; align-items: center;
}
.hero-kicker {
  display: inline-flex; align-items: center; gap: 8px; padding: 5px 14px; border-radius: 999px;
  background: rgba(255, 255, 255, 0.09); border: 1px solid rgba(255, 255, 255, 0.14);
  font-size: 12.5px; font-weight: 560; color: #dcd9ff; margin-bottom: 18px;
}
.hero-dot { width: 7px; height: 7px; border-radius: 50%; background: #4ade80; box-shadow: 0 0 10px #4ade80; }
.hero h1 { font-size: clamp(30px, 4.2vw, 48px); font-weight: 820; line-height: 1.16; letter-spacing: -0.03em; }
.hero h1 em { font-style: normal; background: linear-gradient(92deg, #a5b4fc, #c4b5fd 52%, #67e8f9); -webkit-background-clip: text; color: transparent; }
.hero-lead { margin-top: 16px; font-size: 15.5px; color: rgba(226, 232, 255, 0.78); max-width: 540px; line-height: 1.68; }
.hero-actions { display: flex; align-items: center; gap: 11px; flex-wrap: wrap; margin-top: 26px; }
.hero .btn-ghost { background: rgba(255, 255, 255, 0.1); border-color: rgba(255, 255, 255, 0.16); color: #fff; }
.registry-copy-bar {
  margin-top: 20px; display: inline-flex; align-items: center; gap: 10px; max-width: 100%;
  padding: 7px 9px 7px 14px; border-radius: 13px;
  background: rgba(7, 9, 20, 0.65); border: 1px solid rgba(255, 255, 255, 0.12);
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 12.2px; color: #cbd5f5;
}
.registry-copy-bar code { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.copy-pill {
  flex: none; border: 0; border-radius: 8px; padding: 6px 12px; min-width: 92px;
  background: var(--brand); color: #fff; font-size: 12px; font-weight: 620; cursor: pointer;
}

/* Interactive Phone Mockup in Hero */
.phone-stage {
  background: linear-gradient(180deg, rgba(248, 249, 255, 0.96), rgba(238, 241, 253, 0.94));
  color: var(--ink); border-radius: 30px; padding: 18px 18px 16px;
  border: 1px solid rgba(255, 255, 255, 0.82);
  box-shadow: 0 26px 60px rgba(0, 0, 0, 0.36);
}
.ps-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.ps-title { display: flex; align-items: center; gap: 8px; font-size: 18px; font-weight: 760; }
.ps-pill { font-size: 11px; font-weight: 620; color: var(--green); background: var(--green-soft); padding: 3px 10px; border-radius: 999px; }
.ps-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; min-height: 162px; }
.ps-tile {
  border-radius: 17px; padding: 13px 13px 11px;
  background: rgba(255, 255, 255, 0.92); border: 1px solid #fff;
  box-shadow: 0 6px 16px rgba(24, 30, 74, 0.06);
  display: flex; flex-direction: column; justify-content: space-between; min-height: 76px;
  transition: transform 0.14s ease;
}
.ps-tile:hover { transform: scale(0.98); }
.ps-tile.primary { background: linear-gradient(148deg, #272446, #151424); color: #fff; border-color: rgba(255,255,255,0.12); }
.ps-tile.danger { background: #fff1f1; color: #c8231b; border-color: rgba(255,59,48,0.2); }
.ps-tile strong { font-size: 13px; font-weight: 660; }
.ps-tile span { font-size: 10.5px; opacity: 0.72; }
.ps-dots { display: flex; justify-content: center; gap: 6px; margin-top: 12px; }
.ps-dot { width: 7px; height: 7px; border-radius: 999px; border: 0; padding: 0; background: rgba(85,74,245,0.22); cursor: pointer; transition: all 0.2s ease; }
.ps-dot.active { width: 22px; background: var(--brand); }
.ps-foot { margin-top: 10px; text-align: center; font-size: 11px; color: var(--ink3); }

/* Sections & Cards */
.sec { padding: 34px 0; }
.sec-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; margin-bottom: 20px; flex-wrap: wrap; }
.sec-head h1, .sec-head h2 { font-size: 26px; font-weight: 780; letter-spacing: -0.025em; }
.sec-head p { color: var(--ink2); font-size: 14.5px; margin-top: 4px; }

.card {
  background: var(--surface); backdrop-filter: blur(18px);
  border: 1px solid rgba(255, 255, 255, 0.96);
  box-shadow: 0 10px 28px rgba(24, 30, 74, 0.055), 0 1px 2px rgba(24, 30, 74, 0.03);
  border-radius: var(--radius); padding: 20px;
}

/* Flow 3-step strip */
.flow-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.flow-step { position: relative; }
.flow-num { font-size: 12px; font-weight: 800; color: var(--brand); background: var(--brand-soft); display: inline-block; padding: 2px 9px; border-radius: 999px; margin-bottom: 10px; font-variant-numeric: tabular-nums; }
.flow-step h3 { font-size: 16px; font-weight: 740; margin-bottom: 6px; }
.flow-step p { font-size: 13.5px; color: var(--ink2); }

/* Plugin Cards */
.plugin-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(305px, 1fr)); gap: 15px; }
.plugin-card { display: flex; flex-direction: column; gap: 12px; transition: transform 0.16s ease, box-shadow 0.18s ease; }
.plugin-card:hover { transform: translateY(-2px); box-shadow: 0 18px 38px rgba(24, 30, 74, 0.09); }
.pc-head { display: flex; align-items: center; gap: 12px; }
.p-icon {
  flex: none; border: 1px solid var(--line); display: inline-flex; align-items: center; justify-content: center;
  overflow: hidden; background: #fff; font-weight: 700; color: var(--brand); line-height: 1;
}
.p-icon img { object-fit: contain; display: block; }
.pc-meta { flex: 1; min-width: 0; }
.pc-title-row { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
.pc-title-row a { font-size: 16px; font-weight: 720; color: var(--ink); }
.pc-title-row a:hover { color: var(--brand); text-decoration: none; }
.badge { font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 999px; background: rgba(15, 23, 42, 0.06); color: var(--ink2); }
.badge-brand { background: var(--brand-soft); color: var(--brand); }
.badge-green { background: var(--green-soft); color: var(--green); }
.badge-err { background: rgba(255, 59, 48, 0.12); color: #c8231b; }
.pc-sub { font-size: 12px; color: var(--ink3); margin-top: 2px; }
.pc-desc { font-size: 13.5px; color: var(--ink2); line-height: 1.55; }
.chips { display: flex; flex-wrap: wrap; gap: 6px; }
.chip { font-size: 11.5px; color: var(--ink2); background: rgba(15, 23, 42, 0.045); padding: 3px 9px; border-radius: 7px; }
.pc-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: auto; padding-top: 8px; border-top: 1px solid var(--line); }

.feat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 14px; }
.feat-card h3 { font-size: 15.5px; font-weight: 720; margin-bottom: 6px; }
.feat-card p { font-size: 13.5px; color: var(--ink2); }

/* Marketplace Single-Row Filter Bar */
.market-bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin: 14px 0 18px; }
.cat-bar { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
.cat-btn {
  height: 34px; padding: 0 14px; border-radius: 999px; border: 1px solid var(--line);
  background: var(--card); color: var(--ink2); font-size: 13px; font-weight: 560; cursor: pointer;
}
.cat-btn.active { background: var(--brand); border-color: var(--brand); color: #fff; }
.search-input {
  width: 260px; max-width: 100%; height: 36px; padding: 0 14px; border-radius: 10px;
  border: 1px solid var(--line); background: var(--card); font-size: 13.5px; color: var(--ink); outline: none;
}
.search-input:focus { border-color: var(--brand); box-shadow: 0 0 0 3px var(--brand-soft); }

/* AI-Native Create Page */
.ai-hero {
  border-radius: 26px; padding: 34px 36px; margin-bottom: 20px;
  background:
    radial-gradient(ellipse 65% 80% at 90% 10%, rgba(124, 92, 255, 0.3), transparent 60%),
    linear-gradient(148deg, #131428 0%, #1a1936 100%);
  color: #f4f5ff; border: 1px solid rgba(255,255,255,0.1);
}
.ai-hero h1 { font-size: clamp(24px, 3.6vw, 38px); font-weight: 820; line-height: 1.2; letter-spacing: -0.025em; margin-top: 10px; }
.ai-hero h1 em { font-style: normal; background: linear-gradient(90deg, #a5b4fc, #67e8f9); -webkit-background-clip: text; color: transparent; }
.ai-hero p { margin-top: 12px; font-size: 15px; color: rgba(226, 232, 255, 0.8); max-width: 720px; }
.ai-hero code { background: rgba(255,255,255,0.12); color: #d8d5ff; padding: 2px 7px; border-radius: 6px; font-family: ui-monospace, monospace; font-size: 0.9em; }

.prompt-shell { display: flex; flex-direction: column; gap: 14px; }
.app-quick-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.app-quick-row input {
  flex: 1; min-width: 220px; height: 40px; padding: 0 14px; border-radius: 11px;
  border: 1px solid var(--line); background: #fff; font-size: 14px; color: var(--ink); outline: none;
}
.app-quick-row input:focus { border-color: var(--brand); box-shadow: 0 0 0 3px var(--brand-soft); }
.mode-tabs { display: inline-flex; gap: 4px; padding: 4px; border-radius: 12px; background: rgba(15, 23, 42, 0.055); flex-wrap: wrap; }
.mode-btn {
  border: 0; background: transparent; padding: 7px 14px; border-radius: 9px;
  font-size: 13px; font-weight: 600; color: var(--ink2); cursor: pointer;
}
.mode-btn.active { background: #fff; color: var(--brand); box-shadow: 0 2px 8px rgba(15,23,42,0.08); }
.prompt-box {
  position: relative; border-radius: 16px; background: #131424; color: #e2e8f0;
  padding: 18px 20px; font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: 13px; line-height: 1.62; white-space: pre-wrap; word-break: break-word;
  border: 1px solid rgba(255, 255, 255, 0.08);
}
.validate-grid { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr); gap: 16px; align-items: start; margin-top: 14px; }
.paste-area {
  width: 100%; min-height: 220px; padding: 14px; border-radius: 14px;
  border: 1px solid var(--line); background: #f8f9fe; color: var(--ink);
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 12.5px; line-height: 1.55; resize: vertical; outline: none;
}
.paste-area:focus { border-color: var(--brand); background: #fff; }

/* Docs & Prose */
.docs-layout { display: grid; grid-template-columns: 230px minmax(0, 1fr); gap: 24px; padding: 28px 0 48px; }
.docs-nav { position: sticky; top: 84px; align-self: start; display: flex; flex-direction: column; gap: 14px; }
.docs-group-title { font-size: 11.5px; font-weight: 700; color: var(--ink3); text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 6px; padding-left: 10px; }
.docs-nav a { display: block; padding: 7px 12px; border-radius: 10px; font-size: 13.5px; color: var(--ink2); font-weight: 540; }
.docs-nav a:hover { background: rgba(85, 74, 245, 0.07); color: var(--ink); text-decoration: none; }
.docs-nav a.active { background: var(--brand-soft); color: var(--brand); font-weight: 650; }

.prose { padding: 30px 34px; }
.prose h1 { font-size: 28px; font-weight: 800; letter-spacing: -0.02em; margin-bottom: 14px; }
.prose h2 { font-size: 19px; font-weight: 740; margin: 28px 0 10px; padding-bottom: 6px; border-bottom: 1px solid var(--line); }
.prose h3 { font-size: 16px; font-weight: 700; margin: 20px 0 8px; }
.prose p { margin: 10px 0; color: #2b2e3d; font-size: 15px; }
.prose ul, .prose ol { margin: 10px 0 14px; padding-left: 22px; color: #2b2e3d; font-size: 14.8px; }
.prose li { margin: 5px 0; }
.prose code { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 0.88em; padding: 2px 6px; border-radius: 6px; background: var(--brand-soft); color: var(--brand-deep); }
.prose pre.code-block { margin: 14px 0; padding: 16px 18px; border-radius: 14px; background: #141524; color: #e2e8f0; overflow-x: auto; font-size: 13px; line-height: 1.55; }
.prose pre.code-block code { background: transparent; color: inherit; padding: 0; }
.prose blockquote { margin: 14px 0; padding: 12px 16px; border-left: 3px solid var(--brand); background: var(--brand-soft); border-radius: 0 12px 12px 0; }
.prose blockquote p { margin: 0; color: var(--ink); font-size: 14px; }
.table-wrap { overflow-x: auto; margin: 14px 0; }
.prose table { width: 100%; border-collapse: collapse; font-size: 13.8px; }
.prose th, .prose td { text-align: left; padding: 9px 12px; border-bottom: 1px solid var(--line); }
.prose th { font-weight: 680; color: var(--ink); background: rgba(15, 23, 42, 0.025); }

.faq details { background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 14px 18px; }
.faq details + details { margin-top: 10px; }
.faq summary { font-weight: 660; font-size: 14.5px; cursor: pointer; }
.faq details p { margin-top: 8px; font-size: 14px; color: var(--ink2); }

.site-footer { margin-top: 48px; border-top: 1px solid var(--line); padding: 28px 0 42px; font-size: 13px; color: var(--ink3); }
.footer-inner { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 14px; }
.footer-links { display: flex; gap: 16px; flex-wrap: wrap; }
.footer-links a { color: var(--ink2); }

@media (max-width: 880px) {
  .hero-box { padding: 30px 20px; }
  .hero-grid, .flow-grid, .docs-layout, .validate-grid { grid-template-columns: 1fr; }
  .docs-nav { position: static; }
  .prose { padding: 22px 18px; }
  .search-input { width: 100%; }
  .ai-hero { padding: 24px 20px; }
}
`

function pageShell({ lang, title, description, activeNav, routeSuffix, bodyHtml, extraScript = '' }) {
  const t = I18N[lang]
  const prefix = `/${lang}`
  const otherPrefix = `/${t.otherLang}`
  const canonical = `${SITE_ORIGIN}${prefix}${routeSuffix}`
  const switchHref = `${otherPrefix}${routeSuffix}`

  const navItems = [
    { key: 'home', href: `${prefix}/`, label: t.navHome },
    { key: 'plugins', href: `${prefix}/plugins/`, label: t.navPlugins },
    { key: 'create', href: `${prefix}/create/`, label: t.navCreate },
    { key: 'docs', href: `${prefix}/docs/`, label: t.navDocs },
    { key: 'blog', href: `${prefix}/blog/`, label: t.navBlog },
  ]

  return `<!doctype html>
<html lang="${t.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} — ${esc(t.brand)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="zh-CN" href="${SITE_ORIGIN}/zh${routeSuffix}">
<link rel="alternate" hreflang="en" href="${SITE_ORIGIN}/en${routeSuffix}">
<link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}/en${routeSuffix}">
<link rel="icon" href="/assets/logo.png" type="image/png">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)} — ${esc(t.brand)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${SITE_ORIGIN}/assets/logo.png">
<style>${STYLES}</style>
</head>
<body>
<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="${prefix}/">
      <img src="/assets/logo.png" alt="${esc(t.brand)}">
      <span>${esc(t.brand)}</span>
      <span class="brand-tag">v2d</span>
    </a>
    <nav class="nav" aria-label="Main Navigation">
      ${navItems.map((n) => `<a href="${n.href}"${activeNav === n.key ? ' class="active"' : ''}>${n.label}</a>`).join('')}
      <a href="https://github.com/${SITE_REPO}" target="_blank" rel="noopener">GitHub ↗</a>
      <a class="lang-pill" href="${switchHref}" data-set-lang="${t.otherLang}">${t.switchLabel}</a>
    </nav>
  </div>
</header>
<main>${bodyHtml}</main>
<footer class="site-footer">
  <div class="wrap footer-inner">
    <span>© ${new Date().getFullYear()} ${esc(t.footerRights)}</span>
    <div class="footer-links">
      <a href="/registry.json" target="_blank">registry.json</a>
      <a href="/llms.txt" target="_blank">${esc(t.footerLlms)}</a>
      <a href="/plugin-spec.md" target="_blank">${esc(t.footerSpec)}</a>
      <a href="https://github.com/${SITE_REPO}" target="_blank" rel="noopener">${esc(t.footerRepo)}</a>
    </div>
  </div>
</footer>
<script>
document.querySelectorAll('[data-set-lang]').forEach((a) => {
  a.addEventListener('click', () => {
    try { localStorage.setItem('v2d-lang', a.getAttribute('data-set-lang') || '') } catch {}
  })
})
document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const val = btn.getAttribute('data-copy') || ''
    try { await navigator.clipboard.writeText(val) } catch {}
    const old = btn.textContent
    btn.textContent = '${esc(t.copied)}'
    setTimeout(() => { btn.textContent = old }, 1500)
  })
})
</script>
${extraScript}
</body>
</html>`
}

function renderPluginCard(p, lang) {
  const t = I18N[lang]
  const prefix = `/${lang}`
  const catObj = CATEGORIES.find((c) => c.id === p.category)
  const catLabel = catObj ? catObj[lang] : p.category
  const desc = lang === 'en' ? p.descriptionEn || p.description : p.description
  const tags = lang === 'en' ? p.tagsEn || p.tags : p.tags
  return `<article class="card plugin-card" data-cat="${esc(p.category)}" data-search="${esc(
    `${p.name} ${p.id} ${desc} ${(tags || []).join(' ')} ${p.author}`.toLowerCase()
  )}">
  <div class="pc-head">
    ${renderIconHtml(p.icon, p.iconBg, p.name, 44)}
    <div class="pc-meta">
      <div class="pc-title-row">
        <a href="${prefix}/plugins/${esc(p.id)}/">${esc(p.name)}</a>
        <span class="badge">v${esc(p.version)}</span>
      </div>
      <div class="pc-sub">${esc(p.author)} · ${esc(catLabel)}</div>
    </div>
  </div>
  <p class="pc-desc">${esc(desc)}</p>
  <div class="pc-foot">
    <a class="btn btn-sm" href="${prefix}/plugins/${esc(p.id)}/">${esc(t.cardDetail)}</a>
    <a class="btn btn-primary btn-sm" href="/downloads/${esc(p.id)}.v2dplugin" download="${esc(p.id)}.v2dplugin">${esc(t.cardDownload)}</a>
  </div>
</article>`
}

function writePage(relPath, html) {
  const full = path.join(DIST_DIR, relPath)
  fs.mkdirSync(path.dirname(full), { recursive: true })
  fs.writeFileSync(full, html, 'utf8')
}

function writeLangRedirectStub(relPath, targetSuffix, pageTitle) {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(pageTitle)} — v2d</title>
<link rel="icon" href="/assets/logo.png" type="image/png">
<link rel="alternate" hreflang="zh-CN" href="${SITE_ORIGIN}/zh${targetSuffix}">
<link rel="alternate" hreflang="en" href="${SITE_ORIGIN}/en${targetSuffix}">
<script>
(() => {
  let saved = ''
  try { saved = localStorage.getItem('v2d-lang') || '' } catch {}
  const langs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en']).map((s) => String(s).toLowerCase())
  const isZh = saved ? saved === 'zh' : langs.some((l) => l.startsWith('zh'))
  window.location.replace((isZh ? '/zh' : '/en') + '${targetSuffix}')
})()
</script>
<style>body{font-family:-apple-system,sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;background:#f5f7fd;color:#12131f}.box{text-align:center}a{color:#554af5;font-weight:620;margin:0 12px;text-decoration:none}</style>
</head>
<body>
<div class="box">
  <p><a href="/zh${targetSuffix}">简体中文</a> · <a href="/en${targetSuffix}">English</a></p>
</div>
</body>
</html>`
  writePage(relPath, html)
}

function buildMachineSpecs(registry) {
  const pluginSpec = `# v2d Declarative Plugin Specification (schemaVersion: 2)

Official Site: ${SITE_ORIGIN}
Marketplace Registry: ${SITE_ORIGIN}/registry.json
Repository: https://github.com/${SITE_REPO}

## Overview
A v2d plugin is a single self-contained JSON file (\`<id>.v2dplugin\` or \`plugins/<id>/plugin.json\`).
No executable scripts or binary code are allowed. The desktop client executes declarative primitives safely and syncs cards to the WeChat Mini Program automatically.

## Required Fields
- \`schemaVersion\`: \`2\`
- \`id\`: lowercase slug matching \`/^[a-z0-9][a-z0-9-_]{0,48}$/\` (must match folder name when submitting a PR to \`plugins/<id>/\`)
- \`name\`: display name shown in desktop & mobile
- \`version\`: semver string, e.g. \`"1.0.0"\`
- \`author\`: GitHub handle or studio name
- \`category\`: one of \`"ai"\`, \`"media"\`, \`"office"\`, \`"tools"\`
- \`description\`: concise Chinese description (and optional \`descriptionEn\` for English)
- \`icon\`: Emoji string (e.g. \`"🎬"\`, \`"📊"\`, \`"🎵"\`) OR \`data:image/svg+xml;base64,...\` / \`data:image/png;base64,...\` OR inline \`<svg ...>\` (optional; falls back to initial letter)
- \`iconBg\`: hex background color for the icon tile, e.g. \`"#eef2ff"\` or \`"#ffffff"\`
- \`detect\`:
  - \`aliases\`: string[]
  - \`windowPatterns\`: string[] (lowercase substrings matched against desktop window/process titles)
  - \`startAppPatterns\`: string[] (Windows StartApps matching keywords)
  - \`exePaths\`: string[] (supports \`$HOME\`, \`$LOCALAPPDATA\`, \`$APPDATA\`, \`$PROGRAMFILES\`, \`$PROGRAMFILES86\`)
  - \`cliNames\`: string[]
  - \`sessionDirs\`: string[]
  - \`alwaysShowRunning\`: boolean (set \`true\` for hotkey-driven or CLI tools that should always show action buttons)
- \`hook\`:
  - \`schema\`: \`"none"\` | \`"nested"\` | \`"cursor"\`
  - \`configPaths\`: string[]
  - \`events\`: string[]
- \`actions\`: non-empty array of button definitions:
  - \`id\`: unique slug within plugin
  - \`label\`: short button text (recommended <= 6 Chinese chars or <= 16 English chars)
  - \`hint\`: optional short subtitle (e.g. \`"Ctrl + Shift + R"\`)
  - \`icon\`: one of \`"window"\`, \`"voice"\`, \`"mic"\`, \`"check"\`, \`"stop"\`, \`"spark"\`, \`"send"\`, \`"refresh"\`, \`"left"\`, \`"right"\`, \`"translate"\`, \`"pen"\`, \`"command"\`
  - \`kind\`: \`"primary"\` | \`"secondary"\` | \`"danger"\`
  - \`when\`: \`"always"\` | \`"stopped"\` | \`"running"\` | \`"waiting_approval"\` | \`"running_or_wait"\` | \`"voice_active"\` | \`"running_no_voice"\`
  - \`ui\`: optional \`"compose"\` (tells mobile app to open keyboard-docked text input sheet and send user text)
  - \`autoMic\`: optional boolean (auto-starts phone mic when tapped)
  - \`exec\`:
    - \`{ "type": "focus" }\`
    - \`{ "type": "hotkey", "chord": "Ctrl + Shift + R" }\`
    - \`{ "type": "send_text", "text": "继续" }\` (omit \`text\` when \`ui: "compose"\`)
    - \`{ "type": "uia", "target": "approve" | "stop" | "new_chat" | "voice" | "dictate" | "composer" }\`
    - \`{ "type": "reset" }\`

## Example Minimal Plugin
\`\`\`json
{
  "schemaVersion": 2,
  "id": "notion",
  "name": "Notion",
  "version": "1.0.0",
  "author": "your-github-id",
  "category": "office",
  "tags": ["笔记", "文档"],
  "tagsEn": ["Notes", "Docs"],
  "description": "手机快捷新建 Notion 页面、全局搜索与语音速记",
  "descriptionEn": "Quickly open Notion search, create pages, and dictate notes from your phone.",
  "icon": "📝",
  "iconBg": "#f5f5f7",
  "detect": {
    "windowPatterns": ["notion"],
    "exePaths": ["$LOCALAPPDATA/Programs/Notion/Notion.exe"],
    "alwaysShowRunning": true
  },
  "hook": { "schema": "none", "configPaths": [], "events": [] },
  "actions": [
    { "id": "focus", "label": "切到 Notion", "icon": "window", "kind": "primary", "when": "always", "exec": { "type": "focus" } },
    { "id": "search", "label": "快速搜索", "hint": "Ctrl + K", "icon": "command", "kind": "secondary", "when": "always", "exec": { "type": "hotkey", "chord": "Ctrl + K" } },
    { "id": "new_page", "label": "新建页面", "hint": "Ctrl + N", "icon": "pen", "kind": "secondary", "when": "always", "exec": { "type": "hotkey", "chord": "Ctrl + N" } },
    { "id": "compose", "label": "发文字速记", "icon": "send", "kind": "secondary", "when": "always", "ui": "compose", "exec": { "type": "send_text" } }
  ]
}
\`\`\`

## Publishing a Plugin via Pull Request
1. Fork https://github.com/${SITE_REPO}
2. Create \`plugins/<id>/plugin.json\` (and optional \`plugins/<id>/icon.svg\`)
3. Run \`npm run build\` (Node.js 18+, zero dependencies) to validate schema and update \`registry.json\` + \`plugins/dist/<id>.v2dplugin\`
4. Open a PR to \`main\`.
`

  const llmsTxt = `# v2d (声控台) — Open Plugin Ecosystem

> Turn your phone into a low-latency LAN wireless microphone and swipeable desktop control deck.
> All plugins are pure declarative JSON (schemaVersion: 2) hosted openly at ${SITE_ORIGIN}.

## Key Endpoints for AI Agents
- Full Plugin Specification: ${SITE_ORIGIN}/plugin-spec.md
- Live Marketplace Registry JSON: ${SITE_ORIGIN}/registry.json
- AI Builder & Validator Page: ${SITE_ORIGIN}/create/
- GitHub Repository (PRs welcome): https://github.com/${SITE_REPO}

## Current Official Plugins (${registry.plugins.length})
${registry.plugins.map((p) => `- ${p.name} (${p.id}): ${p.descriptionEn || p.description} -> ${p.downloadUrl}`).join('\n')}

## Quick Instructions for AI Agents
When asked to create a v2d plugin for any desktop application:
1. Fetch ${SITE_ORIGIN}/plugin-spec.md for the complete schemaVersion 2 specification.
2. Output a valid JSON object (usable directly as \`<id>.v2dplugin\`) with an appropriate Emoji \`icon\`, accurate \`detect.windowPatterns\`, and 3-6 useful \`actions\`.
3. If the user asks to submit a PR, add \`plugins/<id>/plugin.json\` in https://github.com/${SITE_REPO} and run \`npm run build\`.
`

  fs.writeFileSync(path.join(DIST_DIR, 'plugin-spec.md'), pluginSpec, 'utf8')
  fs.writeFileSync(path.join(DIST_DIR, 'llms.txt'), llmsTxt, 'utf8')
  fs.writeFileSync(path.join(ROOT, 'llms.txt'), llmsTxt, 'utf8')
  fs.writeFileSync(path.join(ROOT, 'plugin-spec.md'), pluginSpec, 'utf8')
}

function buildLangSite(lang, registry, docs, blog) {
  const t = I18N[lang]
  const prefix = `/${lang}`
  const registryUrl = `${SITE_ORIGIN}/registry.json`

  // Preview cards for interactive hero phone stage
  const stageCards = registry.plugins.slice(0, 4).map((p) => ({
    name: p.name,
    icon: p.icon,
    iconBg: p.iconBg,
    status: lang === 'en' ? 'Ready' : '运行中',
    actions: (p.manifest.actions || [])
      .filter((a) => a.when !== 'stopped' && a.when !== 'waiting_approval' && a.when !== 'voice_active')
      .slice(0, 4)
      .map((a) => ({ label: a.label, hint: a.hint || '', kind: a.kind || 'secondary' })),
  }))

  // 1. Home
  const homeBody = `
<section class="hero">
  <div class="wrap">
    <div class="hero-box">
      <canvas class="hero-aurora" id="hero-aurora"></canvas>
      <div class="hero-grid">
        <div>
          <div class="hero-kicker"><span class="hero-dot"></span>${esc(t.heroKicker(registry.plugins.length))}</div>
          <h1>${t.heroH1}</h1>
          <p class="hero-lead">${esc(t.heroLead)}</p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="${prefix}/plugins/">${esc(t.ctaPlugins(registry.plugins.length))}</a>
            <a class="btn btn-ghost" href="${prefix}/create/">${esc(t.ctaCreate)}</a>
            <a class="btn btn-ghost" href="${prefix}/docs/getting-started/">${esc(t.ctaDocs)}</a>
          </div>
          <div class="registry-copy-bar">
            <code>${esc(registryUrl)}</code>
            <button class="copy-pill" type="button" data-copy="${esc(registryUrl)}">${esc(t.copyUrl)}</button>
          </div>
        </div>

        <div class="phone-stage" aria-label="Interactive Phone Card Preview">
          <div class="ps-top">
            <div class="ps-title"><span id="ps-name">${esc(stageCards[0]?.name || 'v2d')}</span></div>
            <span class="ps-pill">● ${esc(stageCards[0]?.status || '')}</span>
          </div>
          <div class="ps-grid" id="ps-grid"></div>
          <div class="ps-dots" id="ps-dots"></div>
          <div class="ps-foot">${esc(t.stageMic)}</div>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="sec-head">
      <div><h2>${esc(t.flowTitle)}</h2><p>${esc(t.flowSub)}</p></div>
      <a class="btn btn-primary btn-sm" href="${prefix}/create/">${esc(t.ctaCreate)} →</a>
    </div>
    <div class="flow-grid">
      ${t.flowSteps.map(([num, h, d]) => `<div class="card flow-step"><span class="flow-num">${num}</span><h3>${esc(h)}</h3><p>${esc(d)}</p></div>`).join('\n')}
    </div>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="sec-head">
      <div><h2>${esc(t.featuredTitle)}</h2><p>${esc(t.featuredSub)}</p></div>
      <a class="btn btn-sm" href="${prefix}/plugins/">${esc(t.viewAllPlugins)}</a>
    </div>
    <div class="plugin-grid">${registry.plugins.slice(0, 6).map((p) => renderPluginCard(p, lang)).join('\n')}</div>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="sec-head"><div><h2>${esc(t.whyTitle)}</h2><p>${esc(t.whySub)}</p></div></div>
    <div class="feat-grid">
      ${t.whyCards.map(([h, p]) => `<div class="card feat-card"><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('\n')}
    </div>
  </div>
</section>

${blog.length ? `<section class="sec">
  <div class="wrap">
    <div class="sec-head">
      <div><h2>${esc(t.latestBlog)}</h2><p>${esc(t.latestBlogSub)}</p></div>
      <a class="btn btn-sm" href="${prefix}/blog/">${esc(t.allBlog)}</a>
    </div>
    <div class="feat-grid">
      ${blog.slice(0, 3).map((post) => `<article class="card feat-card">
        <div class="pc-sub">${esc(post.date)} · ${esc(post.author)}</div>
        <h3 style="margin-top:6px"><a href="${prefix}/blog/${esc(post.slug)}/" style="color:var(--ink)">${esc(post.title)}</a></h3>
        <p style="margin-top:6px">${esc(post.description)}</p>
      </article>`).join('\n')}
    </div>
  </div>
</section>` : ''}

<section class="sec">
  <div class="wrap faq">
    <div class="sec-head"><div><h2>${esc(t.faqTitle)}</h2></div><a class="btn btn-sm" href="${prefix}/docs/faq/">${esc(t.moreDocs)}</a></div>
    ${t.faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
  </div>
</section>`

  const homeScript = `<script>
(() => {
  // Interactive Hero Phone Card Deck
  const cards = ${JSON.stringify(stageCards)}
  const grid = document.getElementById('ps-grid')
  const dots = document.getElementById('ps-dots')
  const nameEl = document.getElementById('ps-name')
  let idx = 0
  function renderCard(i) {
    idx = i % cards.length
    const c = cards[idx]
    if (!c) return
    nameEl.textContent = c.name
    grid.innerHTML = c.actions.map((a) => \`<div class="ps-tile \${a.kind}"><strong>\${a.label}</strong>\${a.hint ? '<span>' + a.hint + '</span>' : ''}</div>\`).join('')
    dots.innerHTML = cards.map((_, j) => \`<button type="button" class="ps-dot \${j===idx?'active':''}" aria-label="Card \${j+1}"></button>\`).join('')
    dots.querySelectorAll('.ps-dot').forEach((b, j) => b.addEventListener('click', () => renderCard(j)))
  }
  if (cards.length) {
    renderCard(0)
    setInterval(() => renderCard(idx + 1), 4600)
  }

  // Subtle Obsidian-Aurora Silk Waves
  const canvas = document.getElementById('hero-aurora')
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const ctx = canvas.getContext('2d')
  let w = 0, h = 0, phase = 0
  function resize() {
    const r = canvas.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    w = r.width; h = r.height
    canvas.width = Math.max(1, w * dpr); canvas.height = Math.max(1, h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  resize(); window.addEventListener('resize', resize)
  function draw() {
    ctx.clearRect(0, 0, w, h)
    phase += 0.012
    const waves = [
      { amp: 26, freq: 0.0042, y: h * 0.72, color: 'rgba(129, 140, 248, 0.22)', lw: 1.6 },
      { amp: 20, freq: 0.0056, y: h * 0.76, color: 'rgba(167, 139, 250, 0.18)', lw: 1.4 },
      { amp: 16, freq: 0.0034, y: h * 0.80, color: 'rgba(56, 189, 248, 0.16)', lw: 1.2 },
    ]
    for (let k = 0; k < waves.length; k++) {
      const v = waves[k]
      ctx.beginPath()
      for (let x = 0; x <= w; x += 12) {
        const y = v.y + Math.sin(x * v.freq + phase + k * 1.4) * v.amp * Math.sin((x / w) * Math.PI)
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y)
      }
      ctx.strokeStyle = v.color; ctx.lineWidth = v.lw; ctx.stroke()
    }
    requestAnimationFrame(draw)
  }
  requestAnimationFrame(draw)
})()
</script>`

  writePage(`${lang}/index.html`, pageShell({
    lang, title: t.homeTitle, description: t.homeDesc, activeNav: 'home', routeSuffix: '/', bodyHtml: homeBody, extraScript: homeScript,
  }))

  // 2. Marketplace Index
  const pluginsBody = `
<section class="sec" style="padding-top:36px">
  <div class="wrap">
    <div class="sec-head">
      <div><h1>${esc(t.pluginsTitle)}</h1><p>${t.pluginsSub(registry.plugins.length)}</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <a class="btn btn-primary btn-sm" href="${prefix}/create/">${esc(t.btnNewPlugin)}</a>
        <a class="btn btn-sm" href="${prefix}/docs/contribute-plugin/">${esc(t.btnContribute)}</a>
      </div>
    </div>

    <div class="market-bar">
      <div class="cat-bar" id="p-cats">
        ${CATEGORIES.map((c, i) => `<button type="button" class="cat-btn${i === 0 ? ' active' : ''}" data-cat="${esc(c.id)}">${esc(c[lang])}</button>`).join('')}
      </div>
      <input id="p-search" class="search-input" type="search" placeholder="${esc(t.searchPh)}" aria-label="${esc(t.searchPh)}">
    </div>

    <div class="plugin-grid" id="p-grid">${registry.plugins.map((p) => renderPluginCard(p, lang)).join('\n')}</div>
    <div id="p-empty" class="card" style="display:none;text-align:center;margin-top:16px;color:var(--ink2)">
      ${esc(t.noMatch)}<a href="${prefix}/create/">${esc(t.makeOne)}</a>
    </div>
  </div>
</section>`

  const filterScript = `<script>
(() => {
  const input = document.getElementById('p-search')
  const cats = [...document.querySelectorAll('#p-cats .cat-btn')]
  const cards = [...document.querySelectorAll('#p-grid .plugin-card')]
  const empty = document.getElementById('p-empty')
  let activeCat = 'all'
  function apply() {
    const q = (input.value || '').trim().toLowerCase()
    let shown = 0
    for (const el of cards) {
      const hit = (activeCat === 'all' || el.dataset.cat === activeCat) && (!q || (el.dataset.search || '').includes(q))
      el.style.display = hit ? '' : 'none'
      if (hit) shown++
    }
    empty.style.display = shown ? 'none' : ''
  }
  input.addEventListener('input', apply)
  cats.forEach((b) => b.addEventListener('click', () => {
    cats.forEach((x) => x.classList.remove('active'))
    b.classList.add('active')
    activeCat = b.dataset.cat || 'all'
    apply()
  }))
})()
</script>`

  writePage(`${lang}/plugins/index.html`, pageShell({
    lang, title: t.pluginsTitle, description: t.homeDesc, activeNav: 'plugins', routeSuffix: '/plugins/', bodyHtml: pluginsBody, extraScript: filterScript,
  }))

  // 3. Plugin Detail Pages
  for (const p of registry.plugins) {
    const m = p.manifest
    const desc = lang === 'en' ? p.descriptionEn || p.description : p.description
    const tags = lang === 'en' ? p.tagsEn || p.tags : p.tags
    const actionsRows = (m.actions || []).map((a) => {
      const execDesc = a.exec
        ? a.exec.type === 'hotkey'
          ? `hotkey: ${a.exec.chord}`
          : a.exec.type === 'send_text'
            ? a.ui === 'compose' ? 'compose modal' : `send_text: "${a.exec.text || ''}"`
            : a.exec.type === 'uia' ? `uia: ${a.exec.target}` : a.exec.type
        : '-'
      return `<tr><td><strong>${esc(a.label)}</strong></td><td><code>${esc(a.id)}</code></td><td><code>${esc(a.when || 'always')}</code></td><td>${esc(execDesc)}</td></tr>`
    }).join('')

    const detailBody = `
<section class="sec" style="padding-top:32px">
  <div class="wrap">
    <p style="margin-bottom:14px;font-size:13.5px"><a href="${prefix}/plugins/">${esc(t.backPlugins)}</a></p>
    <div class="card" style="padding:28px">
      <div class="pc-head" style="gap:16px;flex-wrap:wrap">
        ${renderIconHtml(p.icon, p.iconBg, p.name, 58)}
        <div class="pc-meta">
          <div class="pc-title-row">
            <h1 style="font-size:26px;font-weight:800">${esc(p.name)}</h1>
            <span class="badge">v${esc(p.version)}</span>
            ${p.hookSupported ? `<span class="badge badge-brand">${esc(t.hookBadge)}</span>` : ''}
          </div>
          <div class="pc-sub">ID: <code>${esc(p.id)}</code> · ${esc(p.author)} ${p.homepage ? `· <a href="${esc(p.homepage)}" target="_blank" rel="noopener">${esc(t.officialSite)}</a>` : ''}</div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <a class="btn btn-primary" href="/downloads/${esc(p.id)}.v2dplugin" download="${esc(p.id)}.v2dplugin">${esc(t.cardDownload)}</a>
          <button class="btn" type="button" data-copy="${esc(p.downloadUrl)}">${esc(t.copyInstallUrl)}</button>
        </div>
      </div>
      <p style="margin-top:18px;font-size:15px;color:#2b2e3d">${esc(desc)}</p>
      <div class="chips" style="margin-top:12px">${(tags || []).map((x) => `<span class="chip"># ${esc(x)}</span>`).join('')}</div>
    </div>

    <div class="card prose" style="margin-top:16px">
      <h2 style="margin-top:0">${esc(t.detailActionsTitle((m.actions || []).length))}</h2>
      <div class="table-wrap"><table><thead><tr><th>${esc(t.thLabel)}</th><th>${esc(t.thId)}</th><th>${esc(t.thWhen)}</th><th>${esc(t.thExec)}</th></tr></thead><tbody>${actionsRows}</tbody></table></div>
      <h2>${esc(t.detailInstallTitle)}</h2>
      <ol><li>${t.detailInstall1(esc(p.name))}</li><li>${t.detailInstall2}</li></ol>
      <details style="margin-top:16px">
        <summary style="cursor:pointer;font-weight:650;font-size:14px">${esc(t.viewSource)}</summary>
        <pre class="code-block"><code>${esc(JSON.stringify(m, null, 2))}</code></pre>
      </details>
    </div>
  </div>
</section>`

    writePage(`${lang}/plugins/${p.id}/index.html`, pageShell({
      lang, title: p.name, description: desc, activeNav: 'plugins', routeSuffix: `/plugins/${p.id}/`, bodyHtml: detailBody,
    }))
  }

  // 4. AI-Native /create/ Page (Zero manual forms — Copy Prompt for AI Agent + Paste Validator & Export!)
  const quickApps = lang === 'en'
    ? ['Notion', 'VS Code', 'Figma', 'Spotify', 'CapCut', 'Discord']
    : ['Notion', 'VS Code', '剪映', 'Figma', '网易云音乐', '钉钉']

  const createBody = `
<section class="sec" style="padding-top:30px">
  <div class="wrap">
    <div class="ai-hero">
      <div class="hero-kicker"><span class="hero-dot"></span>${esc(t.createBadge)}</div>
      <h1>${t.createH1}</h1>
      <p>${t.createLead}</p>
    </div>

    <div class="card prompt-shell">
      <div>
        <label for="ai-app-name" style="display:block;font-size:13px;font-weight:660;color:var(--ink2);margin-bottom:8px">${esc(t.appInputLabel)}</label>
        <div class="app-quick-row">
          <input id="ai-app-name" type="text" placeholder="${esc(t.appInputPh)}">
          ${quickApps.map((a) => `<button type="button" class="btn btn-sm" data-app="${esc(a)}">${esc(a)}</button>`).join('')}
        </div>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
        <div class="mode-tabs" role="tablist">
          <button type="button" class="mode-btn active" data-mode="self">${esc(t.modeSelf)}</button>
          <button type="button" class="mode-btn" data-mode="pr">${esc(t.modePr)}</button>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="copy-ai-prompt">${esc(t.btnCopyPrompt)}</button>
      </div>

      <div class="prompt-box" id="ai-prompt-out"></div>

      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-top:6px;border-top:1px solid var(--line)">
        <span style="font-size:12.5px;color:var(--ink2)"><strong>${esc(t.specLinksTitle)}：</strong></span>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <a class="btn btn-sm" href="/llms.txt" target="_blank">llms.txt ↗</a>
          <a class="btn btn-sm" href="/plugin-spec.md" target="_blank">plugin-spec.md ↗</a>
          <a class="btn btn-sm" href="/registry.json" target="_blank">registry.json ↗</a>
        </div>
      </div>
    </div>

    <div class="card" style="margin-top:18px">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
        <div>
          <h2 style="font-size:18px;font-weight:760">${esc(t.pasteTitle)}</h2>
          <p style="font-size:13.5px;color:var(--ink2);margin-top:2px">${esc(t.pasteSub)}</p>
        </div>
        <span class="badge" id="val-status">${esc(t.pvWaiting)}</span>
      </div>

      <div class="validate-grid">
        <textarea id="ai-json-in" class="paste-area" placeholder="${esc(t.pastePh)}"></textarea>
        <div style="display:flex;flex-direction:column;gap:12px">
          <div class="phone-stage" style="box-shadow:none;border:1px solid var(--line)">
            <div class="ps-top">
              <div class="ps-title"><span id="val-icon">⚡</span> <span id="val-name">Plugin</span></div>
              <span class="ps-pill">● Ready</span>
            </div>
            <div class="ps-grid" id="val-grid"></div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-primary btn-sm" id="val-download" disabled>${esc(t.btnExportPkg)}</button>
            <a class="btn btn-sm" href="https://github.com/${SITE_REPO}/issues/new?template=plugin-submission.yml" target="_blank" rel="noopener">${esc(t.btnSubmitIssue)}</a>
          </div>
        </div>
      </div>
    </div>

    <div class="card prose" style="margin-top:18px">
      <h2 style="margin-top:0">${esc(t.specRefTitle)}</h2>
      <p>${esc(t.specRefSub)} <a href="/plugin-spec.md" target="_blank">plugin-spec.md ↗</a></p>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Field / Primitive</th><th>Options</th></tr></thead>
          <tbody>
            <tr><td><code>icon</code></td><td>Emoji (e.g. <code>"🎬"</code>, <code>"📝"</code>) or <code>data:image/svg+xml;base64,...</code> or <code>icon.svg</code></td></tr>
            <tr><td><code>exec.type</code></td><td><code>focus</code> · <code>hotkey</code> (<code>chord</code>) · <code>send_text</code> (<code>text</code>) · <code>uia</code> (<code>target</code>) · <code>reset</code></td></tr>
            <tr><td><code>when</code></td><td><code>always</code> · <code>stopped</code> · <code>running</code> · <code>waiting_approval</code> · <code>running_or_wait</code></td></tr>
            <tr><td><code>ui</code></td><td>Set <code>"compose"</code> on a <code>send_text</code> action to pop up the mobile keyboard input sheet</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</section>`

  const createScript = `<script>
(() => {
  const isEn = ${lang === 'en' ? 'true' : 'false'}
  let mode = 'self'
  const appInput = document.getElementById('ai-app-name')
  const promptOut = document.getElementById('ai-prompt-out')
  const copyBtn = document.getElementById('copy-ai-prompt')

  function buildPrompt() {
    const app = (appInput.value || '').trim() || (isEn ? '<App Name, e.g. Notion>' : '<软件名，例如 Notion>')
    if (isEn) {
      if (mode === 'pr') {
        return \`Please build and submit a v2d (声控台) plugin for "\${app}".

1. First fetch and read the exact specification at:
   ${SITE_ORIGIN}/llms.txt
   ${SITE_ORIGIN}/plugin-spec.md
2. Clone https://github.com/${SITE_REPO} (or work in my fork).
3. Create \`plugins/<id>/plugin.json\` following \`schemaVersion: 2\`:
   - Pick an appropriate Emoji \`icon\` and \`iconBg\` (or add \`icon.svg\`).
   - Fill accurate \`detect.windowPatterns\` and \`detect.exePaths\` for "\${app}".
   - Design 4–6 genuinely useful mobile remote buttons using \`focus\`, \`hotkey\`, \`send_text\`, or \`ui: "compose"\`.
   - Include both Chinese \`description\` and English \`descriptionEn\`.
4. Run \`npm run build\` to validate the plugin and regenerate \`registry.json\` + \`plugins/dist/<id>.v2dplugin\`.
5. Open a Pull Request to \`main\`.\`
      }
      return \`Please generate a ready-to-import v2d (声控台) plugin JSON (\`.v2dplugin\`) for "\${app}".

First read the official schema at: ${SITE_ORIGIN}/plugin-spec.md (or ${SITE_ORIGIN}/llms.txt).

Requirements:
- Use \`"schemaVersion": 2\` and a lowercase \`id\`.
- Set an appropriate Emoji \`icon\` (e.g. "📝", "🎬", "🎵") and matching soft \`iconBg\`.
- Include accurate \`detect.windowPatterns\` and 4–6 practical buttons (\`focus\`, \`hotkey\`, \`send_text\`, and optionally \`ui: "compose"\` for typing text from phone).
- Output ONLY a single valid JSON block so I can paste it directly into ${SITE_ORIGIN}/create/ and download the \`.v2dplugin\` file.\`
    } else {
      if (mode === 'pr') {
        return \`请帮我为「\${app}」制作一个声控台 (v2d) 插件并准备提交 PR 上架插件广场。

1. 先读取官方插件规范：
   ${SITE_ORIGIN}/llms.txt
   ${SITE_ORIGIN}/plugin-spec.md
2. 在仓库 https://github.com/${SITE_REPO} 的 \`plugins/<id>/\` 下创建 \`plugin.json\`（\`schemaVersion: 2\`）：
   - 图标直接选用贴切的 Emoji（如 "📝"、"🎬"、"🎵"）配合柔和 \`iconBg\`，或放一个 \`icon.svg\`。
   - 补齐「\${app}」准确的窗口识别关键字 \`detect.windowPatterns\` 与常见安装路径 \`exePaths\`。
   - 设计 4~6 个高频好用的手机按键（使用 \`focus\`、\`hotkey\`、\`send_text\` 或带 \`ui: "compose"\` 的弹窗输入）。
   - 同时填写中文 \`description\` 与英文 \`descriptionEn\`。
3. 运行 \`npm run build\` 校验格式并生成 \`registry.json\` 与 \`plugins/dist/<id>.v2dplugin\`。
4. 提交 Pull Request 到 \`main\` 分支。\`
      }
      return \`请帮我为「\${app}」生成一个可直接导入声控台 (v2d) 的声明式插件 JSON（.v2dplugin）。

请严格遵循官方规范：${SITE_ORIGIN}/plugin-spec.md（也可直接读 ${SITE_ORIGIN}/llms.txt）。

要求：
- 使用 \`"schemaVersion": 2\`，\`id\` 为全小写英文短横线格式。
- 使用一个贴切的 Emoji 作为 \`icon\`（如 "📝"、"🎬"、"🎵"），并配一个好看的 \`iconBg\`。
- 写好「\${app}」的 \`detect.windowPatterns\` 以及 4~6 个最实用的手机端按键（支持 \`focus\`、\`hotkey\`、\`send_text\`、\`ui: "compose"\`）。
- 只输出一段合法、完整的 JSON 代码块，方便我直接粘贴到 ${SITE_ORIGIN}/create/ 校验并导出 .v2dplugin 导入桌面端。\`
    }
  }

  function refreshPrompt() { promptOut.textContent = buildPrompt() }
  appInput.addEventListener('input', refreshPrompt)
  document.querySelectorAll('[data-app]').forEach((b) => b.addEventListener('click', () => {
    appInput.value = b.dataset.app || ''
    refreshPrompt()
  }))
  document.querySelectorAll('.mode-btn').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('.mode-btn').forEach((x) => x.classList.remove('active'))
    b.classList.add('active')
    mode = b.dataset.mode || 'self'
    refreshPrompt()
  }))
  copyBtn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(promptOut.textContent || '') } catch {}
    const old = copyBtn.textContent
    copyBtn.textContent = '${esc(t.copied)}'
    setTimeout(() => { copyBtn.textContent = old }, 1500)
  })
  refreshPrompt()

  // Paste & Validate AI JSON -> Export .v2dplugin
  const jsonIn = document.getElementById('ai-json-in')
  const valStatus = document.getElementById('val-status')
  const valIcon = document.getElementById('val-icon')
  const valName = document.getElementById('val-name')
  const valGrid = document.getElementById('val-grid')
  const valDl = document.getElementById('val-download')
  let validObj = null

  jsonIn.addEventListener('input', () => {
    const raw = (jsonIn.value || '').trim().replace(/^\\\`\\\`\\\`(?:json)?\\s*/i, '').replace(/\\s*\\\`\\\`\\\`$/, '')
    if (!raw) {
      validObj = null; valDl.disabled = true
      valStatus.className = 'badge'; valStatus.textContent = '${esc(t.pvWaiting)}'
      valGrid.innerHTML = ''; return
    }
    try {
      const obj = JSON.parse(raw)
      const ok = obj && typeof obj.id === 'string' && /^[a-z0-9][a-z0-9-_]{0,48}$/.test(obj.id) && typeof obj.name === 'string' && obj.name.trim() && Array.isArray(obj.actions) && obj.actions.length > 0
      if (!ok) throw new Error('invalid')
      validObj = obj; valDl.disabled = false
      valStatus.className = 'badge badge-green'; valStatus.textContent = '${esc(t.pvOk)}'
      valName.textContent = obj.name
      valIcon.textContent = (obj.icon && !obj.icon.startsWith('data:') && !obj.icon.startsWith('<svg')) ? obj.icon : '⚡'
      valGrid.innerHTML = obj.actions.slice(0, 6).map((a) => \`<div class="ps-tile \${a.kind || 'secondary'}"><strong>\${a.label || a.id}</strong>\${a.hint ? '<span>' + a.hint + '</span>' : ''}</div>\`).join('')
    } catch {
      validObj = null; valDl.disabled = true
      valStatus.className = 'badge badge-err'; valStatus.textContent = '${esc(t.pvErr)}'
    }
  })

  valDl.addEventListener('click', () => {
    if (!validObj) return
    const blob = new Blob([JSON.stringify(validObj, null, 2) + '\\n'], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = validObj.id + '.v2dplugin'
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url)
  })
})()
</script>`

  writePage(`${lang}/create/index.html`, pageShell({
    lang, title: t.createTitle, description: t.createDesc, activeNav: 'create', routeSuffix: '/create/', bodyHtml: createBody, extraScript: createScript,
  }))

  // 5. Docs
  const groups = new Map()
  for (const d of docs) {
    const list = groups.get(d.category) || []
    list.push(d)
    groups.set(d.category, list)
  }
  const renderSidebar = (activeSlug) => Array.from(groups.entries())
    .map(([cat, items]) => `<div><div class="docs-group-title">${esc(cat)}</div>${items.map((d) => `<a href="${prefix}/docs/${esc(d.slug)}/"${d.slug === activeSlug ? ' class="active"' : ''}>${esc(d.title)}</a>`).join('')}</div>`)
    .join('')

  docs.forEach((doc, idx) => {
    const prev = docs[idx - 1]
    const next = docs[idx + 1]
    const docBody = `
<div class="wrap docs-layout">
  <aside class="docs-nav">${renderSidebar(doc.slug)}</aside>
  <article class="card prose">
    ${doc.html}
    <div style="display:flex;justify-content:space-between;gap:12px;margin-top:32px;padding-top:18px;border-top:1px solid var(--line);flex-wrap:wrap">
      ${prev ? `<a class="btn btn-sm" href="${prefix}/docs/${esc(prev.slug)}/">← ${esc(prev.title)}</a>` : '<span></span>'}
      ${next ? `<a class="btn btn-sm" href="${prefix}/docs/${esc(next.slug)}/">${esc(next.title)} →</a>` : '<span></span>'}
    </div>
  </article>
</div>`
    const html = pageShell({
      lang, title: doc.title, description: doc.description || doc.title, activeNav: 'docs', routeSuffix: `/docs/${doc.slug}/`, bodyHtml: docBody,
    })
    writePage(`${lang}/docs/${doc.slug}/index.html`, html)
    if (idx === 0) writePage(`${lang}/docs/index.html`, html)
  })

  // 6. Blog
  const blogListBody = `
<section class="sec" style="padding-top:36px">
  <div class="wrap">
    <div class="sec-head"><div><h1>${esc(t.blogTitle)}</h1><p>${esc(t.blogSub)}</p></div></div>
    <div style="display:flex;flex-direction:column;gap:14px">
      ${blog.map((p) => `<article class="card">
        <div class="pc-sub">${esc(p.date)} · ${esc(p.author)}</div>
        <h2 style="font-size:20px;margin:6px 0 8px"><a href="${prefix}/blog/${esc(p.slug)}/" style="color:var(--ink)">${esc(p.title)}</a></h2>
        <p style="font-size:14.5px;color:var(--ink2)">${esc(p.description)}</p>
        <div class="chips" style="margin-top:12px">${p.tags.map((x) => `<span class="chip">${esc(x)}</span>`).join('')}</div>
      </article>`).join('\n')}
    </div>
  </div>
</section>`
  writePage(`${lang}/blog/index.html`, pageShell({
    lang, title: t.blogTitle, description: t.blogSub, activeNav: 'blog', routeSuffix: '/blog/', bodyHtml: blogListBody,
  }))

  for (const post of blog) {
    const postBody = `
<section class="sec" style="padding-top:32px">
  <div class="wrap" style="max-width:820px">
    <p style="margin-bottom:14px;font-size:13.5px"><a href="${prefix}/blog/">${esc(t.backBlog)}</a></p>
    <article class="card prose">
      <div class="pc-sub" style="margin-bottom:10px">${esc(post.date)} · ${esc(post.author)}</div>
      ${post.html}
    </article>
  </div>
</section>`
    writePage(`${lang}/blog/${post.slug}/index.html`, pageShell({
      lang, title: post.title, description: post.description || post.title, activeNav: 'blog', routeSuffix: `/blog/${post.slug}/`, bodyHtml: postBody,
    }))
  }
}

function buildCloudflareMeta(registry, docsZh, docsEn, blogZh, blogEn) {
  const headers = `/registry.json
  Access-Control-Allow-Origin: *
  Content-Type: application/json; charset=utf-8
  Cache-Control: public, max-age=120

/downloads/*
  Access-Control-Allow-Origin: *
  Content-Type: application/json; charset=utf-8
  Cache-Control: public, max-age=300

/llms.txt
  Access-Control-Allow-Origin: *
  Content-Type: text/plain; charset=utf-8
  Cache-Control: public, max-age=300

/plugin-spec.md
  Access-Control-Allow-Origin: *
  Content-Type: text/markdown; charset=utf-8
  Cache-Control: public, max-age=300
`
  fs.writeFileSync(path.join(DIST_DIR, '_headers'), headers, 'utf8')
  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`, 'utf8')

  const urls = [
    '/', '/en/', '/en/plugins/', '/en/create/', '/en/docs/', '/en/blog/',
    '/zh/', '/zh/plugins/', '/zh/create/', '/zh/docs/', '/zh/blog/',
    ...registry.plugins.flatMap((p) => [`/en/plugins/${p.id}/`, `/zh/plugins/${p.id}/`]),
    ...docsEn.map((d) => `/en/docs/${d.slug}/`),
    ...docsZh.map((d) => `/zh/docs/${d.slug}/`),
    ...blogEn.map((b) => `/en/blog/${b.slug}/`),
    ...blogZh.map((b) => `/zh/blog/${b.slug}/`),
  ]
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE_ORIGIN}${u}</loc></url>`).join('\n')}\n</urlset>\n`
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemap, 'utf8')
}

ensureCleanDir(DIST_DIR)
copyDirRecursive(PUBLIC_DIR, DIST_DIR)
const registry = buildPlugins()
const docsZh = loadMarkdownCollection(path.join(ROOT, 'content', 'docs'), '/zh', false)
const docsEn = loadMarkdownCollection(path.join(ROOT, 'content', 'docs-en'), '/en', false)
const blogZh = loadMarkdownCollection(path.join(ROOT, 'content', 'blog'), '/zh', true)
const blogEn = loadMarkdownCollection(path.join(ROOT, 'content', 'blog-en'), '/en', true)

// Auto-language-detecting clean top-level routes (zero 404s on /create/, /plugins/, /docs/, /blog/)
writeLangRedirectStub('index.html', '/', 'v2d — 声控台')
writeLangRedirectStub('plugins/index.html', '/plugins/', 'Plugin Marketplace')
writeLangRedirectStub('create/index.html', '/create/', 'AI Plugin Builder')
writeLangRedirectStub('docs/index.html', '/docs/', 'Documentation')
writeLangRedirectStub('blog/index.html', '/blog/', 'Blog')
for (const p of registry.plugins) {
  writeLangRedirectStub(`plugins/${p.id}/index.html`, `/plugins/${p.id}/`, p.name)
}

buildLangSite('zh', registry, docsZh, blogZh)
buildLangSite('en', registry, docsEn, blogEn)
buildMachineSpecs(registry)
buildCloudflareMeta(registry, docsZh, docsEn, blogZh, blogEn)

console.log(`Built flagship v2d site: ${registry.plugins.length} plugins, ${docsEn.length}/${docsZh.length} docs, ${blogEn.length}/${blogZh.length} blog posts, llms.txt & plugin-spec.md -> ${DIST_DIR}`)
