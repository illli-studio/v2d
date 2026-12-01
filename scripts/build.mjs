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
    navCreate: '制作插件',
    navDocs: '文档',
    navBlog: '博客',
    switchLabel: 'EN',
    otherLang: 'en',
    homeTitle: '开放插件广场与无线声控中枢',
    homeDesc: '声控台 (v2d) 官网与开放插件广场：声明式插件一键安装、单文件 .v2dplugin、可视化制作器与开发文档。',
    heroKicker: (n) => `开放插件生态 · 已收录 ${n} 款插件`,
    heroH1: '把手机变成电脑的<em>局域网声控中枢</em>',
    heroLead: '超低延迟局域网无线麦克风 + 微信小程序可滑动控制卡片。客户端本体零硬编码，所有插件均通过本网站一键安装、制作与分享。',
    ctaPlugins: (n) => `逛插件广场 (${n})`,
    ctaCreate: '30 秒制作插件',
    ctaDocs: '快速上手',
    copyUrl: '复制广场源',
    copied: '已复制!',
    featuredTitle: '精选插件',
    featuredSub: '桌面端「应用插件 → 插件广场」直接拉取以下列表，点一下即可安装并同步到微信小程序。',
    viewAllPlugins: '查看全部插件 →',
    whyTitle: '为所有人打造的开放插件生态',
    whySub: '不用写代码、不用画矢量图标、不用重新发版客户端——做一个插件就该这么简单。',
    whyCards: [
      ['零硬编码、即装即用', '桌面端默认保持极致纯净，按需从广场一键安装，装完即刻同步到微信小程序。'],
      ['Emoji 或图片皆可做图标', '选一个 Emoji 或拖入一张图片即可成包，零设计门槛，1 分钟就能做出好看的插件。'],
      ['单文件 .v2dplugin 分享', '图标、窗口识别与按键规则全部打包在一个 JSON 文件里，离线也能随手发给朋友。'],
      ['纯声明式、透明安全', '不包含任何可执行黑盒脚本，所有快捷键与动作在详情页源码中完全公开可审。'],
    ],
    latestBlog: '最新动态与教程',
    latestBlogSub: '了解开放生态、插件制作实战与更新日志。',
    allBlog: '全部文章 →',
    faqTitle: '常见问题',
    moreDocs: '更多文档 →',
    faqs: [
      ['桌面客户端如何自动获取这里的插件？', '桌面端已默认接入本网站的全球 CDN 索引源，打开「应用插件 → 插件广场」即可直接搜索与一键安装。'],
      ['没有 SVG 图标也能制作自己的插件吗？', '完全可以！在「制作插件」页面里可以直接点选 Emoji（如 🎬、🎵、📊）或上传任意 PNG/SVG 图片，自动内联打包为单文件。'],
      ['安装新插件后需要重新发布微信小程序吗？', '完全不需要。小程序完全由协议动态渲染，桌面端安装并开启新插件后会自动推送卡片到手机。'],
    ],
    pluginsTitle: '插件广场',
    pluginsSub: (n) => `共收录 <strong>${n}</strong> 款声明式插件 · 支持桌面端一键安装或下载 <code>.v2dplugin</code> 离线导入。`,
    btnNewPlugin: '+ 制作新插件',
    btnContribute: '投稿指南',
    searchPh: '搜索插件名称、标签或功能…',
    noMatch: '没有找到匹配的插件 — ',
    makeOne: '用可视化制作器做一个 →',
    cardDetail: '详情',
    cardDownload: '下载 .v2dplugin',
    backPlugins: '← 返回插件广场',
    copyInstallUrl: '复制安装链接',
    officialSite: '软件官网 ↗',
    hookBadge: '支持 Hook 状态同步',
    detailActionsTitle: (n) => `手机端按键列表（${n} 个）`,
    thLabel: '按键名称',
    thId: '动作 ID',
    thWhen: '显示条件',
    thExec: '执行能力',
    detailDetectTitle: '环境自动识别规则',
    detailInstallTitle: '如何安装',
    detailInstall1: (name) => `<strong>桌面端一键安装（推荐）</strong>：打开声控台桌面端 →「应用插件」→「插件广场」，找到 <strong>${name}</strong> 点「安装」。`,
    detailInstall2: '<strong>离线导入</strong>：点击上方「下载 .v2dplugin」，在桌面端点「导入插件」选中文件即可。',
    viewSource: '查看完整 plugin.json 源码',
    docsTitle: '文档中心',
    blogTitle: '官方博客',
    blogSub: '产品更新日志、插件制作实战与开放生态故事。',
    backBlog: '← 返回博客列表',
    footerRights: 'illli-studio · 声控台 v2d 开放插件生态 · MIT License',
    footerContribute: '投稿插件',
    footerRepo: 'GitHub 仓库',
    createTitle: '可视化插件制作器',
    createDesc: '选个 Emoji 图标、填几个快捷键，30 秒做出你的专属插件并导出 .v2dplugin。',
    createH1: '30 秒制作你的插件',
    createLead: '无需写代码，也不用找矢量图标：点选 Emoji 或上传图片，添加几个快捷键按钮，即可导出 <code>.v2dplugin</code> 导入桌面端立即使用。',
    createGuideLink: '投稿上架指南 →',
    createQuickTpl: '一键套用模板：',
    tplObs: '🎬 OBS 录屏',
    tplPpt: '📊 PPT 翻页',
    tplMusic: '🎵 音乐遥控',
    step1: '1. 基本信息与图标',
    fId: '插件 ID（小写字母/数字/-）',
    fName: '插件显示名称',
    fAuthor: '作者名（GitHub ID）',
    fCat: '分类',
    fDesc: '一句话简介',
    fWin: '目标窗口关键字（逗号分隔）',
    fIconMode: '图标（点选 Emoji，或上传本地图片 / SVG）',
    fUploadImg: '上传图片 / SVG',
    fBg: '图标底色',
    step2: '2. 手机端按键列表',
    addAct: '+ 添加按键',
    pvCardTitle: '手机端卡片预览',
    pvRunning: '● 运行中',
    pvValid: '格式有效',
    pvInvalid: '请填写 ID 与名称',
    btnDownloadPkg: '下载 .v2dplugin',
    btnCopyJson: '复制 JSON',
    btnSubmitGh: '去 GitHub 投稿 ↗',
    jsonPreview: '实时生成的 plugin.json',
    actPhLabel: '按键名',
    actDel: '删',
    actTypes: [
      ['focus', '切窗/启动'],
      ['hotkey', '快捷键'],
      ['send_text', '发送文字'],
      ['compose', '弹窗输入'],
      ['reset', '刷新状态'],
    ],
  },
  en: {
    htmlLang: 'en',
    brand: 'v2d',
    navHome: 'Home',
    navPlugins: 'Marketplace',
    navCreate: 'Studio',
    navDocs: 'Docs',
    navBlog: 'Blog',
    switchLabel: '中文',
    otherLang: 'zh',
    homeTitle: 'Open Plugin Marketplace & Wireless Voice Deck',
    homeDesc: 'v2d official site & open plugin marketplace: one-click declarative plugins, portable .v2dplugin files, Visual Studio, docs & blog.',
    heroKicker: (n) => `Open Plugin Ecosystem · ${n} Plugins Available`,
    heroH1: 'Turn Your Phone Into a <em>LAN Voice Deck</em>',
    heroLead: 'Ultra-low-latency local Wi-Fi microphone + swipeable WeChat Mini Program control cards. Zero hardcoded apps — install, build, and share plugins openly right here.',
    ctaPlugins: (n) => `Browse Marketplace (${n})`,
    ctaCreate: 'Build a Plugin in 30s',
    ctaDocs: 'Quick Start',
    copyUrl: 'Copy Registry URL',
    copied: 'Copied!',
    featuredTitle: 'Featured Plugins',
    featuredSub: 'The desktop app fetches this exact catalog live — click Install and cards sync straight to your phone.',
    viewAllPlugins: 'View All Plugins →',
    whyTitle: 'Built for an Effortless Plugin Ecosystem',
    whySub: 'No coding, no SVG hunting, no client rebuilds — creating and sharing a plugin should take seconds.',
    whyCards: [
      ['Zero Hardcoding', 'Fresh installs stay completely clean. Install only what you use from the marketplace and sync to mobile instantly.'],
      ['Emoji or Image Icons', 'Pick any Emoji in one tap or upload a PNG/SVG — anyone can design a crisp plugin card in 60 seconds.'],
      ['Portable .v2dplugin Files', 'Icons, window matching, and actions bundle into one self-contained JSON file you can share anywhere.'],
      ['Pure Declarative & Safe', 'No hidden scripts or arbitrary code. Every hotkey and action is transparent on each plugin detail page.'],
    ],
    latestBlog: 'Latest Posts & Guides',
    latestBlogSub: 'Ecosystem updates, plugin tutorials, and design notes.',
    allBlog: 'All Posts →',
    faqTitle: 'Frequently Asked Questions',
    moreDocs: 'More Docs →',
    faqs: [
      ['How does the desktop app stay synced with this marketplace?', 'v2d Desktop fetches our global CDN registry automatically. Open Plugins → Marketplace to search and one-click install any plugin.'],
      ['Can I make a plugin without an SVG icon?', 'Yes! In Visual Plugin Studio you can pick any Emoji (like 🎬, 🎵, 📊) or upload a local PNG/SVG image — it embeds cleanly into one .v2dplugin file.'],
      ['Do I need to rebuild the Mini Program for new plugins?', 'Never. The Mini Program is 100% protocol-driven (SDUI) and renders every installed plugin card automatically.'],
    ],
    pluginsTitle: 'Plugin Marketplace',
    pluginsSub: (n) => `<strong>${n}</strong> open declarative plugins · Install directly inside v2d Desktop or download <code>.v2dplugin</code> bundles.`,
    btnNewPlugin: '+ Create Plugin',
    btnContribute: 'Submit Guide',
    searchPh: 'Search plugins by name, tag, or feature…',
    noMatch: 'No matching plugins — ',
    makeOne: 'build one in Visual Studio →',
    cardDetail: 'Details',
    cardDownload: 'Download .v2dplugin',
    backPlugins: '← Back to Marketplace',
    copyInstallUrl: 'Copy Package URL',
    officialSite: 'Website ↗',
    hookBadge: 'Hook Sync Supported',
    detailActionsTitle: (n) => `Mobile Deck Actions (${n})`,
    thLabel: 'Button',
    thId: 'Action ID',
    thWhen: 'Condition',
    thExec: 'Primitive',
    detailDetectTitle: 'Auto-Detection Rules',
    detailInstallTitle: 'How to Install',
    detailInstall1: (name) => `<strong>One-Click in Desktop (Recommended)</strong>: Open v2d Desktop → Plugins → Marketplace, find <strong>${name}</strong> and click Install.`,
    detailInstall2: '<strong>Offline File Import</strong>: Click Download .v2dplugin above, then click Import Plugin in v2d Desktop.',
    viewSource: 'View raw plugin.json source',
    docsTitle: 'Documentation',
    blogTitle: 'Blog',
    blogSub: 'Release announcements, plugin tutorials, and open ecosystem stories.',
    backBlog: '← Back to Blog',
    footerRights: 'illli-studio · v2d Open Plugin Ecosystem · MIT License',
    footerContribute: 'Submit Plugin',
    footerRepo: 'GitHub Repo',
    createTitle: 'Visual Plugin Studio',
    createDesc: 'Pick an Emoji icon, map a few hotkeys, and export a ready-to-import .v2dplugin in 30 seconds.',
    createH1: 'Build a Plugin in 30 Seconds',
    createLead: 'Zero coding or SVG tools needed: pick an Emoji or upload an image, add your shortcut buttons, and export a single <code>.v2dplugin</code> file.',
    createGuideLink: 'Submission Guide →',
    createQuickTpl: 'Quick templates:',
    tplObs: '🎬 OBS Recorder',
    tplPpt: '📊 Slide Deck',
    tplMusic: '🎵 Music Remote',
    step1: '1. Identity & Icon',
    fId: 'Plugin ID (lowercase / numbers / -)',
    fName: 'Display Name',
    fAuthor: 'Author (GitHub handle)',
    fCat: 'Category',
    fDesc: 'Short Description',
    fWin: 'Window Keywords (comma-separated)',
    fIconMode: 'Icon (Click an Emoji or upload PNG / SVG)',
    fUploadImg: 'Upload Image / SVG',
    fBg: 'Icon Background',
    step2: '2. Mobile Deck Buttons',
    addAct: '+ Add Button',
    pvCardTitle: 'Live Mobile Card Preview',
    pvRunning: '● Running',
    pvValid: 'Valid Schema',
    pvInvalid: 'Check ID & Name',
    btnDownloadPkg: 'Download .v2dplugin',
    btnCopyJson: 'Copy JSON',
    btnSubmitGh: 'Submit on GitHub ↗',
    jsonPreview: 'Generated plugin.json',
    actPhLabel: 'Button label',
    actDel: 'Del',
    actTypes: [
      ['focus', 'Focus / Launch'],
      ['hotkey', 'Hotkey'],
      ['send_text', 'Send Text'],
      ['compose', 'Text Modal'],
      ['reset', 'Refresh'],
    ],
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
      return t // Emoji / symbol icon!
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
    if (href.startsWith('/') && !href.startsWith('/en/') && !href.startsWith('/zh/') && !href.startsWith('/downloads/') && !href.startsWith('/assets/') && href !== '/registry.json') {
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
  --bg: #f6f7fd;
  --surface: rgba(255, 255, 255, 0.88);
  --card: #ffffff;
  --ink: #141522;
  --ink2: #5b6074;
  --ink3: #8b90a3;
  --line: rgba(20, 24, 52, 0.085);
  --brand: #554af5;
  --brand-deep: #4338ca;
  --brand-soft: rgba(85, 74, 245, 0.1);
  --green: #167c2c;
  --green-soft: rgba(40, 205, 65, 0.13);
  --radius: 18px;
}
* { box-sizing: border-box; margin: 0; }
html { scroll-behavior: smooth; }
body {
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "Microsoft YaHei", sans-serif;
  background:
    radial-gradient(ellipse 90% 42% at 15% -6%, rgba(99, 102, 241, 0.14), transparent 62%),
    radial-gradient(ellipse 80% 40% at 88% 6%, rgba(139, 92, 246, 0.11), transparent 60%),
    linear-gradient(180deg, #f8f9ff 0%, #f3f5fc 60%, #eff2fb 100%);
  color: var(--ink); line-height: 1.65; min-height: 100vh;
}
a { color: var(--brand); text-decoration: none; }
a:hover { text-decoration: underline; }
.wrap { max-width: 1080px; margin: 0 auto; padding: 0 24px; }

.site-header {
  position: sticky; top: 0; z-index: 40;
  background: rgba(248, 249, 255, 0.8);
  backdrop-filter: blur(22px) saturate(180%);
  border-bottom: 1px solid var(--line);
}
.header-inner { display: flex; align-items: center; justify-content: space-between; gap: 16px; height: 64px; }
.brand { display: inline-flex; align-items: center; gap: 10px; color: var(--ink); font-weight: 740; font-size: 16px; letter-spacing: -0.3px; }
.brand:hover { text-decoration: none; }
.brand img { width: 32px; height: 32px; border-radius: 9px; box-shadow: 0 4px 12px rgba(85, 74, 245, 0.22); }
.brand-tag { font-size: 11px; font-weight: 620; color: var(--brand); background: var(--brand-soft); padding: 2px 8px; border-radius: 999px; }
.nav { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
.nav a { color: var(--ink2); font-size: 14px; font-weight: 550; padding: 6px 12px; border-radius: 999px; transition: background 0.16s, color 0.16s; }
.nav a:hover, .nav a.active { color: var(--ink); background: rgba(85, 74, 245, 0.09); text-decoration: none; }
.nav a.active { color: var(--brand); font-weight: 640; }
.lang-pill {
  border: 1px solid var(--line); background: var(--card); color: var(--ink) !important;
  font-size: 12.5px !important; font-weight: 650 !important; padding: 5px 11px !important; margin-left: 6px;
}

.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 7px;
  height: 42px; padding: 0 18px; border-radius: 12px; border: 1px solid var(--line);
  background: var(--card); color: var(--ink); font-size: 14px; font-weight: 600; cursor: pointer;
  transition: transform 0.14s ease, box-shadow 0.16s ease;
}
.btn:hover { text-decoration: none; transform: translateY(-1px); box-shadow: 0 8px 20px rgba(20, 24, 52, 0.08); }
.btn-primary {
  background: linear-gradient(145deg, #6256ff, #4c40ec); border-color: transparent; color: #fff;
  box-shadow: 0 8px 22px rgba(85, 74, 245, 0.28);
}
.btn-sm { height: 34px; padding: 0 13px; border-radius: 10px; font-size: 13px; }

.hero { padding: 48px 0 32px; }
.hero-box {
  position: relative; overflow: hidden; border-radius: 28px; padding: 50px 44px;
  background:
    radial-gradient(ellipse 80% 70% at 80% 10%, rgba(124, 92, 255, 0.36), transparent 60%),
    radial-gradient(ellipse 65% 60% at 15% 100%, rgba(56, 189, 248, 0.22), transparent 62%),
    linear-gradient(150deg, #121226 0%, #191834 55%, #0e0f1d 100%);
  color: #f4f5ff; box-shadow: 0 28px 68px rgba(18, 20, 48, 0.24);
  border: 1px solid rgba(255, 255, 255, 0.1);
}
.hero-kicker {
  display: inline-flex; align-items: center; gap: 8px; padding: 5px 14px; border-radius: 999px;
  background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.14);
  font-size: 12.5px; font-weight: 560; color: #d8d5ff; margin-bottom: 18px;
}
.hero-dot { width: 7px; height: 7px; border-radius: 50%; background: #4ade80; box-shadow: 0 0 10px #4ade80; }
.hero h1 { font-size: clamp(28px, 4.4vw, 46px); font-weight: 800; line-height: 1.18; letter-spacing: -0.03em; max-width: 680px; }
.hero h1 em { font-style: normal; background: linear-gradient(90deg, #a5b4fc, #c4b5fd, #67e8f9); -webkit-background-clip: text; color: transparent; }
.hero-lead { margin-top: 16px; font-size: 16px; color: rgba(226, 232, 255, 0.78); max-width: 600px; }
.hero-actions { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-top: 26px; }
.hero .btn-ghost { background: rgba(255, 255, 255, 0.1); border-color: rgba(255, 255, 255, 0.16); color: #fff; }
.registry-copy-bar {
  margin-top: 22px; display: inline-flex; align-items: center; gap: 10px; max-width: 100%;
  padding: 8px 10px 8px 14px; border-radius: 13px;
  background: rgba(8, 10, 22, 0.65); border: 1px solid rgba(255, 255, 255, 0.12);
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 12.5px; color: #cbd5f5;
}
.registry-copy-bar code { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.copy-pill {
  flex: none; border: 0; border-radius: 8px; padding: 6px 12px; min-width: 96px;
  background: var(--brand); color: #fff; font-size: 12px; font-weight: 620; cursor: pointer;
}

.sec { padding: 32px 0; }
.sec-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; margin-bottom: 20px; flex-wrap: wrap; }
.sec-head h1, .sec-head h2 { font-size: 26px; font-weight: 780; letter-spacing: -0.02em; }
.sec-head p { color: var(--ink2); font-size: 14.5px; margin-top: 4px; }

.card {
  background: var(--surface); backdrop-filter: blur(18px);
  border: 1px solid rgba(255, 255, 255, 0.96);
  box-shadow: 0 10px 28px rgba(24, 30, 74, 0.055), 0 1px 2px rgba(24, 30, 74, 0.03);
  border-radius: var(--radius); padding: 20px;
}

.plugin-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
.plugin-card { display: flex; flex-direction: column; gap: 12px; transition: transform 0.16s ease, box-shadow 0.18s ease; }
.plugin-card:hover { transform: translateY(-2px); box-shadow: 0 16px 36px rgba(24, 30, 74, 0.09); }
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
.pc-sub { font-size: 12px; color: var(--ink3); margin-top: 2px; }
.pc-desc { font-size: 13.5px; color: var(--ink2); line-height: 1.55; }
.chips { display: flex; flex-wrap: wrap; gap: 6px; }
.chip { font-size: 11.5px; color: var(--ink2); background: rgba(15, 23, 42, 0.045); padding: 3px 9px; border-radius: 7px; }
.pc-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: auto; padding-top: 8px; border-top: 1px solid var(--line); }

.feat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 14px; }
.feat-card h3 { font-size: 15.5px; font-weight: 720; margin-bottom: 6px; }
.feat-card p { font-size: 13.5px; color: var(--ink2); }

.market-bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin: 16px 0 18px; }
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

/* Creator Studio */
.tpl-bar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; font-size: 13px; color: var(--ink2); }
.creator-grid { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr); gap: 18px; align-items: start; }
.form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.field { display: flex; flex-direction: column; gap: 5px; font-size: 12.5px; font-weight: 600; color: var(--ink2); }
.field.full { grid-column: 1 / -1; }
.field input, .field select {
  font: inherit; font-weight: 450; color: var(--ink); background: #f8f9fe;
  border: 1px solid var(--line); border-radius: 10px; padding: 9px 12px; outline: none;
}
.field input:focus, .field select:focus { border-color: var(--brand); background: #fff; }
.emoji-row { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.emoji-btn {
  width: 34px; height: 34px; border-radius: 10px; border: 1px solid var(--line); background: #fff;
  font-size: 18px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center;
}
.emoji-btn.active { border-color: var(--brand); background: var(--brand-soft); box-shadow: 0 0 0 2px var(--brand-soft); }
.swatch-btn { width: 24px; height: 24px; border-radius: 999px; border: 1.5px solid rgba(15,23,42,0.14); cursor: pointer; }
.action-item { display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 8px; padding: 10px; border-radius: 12px; background: #f7f8fe; border: 1px solid var(--line); align-items: center; }
.phone-preview { border-radius: 26px; padding: 20px; background: linear-gradient(180deg, #f5f6fe, #eceffa); border: 1px solid rgba(85, 74, 245, 0.14); }
.phone-preview-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.phone-preview-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.phone-tile {
  padding: 14px; border-radius: 18px; background: rgba(255,255,255,0.92); border: 1px solid #fff;
  box-shadow: 0 6px 16px rgba(24, 30, 74, 0.06); min-height: 76px; display: flex; flex-direction: column; justify-content: flex-end;
}
.phone-tile.primary { background: linear-gradient(148deg, #272446, #151424); color: #fff; border-color: rgba(255,255,255,0.12); }
.phone-tile strong { font-size: 14px; }
.phone-tile span { font-size: 11px; opacity: 0.72; }

.site-footer { margin-top: 48px; border-top: 1px solid var(--line); padding: 28px 0 42px; font-size: 13px; color: var(--ink3); }
.footer-inner { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 14px; }
.footer-links { display: flex; gap: 16px; flex-wrap: wrap; }
.footer-links a { color: var(--ink2); }

@media (max-width: 820px) {
  .hero-box { padding: 34px 22px; }
  .docs-layout, .creator-grid, .form-grid { grid-template-columns: 1fr; }
  .docs-nav { position: static; }
  .prose { padding: 22px 18px; }
  .action-item { grid-template-columns: 1fr 1fr; }
  .search-input { width: 100%; }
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
      <a href="${prefix}/docs/contribute-plugin/">${esc(t.footerContribute)}</a>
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

function buildRootAutoRedirect() {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>v2d — 声控台 | Open Plugin Marketplace</title>
<meta name="description" content="v2d (声控台) Official Site & Open Plugin Marketplace — Turn your phone into a low-latency LAN wireless mic & control deck.">
<link rel="icon" href="/assets/logo.png" type="image/png">
<link rel="alternate" hreflang="zh-CN" href="${SITE_ORIGIN}/zh/">
<link rel="alternate" hreflang="en" href="${SITE_ORIGIN}/en/">
<script>
(() => {
  let saved = ''
  try { saved = localStorage.getItem('v2d-lang') || '' } catch {}
  const langs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en']).map((s) => String(s).toLowerCase())
  const isZh = saved ? saved === 'zh' : langs.some((l) => l.startsWith('zh'))
  window.location.replace(isZh ? '/zh/' : '/en/')
})()
</script>
<style>body{font-family:-apple-system,sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;background:#f6f7fd;color:#141522}.box{text-align:center}a{color:#554af5;font-weight:600;margin:0 12px}</style>
</head>
<body>
<div class="box">
  <p>Redirecting to your language…</p>
  <p style="margin-top:12px"><a href="/zh/">简体中文</a> · <a href="/en/">English</a></p>
</div>
</body>
</html>`
  writePage('index.html', html)
}

function buildLangSite(lang, registry, docs, blog) {
  const t = I18N[lang]
  const prefix = `/${lang}`
  const cdnRegistry = `${SITE_ORIGIN}/registry.json`

  // 1. Home
  const homeBody = `
<section class="hero">
  <div class="wrap">
    <div class="hero-box">
      <div class="hero-kicker"><span class="hero-dot"></span>${esc(t.heroKicker(registry.plugins.length))}</div>
      <h1>${t.heroH1}</h1>
      <p class="hero-lead">${esc(t.heroLead)}</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="${prefix}/plugins/">${esc(t.ctaPlugins(registry.plugins.length))}</a>
        <a class="btn btn-ghost" href="${prefix}/create/">${esc(t.ctaCreate)}</a>
        <a class="btn btn-ghost" href="${prefix}/docs/getting-started/">${esc(t.ctaDocs)}</a>
      </div>
      <div class="registry-copy-bar">
        <code>${esc(cdnRegistry)}</code>
        <button class="copy-pill" type="button" data-copy="${esc(cdnRegistry)}">${esc(t.copyUrl)}</button>
      </div>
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

  writePage(`${lang}/index.html`, pageShell({
    lang, title: t.homeTitle, description: t.homeDesc, activeNav: 'home', routeSuffix: '/', bodyHtml: homeBody,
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

  // 4. Visual Plugin Studio (Emoji Picker + Image Upload + Quick Templates!)
  const emojis = ['🎬', '🎵', '📊', '🤖', '⚡', '💻', '📝', '🎮', '🎧', '🌐', '📷', '🔥']
  const swatches = ['#eef2ff', '#ffffff', '#ecfdf5', '#fff7ed', '#fef2f2', '#f3e8ff', '#141522']
  const createBody = `
<section class="sec" style="padding-top:32px">
  <div class="wrap">
    <div class="sec-head">
      <div><h1>${esc(t.createH1)}</h1><p>${t.createLead}</p></div>
      <a class="btn btn-sm" href="${prefix}/docs/contribute-plugin/">${esc(t.createGuideLink)}</a>
    </div>

    <div class="tpl-bar">
      <span>${esc(t.createQuickTpl)}</span>
      <button type="button" class="btn btn-sm" data-tpl="obs">${esc(t.tplObs)}</button>
      <button type="button" class="btn btn-sm" data-tpl="ppt">${esc(t.tplPpt)}</button>
      <button type="button" class="btn btn-sm" data-tpl="music">${esc(t.tplMusic)}</button>
    </div>

    <div class="creator-grid">
      <div class="card" style="display:flex;flex-direction:column;gap:16px">
        <h3 style="font-size:15px">${esc(t.step1)}</h3>
        <div class="form-grid">
          <label class="field">${esc(t.fId)}<input id="c-id" value="obs-studio"></label>
          <label class="field">${esc(t.fName)}<input id="c-name" value="OBS Studio"></label>
          <label class="field">${esc(t.fAuthor)}<input id="c-author" value="community"></label>
          <label class="field">${esc(t.fCat)}
            <select id="c-cat">
              ${CATEGORIES.filter((c) => c.id !== 'all').map((c) => `<option value="${c.id}"${c.id === 'media' ? ' selected' : ''}>${esc(c[lang])}</option>`).join('')}
            </select>
          </label>
          <label class="field full">${esc(t.fDesc)}<input id="c-desc" value="${lang === 'en' ? 'Control OBS recording, scenes, and mute from your phone' : '手机一键控制 OBS 开始/停止录制、切场景与静音'}"></label>
          <label class="field full">${esc(t.fWin)}<input id="c-win" value="obs, obs64"></label>

          <div class="field full">
            <span>${esc(t.fIconMode)}</span>
            <div class="emoji-row" id="c-emoji-row">
              ${emojis.map((em, i) => `<button type="button" class="emoji-btn${i === 0 ? ' active' : ''}" data-emoji="${em}">${em}</button>`).join('')}
              <label class="btn btn-sm" style="margin-left:4px">${esc(t.fUploadImg)}<input id="c-img-file" type="file" accept="image/png,image/svg+xml,image/jpeg,image/webp" style="display:none"></label>
            </div>
          </div>

          <div class="field full">
            <span>${esc(t.fBg)}</span>
            <div class="emoji-row">
              ${swatches.map((hex) => `<button type="button" class="swatch-btn" style="background:${hex}" data-bg="${hex}" aria-label="${hex}"></button>`).join('')}
              <input id="c-bg" value="#eef2ff" style="width:110px;padding:5px 9px;font-size:12px">
            </div>
          </div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;margin-top:4px">
          <h3 style="font-size:15px">${esc(t.step2)}</h3>
          <button type="button" class="btn btn-sm" id="c-add-act">${esc(t.addAct)}</button>
        </div>
        <div id="c-actions" style="display:flex;flex-direction:column;gap:8px"></div>
      </div>

      <div style="display:flex;flex-direction:column;gap:14px;position:sticky;top:84px">
        <div class="card">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">
            <strong style="font-size:14px">${esc(t.pvCardTitle)}</strong>
            <span class="badge badge-green" id="c-valid-badge">${esc(t.pvValid)}</span>
          </div>
          <div class="phone-preview">
            <div class="phone-preview-head">
              <div style="display:flex;align-items:center;gap:10px">
                <div id="pv-icon" class="p-icon" style="width:36px;height:36px;border-radius:10px;background:#eef2ff;font-size:20px">🎬</div>
                <strong id="pv-title" style="font-size:19px">OBS Studio</strong>
              </div>
              <span class="badge badge-green">${esc(t.pvRunning)}</span>
            </div>
            <div class="phone-preview-grid" id="pv-grid"></div>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">
            <button type="button" class="btn btn-primary btn-sm" id="c-download">${esc(t.btnDownloadPkg)}</button>
            <button type="button" class="btn btn-sm" id="c-copy">${esc(t.btnCopyJson)}</button>
            <a class="btn btn-sm" href="https://github.com/${SITE_REPO}/issues/new?template=plugin-submission.yml" target="_blank" rel="noopener">${esc(t.btnSubmitGh)}</a>
          </div>
        </div>

        <div class="card">
          <strong style="font-size:13px;display:block;margin-bottom:8px">${esc(t.jsonPreview)}</strong>
          <pre class="code-block" style="max-height:260px;margin:0"><code id="c-output"></code></pre>
        </div>
      </div>
    </div>
  </div>
</section>`

  const createScript = `<script>
(() => {
  const isEn = ${lang === 'en' ? 'true' : 'false'}
  const TPLS = {
    obs: {
      id: 'obs-studio', name: 'OBS Studio', category: 'media', icon: '🎬', bg: '#eef2ff', win: 'obs, obs64',
      desc: isEn ? 'Control OBS recording, scenes, and mute from your phone' : '手机一键控制 OBS 开始/停止录制、切场景与静音',
      actions: [
        { label: isEn ? 'Focus OBS' : '切到 OBS', execType: 'focus', value: '' },
        { label: isEn ? 'Start/Stop Rec' : '开始/停止录制', execType: 'hotkey', value: 'Ctrl + Shift + R' },
        { label: isEn ? 'Mute Mic' : '静音切换', execType: 'hotkey', value: 'Ctrl + Shift + M' },
      ]
    },
    ppt: {
      id: 'powerpoint', name: isEn ? 'Slide Deck' : 'PPT 演示', category: 'office', icon: '📊', bg: '#fff7ed', win: 'powerpoint, wpp, keynote',
      desc: isEn ? 'Control presentation slides right from your phone' : '手机变身无线翻页笔：开始放映、上下翻页与退出',
      actions: [
        { label: isEn ? 'Start Show' : '开始放映', execType: 'hotkey', value: 'F5' },
        { label: isEn ? 'Next Slide' : '下一页', execType: 'hotkey', value: 'Right' },
        { label: isEn ? 'Prev Slide' : '上一页', execType: 'hotkey', value: 'Left' },
        { label: isEn ? 'Exit Show' : '退出放映', execType: 'hotkey', value: 'Esc' },
      ]
    },
    music: {
      id: 'music-remote', name: isEn ? 'Music Player' : '音乐遥控', category: 'media', icon: '🎵', bg: '#ecfdf5', win: 'spotify, cloudmusic, qqmusic',
      desc: isEn ? 'Play/pause and switch tracks from across the room' : '手机快捷播放暂停、切歌与调节桌面音乐软件',
      actions: [
        { label: isEn ? 'Play / Pause' : '播放 / 暂停', execType: 'hotkey', value: 'Space' },
        { label: isEn ? 'Next Track' : '下一首', execType: 'hotkey', value: 'Ctrl + Right' },
        { label: isEn ? 'Prev Track' : '上一首', execType: 'hotkey', value: 'Ctrl + Left' },
        { label: isEn ? 'Focus App' : '切到窗口', execType: 'focus', value: '' },
      ]
    }
  }

  let currentIcon = '🎬'
  let actions = TPLS.obs.actions.map((a) => ({ ...a }))
  const $ = (id) => document.getElementById(id)
  const actList = $('c-actions')
  const actOptions = ${JSON.stringify(t.actTypes)}

  function renderActionRows() {
    actList.innerHTML = ''
    actions.forEach((a, idx) => {
      const row = document.createElement('div')
      row.className = 'action-item'
      const opts = actOptions.map(([v, l]) => \`<option value="\${v}" \${a.execType===v?'selected':''}>\${l}</option>\`).join('')
      row.innerHTML = \`
        <input data-k="label" value="\${a.label}" placeholder="${esc(t.actPhLabel)}">
        <select data-k="execType">\${opts}</select>
        <input data-k="value" value="\${a.value}" placeholder="\${a.execType==='hotkey'?'Ctrl + S':a.execType==='send_text'?'Hello':''}">
        <button type="button" class="btn btn-sm" data-del="1">${esc(t.actDel)}</button>
      \`
      row.querySelectorAll('input,select').forEach((el) => {
        el.addEventListener('input', () => {
          a[el.dataset.k] = el.value
          if (el.dataset.k === 'execType') renderActionRows()
          update()
        })
      })
      row.querySelector('[data-del]').addEventListener('click', () => {
        actions.splice(idx, 1); renderActionRows(); update()
      })
      actList.appendChild(row)
    })
  }

  function buildManifest() {
    const id = ($('c-id').value || '').trim().toLowerCase()
    const name = ($('c-name').value || '').trim()
    const winPats = ($('c-win').value || '').split(',').map((s) => s.trim()).filter(Boolean)
    return {
      schemaVersion: 2,
      id,
      name,
      version: '1.0.0',
      author: ($('c-author').value || 'community').trim(),
      category: $('c-cat').value,
      tags: [],
      description: ($('c-desc').value || '').trim(),
      icon: currentIcon,
      iconBg: ($('c-bg').value || '#ffffff').trim(),
      detect: { windowPatterns: winPats.length ? winPats : [id || 'app'] },
      hook: { schema: 'none', configPaths: [], events: [] },
      actions: actions.map((a, idx) => {
        const base = {
          id: 'act_' + (idx + 1),
          label: a.label || 'Action',
          icon: a.execType === 'focus' ? 'window' : a.execType === 'compose' || a.execType === 'send_text' ? 'send' : a.execType === 'reset' ? 'refresh' : 'command',
          kind: idx === 0 ? 'primary' : 'secondary',
          when: 'always',
        }
        if (a.value && a.execType === 'hotkey') base.hint = a.value
        if (a.execType === 'compose') { base.ui = 'compose'; base.exec = { type: 'send_text' } }
        else if (a.execType === 'hotkey') { base.exec = { type: 'hotkey', chord: a.value || 'Enter' } }
        else if (a.execType === 'send_text') { base.exec = { type: 'send_text', text: a.value || 'Continue' } }
        else if (a.execType === 'reset') { base.exec = { type: 'reset' } }
        else { base.exec = { type: 'focus' } }
        return base
      }),
    }
  }

  function update() {
    const m = buildManifest()
    const ok = /^[a-z0-9][a-z0-9-_]{0,48}$/.test(m.id) && m.name.length > 0 && m.actions.length > 0
    const badge = $('c-valid-badge')
    badge.textContent = ok ? '${esc(t.pvValid)}' : '${esc(t.pvInvalid)}'
    badge.className = 'badge ' + (ok ? 'badge-green' : '')
    $('pv-title').textContent = m.name || 'Plugin'
    const pvIcon = $('pv-icon')
    pvIcon.style.background = m.iconBg || '#ffffff'
    if (m.icon && m.icon.startsWith('data:')) {
      pvIcon.innerHTML = '<img src="' + m.icon + '" style="width:22px;height:22px;object-fit:contain">'
    } else {
      pvIcon.textContent = m.icon || (m.name || '?').slice(0, 1).toUpperCase()
    }
    $('pv-grid').innerHTML = m.actions
      .map((a) => \`<div class="phone-tile \${a.kind}"><strong>\${a.label}</strong>\${a.hint ? '<span>' + a.hint + '</span>' : ''}</div>\`)
      .join('')
    $('c-output').textContent = JSON.stringify(m, null, 2)
  }

  document.querySelectorAll('[data-tpl]').forEach((btn) => btn.addEventListener('click', () => {
    const tpl = TPLS[btn.dataset.tpl]
    if (!tpl) return
    $('c-id').value = tpl.id; $('c-name').value = tpl.name; $('c-cat').value = tpl.category
    $('c-desc').value = tpl.desc; $('c-win').value = tpl.win; $('c-bg').value = tpl.bg
    currentIcon = tpl.icon
    document.querySelectorAll('.emoji-btn').forEach((b) => b.classList.toggle('active', b.dataset.emoji === currentIcon))
    actions = tpl.actions.map((a) => ({ ...a }))
    renderActionRows(); update()
  }))

  document.querySelectorAll('.emoji-btn').forEach((btn) => btn.addEventListener('click', () => {
    currentIcon = btn.dataset.emoji || '⚡'
    document.querySelectorAll('.emoji-btn').forEach((b) => b.classList.remove('active'))
    btn.classList.add('active')
    update()
  }))

  document.querySelectorAll('.swatch-btn').forEach((btn) => btn.addEventListener('click', () => {
    $('c-bg').value = btn.dataset.bg || '#ffffff'
    update()
  }))

  $('c-img-file').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0]
    e.target.value = ''
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        currentIcon = reader.result
        document.querySelectorAll('.emoji-btn').forEach((b) => b.classList.remove('active'))
        update()
      }
    }
    reader.readAsDataURL(file)
  })

  $('c-add-act').addEventListener('click', () => {
    actions.push({ label: isEn ? 'New Button' : '新按键', execType: 'hotkey', value: 'Ctrl + S' })
    renderActionRows(); update()
  })
  ;['c-id','c-name','c-author','c-cat','c-desc','c-win','c-bg'].forEach((id) => $(id).addEventListener('input', update))
  $('c-copy').addEventListener('click', async () => {
    await navigator.clipboard.writeText($('c-output').textContent)
    $('c-copy').textContent = '${esc(t.copied)}'
    setTimeout(() => { $('c-copy').textContent = '${esc(t.btnCopyJson)}' }, 1500)
  })
  $('c-download').addEventListener('click', () => {
    const m = buildManifest()
    const blob = new Blob([JSON.stringify(m, null, 2) + '\\n'], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = (m.id || 'my-plugin') + '.v2dplugin'
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url)
  })

  renderActionRows(); update()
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
`
  fs.writeFileSync(path.join(DIST_DIR, '_headers'), headers, 'utf8')
  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`, 'utf8')

  const urls = [
    '/',
    '/en/', '/en/plugins/', '/en/create/', '/en/docs/', '/en/blog/',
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

buildRootAutoRedirect()
buildLangSite('zh', registry, docsZh, blogZh)
buildLangSite('en', registry, docsEn, blogEn)
buildCloudflareMeta(registry, docsZh, docsEn, blogZh, blogEn)

console.log(`Built bilingual v2d site: ${registry.plugins.length} plugins, ${docsEn.length}/${docsZh.length} docs, ${blogEn.length}/${blogZh.length} blog posts -> ${DIST_DIR}`)
