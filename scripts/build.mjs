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
const RELEASES_URL = `https://github.com/${SITE_REPO}/releases`
const RELEASES_API = `https://api.github.com/repos/${SITE_REPO}/releases/latest`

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
    navDownload: '下载',
    navPlugins: '插件广场',
    navCreate: 'AI 做插件',
    navDocs: '文档',
    navBlog: '博客',
    switchLabel: 'EN',
    otherLang: 'en',
    homeTitle: '局域网无线麦克风与桌面声控中枢',
    homeDesc: '声控台 (v2d) 官网：Windows / macOS 客户端下载、低延迟局域网无线麦克风、微信小程序声控卡片与开放插件广场。',
    heroKicker: (n) => `Windows · macOS · 微信小程序 · ${n} 款开放插件`,
    heroH1: '把手机变成电脑的<br><em>局域网声控中枢</em>',
    heroLead: '超低延迟局域网无线麦克风 + 微信小程序可滑动控制卡片。客户端零硬编码，打开软件内的「插件广场」一键安装所需应用，也可以直接让你的 AI Agent 在本地生成新插件。',
    ctaDownload: '下载桌面客户端',
    ctaPlugins: (n) => `浏览插件 (${n})`,
    ctaCreate: 'AI 制作插件说明',
    stageMic: '轻触说话 · 局域网直连 48 kHz',
    dlTitle: '下载与安装声控台',
    dlSub: '自动同步官方最新正式版安装包，内建 SHA-256 校验与软件内一键自动更新，支持 Windows 与 macOS。',
    dlWinTitle: 'Windows 客户端',
    dlWinDesc: '适用于 Windows 10 / 11（64 位），标准安装向导，自动创建桌面/开始菜单快捷方式，支持开机自启与应用内自动更新。',
    dlMacTitle: 'macOS 客户端',
    dlMacDesc: '适用于 Apple Silicon Mac，标准 DMG 安装镜像，内置 V2DMicrophone 虚拟麦克风驱动与引导配置。',
    dlBtnWin: '下载 Windows 安装包 (.exe)',
    dlBtnMac: '下载 macOS 安装镜像 (.dmg)',
    dlAllReleases: '历史版本与更新日志 →',
    dlNotesToggle: '查看本版更新说明与校验信息',
    dlAutoUpdateTip: '已安装用户无需重复来官网下载，在软件「设置 → 版本与自动更新」内即可一键校验并自动升级。',
    installTitle: '安装与快速上手步骤',
    installWinTab: 'Windows 安装步骤',
    installMacTab: 'macOS 安装步骤',
    installWinSteps: [
      ['01', '运行安装向导', '双击下载的 v2d-*-windows-x64-setup.exe，按中文引导完成安装（无需管理员权限，支持系统卸载与后续自动更新）。'],
      ['02', '连接虚拟麦克风', '首次使用无线麦时，如电脑尚未装虚拟声卡，可安装免费 VB-Cable，在声控台写入设备选 CABLE Input、目标软件选 CABLE Output。'],
      ['03', '扫码连手机 & 装插件', '电脑与手机连入同一 Wi-Fi，用微信小程序扫桌面二维码即连；进入「应用插件 → 插件广场」一键安装所需应用卡片。'],
    ],
    installMacSteps: [
      ['01', '拖入应用程序', '双击打开下载的 v2d-*-macos-arm64.dmg，将「声控台.app」拖入 Applications（应用程序）文件夹。'],
      ['02', '一键装内置驱动', '首次打开后按界面引导一键安装内置 V2DMicrophone 虚拟麦克风驱动，并按提示授予辅助功能权限以启用远程控制。'],
      ['03', '扫码连手机 & 装插件', 'Mac 与手机同 Wi-Fi 下微信扫码即连，打开桌面端「应用插件 → 插件广场」一键安装所需插件。'],
    ],
    installTrustTip: '首次安装若遇 Windows SmartScreen 或 macOS 未知开发者提示，选择「仍要运行」或在「系统设置 → 隐私与安全性」中点击「仍要打开」即可。',
    featuredTitle: '插件广场精选',
    featuredSub: '无需在网页手动下载文件 —— 打开声控台桌面端「应用插件 → 插件广场」即可一键安装并自动同步至微信小程序。',
    viewAllPlugins: '查看全部插件 →',
    flowTitle: '不用手写代码，让 AI Agent 直接在本地做好插件',
    flowSub: '复制官网说明书里的提示词发给 Cursor / Claude Code / Codex，AI 会自动把插件保存到你电脑的插件目录，点一下扫描即可生效。',
    flowSteps: [
      ['01', '复制提示词给 AI', '打开「AI 做插件」说明书，一键复制完整提示词（附带官方 llms.txt 规范与本机插件目录）。'],
      ['02', 'AI 自动生成并落盘', 'AI 为你选好 Emoji 图标、窗口识别与快捷键，直接写入本机插件目录，点「扫描本机」即刻出现。'],
      ['03', '顺手提 PR 共享生态', '好用就让 AI 顺手提个 PR 到 illli-studio/v2d，审核合并后全球用户都能在客户端一键安装。'],
    ],
    whyTitle: '为现代桌面与 AI 工作流设计',
    whySub: '局域网直连隐私安全、零硬编码开放生态、纯声明式透明可控。',
    whyCards: [
      ['局域网低延迟直连', '音频与控制指令全部在本地 Wi-Fi 直连传输，无云端录音中转，稳定低延迟。'],
      ['软件内一键安装插件', '客户端默认保持极简，按需从「插件广场」一键安装或卸载，装完自动同步到微信小程序。'],
      ['Emoji 或 SVG 图标皆可', '制作插件无需找设计师画图标，一个 Emoji（如 🎬、📊、🎵）就能呈现精致卡片质感。'],
      ['纯声明式、透明安全', '插件仅为 schemaVersion 2 JSON 规则，不含任何黑盒脚本，详情页可随时查阅全部按键。'],
    ],
    latestBlog: '最新文章',
    latestBlogSub: '产品介绍、开放生态架构与插件实践。',
    allBlog: '全部文章 →',
    faqTitle: '常见问题',
    moreDocs: '查看完整文档 →',
    faqs: [
      ['如何在电脑上安装这里看到的插件？', '不需要在网页逐个下载！直接打开声控台桌面客户端，进入左侧「应用插件 → 插件广场」，点击「安装」即可自动启用并同步到手机。'],
      ['想给还没收录的软件做插件怎么办？', '不用自己动手写 JSON。打开「AI 做插件」说明书，把提示词复制给 Cursor / Claude Code / ChatGPT，AI 会直接帮你在本机插件目录生成好插件。'],
      ['安装新插件后需要更新微信小程序吗？', '不需要。微信小程序完全由协议动态渲染，桌面端安装或开关任何插件后，手机端会自动更新对应卡片。'],
    ],
    pluginsTitle: '插件广场',
    pluginsSub: (n) => `已收录 <strong>${n}</strong> 款声明式插件 · 在声控台桌面端「应用插件 → 插件广场」即可一键搜索安装，无需手动下载。`,
    btnNewPlugin: 'AI 制作插件说明',
    btnContribute: '如何贡献插件',
    searchPh: '搜索插件名称、标签或功能…',
    noMatch: '还没有收录这款软件？ ',
    makeOne: '复制说明让 AI 帮你做一个 →',
    cardView: '查看按键与详情 →',
    backPlugins: '← 返回插件广场',
    officialSite: '软件官网 ↗',
    hookBadge: '支持 Hook 状态同步',
    detailInstallBanner: (name) => `打开声控台桌面端 →「应用插件」→「插件广场」，搜索 <strong>${name}</strong> 点「安装」即可自动同步到手机。`,
    detailActionsTitle: (n) => `手机端按键一览（${n} 个）`,
    thLabel: '按键名称',
    thId: '动作 ID',
    thWhen: '显示时机',
    thExec: '执行能力',
    viewSource: '查看 plugin.json 源码 / 获取单文件',
    dlRawLink: '下载单文件 .v2dplugin',
    docsTitle: '文档中心',
    blogTitle: '官方博客',
    blogSub: '产品动态、开放生态设计与使用技巧。',
    backBlog: '← 返回博客列表',
    footerRights: 'illli-studio · 声控台 v2d · MIT License',
    footerReleases: '版本下载',
    footerLlms: 'llms.txt',
    footerSpec: '插件规范',
    footerRepo: 'GitHub',
    // Pure AI-Agent Handbook (/create/)
    createTitle: 'AI 制作与贡献插件说明书',
    createDesc: '把这份说明书与提示词发给 Cursor / Claude Code / Codex / ChatGPT，让 AI 自动为你制作声控台插件、保存到本机插件目录并提交 PR 贡献到插件广场。',
    createBadge: 'AI Agent 说明书 · 复制即用',
    createH1: '让你的 <em>AI Agent</em> 替你制作插件',
    createLead: '这里不是填表工具，而是一份写给 AI 的极简说明书。把下面这段提示词发给 <strong>Cursor、Claude Code、Codex、Antigravity 或任意 AI 助手</strong>，它会自动读取官方规范，直接把新插件写到你电脑的声控台插件目录，或顺手帮你提 PR 贡献到官网广场。',
    modeLocal: '方式一 · 让 AI 直接保存到本机插件目录（立刻可用）',
    modePr: '方式二 · 让 AI 提交 PR 贡献到官网插件广场',
    btnCopyPrompt: '复制提示词给 AI',
    specLinksTitle: '给 AI 直接读取的规范地址',
    localDirTitle: '本地插件存放目录（AI 可直接写入）',
    localDirSub: 'AI 将生成的 <code>plugin.json</code> 保存到以下目录后，在桌面端点击「应用插件 → 扫描本机」即可立即加载并同步到微信小程序：',
    contribTitle: '如何贡献插件到官网广场',
    contribSteps: [
      '<strong>让 AI 自动提 PR（推荐）</strong>：切到上方「方式二」复制提示词给 Cursor / Claude Code / Codex，AI 会自动在 <code>illli-studio/v2d</code> 仓库的 <code>plugins/&lt;id&gt;/</code> 下新建 <code>plugin.json</code>、运行 <code>npm run build</code> 校验并提交 Pull Request。',
      '<strong>通过 GitHub Issue 表单投稿</strong>：不方便提 PR 时，直接打开 <a href="https://github.com/illli-studio/v2d/issues/new?template=plugin-submission.yml" target="_blank" rel="noopener">插件投稿表单 ↗</a>，把 AI 生成的 JSON 粘贴进去即可，维护者审核合并后全网上线。',
    ],
    specRefTitle: 'schemaVersion: 2 核心字段速查',
    specRefSub: '完整机器可读规范见 <a href="/plugin-spec.md" target="_blank">plugin-spec.md ↗</a>（供 AI Agent 直接抓取）。',
  },
  en: {
    htmlLang: 'en',
    brand: 'v2d',
    navHome: 'Home',
    navDownload: 'Download',
    navPlugins: 'Plugins',
    navCreate: 'AI Plugin Guide',
    navDocs: 'Docs',
    navBlog: 'Blog',
    switchLabel: '中文',
    otherLang: 'zh',
    homeTitle: 'LAN Wireless Microphone & Desktop Voice Deck',
    homeDesc: 'v2d official home: Windows & macOS downloads, ultra-low-latency LAN wireless mic, swipeable mobile cards, and open plugin marketplace.',
    heroKicker: (n) => `Windows · macOS · WeChat Mini Program · ${n} Open Plugins`,
    heroH1: 'Turn Your Phone Into a<br><em>LAN Voice Control Deck</em>',
    heroLead: 'Ultra-low-latency local Wi-Fi microphone + swipeable mobile control deck. Zero hardcoded apps — install plugins directly inside v2d Desktop, or let your AI Agent write local plugins for you.',
    ctaDownload: 'Download Desktop App',
    ctaPlugins: (n) => `Browse Plugins (${n})`,
    ctaCreate: 'AI Plugin Guide',
    stageMic: 'Tap to Talk · Direct LAN 48 kHz',
    dlTitle: 'Download & Install v2d Desktop',
    dlSub: 'Automatically synced with the latest official installer release. Includes SHA-256 verification and one-click in-app auto-updates.',
    dlWinTitle: 'Windows Desktop',
    dlWinDesc: 'Windows 10 / 11 (x64) — guided installer with Start Menu & Desktop shortcuts, auto-start, and seamless in-app upgrades.',
    dlMacTitle: 'macOS Desktop',
    dlMacDesc: 'Apple Silicon Mac — standard DMG installer with the bundled V2DMicrophone virtual audio driver.',
    dlBtnWin: 'Download Windows Installer (.exe)',
    dlBtnMac: 'Download macOS Installer (.dmg)',
    dlAllReleases: 'All releases & changelog →',
    dlNotesToggle: 'View release notes & checksums',
    dlAutoUpdateTip: 'Already installed? Open v2d Desktop → Settings → Updates to verify and upgrade in one click.',
    installTitle: 'Guided Installation',
    installWinTab: 'Windows Setup',
    installMacTab: 'macOS Setup',
    installWinSteps: [
      ['01', 'Run the Installer', 'Launch v2d-*-windows-x64-setup.exe and complete the guided setup (no admin prompt needed; full uninstaller & auto-updater included).'],
      ['02', 'Pick Virtual Mic Output', 'Install free VB-Cable if you do not have a virtual mic yet. Route v2d output to CABLE Input and pick CABLE Output in your target app.'],
      ['03', 'Pair & Install Plugins', 'Connect phone and PC to the same Wi-Fi, scan the QR code from the WeChat Mini Program, then install plugins inside v2d Desktop.'],
    ],
    installMacSteps: [
      ['01', 'Drag to Applications', 'Open v2d-*-macos-arm64.dmg and drag the v2d app into your Applications folder.'],
      ['02', 'Install Built-in Audio Driver', 'On first launch, follow the one-click prompt to install the bundled V2DMicrophone driver and grant Accessibility permission.'],
      ['03', 'Pair & Install Plugins', 'Scan the QR code on the same Wi-Fi from your phone, then open Plugins → Marketplace inside v2d to add app cards.'],
    ],
    installTrustTip: 'If Windows SmartScreen or macOS Gatekeeper asks on first run, click "Run anyway" or allow it in System Settings → Privacy & Security.',
    featuredTitle: 'Plugin Marketplace',
    featuredSub: 'No manual file downloads needed — open v2d Desktop → Plugins → Marketplace to install in one click and sync live to mobile.',
    viewAllPlugins: 'Browse All Plugins →',
    flowTitle: 'Skip Manual Configs — Let Your AI Agent Write Local Plugins',
    flowSub: 'Copy our concise AI prompt into Cursor, Claude Code, or Codex. Your AI writes the plugin straight into v2d’s local folder — click Scan and it’s live.',
    flowSteps: [
      ['01', 'Copy Prompt to Your AI', 'Open the AI Plugin Guide and copy one prompt referencing llms.txt and v2d’s local plugin directory.'],
      ['02', 'AI Saves Directly to Disk', 'Your AI picks an Emoji icon, window rules & hotkeys and writes plugin.json straight into v2d’s plugins folder.'],
      ['03', 'Share via GitHub PR', 'Love your plugin? Ask your AI to open a PR to illli-studio/v2d so everyone can one-click install it.'],
    ],
    whyTitle: 'Built for Modern Desktop & AI Workflows',
    whySub: 'Private LAN streaming, zero hardcoded bloat, pure declarative transparency.',
    whyCards: [
      ['Direct LAN Low Latency', 'Audio and remote actions stay 100% on your local Wi-Fi — zero cloud audio relay.'],
      ['One-Click In-App Install', 'Desktop stays clean by default; install or remove any plugin inside the app and sync to phone instantly.'],
      ['Emoji or SVG Icons', 'No vector design needed — pick any Emoji (🎬, 📊, 🎵) or SVG icon for crisp cards.'],
      ['Pure Declarative & Safe', 'Only transparent schemaVersion 2 JSON primitives — zero hidden scripts or executables.'],
    ],
    latestBlog: 'Latest Articles',
    latestBlogSub: 'Product notes, open ecosystem architecture, and guides.',
    allBlog: 'All Posts →',
    faqTitle: 'Frequently Asked Questions',
    moreDocs: 'Read All Docs →',
    faqs: [
      ['How do I install plugins shown on this site?', 'No need to download files manually — open v2d Desktop → Plugins → Marketplace and click Install. It syncs to your phone right away.'],
      ['How do I add support for an app not listed yet?', 'You don’t need to hand-write JSON. Copy the prompt from our AI Plugin Guide into Cursor, Claude Code, or Codex, and let your AI save the plugin straight to your local v2d folder.'],
      ['Do new plugins require updating the mobile app?', 'Never. Mobile cards are 100% protocol-driven (SDUI) and render automatically once enabled on desktop.'],
    ],
    pluginsTitle: 'Plugin Marketplace',
    pluginsSub: (n) => `<strong>${n}</strong> open declarative plugins · Install directly inside v2d Desktop (Plugins → Marketplace) with one click.`,
    btnNewPlugin: 'AI Plugin Guide',
    btnContribute: 'How to Contribute',
    searchPh: 'Search plugins by name, tag, or feature…',
    noMatch: 'Missing your favorite app? ',
    makeOne: 'Copy the AI guide and let your agent build it →',
    cardView: 'Inspect buttons & details →',
    backPlugins: '← Back to Marketplace',
    officialSite: 'Website ↗',
    hookBadge: 'Hook Live Sync',
    detailInstallBanner: (name) => `Open v2d Desktop → Plugins → Marketplace, search <strong>${name}</strong> and click Install to sync straight to your phone.`,
    detailActionsTitle: (n) => `Mobile Deck Buttons (${n})`,
    thLabel: 'Button',
    thId: 'Action ID',
    thWhen: 'Condition',
    thExec: 'Primitive',
    viewSource: 'View plugin.json source / offline file',
    dlRawLink: 'Download .v2dplugin',
    docsTitle: 'Documentation',
    blogTitle: 'Blog',
    blogSub: 'Product releases, open ecosystem design, and AI workflow guides.',
    backBlog: '← Back to Blog',
    footerRights: 'illli-studio · v2d · MIT License',
    footerReleases: 'Releases',
    footerLlms: 'llms.txt',
    footerSpec: 'Plugin Spec',
    footerRepo: 'GitHub',
    createTitle: 'AI Agent Plugin Guide & Contribution Spec',
    createDesc: 'Copy this concise prompt & llms.txt spec to Cursor, Claude Code, Codex, or ChatGPT so your AI builds a v2d plugin locally or submits a PR.',
    createBadge: 'AI Agent Handbook · Copy & Go',
    createH1: 'Let Your <em>AI Agent</em><br>Build Plugins Locally',
    createLead: 'This isn’t a manual form — it’s a clean spec sheet designed for AI Agents. Copy the prompt below into <strong>Cursor, Claude Code, Codex, or any AI assistant</strong> so it writes the plugin straight into your local v2d plugins folder or opens a marketplace PR.',
    modeLocal: 'Option 1 · Save Directly to Local v2d Plugins Folder',
    modePr: 'Option 2 · Open a PR to Publish on the Marketplace',
    btnCopyPrompt: 'Copy Prompt for AI',
    specLinksTitle: 'Machine-Readable Endpoints for AI Agents',
    localDirTitle: 'Local Plugin Directory (AI Can Write Here Directly)',
    localDirSub: 'Once your AI saves <code>plugin.json</code> into the folder below, click <strong>Plugins → Scan</strong> in v2d Desktop to load and sync it immediately:',
    contribTitle: 'How to Contribute to the Official Marketplace',
    contribSteps: [
      '<strong>Let Your Coding Agent Open a PR (Recommended)</strong>: Switch to Option 2 above and paste the prompt into Cursor / Claude Code / Codex. It creates <code>plugins/&lt;id&gt;/plugin.json</code> in <code>illli-studio/v2d</code>, runs <code>npm run build</code>, and opens a PR.',
      '<strong>Submit via GitHub Issue Form</strong>: Prefer not to use Git? Open the <a href="https://github.com/illli-studio/v2d/issues/new?template=plugin-submission.yml" target="_blank" rel="noopener">Plugin Submission Form ↗</a> and paste the JSON generated by your AI.',
    ],
    specRefTitle: 'schemaVersion: 2 Quick Reference',
    specRefSub: 'Full machine-readable specification: <a href="/plugin-spec.md" target="_blank">plugin-spec.md ↗</a>.',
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
    if ([...t].length <= 8 && !t.includes('<') && !t.includes('>')) return t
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

.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 7px;
  height: 42px; padding: 0 18px; border-radius: 12px; border: 1px solid var(--line);
  background: var(--card); color: var(--ink); font-size: 14px; font-weight: 620; cursor: pointer;
  transition: transform 0.14s ease, box-shadow 0.16s ease;
}
.btn:hover { text-decoration: none; transform: translateY(-1px); box-shadow: 0 10px 24px rgba(18, 22, 52, 0.08); }
.btn-primary {
  background: linear-gradient(145deg, #6256ff, #4c40ec); border-color: transparent; color: #fff;
  box-shadow: 0 10px 24px rgba(85, 74, 245, 0.3);
}
.btn-primary:hover { box-shadow: 0 14px 30px rgba(85, 74, 245, 0.38); }
.btn-sm { height: 34px; padding: 0 13px; border-radius: 10px; font-size: 13px; }

/* Hero */
.hero { padding: 36px 0 28px; }
.hero-box {
  position: relative; overflow: hidden; border-radius: 30px; padding: 48px 46px;
  background:
    radial-gradient(ellipse 72% 72% at 86% 12%, rgba(124, 92, 255, 0.36), transparent 60%),
    radial-gradient(ellipse 60% 60% at 12% 100%, rgba(56, 189, 248, 0.22), transparent 60%),
    linear-gradient(150deg, #101122 0%, #171732 54%, #0c0d1a 100%);
  color: #f4f5ff; box-shadow: 0 32px 76px rgba(14, 16, 40, 0.26);
  border: 1px solid rgba(255, 255, 255, 0.1);
}
.hero-aurora { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; opacity: 0.72; }
.hero-grid { position: relative; z-index: 2; display: grid; grid-template-columns: minmax(0, 1.18fr) minmax(0, 0.82fr); gap: 36px; align-items: center; }
.hero-kicker {
  display: inline-flex; align-items: center; gap: 8px; padding: 5px 14px; border-radius: 999px;
  background: rgba(255, 255, 255, 0.09); border: 1px solid rgba(255, 255, 255, 0.14);
  font-size: 12.5px; font-weight: 560; color: #dcd9ff; margin-bottom: 18px;
}
.hero-dot { width: 7px; height: 7px; border-radius: 50%; background: #4ade80; box-shadow: 0 0 10px #4ade80; }
.hero h1 { font-size: clamp(30px, 4.2vw, 48px); font-weight: 820; line-height: 1.16; letter-spacing: -0.03em; }
.hero h1 em { font-style: normal; background: linear-gradient(92deg, #a5b4fc, #c4b5fd 52%, #67e8f9); -webkit-background-clip: text; color: transparent; }
.hero-lead { margin-top: 16px; font-size: 15.5px; color: rgba(226, 232, 255, 0.8); max-width: 540px; line-height: 1.68; }
.hero-actions { display: flex; align-items: center; gap: 11px; flex-wrap: wrap; margin-top: 26px; }
.hero .btn-ghost { background: rgba(255, 255, 255, 0.1); border-color: rgba(255, 255, 255, 0.16); color: #fff; }

/* Interactive Phone Card Preview */
.phone-stage {
  background: linear-gradient(180deg, rgba(248, 249, 255, 0.96), rgba(238, 241, 253, 0.94));
  color: var(--ink); border-radius: 30px; padding: 18px 18px 16px;
  border: 1px solid rgba(255, 255, 255, 0.82); box-shadow: 0 26px 60px rgba(0, 0, 0, 0.36);
}
.ps-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.ps-title { display: flex; align-items: center; gap: 8px; font-size: 18px; font-weight: 760; }
.ps-pill { font-size: 11px; font-weight: 620; color: var(--green); background: var(--green-soft); padding: 3px 10px; border-radius: 999px; }
.ps-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; min-height: 162px; }
.ps-tile {
  border-radius: 17px; padding: 13px 13px 11px; background: rgba(255, 255, 255, 0.92);
  border: 1px solid #fff; box-shadow: 0 6px 16px rgba(24, 30, 74, 0.06);
  display: flex; flex-direction: column; justify-content: space-between; min-height: 76px;
}
.ps-tile.primary { background: linear-gradient(148deg, #272446, #151424); color: #fff; border-color: rgba(255,255,255,0.12); }
.ps-tile.danger { background: #fff1f1; color: #c8231b; border-color: rgba(255,59,48,0.2); }
.ps-tile strong { font-size: 13px; font-weight: 660; }
.ps-tile span { font-size: 10.5px; opacity: 0.72; }
.ps-dots { display: flex; justify-content: center; gap: 6px; margin-top: 12px; }
.ps-dot { width: 7px; height: 7px; border-radius: 999px; border: 0; padding: 0; background: rgba(85,74,245,0.22); cursor: pointer; transition: all 0.2s ease; }
.ps-dot.active { width: 22px; background: var(--brand); }
.ps-foot { margin-top: 10px; text-align: center; font-size: 11px; color: var(--ink3); }

/* Sections & Cards */
.sec { padding: 32px 0; }
.sec-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; margin-bottom: 20px; flex-wrap: wrap; }
.sec-head h1, .sec-head h2 { font-size: 26px; font-weight: 780; letter-spacing: -0.025em; }
.sec-head p { color: var(--ink2); font-size: 14.5px; margin-top: 4px; }

.card {
  background: var(--surface); backdrop-filter: blur(18px);
  border: 1px solid rgba(255, 255, 255, 0.96);
  box-shadow: 0 10px 28px rgba(24, 30, 74, 0.055), 0 1px 2px rgba(24, 30, 74, 0.03);
  border-radius: var(--radius); padding: 20px;
}

.dl-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 15px; }
.dl-card { display: flex; flex-direction: column; gap: 12px; padding: 24px; transition: border-color 0.16s ease, box-shadow 0.16s ease; }
.dl-card.is-recommended { border-color: rgba(85, 74, 245, 0.34); box-shadow: 0 14px 34px rgba(85, 74, 245, 0.09); }
.dl-card h3 { font-size: 18px; font-weight: 740; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.dl-card p { font-size: 13.8px; color: var(--ink2); }
.dl-meta-line { font-size: 12px; color: var(--ink3); display: flex; gap: 10px; flex-wrap: wrap; }
.dl-actions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: auto; padding-top: 4px; align-items: center; }
.dl-notes-card { margin-top: 14px; padding: 14px 18px; }
.dl-notes-card summary { font-size: 13.5px; font-weight: 640; cursor: pointer; color: var(--ink); }
.dl-notes-pre { margin-top: 10px; padding: 12px 14px; border-radius: 12px; background: #141524; color: #e2e8f0; font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 12.5px; line-height: 1.6; white-space: pre-wrap; word-break: break-word; overflow-x: auto; }
.install-guide { margin-top: 22px; }
.install-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
.install-head h3 { font-size: 18px; font-weight: 740; }
.install-tip { margin-top: 12px; font-size: 12.8px; color: var(--ink2); padding: 10px 14px; border-radius: 12px; background: rgba(85, 74, 245, 0.055); border: 1px solid rgba(85, 74, 245, 0.14); }

.flow-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.flow-num { font-size: 12px; font-weight: 800; color: var(--brand); background: var(--brand-soft); display: inline-block; padding: 2px 9px; border-radius: 999px; margin-bottom: 10px; }
.flow-step h3 { font-size: 16px; font-weight: 740; margin-bottom: 6px; }
.flow-step p { font-size: 13.5px; color: var(--ink2); }

/* Clean Clickable Plugin Cards (NO per-card download button!) */
.plugin-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(305px, 1fr)); gap: 15px; }
.plugin-card {
  display: flex; flex-direction: column; gap: 11px; color: inherit;
  transition: transform 0.16s ease, box-shadow 0.18s ease, border-color 0.16s ease;
}
.plugin-card:hover { text-decoration: none; transform: translateY(-2px); box-shadow: 0 18px 38px rgba(24, 30, 74, 0.09); border-color: rgba(85, 74, 245, 0.24); }
.pc-head { display: flex; align-items: center; gap: 12px; }
.p-icon {
  flex: none; border: 1px solid var(--line); display: inline-flex; align-items: center; justify-content: center;
  overflow: hidden; background: #fff; font-weight: 700; color: var(--brand); line-height: 1;
}
.p-icon img { object-fit: contain; display: block; }
.pc-meta { flex: 1; min-width: 0; }
.pc-title-row { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
.pc-title-row strong { font-size: 16px; font-weight: 720; color: var(--ink); }
.badge { font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 999px; background: rgba(15, 23, 42, 0.06); color: var(--ink2); }
.badge-brand { background: var(--brand-soft); color: var(--brand); }
.badge-green { background: var(--green-soft); color: var(--green); }
.pc-sub { font-size: 12px; color: var(--ink3); margin-top: 2px; }
.pc-desc { font-size: 13.5px; color: var(--ink2); line-height: 1.55; }
.pc-more { margin-top: auto; font-size: 12.5px; font-weight: 620; color: var(--brand); }

.feat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 14px; }
.feat-card h3 { font-size: 15.5px; font-weight: 720; margin-bottom: 6px; }
.feat-card p { font-size: 13.5px; color: var(--ink2); }

.market-bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin: 14px 0 18px; }
.cat-bar { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
.cat-btn { height: 34px; padding: 0 14px; border-radius: 999px; border: 1px solid var(--line); background: var(--card); color: var(--ink2); font-size: 13px; font-weight: 560; cursor: pointer; }
.cat-btn.active { background: var(--brand); border-color: var(--brand); color: #fff; }
.search-input { width: 260px; max-width: 100%; height: 36px; padding: 0 14px; border-radius: 10px; border: 1px solid var(--line); background: var(--card); font-size: 13.5px; color: var(--ink); outline: none; }
.search-input:focus { border-color: var(--brand); box-shadow: 0 0 0 3px var(--brand-soft); }

/* Pure AI Handbook (/create/) */
.ai-hero {
  border-radius: 26px; padding: 34px 36px; margin-bottom: 18px;
  background: radial-gradient(ellipse 65% 80% at 90% 10%, rgba(124, 92, 255, 0.3), transparent 60%), linear-gradient(148deg, #131428 0%, #1a1936 100%);
  color: #f4f5ff; border: 1px solid rgba(255,255,255,0.1);
}
.ai-hero h1 { font-size: clamp(24px, 3.6vw, 38px); font-weight: 820; line-height: 1.2; letter-spacing: -0.025em; margin-top: 10px; }
.ai-hero h1 em { font-style: normal; background: linear-gradient(90deg, #a5b4fc, #67e8f9); -webkit-background-clip: text; color: transparent; }
.ai-hero p { margin-top: 12px; font-size: 15px; color: rgba(226, 232, 255, 0.82); max-width: 740px; }
.mode-tabs { display: inline-flex; gap: 4px; padding: 4px; border-radius: 12px; background: rgba(15, 23, 42, 0.055); flex-wrap: wrap; }
.mode-btn { border: 0; background: transparent; padding: 7px 14px; border-radius: 9px; font-size: 13px; font-weight: 600; color: var(--ink2); cursor: pointer; }
.mode-btn.active { background: #fff; color: var(--brand); box-shadow: 0 2px 8px rgba(15,23,42,0.08); }
.prompt-box {
  border-radius: 16px; background: #131424; color: #e2e8f0;
  padding: 18px 20px; font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: 13px; line-height: 1.65; white-space: pre-wrap; word-break: break-word;
  border: 1px solid rgba(255, 255, 255, 0.08);
}

/* Docs & Prose */
.docs-layout { display: grid; grid-template-columns: 230px minmax(0, 1fr); gap: 24px; padding: 28px 0 48px; }
.docs-nav { position: sticky; top: 84px; align-self: start; display: flex; flex-direction: column; gap: 14px; }
.docs-group-title { font-size: 11.5px; font-weight: 700; color: var(--ink3); text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 6px; padding-left: 10px; }
.docs-nav a { display: block; padding: 7px 12px; border-radius: 10px; font-size: 13.5px; color: var(--ink2); font-weight: 540; }
.docs-nav a:hover { background: rgba(85, 74, 245, 0.07); color: var(--ink); text-decoration: none; }
.docs-nav a.active { background: var(--brand-soft); color: var(--brand); font-weight: 650; }

.prose { padding: 28px 32px; }
.prose h1 { font-size: 28px; font-weight: 800; letter-spacing: -0.02em; margin-bottom: 14px; }
.prose h2 { font-size: 19px; font-weight: 740; margin: 26px 0 10px; padding-bottom: 6px; border-bottom: 1px solid var(--line); }
.prose h3 { font-size: 16px; font-weight: 700; margin: 18px 0 8px; }
.prose p { margin: 10px 0; color: #2b2e3d; font-size: 15px; }
.prose ul, .prose ol { margin: 10px 0 14px; padding-left: 22px; color: #2b2e3d; font-size: 14.8px; }
.prose li { margin: 6px 0; }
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
  .hero-grid, .dl-grid, .flow-grid, .docs-layout { grid-template-columns: 1fr; }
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
    { key: 'download', href: `${prefix}/#download`, label: t.navDownload },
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
      <a href="${RELEASES_URL}" target="_blank" rel="noopener">${esc(t.footerReleases)}</a>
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
  return `<a class="card plugin-card" href="${prefix}/plugins/${esc(p.id)}/" data-cat="${esc(p.category)}" data-search="${esc(
    `${p.name} ${p.id} ${desc} ${(tags || []).join(' ')} ${p.author}`.toLowerCase()
  )}">
  <div class="pc-head">
    ${renderIconHtml(p.icon, p.iconBg, p.name, 44)}
    <div class="pc-meta">
      <div class="pc-title-row">
        <strong>${esc(p.name)}</strong>
        <span class="badge">v${esc(p.version)}</span>
      </div>
      <div class="pc-sub">${esc(p.author)} · ${esc(catLabel)}</div>
    </div>
  </div>
  <p class="pc-desc">${esc(desc)}</p>
  <span class="pc-more">${esc(t.cardView)}</span>
</a>`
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
<div class="box"><p><a href="/zh${targetSuffix}">简体中文</a> · <a href="/en${targetSuffix}">English</a></p></div>
</body>
</html>`
  writePage(relPath, html)
}

function buildMachineSpecs(registry) {
  const pluginSpec = `# v2d Declarative Plugin Specification (schemaVersion: 2)

Official Site: ${SITE_ORIGIN}
Marketplace Registry: ${SITE_ORIGIN}/registry.json
Public Repository & Releases: https://github.com/${SITE_REPO}

## Local Plugin Directories (AI Agents Can Write Directly Here!)
- **Windows**: \`%APPDATA%\\dev.v2d.desktop\\plugins\\<id>\\plugin.json\`
- **macOS**: \`~/Library/Application Support/dev.v2d.desktop/plugins/<id>/plugin.json\`

After saving \`plugin.json\` to the folder above, click **Plugins → Scan** inside v2d Desktop (or restart) to load and sync the card to mobile immediately.

## Required Fields
- \`schemaVersion\`: \`2\`
- \`id\`: lowercase slug matching \`/^[a-z0-9][a-z0-9-_]{0,48}$/\`
- \`name\`: display name shown in desktop & mobile
- \`version\`: semver string, e.g. \`"1.0.0"\`
- \`author\`: GitHub handle
- \`category\`: \`"ai"\` | \`"media"\` | \`"office"\` | \`"tools"\`
- \`description\`: concise Chinese description (plus optional \`descriptionEn\` for English)
- \`icon\`: Emoji string (e.g. \`"🎬"\`, \`"📊"\`, \`"🎵"\`) OR \`data:image/svg+xml;base64,...\` OR inline \`<svg ...>\` (or place \`icon.svg\` next to \`plugin.json\`)
- \`iconBg\`: hex background color, e.g. \`"#eef2ff"\`
- \`detect\`:
  - \`aliases\`: string[]
  - \`windowPatterns\`: string[] (lowercase substrings matched against desktop window titles)
  - \`startAppPatterns\`: string[] (Windows StartApps matching keywords)
  - \`exePaths\`: string[] (supports \`$HOME\`, \`$LOCALAPPDATA\`, \`$APPDATA\`, \`$PROGRAMFILES\`, \`$PROGRAMFILES86\`)
  - \`cliNames\`: string[]
  - \`sessionDirs\`: string[]
  - \`alwaysShowRunning\`: boolean (set \`true\` for hotkey-driven or CLI apps)
- \`hook\`: \`{ "schema": "none" | "nested" | "cursor", "configPaths": [], "events": [] }\`
- \`actions\`: array of mobile deck buttons:
  - \`id\`, \`label\`, \`hint?\`, \`icon?\` (\`window\`|\`voice\`|\`mic\`|\`check\`|\`stop\`|\`spark\`|\`send\`|\`refresh\`|\`left\`|\`right\`|\`translate\`|\`pen\`|\`command\`), \`kind\` (\`primary\`|\`secondary\`|\`danger\`), \`when\` (\`always\`|\`stopped\`|\`running\`|\`waiting_approval\`|\`running_or_wait\`|\`voice_active\`|\`running_no_voice\`), \`ui?\` (\`"compose"\`), \`autoMic?\` (boolean)
  - \`exec\`:
    - \`{ "type": "focus" }\`
    - \`{ "type": "hotkey", "chord": "Ctrl + Shift + R" }\`
    - \`{ "type": "send_text", "text": "继续" }\` (omit \`text\` when \`ui: "compose"\`)
    - \`{ "type": "uia", "target": "approve" | "stop" | "new_chat" | "voice" | "dictate" | "composer" }\`
    - \`{ "type": "reset" }\`

## Contributing to the Official Marketplace
1. Fork https://github.com/${SITE_REPO}
2. Add \`plugins/<id>/plugin.json\` (and optional \`icon.svg\`)
3. Run \`npm run build\` (Node.js 18+, zero dependencies)
4. Open a Pull Request to \`main\`.
`

  const llmsTxt = `# v2d (声控台) — LAN Wireless Voice Deck & Open Plugin Marketplace

> Official website: ${SITE_ORIGIN}
> Public Releases & Plugin Repo: https://github.com/${SITE_REPO}

## For AI Agents Building Plugins
- Complete Spec: ${SITE_ORIGIN}/plugin-spec.md
- Live Marketplace JSON: ${SITE_ORIGIN}/registry.json
- Windows Local Plugin Path: %APPDATA%\\dev.v2d.desktop\\plugins\\<id>\\plugin.json
- macOS Local Plugin Path: ~/Library/Application Support/dev.v2d.desktop/plugins/<id>/plugin.json

## Official Plugins (${registry.plugins.length})
${registry.plugins.map((p) => `- ${p.name} (${p.id}): ${p.descriptionEn || p.description}`).join('\n')}
`

  fs.writeFileSync(path.join(DIST_DIR, 'plugin-spec.md'), pluginSpec, 'utf8')
  fs.writeFileSync(path.join(DIST_DIR, 'llms.txt'), llmsTxt, 'utf8')
  fs.writeFileSync(path.join(ROOT, 'llms.txt'), llmsTxt, 'utf8')
  fs.writeFileSync(path.join(ROOT, 'plugin-spec.md'), pluginSpec, 'utf8')
}

function buildLangSite(lang, registry, docs, blog) {
  const t = I18N[lang]
  const prefix = `/${lang}`

  const stageCards = registry.plugins.slice(0, 4).map((p) => ({
    name: p.name,
    status: lang === 'en' ? 'Ready' : '运行中',
    actions: (p.manifest.actions || [])
      .filter((a) => a.when !== 'stopped' && a.when !== 'waiting_approval' && a.when !== 'voice_active')
      .slice(0, 4)
      .map((a) => ({ label: a.label, hint: a.hint || '', kind: a.kind || 'secondary' })),
  }))

  // 1. Home (Product-first + Live GitHub Releases Download + Clean Marketplace)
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
            <a class="btn btn-primary" href="#download" id="hero-dl-btn">${esc(t.ctaDownload)}</a>
            <a class="btn btn-ghost" href="${prefix}/plugins/">${esc(t.ctaPlugins(registry.plugins.length))}</a>
            <a class="btn btn-ghost" href="${prefix}/create/">${esc(t.ctaCreate)}</a>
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

<section class="sec" id="download">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <h2>${esc(t.dlTitle)} <span class="badge badge-brand" id="rel-tag" style="vertical-align:middle;margin-left:6px">Latest</span> <span class="badge" id="rel-date" style="vertical-align:middle;display:none"></span></h2>
        <p>${esc(t.dlSub)}</p>
      </div>
      <a class="btn btn-sm" href="${RELEASES_URL}" target="_blank" rel="noopener">${esc(t.dlAllReleases)}</a>
    </div>
    <div class="dl-grid">
      <div class="card dl-card" id="dl-win-card">
        <h3>🪟 ${esc(t.dlWinTitle)} <span class="badge badge-green" id="dl-win-rec" style="display:none">${lang === 'en' ? 'Your OS' : '当前系统'}</span></h3>
        <p>${esc(t.dlWinDesc)}</p>
        <div class="dl-meta-line" id="dl-win-meta"><span>Windows 10 / 11 · x64 Installer</span></div>
        <div class="dl-actions" id="dl-win-actions">
          <a class="btn btn-primary btn-sm" href="${RELEASES_URL}" target="_blank" rel="noopener">${esc(t.dlBtnWin)}</a>
        </div>
      </div>
      <div class="card dl-card" id="dl-mac-card">
        <h3>🍎 ${esc(t.dlMacTitle)} <span class="badge badge-green" id="dl-mac-rec" style="display:none">${lang === 'en' ? 'Your OS' : '当前系统'}</span></h3>
        <p>${esc(t.dlMacDesc)}</p>
        <div class="dl-meta-line" id="dl-mac-meta"><span>macOS · Apple Silicon DMG</span></div>
        <div class="dl-actions" id="dl-mac-actions">
          <a class="btn btn-primary btn-sm" href="${RELEASES_URL}" target="_blank" rel="noopener">${esc(t.dlBtnMac)}</a>
        </div>
      </div>
    </div>

    <details class="card dl-notes-card" id="rel-notes-card" style="display:none">
      <summary>${esc(t.dlNotesToggle)}</summary>
      <pre class="dl-notes-pre" id="rel-notes-body"></pre>
    </details>

    <div class="install-guide">
      <div class="install-head">
        <h3>${esc(t.installTitle)}</h3>
        <div class="mode-tabs" role="tablist">
          <button type="button" class="mode-btn active" data-os-tab="win">${esc(t.installWinTab)}</button>
          <button type="button" class="mode-btn" data-os-tab="mac">${esc(t.installMacTab)}</button>
        </div>
      </div>
      <div class="flow-grid" id="install-panel-win">
        ${t.installWinSteps.map(([num, h, d]) => `<div class="card flow-step"><span class="flow-num">${num}</span><h3>${esc(h)}</h3><p>${esc(d)}</p></div>`).join('\n')}
      </div>
      <div class="flow-grid" id="install-panel-mac" style="display:none">
        ${t.installMacSteps.map(([num, h, d]) => `<div class="card flow-step"><span class="flow-num">${num}</span><h3>${esc(h)}</h3><p>${esc(d)}</p></div>`).join('\n')}
      </div>
      <div class="install-tip">💡 ${esc(t.dlAutoUpdateTip)} ${esc(t.installTrustTip)}</div>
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
  const isEn = ${lang === 'en' ? 'true' : 'false'}
  const ua = (navigator.userAgent || '') + ' ' + (navigator.platform || '')
  const isMacVisitor = /mac/i.test(ua) && !/iphone|ipad/i.test(ua)
  const isWinVisitor = /win/i.test(ua)

  // Highlight visitor's OS & switch installation steps automatically
  function setOsTab(os) {
    document.querySelectorAll('[data-os-tab]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-os-tab') === os)
    })
    const winP = document.getElementById('install-panel-win')
    const macP = document.getElementById('install-panel-mac')
    if (winP) winP.style.display = os === 'win' ? '' : 'none'
    if (macP) macP.style.display = os === 'mac' ? '' : 'none'
  }
  document.querySelectorAll('[data-os-tab]').forEach((b) => {
    b.addEventListener('click', () => setOsTab(b.getAttribute('data-os-tab')))
  })
  if (isMacVisitor) {
    setOsTab('mac')
    document.getElementById('dl-mac-card')?.classList.add('is-recommended')
    const r = document.getElementById('dl-mac-rec'); if (r) r.style.display = ''
  } else if (isWinVisitor) {
    setOsTab('win')
    document.getElementById('dl-win-card')?.classList.add('is-recommended')
    const r = document.getElementById('dl-win-rec'); if (r) r.style.display = ''
  }

  function fmtSize(bytes) {
    if (!bytes || bytes <= 0) return ''
    return (bytes / 1048576).toFixed(1) + ' MB'
  }

  // Live fetch latest public release from illli-studio/v2d/releases
  fetch('${RELEASES_API}')
    .then((r) => (r.ok ? r.json() : null))
    .then((rel) => {
      if (!rel || !rel.tag_name) return
      const tag = rel.tag_name
      const tagEl = document.getElementById('rel-tag')
      if (tagEl) tagEl.textContent = tag
      if (rel.published_at) {
        const dEl = document.getElementById('rel-date')
        if (dEl) { dEl.textContent = String(rel.published_at).slice(0, 10); dEl.style.display = '' }
      }
      if (rel.body && String(rel.body).trim()) {
        const nc = document.getElementById('rel-notes-card')
        const nb = document.getElementById('rel-notes-body')
        if (nc && nb) { nb.textContent = String(rel.body).trim(); nc.style.display = '' }
      }

      const assets = Array.isArray(rel.assets) ? rel.assets : []
      const winSetup = assets.find((a) => /setup.*\\.exe$/i.test(a.name)) || assets.find((a) => /\\.exe$/i.test(a.name))
      const macDmg = assets.find((a) => /\\.dmg$/i.test(a.name))
      const shaAsset = assets.find((a) => /SHA256SUMS/i.test(a.name))

      const winBox = document.getElementById('dl-win-actions')
      const winMeta = document.getElementById('dl-win-meta')
      if (winBox && winSetup) {
        const sz = fmtSize(winSetup.size)
        if (winMeta) winMeta.innerHTML = \`<span>\${winSetup.name}</span>\${sz ? '<span>· ' + sz + '</span>' : ''}\`
        winBox.innerHTML = \`<a class="btn btn-primary btn-sm" href="\${winSetup.browser_download_url}">\${isEn ? 'Download Windows Installer' : '立即下载 Windows 安装版'} (\${tag})</a>\`
        if (shaAsset) winBox.innerHTML += \`<a class="btn btn-sm" href="\${shaAsset.browser_download_url}" target="_blank" rel="noopener">SHA-256</a>\`
      }

      const macBox = document.getElementById('dl-mac-actions')
      const macMeta = document.getElementById('dl-mac-meta')
      if (macBox && macDmg) {
        const sz = fmtSize(macDmg.size)
        if (macMeta) macMeta.innerHTML = \`<span>\${macDmg.name}</span>\${sz ? '<span>· ' + sz + '</span>' : ''}\`
        macBox.innerHTML = \`<a class="btn btn-primary btn-sm" href="\${macDmg.browser_download_url}">\${isEn ? 'Download macOS Installer' : '立即下载 macOS 安装镜像'} (\${tag})</a>\`
        if (shaAsset) macBox.innerHTML += \`<a class="btn btn-sm" href="\${shaAsset.browser_download_url}" target="_blank" rel="noopener">SHA-256</a>\`
      }

      // Upgrade Hero primary CTA to direct 1-click download for visitor's OS
      const heroBtn = document.getElementById('hero-dl-btn')
      if (heroBtn) {
        if (isMacVisitor && macDmg) {
          heroBtn.href = macDmg.browser_download_url
          heroBtn.textContent = isEn ? \`Download for macOS (\${tag})\` : \`立即下载 macOS 版 (\${tag})\`
        } else if (isWinVisitor && winSetup) {
          heroBtn.href = winSetup.browser_download_url
          heroBtn.textContent = isEn ? \`Download for Windows (\${tag})\` : \`立即下载 Windows 版 (\${tag})\`
        } else {
          heroBtn.textContent = isEn ? \`Download Desktop (\${tag})\` : \`下载桌面客户端 (\${tag})\`
        }
      }
    })
    .catch(() => {})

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

  // 2. Marketplace Index (Clean, no per-card download buttons!)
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
      </div>
      <p style="margin-top:16px;font-size:15px;color:#2b2e3d">${esc(desc)}</p>
      <div class="chips" style="margin-top:12px">${(tags || []).map((x) => `<span class="chip"># ${esc(x)}</span>`).join('')}</div>
      <div style="margin-top:18px;padding:12px 16px;border-radius:12px;background:var(--brand-soft);font-size:13.8px;color:var(--ink)">
        ${t.detailInstallBanner(esc(p.name))}
      </div>
    </div>

    <div class="card prose" style="margin-top:16px">
      <h2 style="margin-top:0">${esc(t.detailActionsTitle((m.actions || []).length))}</h2>
      <div class="table-wrap"><table><thead><tr><th>${esc(t.thLabel)}</th><th>${esc(t.thId)}</th><th>${esc(t.thWhen)}</th><th>${esc(t.thExec)}</th></tr></thead><tbody>${actionsRows}</tbody></table></div>
      <details style="margin-top:16px">
        <summary style="cursor:pointer;font-weight:650;font-size:14px">${esc(t.viewSource)}</summary>
        <p style="margin-top:10px;font-size:13px"><a href="/downloads/${esc(p.id)}.v2dplugin" download="${esc(p.id)}.v2dplugin">${esc(t.dlRawLink)} ↗</a></p>
        <pre class="code-block"><code>${esc(JSON.stringify(m, null, 2))}</code></pre>
      </details>
    </div>
  </div>
</section>`

    writePage(`${lang}/plugins/${p.id}/index.html`, pageShell({
      lang, title: p.name, description: desc, activeNav: 'plugins', routeSuffix: `/plugins/${p.id}/`, bodyHtml: detailBody,
    }))
  }

  // 4. Pure, Crisp AI Agent Plugin Handbook (/create/) — Zero forms, pure spec + copyable AI prompt!
  const promptLocal = lang === 'en'
    ? `Create a v2d (声控台) plugin for "<App Name>" and install it directly on my computer.

1. Read the official plugin specification at:
   ${SITE_ORIGIN}/plugin-spec.md
   (Overview: ${SITE_ORIGIN}/llms.txt)
2. Design a clean schemaVersion: 2 plugin JSON with:
   - An appropriate Emoji icon (e.g. "📝", "🎬", "🎵") and soft iconBg
   - Accurate detect.windowPatterns & exePaths for "<App Name>"
   - 4 to 6 genuinely useful mobile remote buttons (focus, hotkey, send_text, or ui: "compose")
3. Save the file directly into my local v2d plugins directory:
   - Windows: %APPDATA%\\dev.v2d.desktop\\plugins\\<id>\\plugin.json
   - macOS: ~/Library/Application Support/dev.v2d.desktop/plugins/<id>/plugin.json
4. Tell me once saved so I can click "Scan" in v2d Desktop to activate it immediately.`
    : `请帮我为「<软件名，例如 Notion / 剪映 / Figma>」制作一个声控台 (v2d) 插件，并直接保存到我电脑的软件插件目录中。

1. 先读取官方插件规范：
   ${SITE_ORIGIN}/plugin-spec.md
   （索引概览：${SITE_ORIGIN}/llms.txt）
2. 按 schemaVersion: 2 生成一份干净的 plugin.json：
   - 图标直接选一个贴切的 Emoji（如 "📝"、"🎬"、"🎵"）配柔和 iconBg
   - 写准该软件的 detect.windowPatterns 与常见 exePaths
   - 设计 4~6 个高频好用的手机控制按键（支持 focus、hotkey、send_text、ui: "compose"）
3. 直接把文件写入本机声控台插件目录：
   - Windows：%APPDATA%\\dev.v2d.desktop\\plugins\\<id>\\plugin.json
   - macOS：~/Library/Application Support/dev.v2d.desktop/plugins/<id>/plugin.json
4. 写完告诉我，我在桌面端「应用插件」点一下「扫描本机」即可立即使用并同步到手机。`

  const promptPr = lang === 'en'
    ? `Build a v2d (声控台) plugin for "<App Name>" and submit a Pull Request to the official marketplace.

1. Read ${SITE_ORIGIN}/plugin-spec.md and ${SITE_ORIGIN}/llms.txt.
2. Clone/fork https://github.com/${SITE_REPO}.
3. Create plugins/<id>/plugin.json (schemaVersion: 2) with Emoji icon or icon.svg, accurate detect rules, 4–6 practical buttons, and both description (ZH) & descriptionEn (EN).
4. Run \`npm run build\` to validate the schema and regenerate registry.json + plugins/dist/<id>.v2dplugin.
5. Open a Pull Request to main.`
    : `请帮我为「<软件名>」制作一个声控台 (v2d) 插件，并提交 Pull Request 贡献到官方插件广场。

1. 先读取规范：${SITE_ORIGIN}/plugin-spec.md 与 ${SITE_ORIGIN}/llms.txt。
2. 克隆或 Fork 仓库 https://github.com/${SITE_REPO}。
3. 在 plugins/<id>/ 下创建 plugin.json（schemaVersion: 2），选好 Emoji 图标（或放 icon.svg），补齐窗口识别规则、4~6 个高频按键及中英文简介（description / descriptionEn）。
4. 运行 \`npm run build\` 自动校验并更新 registry.json 与 plugins/dist/<id>.v2dplugin。
5. 提交 Pull Request 到 main 分支。`

  const createBody = `
<section class="sec" style="padding-top:30px">
  <div class="wrap" style="max-width:920px">
    <div class="ai-hero">
      <div class="hero-kicker"><span class="hero-dot"></span>${esc(t.createBadge)}</div>
      <h1>${t.createH1}</h1>
      <p>${t.createLead}</p>
    </div>

    <div class="card" style="display:flex;flex-direction:column;gap:14px">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
        <div class="mode-tabs" role="tablist">
          <button type="button" class="mode-btn active" data-mode="local">${esc(t.modeLocal)}</button>
          <button type="button" class="mode-btn" data-mode="pr">${esc(t.modePr)}</button>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="copy-ai-prompt">${esc(t.btnCopyPrompt)}</button>
      </div>

      <div class="prompt-box" id="ai-prompt-out">${esc(promptLocal)}</div>

      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-top:8px;border-top:1px solid var(--line)">
        <span style="font-size:13px;color:var(--ink2)"><strong>${esc(t.specLinksTitle)}：</strong></span>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <a class="btn btn-sm" href="/llms.txt" target="_blank">llms.txt ↗</a>
          <a class="btn btn-sm" href="/plugin-spec.md" target="_blank">plugin-spec.md ↗</a>
          <a class="btn btn-sm" href="/registry.json" target="_blank">registry.json ↗</a>
        </div>
      </div>
    </div>

    <div class="card prose" style="margin-top:16px">
      <h2 style="margin-top:0">${esc(t.localDirTitle)}</h2>
      <p>${t.localDirSub}</p>
      <div class="table-wrap">
        <table>
          <thead><tr><th>OS</th><th>Plugin Path</th></tr></thead>
          <tbody>
            <tr><td><strong>Windows</strong></td><td><code>%APPDATA%\\dev.v2d.desktop\\plugins\\&lt;id&gt;\\plugin.json</code></td></tr>
            <tr><td><strong>macOS</strong></td><td><code>~/Library/Application Support/dev.v2d.desktop/plugins/&lt;id&gt;/plugin.json</code></td></tr>
          </tbody>
        </table>
      </div>

      <h2>${esc(t.contribTitle)}</h2>
      <ol>
        ${t.contribSteps.map((s) => `<li>${s}</li>`).join('')}
      </ol>

      <h2>${esc(t.specRefTitle)}</h2>
      <p>${t.specRefSub}</p>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Field</th><th>Values</th></tr></thead>
          <tbody>
            <tr><td><code>icon</code></td><td>Emoji (<code>"🎬"</code>, <code>"📝"</code>, <code>"🎵"</code>) · <code>icon.svg</code> · <code>data:image/...</code></td></tr>
            <tr><td><code>exec.type</code></td><td><code>focus</code> · <code>hotkey</code> (<code>chord</code>) · <code>send_text</code> (<code>text</code>) · <code>uia</code> (<code>target</code>) · <code>reset</code></td></tr>
            <tr><td><code>when</code></td><td><code>always</code> · <code>stopped</code> · <code>running</code> · <code>waiting_approval</code> · <code>running_or_wait</code></td></tr>
            <tr><td><code>ui</code></td><td><code>"compose"</code> (opens mobile keyboard input sheet on tap)</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</section>`

  const createScript = `<script>
(() => {
  const prompts = { local: ${JSON.stringify(promptLocal)}, pr: ${JSON.stringify(promptPr)} }
  const out = document.getElementById('ai-prompt-out')
  const copyBtn = document.getElementById('copy-ai-prompt')
  let active = 'local'
  document.querySelectorAll('.mode-btn').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('.mode-btn').forEach((x) => x.classList.remove('active'))
    b.classList.add('active')
    active = b.dataset.mode || 'local'
    out.textContent = prompts[active]
  }))
  copyBtn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(prompts[active]) } catch {}
    const old = copyBtn.textContent
    copyBtn.textContent = '${esc(t.copied)}'
    setTimeout(() => { copyBtn.textContent = old }, 1500)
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

writeLangRedirectStub('index.html', '/', 'v2d — 声控台')
writeLangRedirectStub('plugins/index.html', '/plugins/', 'Plugin Marketplace')
writeLangRedirectStub('create/index.html', '/create/', 'AI Plugin Guide')
writeLangRedirectStub('docs/index.html', '/docs/', 'Documentation')
writeLangRedirectStub('blog/index.html', '/blog/', 'Blog')
for (const p of registry.plugins) {
  writeLangRedirectStub(`plugins/${p.id}/index.html`, `/plugins/${p.id}/`, p.name)
}

buildLangSite('zh', registry, docsZh, blogZh)
buildLangSite('en', registry, docsEn, blogEn)
buildMachineSpecs(registry)
buildCloudflareMeta(registry, docsZh, docsEn, blogZh, blogEn)

console.log(`Built product site: ${registry.plugins.length} plugins, ${docsEn.length}/${docsZh.length} docs, ${blogEn.length}/${blogZh.length} blog posts -> ${DIST_DIR}`)
