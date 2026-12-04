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
const RELEASES_LIST_API = `https://api.github.com/repos/${SITE_REPO}/releases?per_page=30`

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
    navCreate: '制作插件',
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
    btnNewPlugin: '制作插件',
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
    footerReleases: '版本记录',
    footerLlms: 'llms.txt',
    footerSpec: '插件规范',
    footerRepo: 'GitHub',
    copied: '已复制 ✓',
    releasesTitle: '版本记录',
    releasesDesc: '声控台 (v2d) 官方版本更新记录与安装包下载，自动同步 GitHub Releases。',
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
    navCreate: 'Build Plugins',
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
    copied: 'Copied ✓',
    releasesTitle: 'Release Notes',
    releasesDesc: 'Official v2d Desktop release history, changelogs, and installers synced live from GitHub Releases.',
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

function normalizeRelease(r) {
  const assets = (Array.isArray(r.assets) ? r.assets : [])
    .filter((a) => a && a.name && /\.(exe|dmg|txt)$/i.test(a.name))
    .map((a) => ({
      name: String(a.name),
      size: Number(a.size || 0),
      downloadUrl: String(a.browser_download_url || ''),
      digest: typeof a.digest === 'string' ? a.digest.replace(/^sha256:/i, '') : '',
    }))
  return {
    tag: String(r.tag_name || ''),
    name: String(r.name || r.tag_name || ''),
    publishedAt: String(r.published_at || r.created_at || ''),
    prerelease: Boolean(r.prerelease),
    htmlUrl: String(r.html_url || RELEASES_URL),
    body: String(r.body || '').trim(),
    assets,
  }
}

function cleanReleaseBody(raw, hasAssets) {
  let text = String(raw || '').replace(/\r\n/g, '\n').trim()
  // Remove redundant top title heading (already shown in card header)
  text = text.replace(/^##\s+v2d[^\n]*\n+/i, '')
  if (hasAssets) {
    // Strip duplicate downloads list section when structured download buttons are rendered
    text = text.replace(/###\s*安装包下载[^\n]*\n(?:[-*]\s+[^\n]*\n?)*/g, '')
  }
  return text.replace(/\n{3,}/g, '\n\n').trim()
}

async function fetchReleasesSnapshot() {
  const token = (process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '').trim()
  const headers = {
    'User-Agent': 'v2d-site-builder',
    Accept: 'application/vnd.github+json',
  }
  if (token) headers.Authorization = `Bearer ${token}`

  let list = []
  try {
    const res = await fetch(RELEASES_LIST_API, { headers, signal: AbortSignal.timeout(7000) })
    if (res.ok) {
      const raw = await res.json()
      if (Array.isArray(raw)) {
        list = raw
          .filter((r) => r && !r.draft && r.tag_name)
          .map(normalizeRelease)
      }
    }
  } catch (err) {
    console.warn('Warning: could not fetch GitHub releases during build:', err?.message || err)
  }

  const payload = {
    repository: SITE_REPO,
    fetchedAt: new Date().toISOString(),
    releases: list,
  }
  fs.writeFileSync(path.join(DIST_DIR, 'releases.json'), JSON.stringify(payload, null, 2) + '\n', 'utf8')
  return list
}

const ICO_WIN = `<svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M1 2.6l6-.8v5.8H1V2.6zm0 10.8l6 .8V8.4H1v5zm6.8.9l7.2 1V8.4H7.8v5.9zm0-12.6v5.9H15V.7l-7.2 1z"/></svg>`
const ICO_APPLE = `<svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M11.6 8.4c0-1.6 1.3-2.4 1.4-2.5-.8-1.1-2-1.3-2.4-1.3-1-.1-2 .6-2.5.6s-1.3-.6-2.2-.6c-1.1 0-2.2.7-2.8 1.7-1.2 2.1-.3 5.2.9 6.9.6.8 1.3 1.7 2.2 1.7.9 0 1.2-.6 2.3-.6s1.4.6 2.3.6c.9 0 1.6-.8 2.1-1.7.7-1 1-2 1-2-.1 0-2.3-.9-2.3-2.8zM9.9 3.5c.5-.6.8-1.4.7-2.2-.7 0-1.6.5-2.1 1.1-.4.5-.8 1.4-.7 2.2.8.1 1.6-.4 2.1-1.1z"/></svg>`
const ICO_GITHUB = `<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.16 1.18a10.98 10.98 0 0 1 5.76 0c2.19-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.26 5.67.42.36.78 1.07.78 2.15 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>`
const ICO_CHECK = `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.2 8.4l3.1 3.1 6.5-7"/></svg>`
const ICO_MIC = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 19v3"/></svg>`

const STYLES = `
:root {
  --bg: #faf9f6;
  --surface: rgba(255, 255, 255, 0.92);
  --card: #ffffff;
  --ink: #141518;
  --ink2: #626773;
  --ink3: #8c919c;
  --line: rgba(20, 21, 24, 0.075);
  --brand: #5b52f5;
  --brand-deep: #463cd9;
  --brand-soft: rgba(91, 82, 245, 0.1);
  --green: #15803d;
  --green-soft: rgba(34, 197, 94, 0.12);
  --radius: 24px;
  --header-h: 76px;
  --announce-h: 38px;
}
html.no-announce { --announce-h: 0px; }
* { box-sizing: border-box; margin: 0; }
html { scroll-behavior: smooth; overflow-y: scroll; scrollbar-gutter: stable; }
body {
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  background: var(--bg);
  color: var(--ink);
  line-height: 1.65;
  min-height: 100vh;
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
a { color: var(--brand); text-decoration: none; }
a:hover { text-decoration: underline; }
.wrap { max-width: 1120px; margin: 0 auto; padding: 0 32px; }

/* Refined Top Announcement Bar */
.site-announce {
  position: fixed; top: 0; left: 0; right: 0; z-index: 65;
  height: var(--announce-h); overflow: hidden;
  display: flex; align-items: center; justify-content: center;
  padding: 0 44px;
  background: linear-gradient(90deg, rgba(232, 228, 255, 0.86) 0%, rgba(246, 245, 255, 0.92) 50%, rgba(232, 228, 255, 0.86) 100%);
  backdrop-filter: blur(20px) saturate(165%);
  -webkit-backdrop-filter: blur(20px) saturate(165%);
  border-bottom: 1px solid rgba(91, 82, 245, 0.11);
  transition: height 0.22s ease, opacity 0.2s ease, border-color 0.2s ease;
}
html.no-announce .site-announce { opacity: 0; border-bottom-color: transparent; pointer-events: none; }
.announce-inner {
  display: inline-flex; align-items: center; justify-content: center; gap: 10px;
  font-size: 12.5px; color: rgba(20, 21, 24, 0.78); line-height: 1;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.announce-pill {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 3px 8px; border-radius: 999px; flex: none;
  background: rgba(91, 82, 245, 0.12); color: var(--brand);
  font-size: 11px; font-weight: 640; letter-spacing: 0.01em;
}
.announce-dot {
  width: 6px; height: 6px; border-radius: 50%; background: var(--brand);
  box-shadow: 0 0 0 3px rgba(91, 82, 245, 0.18);
}
.announce-text { overflow: hidden; text-overflow: ellipsis; }
.announce-cta {
  display: inline-flex; align-items: center; gap: 3px; flex: none;
  padding: 4px 11px; border-radius: 999px; border: 0; cursor: pointer;
  background: #141518; color: #fff;
  font-family: inherit; font-size: 11.5px; font-weight: 580; line-height: 1.2;
  transition: transform 0.16s ease, background 0.16s ease, box-shadow 0.16s ease;
}
.announce-cta:hover { background: var(--brand); transform: translateY(-0.5px); box-shadow: 0 4px 12px rgba(91, 82, 245, 0.26); }
.announce-close {
  position: absolute; right: 14px; top: 50%; transform: translateY(-50%);
  width: 24px; height: 24px; border-radius: 999px; border: 0;
  background: transparent; color: rgba(20, 21, 24, 0.42);
  font-size: 15px; line-height: 1; cursor: pointer;
  display: inline-flex; align-items: center; justify-content: center;
  transition: background 0.16s ease, color 0.16s ease;
}
.announce-close:hover { background: rgba(20, 21, 24, 0.06); color: var(--ink); }

/* 76px Zero-Jitter Transparent-at-Top -> Frosted-on-Scroll Header */
.site-header {
  position: fixed; top: var(--announce-h); left: 0; right: 0; z-index: 60; height: var(--header-h);
  background: transparent;
  border-bottom: 1px solid transparent;
  transition: top 0.22s ease, background 0.28s ease, backdrop-filter 0.28s ease, border-color 0.28s ease;
}
.site-header.is-scrolled {
  background: rgba(250, 249, 246, 0.78);
  backdrop-filter: blur(22px) saturate(165%);
  -webkit-backdrop-filter: blur(22px) saturate(165%);
  border-bottom-color: rgba(20, 21, 24, 0.055);
}
.header-inner {
  max-width: 1320px; margin: 0 auto; padding: 0 48px; height: 100%;
  display: flex; align-items: center; justify-content: space-between; gap: 20px;
}
.brand { display: inline-flex; align-items: center; gap: 10px; color: var(--ink); font-weight: 700; font-size: 17.5px; letter-spacing: -0.02em; flex: none; }
.brand:hover { text-decoration: none; }
.brand img { width: 30px; height: 30px; border-radius: 8px; box-shadow: 0 3px 10px rgba(91, 82, 245, 0.22); }
.nav { display: flex; align-items: center; gap: 28px; }
.nav a {
  position: relative;
  color: rgba(20, 21, 24, 0.62); font-size: 14px; font-weight: 540; padding: 6px 0;
  white-space: nowrap; transition: color 0.16s ease;
}
.nav a:hover, .nav a.active { color: var(--ink); text-decoration: none; }
.nav a.active::after {
  content: ""; position: absolute; left: 50%; bottom: -2px; transform: translateX(-50%);
  width: 16px; height: 2px; border-radius: 999px; background: var(--brand);
}
.nav-dl-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  height: 36px; min-width: 128px; padding: 0 18px !important; margin-left: 6px;
  border-radius: 999px !important; background: #141518 !important; color: #fff !important;
  font-size: 13.5px !important; font-weight: 560 !important;
  box-shadow: 0 6px 18px rgba(20, 21, 24, 0.16);
  transition: transform 0.16s ease, box-shadow 0.18s ease, background 0.16s ease !important;
}
.nav-dl-btn::after { display: none !important; }
.nav-dl-btn:hover { background: #262830 !important; transform: translateY(-1px); box-shadow: 0 10px 24px rgba(20, 21, 24, 0.22); }
.lang-link { color: rgba(20, 21, 24, 0.48) !important; font-size: 13px !important; min-width: 28px; text-align: center; }
.lang-link:hover { color: var(--ink) !important; }
.nav-gh-link {
  display: inline-flex; align-items: center; justify-content: center;
  width: 30px; height: 30px; border-radius: 999px;
  color: rgba(20, 21, 24, 0.58) !important; padding: 0 !important;
  transition: color 0.16s ease, background 0.16s ease;
}
.nav-gh-link::after { display: none !important; }
.nav-gh-link:hover { color: var(--ink) !important; background: rgba(20, 21, 24, 0.055); text-decoration: none; }

/* Unified Soft Indigo-Lavender Top Wash for All Subpages */
.subpage-shell {
  padding-top: calc(var(--header-h) + var(--announce-h) + 34px);
  background:
    radial-gradient(ellipse 68% 280px at 72% 0%, rgba(132, 122, 255, 0.26), transparent 72%),
    radial-gradient(ellipse 56% 240px at 18% 0%, rgba(178, 172, 255, 0.24), transparent 70%),
    linear-gradient(180deg, #e7e5ff 0px, #f4f3fc 140px, #faf9f6 300px);
}

/* Capsule CTA Buttons + Refined Ambient Aura */
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  height: 44px; padding: 0 22px; border-radius: 999px; border: 1px solid rgba(20, 21, 24, 0.09);
  background: #fff; color: var(--ink); font-size: 14.5px; font-weight: 580; cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.22s ease, background 0.16s ease;
}
.btn:hover { text-decoration: none; transform: translateY(-1.5px); box-shadow: 0 12px 28px rgba(20, 21, 24, 0.08); }
.btn-primary {
  background: #141518; border-color: #141518; color: #fff;
  box-shadow: 0 10px 26px rgba(20, 21, 24, 0.16);
}
.btn-primary:hover { background: #23252c; box-shadow: 0 14px 32px rgba(20, 21, 24, 0.22); }
.btn-lg { height: 52px; padding: 0 28px; font-size: 15px; }
.btn-sm { height: 36px; padding: 0 16px; font-size: 13px; }
.btn-glow-wrap { position: relative; display: inline-flex; align-items: center; justify-content: center; }
.btn-glow-bg {
  position: absolute; inset: -6px -10px; border-radius: 999px; z-index: 0; pointer-events: none;
  background: radial-gradient(circle at 22% 50%, rgba(244, 154, 194, 0.34), transparent 58%),
              radial-gradient(circle at 78% 50%, rgba(120, 110, 255, 0.42), transparent 58%);
  filter: blur(15px); opacity: 0.52; transition: opacity 0.24s ease, transform 0.24s ease;
}
.btn-glow-wrap:hover .btn-glow-bg { opacity: 0.96; transform: scale(1.06); }
.btn-glow-wrap .btn { position: relative; z-index: 1; }

/* Atmospheric Indigo-Lavender Hero Band (matches v2d desktop app identity!) */
.v2d-hero-band {
  position: relative; overflow: hidden;
  padding: calc(var(--header-h) + var(--announce-h) + 74px) 0 88px;
  background:
    radial-gradient(ellipse 68% 48% at 74% 0%, rgba(122, 112, 255, 0.48), transparent 64%),
    radial-gradient(ellipse 62% 44% at 18% 0%, rgba(174, 166, 255, 0.44), transparent 60%),
    linear-gradient(180deg, #c3beff 0%, #dfdcff 24%, #f2f0fc 54%, #faf9f6 100%);
}
.v2d-particles {
  position: absolute; top: 56px; right: max(-120px, calc(50% - 760px));
  width: 640px; height: 400px; pointer-events: none; z-index: 1;
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 22%, #000 78%, transparent 100%);
  mask-image: linear-gradient(90deg, transparent 0%, #000 22%, #000 78%, transparent 100%);
}
.v2d-hero-inner { position: relative; z-index: 2; max-width: 1120px; margin: 0 auto; padding: 0 32px; }
.v2d-hero-copy { max-width: 640px; padding: 28px 0 64px; }
.v2d-hero-h1 {
  font-size: clamp(36px, 4.5vw, 52px); font-weight: 720; line-height: 1.2;
  letter-spacing: -0.03em; color: var(--ink);
  display: flex; align-items: baseline; flex-wrap: wrap;
}
.v2d-hl-slot { position: relative; display: inline-flex; min-width: 5.4em; white-space: nowrap; color: var(--ink); }
.v2d-hl-word { display: inline-flex; }
.v2d-hl-char { display: inline-block; transition: opacity 0.34s ease, filter 0.34s ease, transform 0.34s ease; }
.v2d-hl-char.is-exit { opacity: 0; filter: blur(6px); transform: translateY(-6px); }
.v2d-hl-char.is-enter { opacity: 0; filter: blur(6px); transform: translateY(7px); }
.v2d-hero-sub { margin-top: 20px; font-size: 18px; line-height: 1.68; color: #5b616e; max-width: 520px; font-weight: 400; }
.v2d-cta-row { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; margin-top: 36px; }
.v2d-platform-links {
  margin-top: 28px; display: flex; align-items: center; gap: 24px; flex-wrap: wrap;
  font-size: 13.5px; color: var(--ink3);
}
.v2d-platform-links a, .v2d-platform-links .v2d-mp-trigger {
  display: inline-flex; align-items: center; gap: 6px;
  color: var(--ink3); transition: color 0.16s ease;
  background: none; border: 0; padding: 0; font: inherit; cursor: pointer;
}
.v2d-platform-links a:hover, .v2d-platform-links .v2d-mp-trigger:hover { color: var(--ink); text-decoration: none; }

/* Minimal Frosted Mini Program QR Modal */
.v2d-qr-modal {
  position: fixed; inset: 0; z-index: 120;
  display: flex; align-items: center; justify-content: center; padding: 24px;
  background: rgba(15, 17, 26, 0.36);
  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
  opacity: 0; pointer-events: none; transition: opacity 0.22s ease;
}
.v2d-qr-modal.is-open { opacity: 1; pointer-events: auto; }
.v2d-qr-card {
  position: relative; width: min(340px, 100%);
  background: rgba(255, 255, 255, 0.96);
  border: 1px solid rgba(255, 255, 255, 0.95);
  border-radius: 26px; padding: 32px 28px 28px; text-align: center;
  box-shadow: 0 28px 70px rgba(15, 20, 42, 0.22);
  transform: translateY(10px) scale(0.97);
  transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}
.v2d-qr-modal.is-open .v2d-qr-card { transform: translateY(0) scale(1); }
.v2d-qr-close {
  position: absolute; top: 14px; right: 14px;
  width: 30px; height: 30px; border-radius: 999px; border: 0;
  background: rgba(20, 21, 24, 0.055); color: var(--ink2);
  font-size: 18px; line-height: 1; cursor: pointer;
  display: inline-flex; align-items: center; justify-content: center;
  transition: background 0.16s ease, color 0.16s ease;
}
.v2d-qr-close:hover { background: rgba(20, 21, 24, 0.11); color: var(--ink); }
.v2d-qr-img-wrap {
  width: 216px; height: 216px; margin: 6px auto 18px; padding: 10px;
  border-radius: 22px; background: #fff;
  border: 1px solid rgba(20, 21, 24, 0.06);
  box-shadow: 0 8px 24px rgba(58, 48, 140, 0.07);
}
.v2d-qr-img-wrap img { display: block; width: 100%; height: 100%; object-fit: contain; }
.v2d-qr-card h3 { font-size: 17px; font-weight: 700; color: var(--ink); letter-spacing: -0.01em; }
.v2d-qr-card p { margin-top: 6px; font-size: 13px; color: var(--ink2); line-height: 1.55; }
.v2d-qr-tabs {
  display: inline-flex; padding: 3px; border-radius: 999px;
  background: rgba(20, 21, 24, 0.055); margin-bottom: 14px;
}
.v2d-qr-tab {
  border: 0; background: transparent; color: var(--ink2);
  font-family: inherit; font-size: 12.5px; font-weight: 600;
  padding: 6px 16px; border-radius: 999px; cursor: pointer;
  transition: background 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;
}
.v2d-qr-tab.active {
  background: #fff; color: var(--ink);
  box-shadow: 0 2px 8px rgba(20, 21, 24, 0.08);
}

/* Centered Airy Hero Showcase Frame */
.v2d-stage-frame {
  position: relative; z-index: 2;
  max-width: 960px; margin: 14px auto 0;
  border-radius: 28px; overflow: hidden;
  background: #f2f0ff;
  border: 1px solid rgba(255, 255, 255, 0.96);
  box-shadow: 0 32px 76px rgba(58, 48, 140, 0.10), 0 2px 6px rgba(20, 21, 24, 0.04);
}
.v2d-stage-img {
  display: block; width: 100%; height: auto;
  aspect-ratio: 1672 / 941; object-fit: cover;
}

/* Generous Centered Section Rhythm */
.v2d-sec { padding: 104px 0; }
.v2d-sec-head { text-align: center; max-width: 620px; margin: 0 auto 68px; }
.v2d-sec-head h2 { font-size: clamp(28px, 3.5vw, 42px); font-weight: 720; letter-spacing: -0.025em; line-height: 1.24; color: var(--ink); }
.v2d-sec-head p { margin-top: 16px; font-size: 16px; color: var(--ink2); line-height: 1.72; }

/* 4 Ultra-Clean Alternating Split Feature Rows */
.v2d-feat-stack { display: flex; flex-direction: column; gap: 108px; max-width: 1040px; margin: 0 auto; }
.v2d-feat-row { display: grid; grid-template-columns: minmax(0, 0.84fr) minmax(0, 1.16fr); gap: 60px; align-items: center; }
.v2d-feat-row.is-rev { grid-template-columns: minmax(0, 1.16fr) minmax(0, 0.84fr); }
.v2d-feat-row.is-rev .v2d-feat-copy { order: 2; }
.v2d-pill-tag {
  display: inline-flex; align-items: center; padding: 4px 14px; border-radius: 999px;
  background: linear-gradient(135deg, #776eff, #5b52f5); color: #fff;
  font-size: 12.5px; font-weight: 560; margin-bottom: 18px;
}
.v2d-feat-copy h3 { font-size: clamp(24px, 2.6vw, 32px); font-weight: 720; letter-spacing: -0.02em; line-height: 1.3; color: var(--ink); }
.v2d-feat-copy p { margin-top: 14px; font-size: 15.5px; color: var(--ink2); line-height: 1.76; }
.v2d-feat-panel {
  border-radius: 28px; padding: 36px; min-height: 330px;
  background:
    radial-gradient(ellipse 76% 70% at 18% 16%, rgba(154, 146, 255, 0.3), transparent 64%),
    radial-gradient(ellipse 68% 64% at 88% 88%, rgba(206, 200, 255, 0.28), transparent 62%),
    linear-gradient(155deg, #f3f1ff 0%, #faf9ff 54%, #f6f5fb 100%);
  border: 1px solid rgba(255, 255, 255, 0.96);
  box-shadow: 0 24px 56px rgba(58, 48, 140, 0.065);
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px;
}
.v2d-glass-card {
  width: 100%; max-width: 410px; border-radius: 18px; padding: 18px 22px;
  background: rgba(255, 255, 255, 0.96); border: 1px solid rgba(20, 21, 24, 0.05);
  box-shadow: 0 14px 34px rgba(24, 44, 84, 0.07);
}
.v2d-glass-card.is-dark {
  background: #141722; color: #e6ebf5; border-color: rgba(255, 255, 255, 0.07);
  box-shadow: 0 22px 46px rgba(12, 16, 32, 0.22);
}
.v2d-gc-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 0; border-bottom: 1px solid rgba(20, 21, 24, 0.055); font-size: 13.5px; }
.v2d-gc-row:last-child { border-bottom: 0; padding-bottom: 2px; }
.v2d-gc-row:first-child { padding-top: 2px; }
.v2d-kbd {
  display: inline-flex; align-items: center; padding: 3px 9px; border-radius: 7px;
  background: #f3f5f9; border: 1px solid rgba(20, 21, 24, 0.07);
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 12px; font-weight: 560; color: var(--ink);
}
.v2d-float-pill {
  display: inline-flex; align-items: center; gap: 7px;
  padding: 7px 16px; border-radius: 999px; background: #141518; color: #fff;
  font-size: 12.5px; font-weight: 540; box-shadow: 0 12px 26px rgba(20, 21, 24, 0.18);
}

/* Full-Bleed Indigo-Lavender 3D-Perspective 5-Card Scenarios Carousel */
.v2d-carousel-band {
  padding: 104px 0 96px; overflow: hidden;
  background: linear-gradient(170deg, #7c74ff 0%, #aca6ff 38%, #e2dfff 72%, #faf9f6 100%);
}
.v2d-carousel-band .v2d-sec-head h2 { color: #fff; text-shadow: 0 2px 18px rgba(56, 44, 152, 0.16); }
.v2d-carousel-band .v2d-sec-head p { color: rgba(255, 255, 255, 0.9); }
.v2d-carousel-stage {
  position: relative; max-width: 1180px; margin: 0 auto; height: 430px;
  display: flex; align-items: center; justify-content: center;
}
.v2d-slide {
  position: absolute; width: min(676px, calc(100% - 40px)); height: 404px;
  border-radius: 24px; background: #fff; overflow: hidden;
  box-shadow: 0 28px 66px rgba(24, 68, 130, 0.14);
  display: grid; grid-template-columns: 1fr 1fr;
  transition: transform 0.54s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease;
  cursor: pointer; user-select: none;
}
.v2d-slide[data-pos="center"] { transform: translate3d(0, 0, 0) scale(1); opacity: 1; z-index: 4; cursor: default; }
.v2d-slide[data-pos="left"] { transform: translate3d(-56%, 0, 0) scale(0.82); opacity: 0.7; z-index: 2; }
.v2d-slide[data-pos="right"] { transform: translate3d(56%, 0, 0) scale(0.82); opacity: 0.7; z-index: 2; }
.v2d-slide[data-pos="hidden"] { transform: translate3d(0, 0, 0) scale(0.68); opacity: 0; z-index: 1; pointer-events: none; }
.v2d-slide-copy { padding: 38px 32px; display: flex; flex-direction: column; justify-content: space-between; }
.v2d-slide-copy h3 { font-size: 21px; font-weight: 700; color: var(--ink); margin-bottom: 12px; letter-spacing: -0.015em; }
.v2d-slide-copy p { font-size: 14.5px; color: var(--ink2); line-height: 1.76; }
.v2d-morandi-tag {
  display: inline-flex; align-self: flex-start; padding: 6px 16px; border-radius: 999px;
  color: #fff; font-size: 13px; font-weight: 560;
}
.v2d-slide-art {
  margin: 12px 12px 12px 0; border-radius: 18px; padding: 18px;
  display: flex; flex-direction: column; justify-content: space-between;
  position: relative; overflow: hidden;
}
.v2d-slide-photo {
  position: absolute; inset: 0; width: 100%; height: 100%;
  object-fit: cover; object-position: center; z-index: 0;
  transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}
.v2d-slide[data-pos="center"]:hover .v2d-slide-photo { transform: scale(1.03); }
.v2d-slide-art::after {
  content: ""; position: absolute; inset: 0; z-index: 1; pointer-events: none;
  background: linear-gradient(180deg, rgba(16, 18, 28, 0.10) 0%, transparent 28%, transparent 56%, rgba(16, 18, 28, 0.26) 100%);
}
.v2d-slide-badge {
  position: relative; z-index: 2;
  align-self: flex-start; padding: 5px 12px; border-radius: 999px;
  background: rgba(255, 255, 255, 0.84); backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  color: var(--ink); font-size: 11.5px; font-weight: 600;
  box-shadow: 0 4px 14px rgba(16, 18, 28, 0.08);
}
.v2d-slide-ui {
  position: relative; z-index: 2;
  border-radius: 14px; padding: 13px 15px;
  background: rgba(255, 255, 255, 0.88); backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.92);
  box-shadow: 0 12px 28px rgba(16, 24, 48, 0.14);
  color: var(--ink);
}
.v2d-slide-ui strong { display: block; font-size: 14px; font-weight: 660; }
.v2d-slide-ui span { display: block; margin-top: 4px; font-size: 12px; color: var(--ink2); }
.v2d-carousel-dots { display: flex; align-items: center; justify-content: center; gap: 10px; margin-top: 28px; }
.v2d-cdot {
  width: 11px; height: 11px; border-radius: 999px; border: 0; padding: 0;
  background: rgba(20, 21, 24, 0.14); cursor: pointer; position: relative; overflow: hidden;
  transition: width 0.28s ease;
}
.v2d-cdot.active { width: 38px; background: rgba(20, 21, 24, 0.12); }
.v2d-cdot-bar { position: absolute; inset: 0 auto 0 0; width: 0%; border-radius: 999px; background: var(--brand); }
.v2d-cdot.active .v2d-cdot-bar { animation: v2dProgress 5s linear forwards; }
@keyframes v2dProgress { from { width: 0%; } to { width: 100%; } }

/* Floating 2-Row Squircle Ecosystem Gallery */
.v2d-eco-wrap {
  position: relative; max-width: 900px; margin: 0 auto; padding: 14px 0;
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 10%, #000 90%, transparent 100%);
  mask-image: linear-gradient(90deg, transparent 0%, #000 10%, #000 90%, transparent 100%);
}
.v2d-eco-row { display: flex; align-items: center; justify-content: center; gap: 22px; flex-wrap: wrap; }
.v2d-eco-row + .v2d-eco-row { margin-top: 20px; }
.v2d-squircle { display: inline-flex; flex-direction: column; align-items: center; gap: 9px; color: var(--ink2); transition: transform 0.2s ease; }
.v2d-squircle:hover { transform: translateY(-4px); text-decoration: none; color: var(--ink); }
.v2d-squircle-box {
  width: 76px; height: 76px; border-radius: 22px; background: #fff;
  border: 1px solid rgba(20, 21, 24, 0.045);
  box-shadow: 0 12px 30px rgba(24, 34, 68, 0.07);
  display: inline-flex; align-items: center; justify-content: center; font-size: 36px;
}
.v2d-squircle-box img { width: 38px; height: 38px; object-fit: contain; border-radius: 9px; }
.v2d-squircle span { font-size: 12.5px; font-weight: 540; }

/* Ultra-Clean Download CTA + Calm 3-Step Install Band */
.v2d-dl-band { padding: 84px 0 64px; text-align: center; }
.v2d-dl-cta-row { display: flex; align-items: center; justify-content: center; gap: 18px; flex-wrap: wrap; margin-top: 32px; }
.v2d-dl-meta-bar {
  margin-top: 22px; display: flex; align-items: center; justify-content: center; gap: 18px; flex-wrap: wrap;
  font-size: 13px; color: var(--ink3);
}
.v2d-dl-meta-bar a { color: var(--ink3); }
.v2d-dl-meta-bar a:hover { color: var(--ink); text-decoration: none; }
.v2d-install-clean { max-width: 960px; margin: 56px auto 0; text-align: left; }
.v2d-install-bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 24px; }
.v2d-install-bar h3 { font-size: 18px; font-weight: 680; color: var(--ink); }
.v2d-steps-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 28px; min-height: 148px; }
.v2d-step-item { padding: 4px 0; }
.v2d-step-num { font-size: 13px; font-weight: 700; color: var(--brand); letter-spacing: 0.04em; margin-bottom: 8px; }
.v2d-step-item h4 { font-size: 16px; font-weight: 660; color: var(--ink); margin-bottom: 8px; }
.v2d-step-item p { font-size: 14px; color: var(--ink2); line-height: 1.7; }
.v2d-notes-drawer { max-width: 720px; margin: 22px auto 0; text-align: left; }
.v2d-notes-drawer summary { font-size: 13px; color: var(--ink3); cursor: pointer; text-align: center; list-style: none; }
.v2d-notes-drawer summary:hover { color: var(--ink); }
.v2d-notes-pre { margin-top: 12px; padding: 16px 18px; border-radius: 16px; background: #141622; color: #e2e8f0; font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 12.5px; line-height: 1.65; white-space: pre-wrap; word-break: break-word; overflow-x: auto; }
.v2d-trust-foot { margin-top: 28px; padding-top: 18px; border-top: 1px solid var(--line); font-size: 12.8px; color: var(--ink3); line-height: 1.65; }

/* Standard Subpages (Marketplace, Detail, AI Guide, Docs, Blog) */
.sec { padding: 44px 0; }
.sec-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; margin-bottom: 24px; flex-wrap: wrap; }
.sec-head h1, .sec-head h2 { font-size: 28px; font-weight: 740; letter-spacing: -0.025em; }
.sec-head p { color: var(--ink2); font-size: 14.5px; margin-top: 4px; }
.card {
  background: var(--card); border: 1px solid var(--line);
  box-shadow: 0 10px 30px rgba(20, 24, 38, 0.035);
  border-radius: var(--radius); padding: 22px;
}
.plugin-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(305px, 1fr)); gap: 16px; align-content: start; min-height: 460px; }
.plugin-card { display: flex; flex-direction: column; gap: 11px; color: inherit; transition: transform 0.16s ease, box-shadow 0.18s ease, border-color 0.16s ease; }
.plugin-card:hover { text-decoration: none; transform: translateY(-2px); box-shadow: 0 18px 38px rgba(42, 36, 110, 0.08); border-color: rgba(91, 82, 245, 0.28); }
.pc-head { display: flex; align-items: center; gap: 12px; }
.p-icon { flex: none; border: 1px solid var(--line); display: inline-flex; align-items: center; justify-content: center; overflow: hidden; background: #fff; font-weight: 700; color: var(--brand); line-height: 1; }
.p-icon img { object-fit: contain; display: block; }
.pc-meta { flex: 1; min-width: 0; }
.pc-title-row { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
.pc-title-row strong { font-size: 16px; font-weight: 700; color: var(--ink); }
.badge { font-size: 11px; font-weight: 580; padding: 2px 9px; border-radius: 999px; background: rgba(20, 21, 24, 0.055); color: var(--ink2); }
.badge-brand { background: var(--brand-soft); color: var(--brand); }
.badge-green { background: var(--green-soft); color: var(--green); }
.pc-sub { font-size: 12px; color: var(--ink3); margin-top: 2px; }
.pc-desc { font-size: 13.8px; color: var(--ink2); line-height: 1.58; }
.pc-more { margin-top: auto; font-size: 12.5px; font-weight: 600; color: var(--brand); }
.chips { display: flex; gap: 6px; flex-wrap: wrap; }
.chip { font-size: 12px; padding: 3px 10px; border-radius: 999px; background: rgba(20, 21, 24, 0.05); color: var(--ink2); }

.market-bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin: 14px 0 18px; }
.cat-bar { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
.cat-btn { height: 34px; padding: 0 15px; border-radius: 999px; border: 1px solid var(--line); background: #fff; color: var(--ink2); font-size: 13px; font-weight: 540; cursor: pointer; transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease; }
.cat-btn.active { background: #141518; border-color: #141518; color: #fff; }
.search-input { width: 260px; max-width: 100%; height: 36px; padding: 0 14px; border-radius: 999px; border: 1px solid var(--line); background: #fff; font-size: 13.5px; color: var(--ink); outline: none; }
.search-input:focus { border-color: var(--brand); box-shadow: 0 0 0 3px var(--brand-soft); }

/* Flagship Build Plugins Page (/create/) */
.bp-hero { text-align: center; max-width: 720px; margin: 0 auto 44px; padding-top: 18px; }
.bp-kicker {
  display: inline-flex; align-items: center; gap: 7px; padding: 5px 14px; border-radius: 999px;
  background: rgba(91, 82, 245, 0.09); color: var(--brand); font-size: 12.5px; font-weight: 600;
  margin-bottom: 18px;
}
.bp-hero h1 { font-size: clamp(32px, 4vw, 46px); font-weight: 740; letter-spacing: -0.03em; line-height: 1.2; color: var(--ink); }
.bp-hero h1 em { font-style: normal; color: var(--brand); }
.bp-hero p { margin-top: 16px; font-size: 16.5px; color: var(--ink2); line-height: 1.72; }

.bp-studio-wrap {
  max-width: 920px; margin: 0 auto;
  border-radius: 28px; padding: 28px;
  background:
    radial-gradient(ellipse 72% 60% at 50% 0%, rgba(154, 146, 255, 0.22), transparent 68%),
    linear-gradient(180deg, rgba(244, 242, 255, 0.85) 0%, rgba(255, 255, 255, 0.96) 100%);
  border: 1px solid rgba(255, 255, 255, 0.98);
  box-shadow: 0 28px 66px rgba(58, 48, 140, 0.075), 0 1px 3px rgba(20, 21, 24, 0.03);
}
.bp-studio-bar { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; margin-bottom: 18px; }
.mode-tabs { display: inline-flex; gap: 4px; padding: 4px; border-radius: 999px; background: rgba(20, 21, 24, 0.055); flex-wrap: wrap; }
.mode-btn { border: 0; background: transparent; padding: 7px 16px; border-radius: 999px; font-size: 13px; font-weight: 540; color: var(--ink2); cursor: pointer; transition: background 0.16s ease, color 0.16s ease; }
.mode-btn.active { background: #fff; color: var(--ink); box-shadow: 0 2px 8px rgba(20, 21, 24, 0.07); }

.bp-app-bar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
.bp-app-label { font-size: 12.5px; color: var(--ink3); margin-right: 2px; }
.bp-app-chip {
  height: 30px; padding: 0 12px; border-radius: 999px; border: 1px solid rgba(20, 21, 24, 0.08);
  background: rgba(255, 255, 255, 0.86); color: var(--ink2); font-size: 12.5px; font-weight: 520; cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;
}
.bp-app-chip:hover, .bp-app-chip.active { border-color: rgba(91, 82, 245, 0.36); color: var(--brand); background: #fff; }
.bp-app-input {
  height: 30px; width: 150px; padding: 0 12px; border-radius: 999px;
  border: 1px solid rgba(20, 21, 24, 0.1); background: #fff; color: var(--ink);
  font-size: 12.5px; outline: none;
}
.bp-app-input:focus { border-color: var(--brand); box-shadow: 0 0 0 3px var(--brand-soft); }

.bp-prompt-sheet {
  border-radius: 20px; background: #141622; color: #e8ecf8;
  border: 1px solid rgba(255, 255, 255, 0.07);
  box-shadow: 0 18px 42px rgba(14, 18, 34, 0.18);
  overflow: hidden;
}
.bp-sheet-head {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  padding: 12px 18px; border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  font-size: 12px; color: rgba(226, 232, 255, 0.56);
}
.bp-dots { display: inline-flex; gap: 6px; }
.bp-dots i { width: 9px; height: 9px; border-radius: 50%; background: rgba(255, 255, 255, 0.16); display: block; }
.bp-prompt-body {
  padding: 20px 22px; min-height: 274px;
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: 13px; line-height: 1.72; white-space: pre-wrap; word-break: break-word;
}
.bp-studio-foot {
  margin-top: 16px; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
  font-size: 12.5px; color: var(--ink3);
}
.bp-spec-links { display: flex; gap: 16px; flex-wrap: wrap; }
.bp-spec-links a { color: var(--ink2); font-weight: 540; }
.bp-spec-links a:hover { color: var(--brand); text-decoration: none; }

.bp-two-col { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; max-width: 920px; margin: 56px auto 0; }
.bp-info-card { padding: 28px; display: flex; flex-direction: column; gap: 14px; }
.bp-info-card h3 { font-size: 18px; font-weight: 700; color: var(--ink); }
.bp-info-card p { font-size: 14px; color: var(--ink2); line-height: 1.68; }
.bp-path-row {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 11px 14px; border-radius: 14px; background: #f7f7fb; border: 1px solid rgba(20, 21, 24, 0.055);
}
.bp-path-row div { min-width: 0; }
.bp-path-os { font-size: 11.5px; font-weight: 640; color: var(--ink3); display: block; margin-bottom: 2px; }
.bp-path-code {
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 12px; color: var(--ink);
  word-break: break-all; display: block;
}
.bp-copy-mini {
  flex: none; height: 28px; padding: 0 11px; border-radius: 999px;
  border: 1px solid rgba(20, 21, 24, 0.1); background: #fff; color: var(--ink);
  font-size: 12px; font-weight: 560; cursor: pointer;
}
.bp-copy-mini:hover { border-color: var(--brand); color: var(--brand); }
.bp-contrib-list { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 12px; }
.bp-contrib-list li { font-size: 14px; color: var(--ink2); line-height: 1.68; padding-left: 22px; position: relative; }
.bp-contrib-list li::before { content: "→"; position: absolute; left: 0; color: var(--brand); font-weight: 700; }
.bp-spec-drawer { max-width: 920px; margin: 28px auto 0; }
.bp-spec-drawer summary {
  cursor: pointer; list-style: none; text-align: center; font-size: 13.5px; font-weight: 560;
  color: var(--ink3); padding: 10px;
}
.bp-spec-drawer summary:hover { color: var(--ink); }

.docs-layout { display: grid; grid-template-columns: 230px minmax(0, 1fr); gap: 24px; padding: 28px 0 56px; }
.docs-nav { position: sticky; top: 96px; align-self: start; display: flex; flex-direction: column; gap: 14px; }
.docs-group-title { font-size: 11.5px; font-weight: 700; color: var(--ink3); text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 6px; padding-left: 10px; }
.docs-nav a { display: block; padding: 7px 12px; border-radius: 10px; font-size: 13.5px; color: var(--ink2); font-weight: 540; }
.docs-nav a:hover { background: rgba(20, 21, 24, 0.045); color: var(--ink); text-decoration: none; }
.docs-nav a.active { background: var(--brand-soft); color: var(--brand); font-weight: 640; }
.prose { padding: 30px 34px; }
.prose h1 { font-size: 28px; font-weight: 760; letter-spacing: -0.02em; margin-bottom: 14px; }
.prose h2 { font-size: 19px; font-weight: 720; margin: 26px 0 10px; padding-bottom: 6px; border-bottom: 1px solid var(--line); }
.prose h3 { font-size: 16px; font-weight: 680; margin: 18px 0 8px; }
.prose p { margin: 10px 0; color: #2b2e3d; font-size: 15px; }
.prose ul, .prose ol { margin: 10px 0 14px; padding-left: 22px; color: #2b2e3d; font-size: 14.8px; }
.prose li { margin: 6px 0; }
.prose code { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 0.88em; padding: 2px 6px; border-radius: 6px; background: var(--brand-soft); color: var(--brand-deep); }
.prose pre.code-block { margin: 14px 0; padding: 16px 18px; border-radius: 14px; background: #141622; color: #e2e8f0; overflow-x: auto; font-size: 13px; line-height: 1.55; }
.prose pre.code-block code { background: transparent; color: inherit; padding: 0; }
.prose blockquote { margin: 14px 0; padding: 12px 16px; border-left: 3px solid var(--brand); background: var(--brand-soft); border-radius: 0 12px 12px 0; }
.prose blockquote p { margin: 0; color: var(--ink); font-size: 14px; }
.table-wrap { overflow-x: auto; margin: 14px 0; }
.prose table { width: 100%; border-collapse: collapse; font-size: 13.8px; }
.prose th, .prose td { text-align: left; padding: 9px 12px; border-bottom: 1px solid var(--line); }
.prose th { font-weight: 660; color: var(--ink); background: rgba(20, 21, 24, 0.025); }

.site-footer {
  margin-top: 32px; padding: 36px 24px 48px; text-align: center;
  font-size: 12.8px; color: var(--ink3); border-top: 1px solid rgba(20, 21, 24, 0.045);
}

/* Minimal Releases Timeline Page (/releases/) */
.rel-hero { max-width: 820px; margin: 0 auto 36px; padding-top: 20px; }
.rel-hero h1 { font-size: clamp(28px, 3.6vw, 38px); font-weight: 740; letter-spacing: -0.03em; line-height: 1.18; color: var(--ink); }
.rel-hero p { margin-top: 8px; font-size: 15px; color: var(--ink2); line-height: 1.6; }

.rel-timeline {
  position: relative; max-width: 820px; margin: 0 auto;
  display: flex; flex-direction: column; gap: 20px; padding-left: 26px;
}
.rel-timeline::before {
  content: ""; position: absolute; left: 7px; top: 20px; bottom: 20px; width: 1.5px;
  background: linear-gradient(180deg, rgba(91, 82, 245, 0.36), rgba(20, 21, 24, 0.07));
  border-radius: 999px;
}
.rel-item { position: relative; }
.rel-node {
  position: absolute; left: -24px; top: 29px; width: 11px; height: 11px; border-radius: 50%;
  background: #fff; border: 2.5px solid rgba(20, 21, 24, 0.22); z-index: 1;
}
.rel-item.is-latest .rel-node {
  border-color: var(--brand); background: var(--brand);
  box-shadow: 0 0 0 4px rgba(91, 82, 245, 0.14);
}
.rel-card { padding: 24px 28px; }
.rel-item.is-latest .rel-card {
  border-color: rgba(91, 82, 245, 0.2);
  box-shadow: 0 16px 40px rgba(58, 48, 140, 0.065), 0 1px 3px rgba(20, 21, 24, 0.025);
}
.rel-card-head {
  display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
  padding-bottom: 14px; border-bottom: 1px solid var(--line);
}
.rel-card-left { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.rel-tag {
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: 16.5px; font-weight: 740; color: var(--ink); letter-spacing: -0.02em;
}
.rel-name { font-size: 14.5px; font-weight: 560; color: var(--ink2); }
.rel-card-right { display: flex; align-items: center; gap: 12px; font-size: 13px; color: var(--ink3); }
.rel-card-right a { color: var(--ink3); font-weight: 540; }
.rel-card-right a:hover { color: var(--brand); text-decoration: none; }
.rel-body { padding: 14px 0 2px !important; }
.rel-body h2, .rel-body h3 { font-size: 15px; font-weight: 680; margin: 12px 0 6px; padding: 0; border: 0; color: var(--ink); }
.rel-body h4 { font-size: 13.8px; font-weight: 640; margin: 10px 0 5px; color: var(--ink); }
.rel-body p { font-size: 14px; margin: 6px 0; color: var(--ink2); }
.rel-body ul { margin: 6px 0 8px; padding-left: 18px; font-size: 14px; color: #2b2e3d; }
.rel-body li { margin: 5px 0; line-height: 1.65; }
.rel-assets {
  margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--line);
  display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
}
.rel-asset-btn {
  display: inline-flex; align-items: center; gap: 8px; height: 36px; padding: 0 16px;
  border-radius: 999px; border: 1px solid rgba(20, 21, 24, 0.1); background: #fff;
  color: var(--ink); font-size: 13px; font-weight: 560;
  transition: transform 0.15s ease, border-color 0.16s ease, box-shadow 0.16s ease;
}
.rel-asset-btn:hover { text-decoration: none; transform: translateY(-1px); border-color: rgba(91, 82, 245, 0.3); box-shadow: 0 8px 20px rgba(42, 36, 110, 0.06); }
.rel-asset-btn.is-primary { background: #141518; border-color: #141518; color: #fff; }
.rel-asset-btn.is-primary:hover { background: #262830; }
.rel-asset-size { font-size: 11.5px; opacity: 0.68; font-weight: 500; }
.rel-empty { text-align: center; padding: 48px 24px; color: var(--ink2); }
@media (max-width: 900px) {
  .rel-timeline { padding-left: 0; }
  .rel-timeline::before, .rel-node { display: none; }
  .rel-card { padding: 20px 18px; }
}
.footer-links { display: flex; justify-content: center; align-items: center; gap: 14px; flex-wrap: wrap; margin-bottom: 10px; }
.footer-links a { color: var(--ink3); }
.footer-links a:hover { color: var(--ink); text-decoration: none; }
.footer-sep { opacity: 0.4; }

@media (max-width: 900px) {
  .header-inner { padding: 0 18px; }
  .site-announce { padding: 0 36px 0 14px; }
  .announce-pill { display: none; }
  .announce-inner { gap: 8px; font-size: 12px; }
  .v2d-particles { opacity: 0.3; right: -200px; }
  .v2d-stage-grid, .v2d-feat-row, .v2d-feat-row.is-rev, .v2d-steps-3, .bp-two-col, .docs-layout { grid-template-columns: 1fr; }
  .v2d-feat-row.is-rev .v2d-feat-copy { order: 0; }
  .v2d-slide { grid-template-columns: 1fr; height: auto; min-height: 360px; }
  .v2d-slide-art { margin: 0 14px 14px; min-height: 150px; }
  .v2d-slide[data-pos="left"], .v2d-slide[data-pos="right"] { opacity: 0; pointer-events: none; }
  .docs-nav { position: static; }
  .prose { padding: 22px 18px; }
  .search-input { width: 100%; }
}
`

function pageShell({ lang, title, description, activeNav, routeSuffix, bodyHtml, extraScript = '', isHome = false }) {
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
  const pageTitle = isHome
    ? (lang === 'en' ? `v2d — ${title}` : `声控台 · v2d — ${title}`)
    : `${title} — ${lang === 'en' ? 'v2d' : '声控台 · v2d'}`

  return `<!doctype html>
<html lang="${t.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="zh-CN" href="${SITE_ORIGIN}/zh${routeSuffix}">
<link rel="alternate" hreflang="en" href="${SITE_ORIGIN}/en${routeSuffix}">
<link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}/en${routeSuffix}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/logo.png">
<script defer src="https://data.illli.cc/script.js" data-website-id="f7f8ec48-8e62-4f21-8e9c-b6f3158f082a"></script>
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(pageTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${SITE_ORIGIN}/assets/logo.png">
<style>${STYLES}</style>
</head>
<body>
<script>;(()=>{try{if(sessionStorage.getItem('v2d-announce-closed')==='1')document.documentElement.classList.add('no-announce')}catch{}})()</script>
<div class="site-announce" id="site-announce" role="region" aria-label="${lang === 'en' ? 'Announcement' : '网站公告'}">
  <div class="announce-inner">
    <span class="announce-pill"><span class="announce-dot" aria-hidden="true"></span>${lang === 'en' ? 'Community' : '官方社群'}</span>
    <span class="announce-text">${lang === 'en' ? 'Join the official v2d Community (WeChat & QQ) for tips, feedback & custom plugins' : '声控台 v2d 官方微信 / QQ 交流群已开放 · 反馈建议、玩法交流与插件定制'}</span>
    <button type="button" class="announce-cta" data-open-qq-qr>${lang === 'en' ? 'Join Community ›' : '加入交流群 ›'}</button>
  </div>
  <button type="button" class="announce-close" id="announce-close" aria-label="${lang === 'en' ? 'Dismiss announcement' : '关闭公告'}">&times;</button>
</div>
<header class="site-header" id="site-header">
  <div class="header-inner">
    <a class="brand" href="${prefix}/">
      <img src="/assets/logo.png" alt="${esc(t.brand)}">
      <span>${lang === 'en' ? 'v2d' : '声控台 · v2d'}</span>
    </a>
    <nav class="nav" aria-label="Main Navigation">
      ${navItems.map((n) => `<a href="${n.href}"${activeNav === n.key ? ' class="active"' : ''}>${n.label}</a>`).join('')}
      <a class="lang-link" href="${switchHref}" data-set-lang="${t.otherLang}">${t.switchLabel}</a>
      <a class="nav-gh-link" href="https://github.com/${SITE_REPO}" target="_blank" rel="noopener" aria-label="GitHub" title="GitHub">${ICO_GITHUB}</a>
      <a class="nav-dl-btn" id="nav-dl-btn" href="${prefix}/#download">${lang === 'en' ? 'Download' : '下载客户端'}</a>
    </nav>
  </div>
</header>
<script>;(()=>{const u=(navigator.userAgent||'')+' '+(navigator.platform||''),b=document.getElementById('nav-dl-btn');if(!b)return;const e='${lang}'==='en';if(/mac/i.test(u)&&!/iphone|ipad/i.test(u))b.textContent=e?'Download macOS':'下载 macOS 版';else if(/win/i.test(u))b.textContent=e?'Download Windows':'下载 Windows 版'})()</script>
<main class="${isHome ? '' : 'subpage-shell'}">${bodyHtml}</main>
<footer class="site-footer">
  <div class="footer-links">
    <a href="${prefix}/releases/">${esc(t.footerReleases)}</a>
    <span class="footer-sep">｜</span>
    <a href="/registry.json" target="_blank">registry.json</a>
    <span class="footer-sep">｜</span>
    <a href="/llms.txt" target="_blank">${esc(t.footerLlms)}</a>
    <span class="footer-sep">｜</span>
    <a href="/plugin-spec.md" target="_blank">${esc(t.footerSpec)}</a>
    <span class="footer-sep">｜</span>
    <a href="https://github.com/${SITE_REPO}" target="_blank" rel="noopener">${esc(t.footerRepo)}</a>
    <span class="footer-sep">｜</span>
    <a href="#community" data-open-qq-qr>${lang === 'en' ? 'Community' : '加入交流群'}</a>
  </div>
  <div>© ${new Date().getFullYear()} ${esc(t.footerRights)}</div>
</footer>
<div class="v2d-qr-modal" id="v2d-qq-modal" role="dialog" aria-modal="true" aria-labelledby="v2d-qq-title" hidden>
  <div class="v2d-qr-card">
    <button type="button" class="v2d-qr-close" id="v2d-qq-close" aria-label="${lang === 'en' ? 'Close' : '关闭'}">&times;</button>
    <div class="v2d-qr-tabs" role="tablist">
      <button type="button" class="v2d-qr-tab active" data-comm-tab="wechat">${lang === 'en' ? 'WeChat Group' : '微信群'}</button>
      <button type="button" class="v2d-qr-tab" data-comm-tab="qq">${lang === 'en' ? 'QQ Group' : 'QQ 群'}</button>
    </div>
    <div id="v2d-comm-wechat">
      <div class="v2d-qr-img-wrap">
        <img src="/assets/wechat-group-qr.webp" alt="${lang === 'en' ? 'v2d Official WeChat Group QR Code' : '声控台官方微信交流群二维码'}" width="286" height="283" decoding="async">
      </div>
      <h3 id="v2d-qq-title">${lang === 'en' ? 'v2d Official WeChat Group' : '声控台 · 官方微信交流群'}</h3>
      <p>${lang === 'en' ? 'Scan with WeChat to join — tips, feedback, early updates & custom plugins.' : '微信扫一扫加入 · 交流玩法、反馈建议与插件定制'}</p>
    </div>
    <div id="v2d-comm-qq" hidden>
      <div class="v2d-qr-img-wrap">
        <img src="/assets/qq-group-qr.webp" alt="${lang === 'en' ? 'v2d Official QQ Group QR Code' : '声控台官方 QQ 交流群二维码'}" width="255" height="235" decoding="async">
      </div>
      <h3>${lang === 'en' ? 'v2d Official QQ Group' : '声控台 · 官方 QQ 交流群'}</h3>
      <p>${lang === 'en' ? 'Scan with QQ to join — tips, feedback, early updates & custom plugins.' : '手机 QQ 扫一扫加入 · 交流玩法、反馈建议与插件定制'}</p>
    </div>
  </div>
</div>
<script>
;(() => {
  const hdr = document.getElementById('site-header')
  if (hdr) {
    const syncHeader = () => hdr.classList.toggle('is-scrolled', window.scrollY > 12)
    syncHeader()
    window.addEventListener('scroll', syncHeader, { passive: true })
  }
  const closeAnn = document.getElementById('announce-close')
  if (closeAnn) {
    closeAnn.addEventListener('click', () => {
      document.documentElement.classList.add('no-announce')
      try { sessionStorage.setItem('v2d-announce-closed', '1') } catch {}
    })
  }
  const qqModal = document.getElementById('v2d-qq-modal')
  const qqClose = document.getElementById('v2d-qq-close')
  if (qqModal) {
    const openQq = (e) => {
      if (e) e.preventDefault()
      qqModal.hidden = false
      requestAnimationFrame(() => qqModal.classList.add('is-open'))
    }
    const closeQq = () => {
      qqModal.classList.remove('is-open')
      setTimeout(() => { if (!qqModal.classList.contains('is-open')) qqModal.hidden = true }, 220)
    }
    document.querySelectorAll('[data-open-qq-qr]').forEach((el) => el.addEventListener('click', openQq))
    if (qqClose) qqClose.addEventListener('click', closeQq)
    qqModal.addEventListener('click', (e) => { if (e.target === qqModal) closeQq() })
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !qqModal.hidden) closeQq() })
    const commTabs = qqModal.querySelectorAll('[data-comm-tab]')
    const paneWx = document.getElementById('v2d-comm-wechat')
    const paneQq = document.getElementById('v2d-comm-qq')
    commTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-comm-tab')
        commTabs.forEach((b) => b.classList.toggle('active', b === btn))
        if (paneWx) paneWx.hidden = target !== 'wechat'
        if (paneQq) paneQq.hidden = target !== 'qq'
      })
    })
  }
})()
document.querySelectorAll('[data-set-lang]').forEach((a) => {
  a.addEventListener('click', () => {
    try { localStorage.setItem('v2d-lang', a.getAttribute('data-set-lang') || '') } catch {}
  })
})
;(() => {
  const ua = (navigator.userAgent || '') + ' ' + (navigator.platform || '')
  const navBtn = document.getElementById('nav-dl-btn')
  if (!navBtn) return
  const isEn = '${lang}' === 'en'
  if (/mac/i.test(ua) && !/iphone|ipad/i.test(ua)) {
    navBtn.textContent = isEn ? 'Download macOS' : '下载 macOS 版'
  } else if (/win/i.test(ua)) {
    navBtn.textContent = isEn ? 'Download Windows' : '下载 Windows 版'
  }
})()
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
<title>${esc(pageTitle)}</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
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
<style>body{font-family:-apple-system,sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;background:#faf9f6;color:#141518}.box{text-align:center}a{color:#2b8aef;font-weight:600;margin:0 12px;text-decoration:none}</style>
</head>
<body>
<div class="box"><p><a href="/zh${targetSuffix}">简体中文</a> · <a href="/en${targetSuffix}">English</a></p></div>
</body>
</html>`
  writePage(relPath, html)
}

function buildRoundedFavicon() {
  const logoPath = path.join(PUBLIC_DIR, 'assets', 'logo.png')
  if (!fs.existsSync(logoPath)) return
  const b64 = fs.readFileSync(logoPath).toString('base64')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <defs>
    <clipPath id="r"><rect x="0" y="0" width="64" height="64" rx="16" ry="16"/></clipPath>
  </defs>
  <image href="data:image/png;base64,${b64}" width="64" height="64" clip-path="url(#r)" preserveAspectRatio="xMidYMid slice"/>
</svg>\n`
  fs.writeFileSync(path.join(DIST_DIR, 'favicon.svg'), svg, 'utf8')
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
  - \`windowPatterns\`: string[] (lowercase substrings matched against Windows & macOS desktop windows / app names)
  - \`startAppPatterns\`: string[] (matches Windows StartApps and macOS \`/Applications/*.app\` names)
  - \`exePaths\`: string[] (include BOTH Windows paths like \`$LOCALAPPDATA/...\` AND macOS paths like \`/Applications/<App>.app\`)
  - \`cliNames\`: string[]
  - \`sessionDirs\`: string[]
  - \`alwaysShowRunning\`: boolean (set \`true\` for hotkey-driven or CLI apps)
- \`hook\`: \`{ "schema": "none" | "nested" | "cursor", "configPaths": [], "events": [] }\`
- \`actions\`: array of mobile deck buttons (100% cross-platform on Windows & macOS):
  - \`id\`, \`label\`, \`hint?\`, \`hintMac?\` (optional macOS display hint; \`Mod +\` auto-renders as \`Ctrl +\` on Windows and \`⌘ +\` on macOS), \`icon?\` (\`window\`|\`voice\`|\`mic\`|\`check\`|\`stop\`|\`spark\`|\`send\`|\`refresh\`|\`left\`|\`right\`|\`translate\`|\`pen\`|\`command\`), \`kind\` (\`primary\`|\`secondary\`|\`danger\`), \`when\` (\`always\`|\`stopped\`|\`running\`|\`waiting_approval\`|\`running_or_wait\`|\`voice_active\`|\`running_no_voice\`), \`ui?\` (\`"compose"\`), \`autoMic?\` (boolean)
  - \`exec\`:
    - \`{ "type": "focus" }\`
    - \`{ "type": "hotkey", "chord": "Mod + Shift + R", "chordMac?": "Option + Cmd + P" }\` (\`Mod\` automatically resolves to \`Ctrl\` on Windows and \`Cmd\` on macOS!)
    - \`{ "type": "send_text", "text": "继续" }\` (omit \`text\` when \`ui: "compose"\`)
    - \`{ "type": "uia", "target": "approve" | "stop" | "new_chat" | "voice" | "dictate" | "composer" }\` (Windows UIA & macOS Accessibility AXUIElement)
    - \`{ "type": "reset" }\`

## Built-in \`v2d\` CLI & Localhost Diagnostic API (Self-Healing Loop for AI Agents)
Install the zero-dependency \`v2d\` CLI in one click via **v2d Desktop → Settings → v2d CLI**, or call \`http://127.0.0.1:39472\` directly while v2d Desktop is running:

| CLI Command | Localhost Endpoint | Purpose |
| :--- | :--- | :--- |
| \`v2d status\` | \`GET /v1/status\` | Desktop version, OS/arch, plugins directory path |
| \`v2d doctor\` | \`GET /v1/doctor\` | Full health check of installed plugins, paths & live status |
| \`v2d windows [query]\` | \`GET /v1/windows?q=...\` | List real visible desktop windows seen by v2d's native engine |
| \`v2d apps [query]\` | \`GET /v1/apps?q=...\` | List installed Windows StartApps / macOS \`.app\` bundles |
| \`v2d plugins\` | \`GET /v1/plugins\` | Full JSON state of installed plugins |
| \`v2d validate <file>\` | \`POST /v1/plugins/validate\` | Validate \`plugin.json\` schema, \`when\`, \`uia.target\`, and \`chord\` / \`chordMac\` against the real Rust parser |
| \`v2d reload\` | \`POST /v1/plugins/reload\` | Hot-reload all plugins from disk & push updated cards to phone |
| \`v2d test <id> <action> [text]\` | \`POST /v1/plugins/:id/action\` | Live-execute a plugin action for immediate end-to-end verification |
| \`v2d toggle <id> on\\|off\` | \`POST /v1/plugins/:id/toggle\` | Enable or disable a plugin |

Recommended AI Agent workflow:
1. Run \`v2d windows <app>\` and \`v2d apps <app>\` to capture real window titles, process names, and AppIDs (never guess!).
2. Write \`plugin.json\` into the local plugins folder (returned by \`v2d status\`).
3. Run \`v2d validate <path/to/plugin.json>\` until \`ok: true\`.
4. Run \`v2d reload\` and verify with \`v2d test <id> focus\` (or another action).

## Contributing to the Official Marketplace
1. Fork https://github.com/${SITE_REPO}
2. Add \`plugins/<id>/plugin.json\` (and optional \`icon.svg\`)
3. Run \`npm run build\` (Node.js 18+, zero dependencies)
4. Open a Pull Request to \`main\`.
`

  const llmsTxt = `# v2d (声控台) — LAN Wireless Voice Deck & Open Plugin Marketplace

> Official website: ${SITE_ORIGIN}
> Public Releases & Plugin Repo: https://github.com/${SITE_REPO}

## For AI Agents Building or Repairing Plugins
- Complete Spec: ${SITE_ORIGIN}/plugin-spec.md
- Live Marketplace JSON: ${SITE_ORIGIN}/registry.json
- Localhost API (when v2d Desktop is running): http://127.0.0.1:39472
- Built-in CLI (1-click install in Desktop → Settings → v2d CLI):
  - \`v2d doctor\` — diagnose environment & plugin detection
  - \`v2d windows [query]\` / \`v2d apps [query]\` — inspect real live windows & installed AppIDs
  - \`v2d validate <plugin.json>\` — validate schema & hotkeys with the real Rust parser
  - \`v2d reload\` — hot-reload plugins from disk
  - \`v2d test <id> <action> [text]\` — live-test a plugin action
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

function buildLangSite(lang, registry, docs, blog, releases = []) {
  const t = I18N[lang]
  const prefix = `/${lang}`

  const stageCards = registry.plugins.slice(0, 4).map((p) => ({
    name: p.name,
    status: lang === 'en' ? 'Ready' : '运行中',
    actions: (p.manifest.actions || [])
      .filter((a) => a.when !== 'stopped' && a.when !== 'waiting_approval' && a.when !== 'voice_active')
      .slice(0, 4)
      .map((a) => ({ label: a.label, hint: a.hint || (lang === 'en' ? 'One tap' : '一键触发'), kind: a.kind || 'secondary' })),
  }))

  // 1. Home — Warm-Ivory + Atmospheric Sky-Cloud Product Landing
  const isEn = lang === 'en'
  const heroPrefix = isEn ? 'Zero cables,\u00A0' : '不必连线，'
  const heroWords = isEn
    ? ['speak to control', 'speak to code', 'speak to write', 'speak to present']
    : ['开口就声控', '开口就编程', '开口就发稿', '开口就演示']

  const scenarios = isEn
    ? [
        { tag: 'AI Coding', color: '#8391A1', bg: 'linear-gradient(155deg,#e2efff 0%,#eff6ff 55%,#eef2ff 100%)', badge: 'Claude Code · Hook Sync', cardTitle: 'Waiting for Approval', cardSub: 'cargo test --workspace · Tap Allow on phone', title: 'Approve AI Agents from Anywhere', desc: 'Cursor, Claude Code, and Codex pause for approvals while running tasks. Tap once on your phone to approve, reject, or dictate the next prompt.' },
        { tag: 'Low-Latency Mic', color: '#A58BA2', bg: 'linear-gradient(155deg,#e5f3ff 0%,#f5f0ff 55%,#fff1f2 100%)', badge: '48 kHz PCM · Direct LAN', cardTitle: 'Whisper-Clear Voice Route', cardSub: 'Phone Mic → VB-Cable / V2DMicrophone', title: 'Speak Quietly, Captured Clearly', desc: 'Direct 48 kHz PCM audio travels strictly over your local Wi-Fi into your computer virtual microphone — zero cloud relays, ultra-low latency.' },
        { tag: 'Live & Studio', color: '#8C9776', bg: 'linear-gradient(155deg,#e8f5ee 0%,#eff8ff 60%,#f5f7fb 100%)', badge: 'OBS Studio · Dual-OS', cardTitle: 'Recording Active · 00:18:42', cardSub: 'Mod + Shift + R · Mute / Stream Ready', title: 'One-Tap OBS & Media Control', desc: 'Start recording, toggle streaming, mute audio, or skip tracks straight from your phone without ever switching away from your main screen.' },
        { tag: 'Wireless Slides', color: '#6E9BC7', bg: 'linear-gradient(155deg,#e3f1ff 0%,#f0f7ff 55%,#fff7ed 100%)', badge: 'PowerPoint · WPS · Keynote', cardTitle: 'Slide 08 / 24 · Presenting', cardSub: 'Auto F5 (Win) / ⌥⌘P (macOS)', title: 'Walk Around While Presenting', desc: 'One slide deck card works natively across PowerPoint, WPS, and macOS Keynote with automatic OS key mapping.' },
        { tag: 'AI Built Plugins', color: '#A38B7D', bg: 'linear-gradient(155deg,#f5efe9 0%,#eef5ff 60%,#f5f7fb 100%)', badge: 'schemaVersion: 2 · llms.txt', cardTitle: 'plugin.json Generated', cardSub: 'Saved directly to local v2d plugins folder', title: 'Add Any Desktop App in Seconds', desc: 'Paste our handbook to Cursor, Claude Code, or Codex — your AI writes a dual-OS plugin directly into v2d’s local plugins folder.' },
      ]
    : [
        { tag: 'AI 编程审批', color: '#8391A1', bg: 'linear-gradient(155deg,#e2efff 0%,#eff6ff 55%,#eef2ff 100%)', badge: 'Claude Code · Hook 实时同步', cardTitle: '等待命令审批', cardSub: 'cargo test --workspace · 手机轻点一键放行', title: '离开工位也能随时放行 Agent', desc: 'Cursor、Claude Code、WorkBuddy 跑测试卡在审批时，手机端实时弹出卡片，轻点即可放行、中断或继续口述需求。' },
        { tag: '局域网无线麦', color: '#A58BA2', bg: 'linear-gradient(155deg,#e5f3ff 0%,#f5f0ff 55%,#fff1f2 100%)', badge: '48 kHz PCM · 局域网直连', cardTitle: '高清低延迟语音通道', cardSub: '手机麦 → VB-Cable / V2DMicrophone', title: '轻声说话，48 kHz 清晰直达', desc: '手机收音经本地 Wi-Fi 直连进入电脑虚拟麦克风，不经云端中转，低延迟且隐私可控。' },
        { tag: '录课与直播', color: '#8C9776', bg: 'linear-gradient(155deg,#e8f5ee 0%,#eff8ff 60%,#f5f7fb 100%)', badge: 'OBS Studio · 双端适配', cardTitle: '录制进行中 · 00:18:42', cardSub: 'Mod + Shift + R · 推流与静音随时切换', title: '不切窗口，隔空掌控 OBS', desc: '录制、推流、静音切换全部收进手机上的精致按键，全屏演示或录屏时再也不用频繁切窗口找按钮。' },
        { tag: '无线演示翻页', color: '#6E9BC7', bg: 'linear-gradient(155deg,#e3f1ff 0%,#f0f7ff 55%,#fff7ed 100%)', badge: 'PowerPoint · WPS · Keynote', cardTitle: '第 08 / 24 页 · 放映中', cardSub: '自动映射 F5 (Win) / ⌥⌘P (macOS)', title: '告别翻页笔，手机就是演讲中控', desc: '一套卡片同时兼容 PowerPoint、WPS 与 macOS Keynote，自动适配系统快捷键，走动演讲从容翻页。' },
        { tag: 'AI 原生插件', color: '#A38B7D', bg: 'linear-gradient(155deg,#f5efe9 0%,#eef5ff 60%,#f5f7fb 100%)', badge: 'schemaVersion: 2 · llms.txt', cardTitle: '已生成 plugin.json', cardSub: '直接写入本机声控台插件目录，点击扫描即用', title: '想要什么软件，让 AI 现场写', desc: '把官网说明书发给任意 AI Agent，直接往你电脑的插件目录生成双端兼容的 plugin.json，点一下刷新立刻上线。' },
      ]

  const topEco = registry.plugins.slice(0, 4)
  const botEco = registry.plugins.slice(4)

  const homeBody = `
<section class="v2d-hero-band">
  <canvas class="v2d-particles" id="hero-particles" aria-hidden="true"></canvas>
  <div class="v2d-hero-inner">
    <div class="v2d-hero-copy">
      <h1 class="v2d-hero-h1">
        <span>${heroPrefix}</span>
        <span class="v2d-hl-slot" id="v2d-hl-slot" aria-live="polite">
          <span class="v2d-hl-word">${esc(heroWords[0])}</span>
        </span>
      </h1>
      <p class="v2d-hero-sub">${isEn
        ? 'Turn your phone into a 48 kHz local Wi-Fi microphone and swipeable desktop control deck — native on Windows & macOS.'
        : '把手机变成电脑的局域网低延迟无线麦克风与可滑动桌面控制中枢，Windows 与 macOS 双端原生支持。'}</p>
      <div class="v2d-cta-row">
        <div class="btn-glow-wrap">
          <span class="btn-glow-bg" aria-hidden="true"></span>
          <a class="btn btn-primary btn-lg" href="#download" id="hero-dl-primary">${ICO_WIN}<span>${isEn ? 'Download for Windows' : '下载 Windows 版'}</span></a>
        </div>
        <div class="btn-glow-wrap">
          <span class="btn-glow-bg" aria-hidden="true"></span>
          <a class="btn btn-lg" href="#download" id="hero-dl-secondary">${ICO_APPLE}<span>${isEn ? 'Download for macOS' : '下载 macOS 版'}</span></a>
        </div>
      </div>
      <div class="v2d-platform-links">
        <button type="button" class="v2d-mp-trigger" data-open-mp-qr><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.5 14.5a3.5 3.5 0 1 1-3.5-3.5h1.5v4.5a3.5 3.5 0 1 0 3.5-3.5H15a3.5 3.5 0 1 0-3.5-3.5"/></svg><span>${isEn ? 'WeChat Mini Program ›' : '小程序端 ›'}</span></button>
        <a href="${prefix}/plugins/">${isEn ? `Plugin Marketplace (${registry.plugins.length}) ›` : `插件广场 (${registry.plugins.length}) ›`}</a>
        <a href="${prefix}/releases/">${isEn ? 'Release Notes ›' : '版本记录 ›'}</a>
      </div>
    </div>

    <div class="v2d-stage-frame">
      <img class="v2d-stage-img" src="/assets/hero-showcase.webp" alt="${isEn ? 'v2d Desktop and WeChat Mini Program wireless microphone and control deck' : '声控台 v2d 桌面端与微信小程序无线麦克风及控制中枢'}" width="1672" height="941" decoding="async" fetchpriority="high">
    </div>
  </div>
</section>

<section class="v2d-sec">
  <div class="wrap">
    <div class="v2d-sec-head">
      <h2>${isEn ? 'Hear Clearly, Control Effortlessly' : '听得清，更能替你控'}</h2>
      <p>${isEn
        ? 'Ultra-low-latency local wireless audio paired with a zero-hardcode cross-platform control engine built for Windows and macOS.'
        : '局域网超低延迟无线麦结合零硬编码双端插件引擎，把日常高频操作收进手机指尖。'}</p>
    </div>

    <div class="v2d-feat-stack">
      <div class="v2d-feat-row">
        <div class="v2d-feat-copy">
          <span class="v2d-pill-tag">${isEn ? 'LAN Wireless Mic' : '无线麦克风'}</span>
          <h3>${isEn ? '48 kHz Direct Wi-Fi Audio' : '局域网直连，开口即达'}</h3>
          <p>${isEn
            ? 'Streams clean PCM voice straight into VB-Cable on Windows or our bundled V2DMicrophone driver on macOS — zero cloud relays, instant response.'
            : '48 kHz 音频经本地 Wi-Fi 直入 Windows 虚拟声卡或 macOS 内置 V2DMicrophone 驱动，不经云端中转，会议、听写与 AI 语音即插即用。'}</p>
        </div>
        <div class="v2d-feat-panel">
          <div class="v2d-glass-card">
            <div class="v2d-gc-row"><strong>${isEn ? 'Audio Route' : '声音路由'}</strong><span class="badge badge-green">${isEn ? 'Ready · 48 kHz' : '已就绪 · 48 kHz'}</span></div>
            <div class="v2d-gc-row"><span>Windows</span><span class="v2d-kbd">CABLE Input → Output</span></div>
            <div class="v2d-gc-row"><span>macOS</span><span class="v2d-kbd">V2DMicrophone HAL</span></div>
          </div>
          <div class="v2d-float-pill">${ICO_MIC}<span>${isEn ? 'LAN Encrypted · Zero Cloud Relay' : '局域网端到端加密 · 零云端录音'}</span></div>
        </div>
      </div>

      <div class="v2d-feat-row is-rev">
        <div class="v2d-feat-copy">
          <span class="v2d-pill-tag">${isEn ? 'Windows + macOS' : '双端一等公民'}</span>
          <h3>${isEn ? 'One Plugin, Native on Both OS' : '一套插件，Win / Mac 原生协同'}</h3>
          <p>${isEn
            ? 'Native Windows UIA and macOS Accessibility + CGEvent execution. Semantic Mod shortcuts automatically adapt to Ctrl on Windows and ⌘ on macOS.'
            : '底层同时打通 Windows UIA 与 macOS Accessibility / CGEvent 原生控制；语义快捷键 Mod 在 Windows 自动触发 Ctrl，在 Mac 自动触发 ⌘。'}</p>
        </div>
        <div class="v2d-feat-panel">
          <div class="v2d-glass-card">
            <div class="v2d-gc-row"><strong>${isEn ? 'Accept Diff' : '接受代码改动'}</strong><span><span class="v2d-kbd">Ctrl+↵</span> / <span class="v2d-kbd">⌘+↵</span></span></div>
            <div class="v2d-gc-row"><strong>${isEn ? 'Start Slideshow' : '开始演示放映'}</strong><span><span class="v2d-kbd">F5</span> / <span class="v2d-kbd">⌥⌘P</span></span></div>
            <div class="v2d-gc-row"><strong>${isEn ? 'OBS Record' : 'OBS 录制切换'}</strong><span><span class="v2d-kbd">Ctrl+⇧+R</span> / <span class="v2d-kbd">⌘+⇧+R</span></span></div>
          </div>
          <div class="v2d-float-pill">${ICO_CHECK}<span>${isEn ? 'Auto-Adapted OS Keymap & Paths' : '自动适配双端快捷键与应用路径'}</span></div>
        </div>
      </div>

      <div class="v2d-feat-row">
        <div class="v2d-feat-copy">
          <span class="v2d-pill-tag">${isEn ? 'Open Marketplace' : '开放插件广场'}</span>
          <h3>${isEn ? 'Install Inside the App in One Click' : '软件内一键安装，手机自动出现'}</h3>
          <p>${isEn
            ? 'No manual file downloads required. Browse official and community plugins inside v2d Desktop, click Install, and cards sync live to your phone.'
            : '客户端默认保持极简，打开「应用插件 → 插件广场」一键安装或卸载，无需更新客户端或小程序，手机端卡片立即同步呈现。'}</p>
        </div>
        <div class="v2d-feat-panel">
          <div class="v2d-glass-card">
            <div class="v2d-gc-row"><span><strong>ChatGPT</strong> <span class="badge">v1.1.0</span></span><span class="badge badge-green">${isEn ? 'Installed' : '已安装'}</span></div>
            <div class="v2d-gc-row"><span><strong>Cursor</strong> <span class="badge">v1.1.0</span></span><span class="badge badge-brand">${isEn ? 'Install' : '一键安装'}</span></div>
            <div class="v2d-gc-row"><span><strong>OBS Studio</strong> <span class="badge">v1.1.0</span></span><span class="badge badge-brand">${isEn ? 'Install' : '一键安装'}</span></div>
          </div>
          <div class="v2d-float-pill">${ICO_CHECK}<span>${isEn ? 'Parallel CDN Sync · Instant Load' : '多源并发秒开 · 手机卡片实时同步'}</span></div>
        </div>
      </div>

      <div class="v2d-feat-row is-rev">
        <div class="v2d-feat-copy">
          <span class="v2d-pill-tag">${isEn ? 'AI-Native Ecosystem' : 'AI 制作插件'}</span>
          <h3>${isEn ? 'Let Your AI Agent Write Local Plugins' : '不用手写配置，让 AI 替你做插件'}</h3>
          <p>${isEn
            ? 'Share our concise llms.txt handbook with Cursor, Claude Code, or Codex. Your AI writes a valid dual-OS plugin.json directly into your local v2d plugins directory.'
            : '把官网的 AI 说明书复制给 Cursor、Claude Code 或 Codex，AI 自动读取规范并把双端插件直接写入本机插件目录，点击刷新即可使用。'}</p>
        </div>
        <div class="v2d-feat-panel">
          <div class="v2d-glass-card is-dark">
            <div style="font-size:12px;color:#7dd3fc;margin-bottom:10px">$ agent --spec https://v2d.illli.cc/plugin-spec.md</div>
            <div style="font-family:ui-monospace,Consolas,monospace;font-size:12.5px;line-height:1.72;color:#dce4f2">
              + Dual-OS paths &amp; Mod shortcuts<br>
              + Saved to dev.v2d.desktop/plugins/&lt;id&gt;/plugin.json<br>
              + Ready to sync with mobile deck
            </div>
          </div>
          <div class="v2d-float-pill">${ICO_CHECK}<span>${isEn ? 'Click Scan in v2d Desktop — Live' : '桌面端点击扫描即可同步到手机'}</span></div>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="v2d-carousel-band">
  <div class="wrap">
    <div class="v2d-sec-head">
      <h2>${isEn ? 'Speak Anywhere, Control Anything' : '随时开口，在哪都能控'}</h2>
      <p>${isEn
        ? 'From late-night coding and live streaming to conference room decks, v2d adapts to every desk.'
        : '从 AI 编程审批、直播录课到会议室演讲，覆盖你日常最常用的桌面场景。'}</p>
    </div>
  </div>
  <div class="v2d-carousel-stage" id="v2d-carousel-stage">
    ${scenarios.map((s, i) => `
    <div class="v2d-slide" data-idx="${i}" data-pos="${i === 0 ? 'center' : i === 1 ? 'right' : i === scenarios.length - 1 ? 'left' : 'hidden'}">
      <div class="v2d-slide-copy">
        <div>
          <h3>${esc(s.title)}</h3>
          <p>${esc(s.desc)}</p>
        </div>
        <span class="v2d-morandi-tag" style="background:${s.color}">${esc(s.tag)}</span>
      </div>
      <div class="v2d-slide-art" style="background:${s.bg}">
        <img class="v2d-slide-photo" src="/assets/scenario-${i + 1}.webp" alt="${esc(s.title)}" width="960" height="1280" loading="lazy" decoding="async">
        <span class="v2d-slide-badge">${esc(s.badge)}</span>
        <div class="v2d-slide-ui">
          <strong>${esc(s.cardTitle)}</strong>
          <span>${esc(s.cardSub)}</span>
        </div>
      </div>
    </div>`).join('')}
  </div>
  <div class="v2d-carousel-dots" id="v2d-carousel-dots">
    ${scenarios.map((_, i) => `<button type="button" class="v2d-cdot${i === 0 ? ' active' : ''}" data-slide="${i}" aria-label="Slide ${i + 1}"><span class="v2d-cdot-bar"></span></button>`).join('')}
  </div>
</section>

<section class="v2d-sec" style="padding-bottom:36px">
  <div class="wrap">
    <div class="v2d-sec-head" style="margin-bottom:40px">
      <h2>${isEn ? 'Ready for Every App You Love' : '随时唤起，常用软件全打通'}</h2>
      <p>${isEn
        ? 'Official plugins support both Windows & macOS out of the box. Install directly inside v2d Desktop — or let AI add any app in seconds.'
        : '官方插件默认适配 Windows 与 macOS，在软件内一键安装即用；没有收录的软件也可以交给 AI 现场生成。'}</p>
    </div>
    <div class="v2d-eco-wrap">
      <div class="v2d-eco-row">
        ${topEco.map((p) => `<a class="v2d-squircle" href="${prefix}/plugins/${esc(p.id)}/">
          <span class="v2d-squircle-box" style="background:${esc(p.iconBg || '#fff')}">${p.icon && p.icon.startsWith('data:') ? `<img src="${esc(p.icon)}" alt="${esc(p.name)}">` : esc(p.icon || p.name.slice(0, 1))}</span>
          <span>${esc(p.name)}</span>
        </a>`).join('')}
      </div>
      <div class="v2d-eco-row">
        ${botEco.map((p) => `<a class="v2d-squircle" href="${prefix}/plugins/${esc(p.id)}/">
          <span class="v2d-squircle-box" style="background:${esc(p.iconBg || '#fff')}">${p.icon && p.icon.startsWith('data:') ? `<img src="${esc(p.icon)}" alt="${esc(p.name)}">` : esc(p.icon || p.name.slice(0, 1))}</span>
          <span>${esc(p.name)}</span>
        </a>`).join('')}
        <a class="v2d-squircle" href="${prefix}/create/">
          <span class="v2d-squircle-box" style="background:#f4f7fc;font-size:20px;font-weight:600;color:var(--brand)">+</span>
          <span>${isEn ? 'AI Custom' : 'AI 定制'}</span>
        </a>
      </div>
    </div>
    <div style="text-align:center;margin-top:28px">
      <a class="btn btn-sm" href="${prefix}/plugins/">${esc(t.viewAllPlugins)}</a>
      <a class="btn btn-sm" href="${prefix}/create/" style="margin-left:10px">${esc(t.ctaCreate)} →</a>
    </div>
  </div>
</section>

<section class="v2d-dl-band" id="download">
  <div class="wrap">
    <div class="v2d-sec-head" style="margin-bottom:0">
      <h2>${isEn ? 'Get Started with v2d' : '抢先体验 声控台 · v2d'}</h2>
      <p>${esc(t.dlSub)}</p>
    </div>

    <div class="v2d-dl-cta-row">
      <div class="btn-glow-wrap">
        <span class="btn-glow-bg" aria-hidden="true"></span>
        <a class="btn btn-primary btn-lg" href="${RELEASES_URL}" target="_blank" rel="noopener" id="dl-btn-win">${ICO_WIN}<span>${isEn ? 'Download for Windows' : '下载 Windows 版'}</span></a>
      </div>
      <div class="btn-glow-wrap">
        <span class="btn-glow-bg" aria-hidden="true"></span>
        <a class="btn btn-lg" href="${RELEASES_URL}" target="_blank" rel="noopener" id="dl-btn-mac">${ICO_APPLE}<span>${isEn ? 'Download for macOS' : '下载 macOS 版'}</span></a>
      </div>
    </div>

    <div class="v2d-dl-meta-bar">
      <span id="rel-version-text">${isEn ? 'Latest Release · Windows & macOS' : '官方最新正式版 · Windows / macOS'}</span>
      <a href="${prefix}/releases/" id="rel-sha-link">${isEn ? 'All Releases & Changelog ›' : '全部版本记录与 SHA-256 校验 ›'}</a>
    </div>

    <details class="v2d-notes-drawer" id="rel-notes-card" style="display:none">
      <summary>${esc(t.dlNotesToggle)} ▾</summary>
      <pre class="v2d-notes-pre" id="rel-notes-body"></pre>
    </details>

    <div class="v2d-install-clean">
      <div class="v2d-install-bar">
        <h3>${esc(t.installTitle)}</h3>
        <div class="mode-tabs" role="tablist">
          <button type="button" class="mode-btn active" data-os-tab="win">${esc(t.installWinTab)}</button>
          <button type="button" class="mode-btn" data-os-tab="mac">${esc(t.installMacTab)}</button>
        </div>
      </div>
      <div class="v2d-steps-3" id="install-panel-win">
        ${t.installWinSteps.map(([num, h, d]) => `<div class="v2d-step-item"><div class="v2d-step-num">${num}</div><h4>${esc(h)}</h4><p>${esc(d)}</p></div>`).join('\n')}
      </div>
      <div class="v2d-steps-3" id="install-panel-mac" style="display:none">
        ${t.installMacSteps.map(([num, h, d]) => `<div class="v2d-step-item"><div class="v2d-step-num">${num}</div><h4>${esc(h)}</h4><p>${esc(d)}</p></div>`).join('\n')}
      </div>
      <p class="v2d-trust-foot">${esc(t.dlAutoUpdateTip)} ${esc(t.installTrustTip)}</p>
    </div>
  </div>
</section>

<div class="v2d-qr-modal" id="v2d-mp-modal" role="dialog" aria-modal="true" aria-labelledby="v2d-qr-title" hidden>
  <div class="v2d-qr-card">
    <button type="button" class="v2d-qr-close" id="v2d-qr-close" aria-label="${isEn ? 'Close' : '关闭'}">&times;</button>
    <div class="v2d-qr-img-wrap">
      <img src="/assets/miniprogram-qr.webp" alt="${isEn ? 'v2d WeChat Mini Program QR Code' : '声控台微信小程序码'}" width="430" height="430" decoding="async">
    </div>
    <h3 id="v2d-qr-title">${isEn ? 'v2d WeChat Mini Program' : '声控台 · 微信小程序'}</h3>
    <p>${isEn ? 'Scan with WeChat to open instantly — no app download required.' : '微信扫一扫立即打开，无需下载 App'}</p>
  </div>
</div>`

  const homeScript = `<script>
(() => {
  const isEn = ${isEn ? 'true' : 'false'}
  const ua = (navigator.userAgent || '') + ' ' + (navigator.platform || '')
  const isMacVisitor = /mac/i.test(ua) && !/iphone|ipad/i.test(ua)

  // 1. Staggered Character Blur-Fade Headline Rotation
  const words = ${JSON.stringify(heroWords)}
  const slot = document.getElementById('v2d-hl-slot')
  let wIdx = 0
  function renderWord(text, enter) {
    return '<span class="v2d-hl-word">' + [...text].map((ch, i) =>
      \`<span class="v2d-hl-char\${enter ? ' is-enter' : ''}" style="transition-delay:\${i * 34}ms">\${ch === ' ' ? '&nbsp;' : ch}</span>\`
    ).join('') + '</span>'
  }
  if (slot && words.length > 1) {
    slot.innerHTML = renderWord(words[0], false)
    setInterval(() => {
      slot.querySelectorAll('.v2d-hl-char').forEach((el) => el.classList.add('is-exit'))
      setTimeout(() => {
        wIdx = (wIdx + 1) % words.length
        slot.innerHTML = renderWord(words[wIdx], true)
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            slot.querySelectorAll('.v2d-hl-char').forEach((el) => el.classList.remove('is-enter'))
          })
        })
      }, 380)
    }, 3400)
  }

  // 2. OS-Aware Install Tabs & Live GitHub Releases Download Sync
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
  if (isMacVisitor) setOsTab('mac')

  const fmtSize = (b) => (b && b > 0 ? (b / 1048576).toFixed(1) + ' MB' : '')
  fetch('${RELEASES_API}')
    .then((r) => (r.ok ? r.json() : null))
    .then((rel) => {
      if (!rel || !rel.tag_name) return
      const tag = rel.tag_name
      const dateStr = rel.published_at ? ' · ' + String(rel.published_at).slice(0, 10) : ''
      const vText = document.getElementById('rel-version-text')
      if (vText) vText.textContent = (isEn ? 'Latest ' : '最新版本 ') + tag + dateStr
      if (rel.body && String(rel.body).trim()) {
        const nc = document.getElementById('rel-notes-card')
        const nb = document.getElementById('rel-notes-body')
        if (nc && nb) { nb.textContent = String(rel.body).trim(); nc.style.display = '' }
      }
      const assets = Array.isArray(rel.assets) ? rel.assets : []
      const winSetup = assets.find((a) => /setup.*\\.exe$/i.test(a.name)) || assets.find((a) => /\\.exe$/i.test(a.name))
      const macDmg = assets.find((a) => /\\.dmg$/i.test(a.name))

      const winBtn = document.getElementById('dl-btn-win')
      const macBtn = document.getElementById('dl-btn-mac')
      if (winBtn && winSetup) {
        winBtn.href = winSetup.browser_download_url
        winBtn.removeAttribute('target')
        const sz = fmtSize(winSetup.size)
        winBtn.querySelector('span').textContent = (isEn ? 'Download Windows' : '下载 Windows 版') + (sz ? \` (\${sz})\` : '')
      }
      if (macBtn && macDmg) {
        macBtn.href = macDmg.browser_download_url
        macBtn.removeAttribute('target')
        const sz = fmtSize(macDmg.size)
        macBtn.querySelector('span').textContent = (isEn ? 'Download macOS' : '下载 macOS 版') + (sz ? \` (\${sz})\` : '')
      }

      const pBtn = document.getElementById('hero-dl-primary')
      const sBtn = document.getElementById('hero-dl-secondary')
      const navBtn = document.getElementById('nav-dl-btn')
      if (isMacVisitor && macDmg) {
        if (pBtn) { pBtn.href = macDmg.browser_download_url; pBtn.innerHTML = '${ICO_APPLE}<span>' + (isEn ? \`Download macOS (\${tag})\` : \`下载 macOS 版 (\${tag})\`) + '</span>' }
        if (sBtn && winSetup) { sBtn.href = winSetup.browser_download_url; sBtn.innerHTML = '${ICO_WIN}<span>' + (isEn ? 'Download Windows' : '下载 Windows 版') + '</span>' }
        if (navBtn) navBtn.href = macDmg.browser_download_url
      } else {
        if (pBtn && winSetup) { pBtn.href = winSetup.browser_download_url; pBtn.querySelector('span').textContent = isEn ? \`Download Windows (\${tag})\` : \`下载 Windows 版 (\${tag})\` }
        if (sBtn && macDmg) { sBtn.href = macDmg.browser_download_url }
        if (navBtn && winSetup) navBtn.href = winSetup.browser_download_url
      }
    })
    .catch(() => {})

  // 3. 3D-Perspective 5-Card Scenarios Carousel
  const slides = [...document.querySelectorAll('#v2d-carousel-stage .v2d-slide')]
  const cdots = [...document.querySelectorAll('#v2d-carousel-dots .v2d-cdot')]
  let cur = 0
  let cTimer = null
  function goSlide(next) {
    const n = slides.length
    if (!n) return
    cur = ((next % n) + n) % n
    slides.forEach((el, i) => {
      const diff = (i - cur + n) % n
      const pos = diff === 0 ? 'center' : diff === 1 ? 'right' : diff === n - 1 ? 'left' : 'hidden'
      el.setAttribute('data-pos', pos)
    })
    cdots.forEach((b, i) => {
      b.classList.remove('active')
      if (i === cur) { void b.offsetWidth; b.classList.add('active') }
    })
    clearInterval(cTimer)
    cTimer = setInterval(() => goSlide(cur + 1), 5000)
  }
  slides.forEach((el, i) => el.addEventListener('click', () => { if (i !== cur) goSlide(i) }))
  cdots.forEach((b, i) => b.addEventListener('click', () => goSlide(i)))
  if (slides.length) cTimer = setInterval(() => goSlide(cur + 1), 5000)

  // 5. Signature v2d Voice-Aurora Silk Ribbons (unified with Desktop AuroraStage!)
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  function mountVoiceAurora(canvas, mode) {
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const isLight = mode === 'light'
    const ribbons = isLight
      ? [
          { freq: 1.35, speed: 0.48, phase: 0.0, amp: 0.72, width: 1.0, fillTop: 'rgba(91, 82, 245, 0.22)', fillMid: 'rgba(91, 82, 245, 0.01)', stroke: 'rgba(91, 82, 245, 0.48)', sw: 1.35, yOff: 9 },
          { freq: 1.85, speed: -0.7, phase: 1.4, amp: 0.92, width: 0.92, fillTop: 'rgba(124, 114, 255, 0.26)', fillMid: 'rgba(139, 92, 246, 0.02)', stroke: 'rgba(124, 114, 255, 0.64)', sw: 1.65, yOff: -3 },
          { freq: 2.3, speed: 0.92, phase: 2.75, amp: 1.0, width: 0.85, fillTop: 'rgba(56, 189, 248, 0.22)', fillMid: 'rgba(99, 102, 241, 0.02)', stroke: 'rgba(56, 189, 248, 0.66)', sw: 1.75, yOff: 3 },
          { freq: 1.6, speed: -1.08, phase: 4.1, amp: 0.82, width: 0.76, fillTop: 'rgba(167, 139, 250, 0.24)', fillMid: 'rgba(255, 255, 255, 0.02)', stroke: 'rgba(167, 139, 250, 0.72)', sw: 1.5, yOff: -7 },
          { freq: 2.75, speed: 1.28, phase: 5.2, amp: 0.64, width: 0.68, fillTop: 'rgba(255, 255, 255, 0.45)', fillMid: 'rgba(255, 255, 255, 0.0)', stroke: 'rgba(255, 255, 255, 0.92)', sw: 2.0, yOff: 0 },
        ]
      : [
          { freq: 1.35, speed: 0.48, phase: 0.0, amp: 0.72, width: 1.0, fillTop: 'rgba(79, 70, 229, 0.30)', fillMid: 'rgba(79, 70, 229, 0.02)', stroke: 'rgba(129, 140, 248, 0.50)', sw: 1.15, yOff: 7 },
          { freq: 1.85, speed: -0.7, phase: 1.4, amp: 0.92, width: 0.92, fillTop: 'rgba(99, 102, 241, 0.36)', fillMid: 'rgba(139, 92, 246, 0.04)', stroke: 'rgba(165, 180, 252, 0.68)', sw: 1.5, yOff: -2 },
          { freq: 2.3, speed: 0.92, phase: 2.75, amp: 1.0, width: 0.85, fillTop: 'rgba(56, 189, 248, 0.28)', fillMid: 'rgba(99, 102, 241, 0.03)', stroke: 'rgba(125, 211, 252, 0.78)', sw: 1.65, yOff: 2 },
          { freq: 1.6, speed: -1.08, phase: 4.1, amp: 0.82, width: 0.76, fillTop: 'rgba(167, 139, 250, 0.36)', fillMid: 'rgba(255, 255, 255, 0.02)', stroke: 'rgba(221, 214, 254, 0.86)', sw: 1.4, yOff: -5 },
          { freq: 2.75, speed: 1.28, phase: 5.2, amp: 0.64, width: 0.68, fillTop: 'rgba(255, 255, 255, 0.28)', fillMid: 'rgba(255, 255, 255, 0.0)', stroke: 'rgba(255, 255, 255, 0.95)', sw: 1.85, yOff: 0 },
        ]
    const sparkles = Array.from({ length: 18 }, (_, i) => ({
      u: (i + 0.5) / 18,
      speed: 0.35 + (i % 5) * 0.14,
      phase: i * 1.37,
      radius: 1.0 + (i % 3) * 0.55,
      drift: (i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 5),
    }))
    let W = 680, H = 380
    function resize() {
      const r = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = Math.max(240, r.width || (isLight ? 720 : 460))
      H = Math.max(180, r.height || (isLight ? 420 : 280))
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize, { passive: true })

    let time = 0, last = performance.now(), mouseBoost = 0
    if (isLight) {
      window.addEventListener('mousemove', () => { mouseBoost = Math.min(0.28, mouseBoost + 0.03) }, { passive: true })
    }
    function frame(now) {
      const dt = Math.min(0.05, Math.max(0.008, (now - last) / 1000))
      last = now
      mouseBoost = Math.max(0, mouseBoost - dt * 0.35)
      if (!reducedMotion) time += dt * (1.25 + mouseBoost * 1.4)
      ctx.clearRect(0, 0, W, H)

      const midY = H * (isLight ? 0.52 : 0.51)
      if (!isLight) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.045)'
        for (let gx = 18; gx < W; gx += 18) for (let gy = 18; gy < H; gy += 18) ctx.fillRect(gx, gy, 1, 1)
        const g = ctx.createRadialGradient(W * 0.5, midY, 6, W * 0.5, midY, Math.max(W * 0.44, 170))
        g.addColorStop(0, 'rgba(99, 102, 241, 0.36)')
        g.addColorStop(0.45, 'rgba(56, 189, 248, 0.14)')
        g.addColorStop(1, 'rgba(14, 12, 32, 0)')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, W, H)
      }

      // Organic breathing voice cadence
      const speechPulse = 0.52 + 0.28 * Math.sin(time * 0.95) * Math.sin(time * 0.43 + 0.8) + mouseBoost
      const maxAmp = H * (isLight ? 0.30 : 0.25)
      const steps = 84

      for (let r = 0; r < ribbons.length; r++) {
        const rib = ribbons[r]
        const ph = time * rib.speed + rib.phase
        const waveAmp = maxAmp * speechPulse * rib.amp
        const topPts = [], botPts = []
        for (let i = 0; i <= steps; i++) {
          const u = i / steps
          const x = u * W
          const sinPi = Math.sin(Math.PI * u)
          const env = sinPi * sinPi
          const w1 = Math.sin(u * Math.PI * 2 * rib.freq + ph)
          const w2 = Math.sin(u * Math.PI * 3.1 * rib.freq - ph * 0.65 + r) * 0.42
          const w3 = Math.cos(u * Math.PI * 1.4 + ph * 0.48 + r * 1.7) * 0.24
          const yTop = midY + rib.yOff + (w1 + w2 + w3) * 0.6 * waveAmp * env
          const thick = (7 + Math.abs(Math.cos(u * Math.PI * 2 + ph * 0.7)) * 18 * speechPulse) * env * rib.width
          topPts.push([x, yTop])
          botPts.push([x, yTop + thick * (r % 2 === 0 ? 1 : -1)])
        }
        ctx.beginPath()
        ctx.moveTo(topPts[0][0], topPts[0][1])
        for (let i = 1; i <= steps; i++) ctx.lineTo(topPts[i][0], topPts[i][1])
        for (let i = steps; i >= 0; i--) ctx.lineTo(botPts[i][0], botPts[i][1])
        ctx.closePath()
        const grad = ctx.createLinearGradient(0, midY - waveAmp - 12, 0, midY + waveAmp + 12)
        grad.addColorStop(0, rib.fillTop); grad.addColorStop(0.5, rib.fillMid); grad.addColorStop(1, rib.fillTop)
        ctx.fillStyle = grad; ctx.fill()

        ctx.beginPath()
        ctx.moveTo(topPts[0][0], topPts[0][1])
        for (let i = 1; i <= steps; i++) ctx.lineTo(topPts[i][0], topPts[i][1])
        ctx.strokeStyle = rib.stroke; ctx.lineWidth = rib.sw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke()
      }

      for (const sp of sparkles) {
        const px = sp.u * W
        const env = Math.sin(Math.PI * sp.u)
        const py = midY + Math.sin(time * sp.speed + sp.phase) * (sp.drift + maxAmp * 0.42 * speechPulse) * env
        const alpha = (0.16 + 0.36 * Math.abs(Math.sin(time * 0.9 + sp.phase))) * env
        ctx.beginPath()
        ctx.arc(px, py, sp.radius, 0, Math.PI * 2)
        ctx.fillStyle = isLight
          ? \`rgba(91, 82, 245, \${Math.min(0.62, alpha).toFixed(3)})\`
          : \`rgba(224, 231, 255, \${Math.min(0.85, alpha).toFixed(3)})\`
        ctx.fill()
      }
      if (!reducedMotion) requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }
  mountVoiceAurora(document.getElementById('hero-particles'), 'light')

  // Mini Program QR Modal
  const mpModal = document.getElementById('v2d-mp-modal')
  const mpClose = document.getElementById('v2d-qr-close')
  if (mpModal) {
    const openQr = () => {
      mpModal.hidden = false
      requestAnimationFrame(() => mpModal.classList.add('is-open'))
    }
    const closeQr = () => {
      mpModal.classList.remove('is-open')
      setTimeout(() => { if (!mpModal.classList.contains('is-open')) mpModal.hidden = true }, 220)
    }
    document.querySelectorAll('[data-open-mp-qr]').forEach((el) => el.addEventListener('click', openQr))
    if (mpClose) mpClose.addEventListener('click', closeQr)
    mpModal.addEventListener('click', (e) => { if (e.target === mpModal) closeQr() })
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !mpModal.hidden) closeQr() })
  }
})()
</script>`

  writePage(`${lang}/index.html`, pageShell({
    lang, title: t.homeTitle, description: t.homeDesc, activeNav: 'home', routeSuffix: '/', bodyHtml: homeBody, extraScript: homeScript, isHome: true,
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

  // 4. Flagship Build Plugins Handbook (/create/)
  const quickApps = isEn
    ? ['Notion', 'Figma', 'VS Code', 'Discord', 'Blender']
    : ['Notion', '剪映', 'Figma', '微信', 'VS Code']

  const promptLocalTpl = isEn
    ? `Create a dual-OS (Windows + macOS) v2d plugin for "{{APP}}" and install it directly on my computer.

1. Read the official plugin spec: ${SITE_ORIGIN}/plugin-spec.md
   (Agent overview: ${SITE_ORIGIN}/llms.txt)
2. Generate a clean schemaVersion: 2 plugin.json with:
   - An appropriate Emoji icon and soft iconBg
   - Accurate detect.windowPatterns & exePaths for BOTH Windows and macOS (/Applications/<App>.app)
   - 4 to 6 high-frequency mobile buttons (use "Mod +" for Ctrl/Cmd, or "chordMac" / "hintMac" when OS shortcuts differ)
3. Write the file directly into my local v2d plugins directory:
   - Windows: %APPDATA%\\dev.v2d.desktop\\plugins\\<id>\\plugin.json
   - macOS: ~/Library/Application Support/dev.v2d.desktop/plugins/<id>/plugin.json
4. Let me know once saved so I can click "Scan" in v2d Desktop.`
    : `请帮我为「{{APP}}」制作一个兼容 Windows 与 macOS 双端的声控台 (v2d) 插件，并直接保存到本机插件目录。

1. 先读取官方插件规范：${SITE_ORIGIN}/plugin-spec.md
   （规范索引：${SITE_ORIGIN}/llms.txt）
2. 按 schemaVersion: 2 生成干净的 plugin.json：
   - 选一个贴切的 Emoji 图标与柔和的 iconBg
   - 写准该软件的 detect.windowPatterns 及双端 exePaths（含 /Applications/<App>.app）
   - 设计 4~6 个高频好用的手机按键（快捷键优先用 "Mod +" 自动适配 Ctrl / ⌘，有差异可加 "chordMac" / "hintMac"）
3. 直接写入我电脑的声控台插件目录：
   - Windows：%APPDATA%\\dev.v2d.desktop\\plugins\\<id>\\plugin.json
   - macOS：~/Library/Application Support/dev.v2d.desktop/plugins/<id>/plugin.json
4. 写完告诉我，我在桌面端「应用插件」点「扫描本机」即可生效。`

  const promptPrTpl = isEn
    ? `Create a dual-OS v2d plugin for "{{APP}}" and open a Pull Request to the official marketplace.

1. Read ${SITE_ORIGIN}/plugin-spec.md and ${SITE_ORIGIN}/llms.txt.
2. Fork or clone https://github.com/${SITE_REPO}.
3. Add plugins/<id>/plugin.json (schemaVersion: 2) with Emoji icon or icon.svg, Windows + macOS paths & Mod hotkeys, and both ZH & EN descriptions.
4. Run \`npm run build\` to validate and regenerate registry.json.
5. Open a Pull Request to main.`
    : `请帮我为「{{APP}}」制作一个双端兼容的声控台 (v2d) 插件，并提交 PR 贡献到官方插件广场。

1. 先读取规范：${SITE_ORIGIN}/plugin-spec.md 与 ${SITE_ORIGIN}/llms.txt。
2. Fork 或克隆仓库 https://github.com/${SITE_REPO}。
3. 在 plugins/<id>/ 下新增 plugin.json（schemaVersion: 2），选好 Emoji 图标（或放 icon.svg），补齐 Windows + macOS 识别路径、Mod 快捷键与中英文简介。
4. 运行 \`npm run build\` 自动校验并更新 registry.json。
5. 向 main 分支提交 Pull Request。`

  const defaultAppName = quickApps[0]
  const winPathStr = '%APPDATA%\\dev.v2d.desktop\\plugins\\<id>\\plugin.json'
  const macPathStr = '~/Library/Application Support/dev.v2d.desktop/plugins/<id>/plugin.json'

  const createBody = `
<section class="sec" style="padding-top:16px;padding-bottom:76px">
  <div class="wrap">
    <div class="bp-hero">
      <div class="bp-kicker">${isEn ? 'Open Declarative Ecosystem · schemaVersion 2' : '开放插件生态 · 无需手写配置'}</div>
      <h1>${isEn ? 'One Prompt.<br><em>Any Desktop App.</em>' : '一句话，让 AI<br><em>为你制作插件</em>'}</h1>
      <p>${isEn
        ? 'You never need to write JSON by hand. Copy the prompt below into Cursor, Claude Code, Codex, or ChatGPT — your AI writes a dual-OS plugin straight into your local v2d folder.'
        : '人类无需手写配置文件。复制下方提示词发给 Cursor、Claude Code、Codex 或任意 AI Agent，AI 会自动读取规范并将双端兼容插件直接写入你的软件插件目录。'}</p>
    </div>

    <div class="bp-studio-wrap">
      <div class="bp-studio-bar">
        <div class="mode-tabs" role="tablist">
          <button type="button" class="mode-btn active" data-mode="local">${isEn ? 'Save Locally (Instant Use)' : '本机直用（写入软件目录）'}</button>
          <button type="button" class="mode-btn" data-mode="pr">${isEn ? 'Contribute via PR' : '贡献到官方广场（提交 PR）'}</button>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="copy-ai-prompt">${isEn ? 'Copy Prompt' : '复制提示词'}</button>
      </div>

      <div class="bp-app-bar">
        <span class="bp-app-label">${isEn ? 'Target app:' : '目标软件：'}</span>
        ${quickApps.map((a, i) => `<button type="button" class="bp-app-chip${i === 0 ? ' active' : ''}" data-app="${esc(a)}">${esc(a)}</button>`).join('')}
        <input type="text" class="bp-app-input" id="bp-custom-app" placeholder="${isEn ? 'Or type any app…' : '或输入任意软件名…'}" aria-label="${isEn ? 'Target app name' : '目标软件名称'}">
      </div>

      <div class="bp-prompt-sheet">
        <div class="bp-sheet-head">
          <span class="bp-dots" aria-hidden="true"><i></i><i></i><i></i></span>
          <span>v2d · AI Agent Prompt</span>
        </div>
        <div class="bp-prompt-body" id="ai-prompt-out">${esc(promptLocalTpl.replace('{{APP}}', defaultAppName))}</div>
      </div>

      <div class="bp-studio-foot">
        <span>${isEn ? 'Works with Cursor, Claude Code, Codex, Antigravity & ChatGPT' : '适用于 Cursor · Claude Code · Codex · Antigravity · ChatGPT'}</span>
        <div class="bp-spec-links">
          <a href="/llms.txt" target="_blank">llms.txt ↗</a>
          <a href="/plugin-spec.md" target="_blank">plugin-spec.md ↗</a>
          <a href="/registry.json" target="_blank">registry.json ↗</a>
        </div>
      </div>
    </div>

    <div style="max-width:920px;margin:64px auto 0">
      <div class="v2d-steps-3">
        <div class="v2d-step-item">
          <div class="v2d-step-num">01</div>
          <h4>${isEn ? 'Send Prompt to Your AI' : '复制提示词发给 AI'}</h4>
          <p>${isEn ? 'Pick or type any desktop app above, click Copy Prompt, and paste it directly into your coding or chat agent.' : '在上方点选或输入任意想控制的桌面软件，一键复制提示词发给你的 AI 助手。'}</p>
        </div>
        <div class="v2d-step-item">
          <div class="v2d-step-num">02</div>
          <h4>${isEn ? 'AI Writes Dual-OS Manifest' : 'AI 自动生成并落盘'}</h4>
          <p>${isEn ? 'Your agent fetches plugin-spec.md, picks an Emoji icon, maps Windows & macOS shortcuts, and saves plugin.json to disk.' : 'AI 会读取官方规范，自动补齐 Windows 与 macOS 双端路径和 Mod 快捷键，并直接保存到本机插件目录。'}</p>
        </div>
        <div class="v2d-step-item">
          <div class="v2d-step-num">03</div>
          <h4>${isEn ? 'Scan & Sync to Mobile' : '点一下扫描即刻生效'}</h4>
          <p>${isEn ? 'Click Plugins → Scan inside v2d Desktop. Your new card loads immediately and syncs live to the WeChat Mini Program.' : '在声控台桌面端「应用插件」点击「扫描本机」，新卡片立刻出现并自动同步至微信小程序。'}</p>
        </div>
      </div>
    </div>

    <div class="bp-two-col">
      <div class="card bp-info-card">
        <h3>${isEn ? 'Local Plugin Directories' : '本机插件目录'}</h3>
        <p>${isEn ? 'AI Agents can write directly to these paths — zero restart needed, just click Scan in v2d Desktop.' : 'AI 可直接将生成的 plugin.json 写入以下目录，软件内点「扫描本机」即可加载：'}</p>
        <div class="bp-path-row">
          <div>
            <span class="bp-path-os">Windows</span>
            <span class="bp-path-code">${esc(winPathStr)}</span>
          </div>
          <button type="button" class="bp-copy-mini" data-copy="${esc(winPathStr)}">${isEn ? 'Copy' : '复制'}</button>
        </div>
        <div class="bp-path-row">
          <div>
            <span class="bp-path-os">macOS</span>
            <span class="bp-path-code">${esc(macPathStr)}</span>
          </div>
          <button type="button" class="bp-copy-mini" data-copy="${esc(macPathStr)}">${isEn ? 'Copy' : '复制'}</button>
        </div>
      </div>

      <div class="card bp-info-card">
        <h3>${isEn ? 'Share with Every v2d User' : '贡献到官方插件广场'}</h3>
        <p>${isEn ? 'Built a great plugin? Publish it to illli-studio/v2d so everyone can install it inside v2d Desktop in one click.' : '做出的插件很好用？欢迎分享到官方广场，审核通过后所有用户都能在软件内一键安装：'}</p>
        <ul class="bp-contrib-list">
          <li>${isEn
            ? 'Switch above to <strong>Contribute via PR</strong> and let your AI add <code>plugins/&lt;id&gt;/plugin.json</code>, run <code>npm run build</code>, and open a PR.'
            : '切到上方「贡献到官方广场」，让 AI 自动在 <code>plugins/&lt;id&gt;/</code> 写入文件、运行 <code>npm run build</code> 并提交 Pull Request。'}</li>
          <li>${isEn
            ? 'No Git? Paste the generated JSON straight into our <a href="https://github.com/illli-studio/v2d/issues/new?template=plugin-submission.yml" target="_blank" rel="noopener">GitHub Plugin Submission Form ↗</a>.'
            : '不想折腾 Git？直接打开 <a href="https://github.com/illli-studio/v2d/issues/new?template=plugin-submission.yml" target="_blank" rel="noopener">插件投稿表单 ↗</a> 粘贴 JSON 即可由维护者合入。'}</li>
        </ul>
      </div>
    </div>

    <details class="bp-spec-drawer">
      <summary>${isEn ? 'View schemaVersion: 2 technical capabilities ▾' : '展开查看 schemaVersion: 2 核心能力说明 ▾'}</summary>
      <div class="card prose" style="margin-top:10px">
        <div class="table-wrap">
          <table>
            <thead><tr><th>${isEn ? 'Field' : '字段'}</th><th>${isEn ? 'Capabilities' : '说明与取值'}</th></tr></thead>
            <tbody>
              <tr><td><code>icon</code></td><td>Emoji (<code>"🎬"</code>, <code>"📝"</code>, <code>"🎵"</code>) · <code>icon.svg</code> · <code>data:image/...</code></td></tr>
              <tr><td><code>detect.exePaths</code></td><td>${isEn ? 'Supports both Windows paths and macOS <code>/Applications/&lt;App&gt;.app</code> bundles' : '同时支持 Windows 路径与 macOS <code>/Applications/&lt;App&gt;.app</code> 应用包'}</td></tr>
              <tr><td><code>exec.type</code></td><td><code>focus</code> · <code>hotkey</code> (<code>Mod + ...</code> / <code>chordMac</code>) · <code>send_text</code> · <code>uia</code> · <code>reset</code></td></tr>
              <tr><td><code>ui</code></td><td><code>"compose"</code> (${isEn ? 'opens mobile keyboard input sheet' : '手机端点击弹出键盘快捷输入框'})</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </details>
  </div>
</section>`

  const createScript = `<script>
(() => {
  const tpls = { local: ${JSON.stringify(promptLocalTpl)}, pr: ${JSON.stringify(promptPrTpl)} }
  const out = document.getElementById('ai-prompt-out')
  const copyBtn = document.getElementById('copy-ai-prompt')
  const customInput = document.getElementById('bp-custom-app')
  const appChips = [...document.querySelectorAll('.bp-app-chip')]
  let activeMode = 'local'
  let currentApp = ${JSON.stringify(defaultAppName)}

  function renderPrompt() {
    const app = (currentApp || '').trim() || ${JSON.stringify(defaultAppName)}
    out.textContent = tpls[activeMode].replace('{{APP}}', app)
  }

  document.querySelectorAll('.mode-btn').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('.mode-btn').forEach((x) => x.classList.remove('active'))
    b.classList.add('active')
    activeMode = b.dataset.mode || 'local'
    renderPrompt()
  }))

  appChips.forEach((chip) => chip.addEventListener('click', () => {
    appChips.forEach((x) => x.classList.remove('active'))
    chip.classList.add('active')
    currentApp = chip.dataset.app || ''
    if (customInput) customInput.value = ''
    renderPrompt()
  }))

  if (customInput) {
    customInput.addEventListener('input', () => {
      const v = customInput.value.trim()
      if (v) {
        appChips.forEach((x) => x.classList.remove('active'))
        currentApp = v
      } else {
        appChips[0]?.classList.add('active')
        currentApp = appChips[0]?.dataset.app || ${JSON.stringify(defaultAppName)}
      }
      renderPrompt()
    })
  }

  copyBtn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(out.textContent || '') } catch {}
    const old = copyBtn.textContent
    copyBtn.textContent = '${isEn ? 'Copied ✓' : '已复制 ✓'}'
    setTimeout(() => { copyBtn.textContent = old }, 1600)
  })
})()
</script>`

  writePage(`${lang}/create/index.html`, pageShell({
    lang, title: isEn ? 'Build Plugins' : '制作插件', description: t.createDesc, activeNav: 'create', routeSuffix: '/create/', bodyHtml: createBody, extraScript: createScript,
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

  // 7. Releases Timeline Page (/releases/) — Minimalist design + Silent Live GitHub Releases Sync
  const fmtBytes = (b) => (b && b > 0 ? `${(b / 1048576).toFixed(1)} MB` : '')
  const isRedundantTitle = (rel) => {
    const n = String(rel.name || '').trim().toLowerCase()
    const tag = String(rel.tag || '').trim().toLowerCase()
    return !n || n === tag || n === `v2d ${tag}` || n === `声控台 ${tag}`
  }
  const renderReleaseItem = (rel, index) => {
    const winAsset = (rel.assets || []).find((a) => /setup.*\.exe$/i.test(a.name)) || (rel.assets || []).find((a) => /\.exe$/i.test(a.name))
    const macAsset = (rel.assets || []).find((a) => /\.dmg$/i.test(a.name))
    const hasDownloads = Boolean(winAsset || macAsset)
    const cleaned = cleanReleaseBody(rel.body, hasDownloads)
    const bodyHtml = cleaned
      ? renderMarkdown(cleaned, prefix)
      : `<p>${isEn ? 'See GitHub release for full notes.' : '本次更新包含客户端体验优化与稳定性提升。'}</p>`
    const dateStr = rel.publishedAt ? String(rel.publishedAt).slice(0, 10) : ''

    return `<article class="rel-item${index === 0 ? ' is-latest' : ''}">
      <span class="rel-node" aria-hidden="true"></span>
      <div class="card rel-card">
        <div class="rel-card-head">
          <div class="rel-card-left">
            <span class="rel-tag">${esc(rel.tag)}</span>
            ${index === 0 ? `<span class="badge badge-green">${isEn ? 'Latest' : '最新版'}</span>` : ''}
            ${rel.prerelease ? `<span class="badge badge-brand">${isEn ? 'Pre-release' : '预览版'}</span>` : ''}
            ${!isRedundantTitle(rel) ? `<span class="rel-name">${esc(rel.name)}</span>` : ''}
          </div>
          <div class="rel-card-right">
            ${dateStr ? `<time datetime="${esc(rel.publishedAt)}">${esc(dateStr)}</time>` : ''}
            <a href="${esc(rel.htmlUrl || RELEASES_URL)}" target="_blank" rel="noopener">GitHub ↗</a>
          </div>
        </div>
        <div class="prose rel-body">${bodyHtml}</div>
        ${hasDownloads ? `<div class="rel-assets">
          ${winAsset ? `<a class="rel-asset-btn is-primary" href="${esc(winAsset.downloadUrl)}">${ICO_WIN}<span>${isEn ? 'Windows' : '下载 Windows 版'}</span>${winAsset.size ? `<span class="rel-asset-size">${fmtBytes(winAsset.size)}</span>` : ''}</a>` : ''}
          ${macAsset ? `<a class="rel-asset-btn" href="${esc(macAsset.downloadUrl)}">${ICO_APPLE}<span>${isEn ? 'macOS' : '下载 macOS 版'}</span>${macAsset.size ? `<span class="rel-asset-size">${fmtBytes(macAsset.size)}</span>` : ''}</a>` : ''}
        </div>` : ''}
      </div>
    </article>`
  }

  const initialTimelineHtml = releases.length
    ? releases.map((r, i) => renderReleaseItem(r, i)).join('\n')
    : `<div class="card rel-empty">${isEn ? 'Loading release history…' : '正在加载版本记录…'}</div>`

  const releasesBody = `
<section class="sec" style="padding-top:16px;padding-bottom:76px">
  <div class="wrap">
    <div class="rel-hero">
      <h1>${esc(t.releasesTitle)}</h1>
      <p>${isEn ? 'Every release and improvement to v2d Desktop.' : '声控台 (v2d) 的每次更新与版本下载'}</p>
    </div>

    <div class="rel-timeline" id="rel-timeline">
      ${initialTimelineHtml}
    </div>
  </div>
</section>`

  const releasesScript = `<script>
(() => {
  const isEn = ${isEn ? 'true' : 'false'}
  const apiUrl = ${JSON.stringify(RELEASES_LIST_API)}
  const fallbackUrl = '/releases.json'
  const releasesPageUrl = ${JSON.stringify(RELEASES_URL)}
  const icoWin = ${JSON.stringify(ICO_WIN)}
  const icoApple = ${JSON.stringify(ICO_APPLE)}
  const timeline = document.getElementById('rel-timeline')

  const escHtml = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const fmtBytes = (b) => (b && b > 0 ? (b / 1048576).toFixed(1) + ' MB' : '')
  const isRedundant = (rel) => {
    const n = String(rel.name || '').trim().toLowerCase()
    const tag = String(rel.tag || '').trim().toLowerCase()
    return !n || n === tag || n === 'v2d ' + tag || n === '声控台 ' + tag
  }

  function renderInlineMd(text) {
    let out = escHtml(text)
    out = out.replace(/\`([^\`]+)\`/g, '<code>$1</code>')
    out = out.replace(/\\*\\*([^*]+)\\*\\*/g, '<strong>$1</strong>')
    out = out.replace(/\\[([^\\]]+)\\]\\((https?:\\/\\/[^)]+)\\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    return out
  }

  function renderSimpleMd(raw, hasAssets) {
    let text = String(raw || '').replace(/\\r\\n/g, '\\n').trim()
    text = text.replace(/^##\\s+v2d[^\\n]*\\n+/i, '')
    if (hasAssets) {
      text = text.replace(/###\\s*安装包下载[^\\n]*\\n(?:[-*]\\s+[^\\n]*\\n?)*/g, '')
    }
    const lines = text.split('\\n')
    const out = []
    let i = 0
    while (i < lines.length) {
      const line = lines[i]
      if (!line.trim() || /^---+$/.test(line.trim())) { i++; continue }
      const hm = line.match(/^(#{1,4})\\s+(.+)$/)
      if (hm) {
        const lvl = Math.min(4, Math.max(2, hm[1].length))
        out.push('<h' + lvl + '>' + renderInlineMd(hm[2].trim()) + '</h' + lvl + '>')
        i++; continue
      }
      if (/^\\s*[-*]\\s+/.test(line)) {
        const items = []
        while (i < lines.length && /^\\s*[-*]\\s+/.test(lines[i])) {
          items.push('<li>' + renderInlineMd(lines[i].replace(/^\\s*[-*]\\s+/, '')) + '</li>')
          i++
        }
        out.push('<ul>' + items.join('') + '</ul>')
        continue
      }
      out.push('<p>' + renderInlineMd(line.trim()) + '</p>')
      i++
    }
    return out.join('') || ('<p>' + (isEn ? 'See GitHub release for full notes.' : '本次更新包含客户端体验优化与稳定性提升。') + '</p>')
  }

  function normalizeGh(r) {
    const assets = (Array.isArray(r.assets) ? r.assets : [])
      .filter((a) => a && a.name && /\\.(exe|dmg)$/i.test(a.name))
      .map((a) => ({
        name: String(a.name),
        size: Number(a.size || 0),
        downloadUrl: String(a.browser_download_url || a.downloadUrl || ''),
      }))
    return {
      tag: String(r.tag_name || r.tag || ''),
      name: String(r.name || r.tag_name || r.tag || ''),
      publishedAt: String(r.published_at || r.publishedAt || r.created_at || ''),
      prerelease: Boolean(r.prerelease),
      htmlUrl: String(r.html_url || r.htmlUrl || releasesPageUrl),
      body: String(r.body || '').trim(),
      assets,
    }
  }

  function renderTimeline(list) {
    if (!timeline) return
    if (!list.length) {
      timeline.innerHTML = '<div class="card rel-empty">' + (isEn ? 'No releases published yet. Check <a href="' + releasesPageUrl + '" target="_blank" rel="noopener">GitHub Releases ↗</a>.' : '暂无已发布版本，请前往 <a href="' + releasesPageUrl + '" target="_blank" rel="noopener">GitHub Releases ↗</a> 查看。') + '</div>'
      return
    }
    timeline.innerHTML = list.map((rel, idx) => {
      const assets = rel.assets || []
      const winAsset = assets.find((a) => /setup.*\\.exe$/i.test(a.name)) || assets.find((a) => /\\.exe$/i.test(a.name))
      const macAsset = assets.find((a) => /\\.dmg$/i.test(a.name))
      const hasDl = Boolean(winAsset || macAsset)
      const dateStr = rel.publishedAt ? rel.publishedAt.slice(0, 10) : ''
      return '<article class="rel-item' + (idx === 0 ? ' is-latest' : '') + '">' +
        '<span class="rel-node" aria-hidden="true"></span>' +
        '<div class="card rel-card">' +
          '<div class="rel-card-head">' +
            '<div class="rel-card-left">' +
              '<span class="rel-tag">' + escHtml(rel.tag) + '</span>' +
              (idx === 0 ? '<span class="badge badge-green">' + (isEn ? 'Latest' : '最新版') + '</span>' : '') +
              (rel.prerelease ? '<span class="badge badge-brand">' + (isEn ? 'Pre-release' : '预览版') + '</span>' : '') +
              (!isRedundant(rel) ? '<span class="rel-name">' + escHtml(rel.name) + '</span>' : '') +
            '</div>' +
            '<div class="rel-card-right">' +
              (dateStr ? '<time datetime="' + escHtml(rel.publishedAt) + '">' + escHtml(dateStr) + '</time>' : '') +
              '<a href="' + escHtml(rel.htmlUrl) + '" target="_blank" rel="noopener">GitHub ↗</a>' +
            '</div>' +
          '</div>' +
          '<div class="prose rel-body">' + renderSimpleMd(rel.body, hasDl) + '</div>' +
          (hasDl ? '<div class="rel-assets">' +
            (winAsset ? '<a class="rel-asset-btn is-primary" href="' + escHtml(winAsset.downloadUrl) + '">' + icoWin + '<span>' + (isEn ? 'Windows' : '下载 Windows 版') + '</span>' + (winAsset.size ? '<span class="rel-asset-size">' + fmtBytes(winAsset.size) + '</span>' : '') + '</a>' : '') +
            (macAsset ? '<a class="rel-asset-btn" href="' + escHtml(macAsset.downloadUrl) + '">' + icoApple + '<span>' + (isEn ? 'macOS' : '下载 macOS 版') + '</span>' + (macAsset.size ? '<span class="rel-asset-size">' + fmtBytes(macAsset.size) + '</span>' : '') + '</a>' : '') +
          '</div>' : '') +
        '</div>' +
      '</article>'
    }).join('')
  }

  async function syncFromGithub() {
    try {
      const res = await fetch(apiUrl, { headers: { Accept: 'application/vnd.github+json' } })
      if (!res.ok) throw new Error('HTTP ' + res.status)
      const raw = await res.json()
      const list = Array.isArray(raw) ? raw.filter((r) => r && !r.draft && r.tag_name).map(normalizeGh) : []
      if (list.length) renderTimeline(list)
    } catch {
      try {
        const res = await fetch(fallbackUrl)
        if (res.ok) {
          const data = await res.json()
          const list = Array.isArray(data.releases) ? data.releases.map(normalizeGh) : []
          if (list.length) renderTimeline(list)
        }
      } catch {}
    }
  }

  syncFromGithub()
})()
</script>`

  writePage(`${lang}/releases/index.html`, pageShell({
    lang, title: t.releasesTitle, description: t.releasesDesc, activeNav: 'releases', routeSuffix: '/releases/', bodyHtml: releasesBody, extraScript: releasesScript,
  }))
}

function buildCloudflareMeta(registry, docsZh, docsEn, blogZh, blogEn) {
  const headers = `/registry.json
  Access-Control-Allow-Origin: *
  Content-Type: application/json; charset=utf-8
  Cache-Control: public, max-age=120

/releases.json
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
    '/', '/en/', '/en/plugins/', '/en/create/', '/en/releases/', '/en/docs/', '/en/blog/',
    '/zh/', '/zh/plugins/', '/zh/create/', '/zh/releases/', '/zh/docs/', '/zh/blog/',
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
buildRoundedFavicon()
const registry = buildPlugins()
const releases = await fetchReleasesSnapshot()
const docsZh = loadMarkdownCollection(path.join(ROOT, 'content', 'docs'), '/zh', false)
const docsEn = loadMarkdownCollection(path.join(ROOT, 'content', 'docs-en'), '/en', false)
const blogZh = loadMarkdownCollection(path.join(ROOT, 'content', 'blog'), '/zh', true)
const blogEn = loadMarkdownCollection(path.join(ROOT, 'content', 'blog-en'), '/en', true)

writeLangRedirectStub('index.html', '/', '声控台 · v2d')
writeLangRedirectStub('plugins/index.html', '/plugins/', 'Plugin Marketplace')
writeLangRedirectStub('create/index.html', '/create/', 'AI Plugin Guide')
writeLangRedirectStub('releases/index.html', '/releases/', 'Release Notes')
writeLangRedirectStub('docs/index.html', '/docs/', 'Documentation')
writeLangRedirectStub('blog/index.html', '/blog/', 'Blog')
for (const p of registry.plugins) {
  writeLangRedirectStub(`plugins/${p.id}/index.html`, `/plugins/${p.id}/`, p.name)
}

buildLangSite('zh', registry, docsZh, blogZh, releases)
buildLangSite('en', registry, docsEn, blogEn, releases)
buildMachineSpecs(registry)
buildCloudflareMeta(registry, docsZh, docsEn, blogZh, blogEn)

console.log(`Built product site: ${registry.plugins.length} plugins, ${releases.length} releases, ${docsEn.length}/${docsZh.length} docs, ${blogEn.length}/${blogZh.length} blog posts -> ${DIST_DIR}`)
