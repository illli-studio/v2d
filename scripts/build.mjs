#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const PLUGINS_DIR = path.join(ROOT, 'plugins')
const PLUGINS_DIST = path.join(PLUGINS_DIR, 'dist')
const DOCS_DIR = path.join(ROOT, 'content', 'docs')
const BLOG_DIR = path.join(ROOT, 'content', 'blog')
const PUBLIC_DIR = path.join(ROOT, 'public')
const DIST_DIR = path.join(ROOT, 'dist')

const SITE_REPO = 'illli-studio/v2d'
const APP_REPO = 'ITELMN/v2d'
const BRANCH = 'main'
const SITE_ORIGIN = (process.env.SITE_URL || `https://v2d-site.pages.dev`).replace(/\/+$/, '')

const CATEGORIES = [
  { id: 'all', label: '全部' },
  { id: 'ai', label: 'AI 助手' },
  { id: 'media', label: '影音直播' },
  { id: 'office', label: '办公演示' },
  { id: 'tools', label: '效率工具' },
]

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

function loadIconDataUri(dir, manifest) {
  if (typeof manifest.icon === 'string' && manifest.icon.trim()) {
    const t = manifest.icon.trim()
    if (t.startsWith('data:') || t.startsWith('https://') || t.startsWith('http://')) return t
    if (t.startsWith('<svg')) {
      return 'data:image/svg+xml;base64,' + Buffer.from(t, 'utf8').toString('base64')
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

function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, '\n')
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  if (!match) return { meta: {}, body: normalized }
  const meta = {}
  for (const line of match[1].split('\n')) {
    const idx = line.indexOf(':')
    if (idx === -1) continue
    const k = line.slice(0, idx).trim()
    let v = line.slice(idx + 1).trim()
    if (v.startsWith('[') && v.endsWith(']')) {
      meta[k] = v
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
        .filter(Boolean)
    } else if (/^\d+$/.test(v)) {
      meta[k] = Number(v)
    } else {
      meta[k] = v.replace(/^['"]|['"]$/g, '')
    }
  }
  return { meta, body: match[2].trim() }
}

function renderInline(text) {
  let out = esc(text)
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>')
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>')
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
    const safeHref = href.startsWith('http') || href.startsWith('/') || href.startsWith('#') ? href : '#'
    const external = safeHref.startsWith('http') ? ' target="_blank" rel="noopener"' : ''
    return `<a href="${safeHref}"${external}>${label}</a>`
  })
  return out
}

function renderMarkdown(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n')
  const html = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) {
      i++
      continue
    }
    // Fenced code block
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3).trim()
      const codeLines = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i])
        i++
      }
      i++
      html.push(
        `<pre class="code-block"${lang ? ` data-lang="${esc(lang)}"` : ''}><code>${esc(codeLines.join('\n'))}</code></pre>`
      )
      continue
    }
    // Headings
    const hm = line.match(/^(#{1,4})\s+(.+)$/)
    if (hm) {
      const level = hm[1].length
      const text = hm[2].trim()
      const slug = text
        .toLowerCase()
        .replace(/[^\w\u4e00-\u9fa5-]+/g, '-')
        .replace(/^-|-$/g, '')
      html.push(`<h${level} id="${esc(slug)}">${renderInline(text)}</h${level}>`)
      i++
      continue
    }
    // Blockquote
    if (line.trim().startsWith('> ')) {
      const quoteLines = []
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2))
        i++
      }
      html.push(`<blockquote><p>${renderInline(quoteLines.join(' '))}</p></blockquote>`)
      continue
    }
    // Table
    if (line.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|/.test(lines[i + 1])) {
      const parseCells = (row) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim())
      const headers = parseCells(line)
      i += 2
      const rows = []
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
        rows.push(parseCells(lines[i]))
        i++
      }
      html.push(
        `<div class="table-wrap"><table><thead><tr>${headers
          .map((h) => `<th>${renderInline(h)}</th>`)
          .join('')}</tr></thead><tbody>${rows
          .map((r) => `<tr>${r.map((c) => `<td>${renderInline(c)}</td>`).join('')}</tr>`)
          .join('')}</tbody></table></div>`
      )
      continue
    }
    // Unordered list
    if (/^\s*[-*]\s+/.test(line)) {
      const items = []
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ''))
        i++
      }
      html.push(`<ul>${items.map((it) => `<li>${renderInline(it)}</li>`).join('')}</ul>`)
      continue
    }
    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = []
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ''))
        i++
      }
      html.push(`<ol>${items.map((it) => `<li>${renderInline(it)}</li>`).join('')}</ol>`)
      continue
    }
    // Paragraph
    const para = []
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('> ') &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i])
    ) {
      para.push(lines[i].trim())
      i++
    }
    html.push(`<p>${renderInline(para.join(' '))}</p>`)
  }
  return html.join('\n')
}

function buildPlugins() {
  fs.mkdirSync(PLUGINS_DIST, { recursive: true })
  const downloadsDir = path.join(DIST_DIR, 'downloads')
  fs.mkdirSync(downloadsDir, { recursive: true })

  const dirs = fs
    .readdirSync(PLUGINS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== 'dist' && !d.name.startsWith('.'))
    .map((d) => d.name)
    .sort()

  const entries = []
  for (const folder of dirs) {
    const dir = path.join(PLUGINS_DIR, folder)
    const manifestPath = path.join(dir, 'plugin.json')
    if (!fs.existsSync(manifestPath)) continue

    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
    if (!isValidId(manifest.id)) {
      throw new Error(`Invalid plugin id "${manifest.id}" in ${manifestPath}`)
    }
    if (manifest.id !== folder) {
      throw new Error(`Folder "${folder}" must match manifest.id "${manifest.id}"`)
    }
    if (!manifest.name || typeof manifest.name !== 'string') {
      throw new Error(`Missing plugin name in ${manifestPath}`)
    }
    if (!Array.isArray(manifest.actions) || manifest.actions.length === 0) {
      throw new Error(`Plugin "${manifest.id}" must declare at least one action`)
    }

    const icon = loadIconDataUri(dir, manifest)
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

    const previewActions = Array.from(
      new Set(bundled.actions.map((a) => a.label).filter(Boolean))
    ).slice(0, 6)

    entries.push({
      id: bundled.id,
      name: bundled.name,
      version: bundled.version,
      author: bundled.author,
      category: bundled.category,
      tags: bundled.tags,
      description: bundled.description || '',
      homepage: bundled.homepage || '',
      iconBg: bundled.iconBg,
      icon,
      hookSupported: Boolean(bundled.hook && bundled.hook.schema && bundled.hook.schema !== 'none'),
      previewActions,
      detailUrl: `/plugins/${bundled.id}/`,
      downloadPath: `plugins/dist/${bundled.id}.v2dplugin`,
      downloadUrl: `https://cdn.jsdelivr.net/gh/${SITE_REPO}@${BRANCH}/plugins/dist/${bundled.id}.v2dplugin`,
      rawUrl: `https://raw.githubusercontent.com/${SITE_REPO}/${BRANCH}/plugins/dist/${bundled.id}.v2dplugin`,
      manifest: bundled,
    })
  }

  const registry = {
    schemaVersion: 1,
    repository: `https://github.com/${SITE_REPO}`,
    appRepository: `https://github.com/${APP_REPO}`,
    generatedAt: new Date().toISOString(),
    categories: CATEGORIES,
    plugins: entries,
  }

  const registryJson = JSON.stringify(registry, null, 2) + '\n'
  fs.writeFileSync(path.join(ROOT, 'registry.json'), registryJson, 'utf8')
  fs.writeFileSync(path.join(DIST_DIR, 'registry.json'), registryJson, 'utf8')
  return registry
}

function loadDocs() {
  if (!fs.existsSync(DOCS_DIR)) return []
  return fs
    .readdirSync(DOCS_DIR)
    .filter((f) => f.endsWith('.md'))
    .map((file) => {
      const slug = file.replace(/\.md$/, '')
      const { meta, body } = parseFrontmatter(fs.readFileSync(path.join(DOCS_DIR, file), 'utf8'))
      return {
        slug,
        title: meta.title || slug,
        description: meta.description || '',
        order: typeof meta.order === 'number' ? meta.order : 99,
        category: meta.category || '文档',
        html: renderMarkdown(body),
      }
    })
    .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug))
}

function loadBlog() {
  if (!fs.existsSync(BLOG_DIR)) return []
  return fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith('.md'))
    .map((file) => {
      const slug = file.replace(/\.md$/, '')
      const { meta, body } = parseFrontmatter(fs.readFileSync(path.join(BLOG_DIR, file), 'utf8'))
      return {
        slug,
        title: meta.title || slug,
        date: meta.date || '',
        author: meta.author || 'illli-studio',
        tags: Array.isArray(meta.tags) ? meta.tags : [],
        description: meta.description || '',
        html: renderMarkdown(body),
      }
    })
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))
}

const STYLES = `
:root {
  --bg: #f6f7fd;
  --surface: rgba(255, 255, 255, 0.86);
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
  color: var(--ink);
  line-height: 1.65;
  min-height: 100vh;
}
a { color: var(--brand); text-decoration: none; }
a:hover { text-decoration: underline; }
.wrap { max-width: 1080px; margin: 0 auto; padding: 0 24px; }

/* Header */
.site-header {
  position: sticky; top: 0; z-index: 40;
  background: rgba(248, 249, 255, 0.78);
  backdrop-filter: blur(22px) saturate(180%);
  border-bottom: 1px solid var(--line);
}
.header-inner {
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  height: 64px;
}
.brand { display: inline-flex; align-items: center; gap: 10px; color: var(--ink); font-weight: 720; font-size: 16px; letter-spacing: -0.3px; }
.brand:hover { text-decoration: none; }
.brand img { width: 32px; height: 32px; border-radius: 9px; box-shadow: 0 4px 12px rgba(85, 74, 245, 0.22); }
.brand-tag { font-size: 11px; font-weight: 600; color: var(--brand); background: var(--brand-soft); padding: 2px 8px; border-radius: 999px; }
.nav { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.nav a {
  color: var(--ink2); font-size: 14px; font-weight: 550; padding: 6px 12px; border-radius: 999px;
  transition: background 0.16s ease, color 0.16s ease;
}
.nav a:hover, .nav a.active { color: var(--ink); background: rgba(85, 74, 245, 0.09); text-decoration: none; }
.nav a.active { color: var(--brand); font-weight: 620; }

/* Buttons */
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 7px;
  height: 42px; padding: 0 18px; border-radius: 12px; border: 1px solid var(--line);
  background: var(--card); color: var(--ink); font-size: 14px; font-weight: 600; cursor: pointer;
  transition: transform 0.14s ease, box-shadow 0.16s ease, background 0.16s ease;
}
.btn:hover { text-decoration: none; transform: translateY(-1px); box-shadow: 0 8px 20px rgba(20, 24, 52, 0.08); }
.btn-primary {
  background: linear-gradient(145deg, #6256ff, #4c40ec); border-color: transparent; color: #fff;
  box-shadow: 0 8px 22px rgba(85, 74, 245, 0.28);
}
.btn-primary:hover { box-shadow: 0 12px 28px rgba(85, 74, 245, 0.36); }
.btn-dark {
  background: linear-gradient(145deg, #252242, #141422); border-color: rgba(255,255,255,0.1); color: #fff;
}
.btn-sm { height: 34px; padding: 0 13px; border-radius: 10px; font-size: 13px; }

/* Hero */
.hero { padding: 54px 0 36px; }
.hero-box {
  position: relative; overflow: hidden;
  border-radius: 28px; padding: 52px 44px;
  background:
    radial-gradient(ellipse 80% 70% at 80% 10%, rgba(124, 92, 255, 0.36), transparent 60%),
    radial-gradient(ellipse 65% 60% at 15% 100%, rgba(56, 189, 248, 0.22), transparent 62%),
    linear-gradient(150deg, #121226 0%, #191834 55%, #0e0f1d 100%);
  color: #f4f5ff;
  box-shadow: 0 28px 68px rgba(18, 20, 48, 0.24);
  border: 1px solid rgba(255, 255, 255, 0.1);
}
.hero-kicker {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 5px 14px; border-radius: 999px;
  background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.14);
  font-size: 12.5px; font-weight: 560; color: #d8d5ff; margin-bottom: 18px;
}
.hero-dot { width: 7px; height: 7px; border-radius: 50%; background: #4ade80; box-shadow: 0 0 10px #4ade80; }
.hero h1 { font-size: clamp(28px, 4.4vw, 46px); font-weight: 800; line-height: 1.18; letter-spacing: -0.03em; max-width: 680px; }
.hero h1 em { font-style: normal; background: linear-gradient(90deg, #a5b4fc, #c4b5fd, #67e8f9); -webkit-background-clip: text; color: transparent; }
.hero-lead { margin-top: 16px; font-size: 16px; color: rgba(226, 232, 255, 0.78); max-width: 600px; }
.hero-actions { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-top: 26px; }
.hero .btn-ghost {
  background: rgba(255, 255, 255, 0.1); border-color: rgba(255, 255, 255, 0.16); color: #fff;
}
.registry-copy-bar {
  margin-top: 22px; display: inline-flex; align-items: center; gap: 10px; max-width: 100%;
  padding: 8px 10px 8px 14px; border-radius: 13px;
  background: rgba(8, 10, 22, 0.65); border: 1px solid rgba(255, 255, 255, 0.12);
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 12.5px; color: #cbd5f5;
}
.registry-copy-bar code { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.copy-pill {
  flex: none; border: 0; border-radius: 8px; padding: 6px 12px; min-width: 82px;
  background: var(--brand); color: #fff; font-size: 12px; font-weight: 620; cursor: pointer;
}
.copy-pill:hover { filter: brightness(1.1); }

/* Sections & Cards */
.sec { padding: 34px 0; }
.sec-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; margin-bottom: 20px; }
.sec-head h2 { font-size: 24px; font-weight: 760; letter-spacing: -0.02em; }
.sec-head p { color: var(--ink2); font-size: 14px; margin-top: 4px; }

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
  flex: none; width: 44px; height: 44px; border-radius: 13px;
  border: 1px solid var(--line); display: inline-flex; align-items: center; justify-content: center;
  overflow: hidden; background: #fff; font-weight: 700; color: var(--brand);
}
.p-icon img { width: 26px; height: 26px; object-fit: contain; display: block; }
.pc-meta { flex: 1; min-width: 0; }
.pc-title-row { display: flex; align-items: center; gap: 7px; }
.pc-title-row a { font-size: 16px; font-weight: 700; color: var(--ink); }
.pc-title-row a:hover { color: var(--brand); text-decoration: none; }
.badge { font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 999px; background: rgba(15, 23, 42, 0.06); color: var(--ink2); }
.badge-brand { background: var(--brand-soft); color: var(--brand); }
.badge-green { background: var(--green-soft); color: var(--green); }
.pc-sub { font-size: 12px; color: var(--ink3); margin-top: 2px; }
.pc-desc { font-size: 13.5px; color: var(--ink2); line-height: 1.55; }
.chips { display: flex; flex-wrap: wrap; gap: 6px; }
.chip { font-size: 11.5px; color: var(--ink2); background: rgba(15, 23, 42, 0.045); padding: 3px 9px; border-radius: 7px; }
.pc-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: auto; padding-top: 6px; border-top: 1px solid var(--line); }

.feat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 14px; }
.feat-card h3 { font-size: 15.5px; font-weight: 700; margin-bottom: 6px; }
.feat-card p { font-size: 13.5px; color: var(--ink2); }

/* Filter toolbar */
.toolbar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin: 18px 0 14px; }
.search-input {
  flex: 1; min-width: 220px; height: 42px; padding: 0 15px; border-radius: 12px;
  border: 1px solid var(--line); background: var(--card); font-size: 14px; color: var(--ink); outline: none;
}
.search-input:focus { border-color: var(--brand); box-shadow: 0 0 0 3px var(--brand-soft); }
.cat-bar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 18px; }
.cat-btn {
  height: 32px; padding: 0 14px; border-radius: 999px; border: 1px solid var(--line);
  background: var(--card); color: var(--ink2); font-size: 13px; font-weight: 560; cursor: pointer;
}
.cat-btn.active { background: var(--brand); border-color: var(--brand); color: #fff; }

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

/* FAQ */
.faq details { background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 14px 18px; }
.faq details + details { margin-top: 10px; }
.faq summary { font-weight: 660; font-size: 14.5px; cursor: pointer; }
.faq details p { margin-top: 8px; font-size: 14px; color: var(--ink2); }

/* Creator studio */
.creator-grid { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr); gap: 18px; align-items: start; }
.form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.field { display: flex; flex-direction: column; gap: 5px; font-size: 12.5px; font-weight: 600; color: var(--ink2); }
.field.full { grid-column: 1 / -1; }
.field input, .field select, .field textarea {
  font: inherit; font-weight: 450; color: var(--ink); background: #f8f9fe;
  border: 1px solid var(--line); border-radius: 10px; padding: 9px 12px; outline: none;
}
.field input:focus, .field select:focus, .field textarea:focus { border-color: var(--brand); background: #fff; }
.action-item { display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 8px; padding: 10px; border-radius: 12px; background: #f7f8fe; border: 1px solid var(--line); align-items: center; }
.phone-preview {
  border-radius: 26px; padding: 20px; background: linear-gradient(180deg, #f5f6fe, #eceffa);
  border: 1px solid rgba(85, 74, 245, 0.14);
}
.phone-preview-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.phone-preview-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.phone-tile {
  padding: 14px; border-radius: 18px; background: rgba(255,255,255,0.9); border: 1px solid #fff;
  box-shadow: 0 6px 16px rgba(24, 30, 74, 0.06); min-height: 78px; display: flex; flex-direction: column; justify-content: flex-end;
}
.phone-tile.primary { background: linear-gradient(148deg, #272446, #151424); color: #fff; border-color: rgba(255,255,255,0.12); }
.phone-tile.danger { background: #fff1f1; color: #c8231b; border-color: rgba(255, 59, 48, 0.2); }
.phone-tile strong { font-size: 14px; }
.phone-tile span { font-size: 11px; opacity: 0.72; }

/* Footer */
.site-footer {
  margin-top: 48px; border-top: 1px solid var(--line); padding: 28px 0 42px;
  font-size: 13px; color: var(--ink3);
}
.footer-inner { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 14px; }
.footer-links { display: flex; gap: 16px; flex-wrap: wrap; }
.footer-links a { color: var(--ink2); }

@media (max-width: 820px) {
  .hero-box { padding: 34px 22px; }
  .docs-layout, .creator-grid, .form-grid { grid-template-columns: 1fr; }
  .docs-nav { position: static; }
  .prose { padding: 22px 18px; }
  .action-item { grid-template-columns: 1fr 1fr; }
}
`

function pageShell({ title, description, activeNav, canonicalPath, bodyHtml, extraScript = '' }) {
  const navItems = [
    { key: 'home', href: '/', label: '首页' },
    { key: 'plugins', href: '/plugins/', label: '插件广场' },
    { key: 'create', href: '/create/', label: '制作插件' },
    { key: 'docs', href: '/docs/', label: '文档' },
    { key: 'blog', href: '/blog/', label: '博客' },
  ]
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} — 声控台 v2d</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE_ORIGIN}${canonicalPath}">
<link rel="icon" href="/assets/logo.png" type="image/png">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)} — 声控台 v2d">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${SITE_ORIGIN}/assets/logo.png">
<style>${STYLES}</style>
</head>
<body>
<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="/">
      <img src="/assets/logo.png" alt="声控台">
      <span>声控台</span>
      <span class="brand-tag">v2d</span>
    </a>
    <nav class="nav" aria-label="主导航">
      ${navItems
        .map(
          (n) =>
            `<a href="${n.href}"${activeNav === n.key ? ' class="active"' : ''}>${n.label}</a>`
        )
        .join('')}
      <a href="https://github.com/${SITE_REPO}" target="_blank" rel="noopener">GitHub ↗</a>
    </nav>
  </div>
</header>
<main>${bodyHtml}</main>
<footer class="site-footer">
  <div class="wrap footer-inner">
    <span>© ${new Date().getFullYear()} illli-studio · 声控台 v2d 开放插件生态 · MIT License</span>
    <div class="footer-links">
      <a href="/registry.json" target="_blank">registry.json</a>
      <a href="/docs/contribute-plugin/">投稿插件</a>
      <a href="https://github.com/${SITE_REPO}" target="_blank" rel="noopener">官网与插件仓库</a>
      <a href="https://github.com/${APP_REPO}" target="_blank" rel="noopener">客户端源码</a>
    </div>
  </div>
</footer>
<script>
document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const val = btn.getAttribute('data-copy') || ''
    try { await navigator.clipboard.writeText(val) } catch {}
    const old = btn.textContent
    btn.textContent = '已复制!'
    setTimeout(() => { btn.textContent = old }, 1500)
  })
})
</script>
${extraScript}
</body>
</html>`
}

function renderPluginCard(p) {
  const catLabel = CATEGORIES.find((c) => c.id === p.category)?.label || p.category
  return `<article class="card plugin-card" data-cat="${esc(p.category)}" data-search="${esc(
    `${p.name} ${p.id} ${p.description} ${(p.tags || []).join(' ')} ${p.author}`.toLowerCase()
  )}">
  <div class="pc-head">
    <div class="p-icon" style="background:${esc(p.iconBg || '#ffffff')}">
      ${p.icon ? `<img src="${esc(p.icon)}" alt="${esc(p.name)}">` : esc(p.name.slice(0, 1).toUpperCase())}
    </div>
    <div class="pc-meta">
      <div class="pc-title-row">
        <a href="/plugins/${esc(p.id)}/">${esc(p.name)}</a>
        <span class="badge">v${esc(p.version)}</span>
        ${p.hookSupported ? '<span class="badge badge-brand">Hook</span>' : ''}
      </div>
      <div class="pc-sub">${esc(p.author)} · ${esc(catLabel)}</div>
    </div>
  </div>
  <p class="pc-desc">${esc(p.description)}</p>
  <div class="chips">
    ${(p.previewActions || [])
      .slice(0, 5)
      .map((a) => `<span class="chip">${esc(a)}</span>`)
      .join('')}
  </div>
  <div class="pc-foot">
    <a class="btn btn-sm" href="/plugins/${esc(p.id)}/">详情与源码</a>
    <a class="btn btn-primary btn-sm" href="/downloads/${esc(p.id)}.v2dplugin" download="${esc(p.id)}.v2dplugin">下载 .v2dplugin</a>
  </div>
</article>`
}

function writePage(relPath, html) {
  const full = path.join(DIST_DIR, relPath)
  fs.mkdirSync(path.dirname(full), { recursive: true })
  fs.writeFileSync(full, html, 'utf8')
}

function buildHome(registry, blogPosts) {
  const cdnRegistry = `https://cdn.jsdelivr.net/gh/${SITE_REPO}@${BRANCH}/registry.json`
  const body = `
<section class="hero">
  <div class="wrap">
    <div class="hero-box">
      <div class="hero-kicker"><span class="hero-dot"></span>开放插件生态 · 已收录 ${registry.plugins.length} 款声明式插件</div>
      <h1>把手机变成电脑的<em>局域网声控中枢</em></h1>
      <p class="hero-lead">超低延迟局域网无线麦克风 + 微信小程序可滑动控制卡片。客户端本体零硬编码，所有插件均通过本网站开放插件广场一键安装、导出与共享。</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="/plugins/">逛插件广场 (${registry.plugins.length})</a>
        <a class="btn btn-ghost" href="/create/">可视化制作插件</a>
        <a class="btn btn-ghost" href="/docs/getting-started/">快速上手</a>
        <a class="btn btn-ghost" href="https://github.com/${APP_REPO}/releases" target="_blank" rel="noopener">下载客户端 ↗</a>
      </div>
      <div class="registry-copy-bar">
        <code>${esc(cdnRegistry)}</code>
        <button class="copy-pill" type="button" data-copy="${esc(cdnRegistry)}">复制源地址</button>
      </div>
    </div>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <h2>精选插件</h2>
        <p>桌面端「应用插件 → 插件广场」直接拉取以下列表，点击一键安装，无需重启或发版。</p>
      </div>
      <a class="btn btn-sm" href="/plugins/">查看全部插件 →</a>
    </div>
    <div class="plugin-grid">
      ${registry.plugins.slice(0, 6).map(renderPluginCard).join('\n')}
    </div>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <h2>为什么选择声控台开放生态</h2>
        <p>灵感源自开源插件市场最佳实践，兼顾极速体验、透明安全与零运维成本。</p>
      </div>
    </div>
    <div class="feat-grid">
      <div class="card feat-card">
        <h3>零硬编码、即装即用</h3>
        <p>桌面端默认保持极致纯净，按需从插件广场一键安装，安装瞬间自动同步到微信小程序卡片。</p>
      </div>
      <div class="card feat-card">
        <h3>单文件 .v2dplugin</h3>
        <p>图标、窗口探测、按键动作与 Hook 规则全部内联在单个 JSON 文件里，可随时离线导入或分享。</p>
      </div>
      <div class="card feat-card">
        <h3>纯声明式安全透明</h3>
        <p>不包含任何黑盒可执行脚本，所有快捷键、发文字和 UI 动作在详情页与源码里一目了然。</p>
      </div>
      <div class="card feat-card">
        <h3>提个 PR 就上架</h3>
        <p>数据托管在 GitHub，经 Cloudflare 边缘网络全球分发。用在线制作器生成配置，3 分钟即可投稿。</p>
      </div>
    </div>
  </div>
</section>

${
  blogPosts.length
    ? `<section class="sec">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <h2>最新动态与教程</h2>
        <p>了解生态演进、插件制作实战与新版本特性。</p>
      </div>
      <a class="btn btn-sm" href="/blog/">全部文章 →</a>
    </div>
    <div class="feat-grid">
      ${blogPosts
        .slice(0, 3)
        .map(
          (post) => `<article class="card feat-card">
        <div class="pc-sub">${esc(post.date)} · ${esc(post.author)}</div>
        <h3 style="margin-top:6px"><a href="/blog/${esc(post.slug)}/" style="color:var(--ink)">${esc(post.title)}</a></h3>
        <p style="margin-top:6px">${esc(post.description)}</p>
      </article>`
        )
        .join('\n')}
    </div>
  </div>
</section>`
    : ''
}

<section class="sec">
  <div class="wrap faq">
    <div class="sec-head">
      <div><h2>常见问题</h2></div>
      <a class="btn btn-sm" href="/docs/faq/">更多文档 →</a>
    </div>
    <details>
      <summary>桌面客户端如何连接到这个插件广场？</summary>
      <p>桌面端已默认内置本仓库的 CDN 与 GitHub 广场源，打开「应用插件 → 插件广场」即可自动拉取。如果你绑定了自定义 Cloudflare 域名，只需在客户端点击「广场源」填入 <code>https://你的域名/registry.json</code>。</p>
    </details>
    <details>
      <summary>不会写代码也能给常用软件做插件吗？</summary>
      <p>可以！打开 <a href="/create/">可视化插件制作器</a>，填写软件窗口名与快捷键按钮即可导出 <code>.v2dplugin</code> 文件，在桌面端导入测试通过后通过 GitHub Issue 或 PR 即可上架。</p>
    </details>
    <details>
      <summary>安装新插件后需要重新发布微信小程序吗？</summary>
      <p>完全不需要！微信小程序采用通用协议驱动（SDUI），桌面端安装并开启任意新插件后，手机端会自动渲染出对应的可滑动控制卡片。</p>
    </details>
  </div>
</section>`

  writePage(
    'index.html',
    pageShell({
      title: '开放插件广场与无线声控中枢',
      description: `声控台 (v2d) 官网与开放插件广场：${registry.plugins.length} 款声明式插件、单文件 .v2dplugin 下载、可视化插件制作器与开发文档。`,
      activeNav: 'home',
      canonicalPath: '/',
      bodyHtml: body,
    })
  )
}

function buildPluginsIndex(registry) {
  const cdnRegistry = `https://cdn.jsdelivr.net/gh/${SITE_REPO}@${BRANCH}/registry.json`
  const body = `
<section class="sec" style="padding-top:36px">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <h1>插件广场</h1>
        <p>共收录 <strong>${registry.plugins.length}</strong> 款开源声明式插件 · 支持桌面端在线一键安装或下载 <code>.v2dplugin</code> 离线导入。</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <a class="btn btn-primary btn-sm" href="/create/">+ 制作新插件</a>
        <a class="btn btn-sm" href="/docs/contribute-plugin/">投稿指南</a>
      </div>
    </div>

    <div class="card" style="padding:14px 18px;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
      <div style="font-size:13px;color:var(--ink2)">
        <strong>广场索引 API：</strong>
        <code style="font-family:ui-monospace,monospace;font-size:12px;background:var(--brand-soft);color:var(--brand);padding:2px 7px;border-radius:6px">${esc(cdnRegistry)}</code>
      </div>
      <div style="display:flex;gap:8px">
        <button class="btn btn-sm" type="button" data-copy="${esc(cdnRegistry)}">复制源地址</button>
        <a class="btn btn-sm" href="/registry.json" target="_blank">查看 JSON</a>
      </div>
    </div>

    <div class="toolbar">
      <input id="p-search" class="search-input" type="search" placeholder="搜索插件名称、标签、作者或功能…" aria-label="搜索插件">
    </div>
    <div class="cat-bar" id="p-cats">
      ${CATEGORIES.map(
        (c, i) =>
          `<button type="button" class="cat-btn${i === 0 ? ' active' : ''}" data-cat="${esc(c.id)}">${esc(c.label)}</button>`
      ).join('')}
    </div>

    <div class="plugin-grid" id="p-grid">
      ${registry.plugins.map(renderPluginCard).join('\n')}
    </div>
    <div id="p-empty" class="card" style="display:none;text-align:center;margin-top:16px;color:var(--ink2)">
      没有找到匹配的插件 — <a href="/create/">用插件制作器自己做一个 →</a>
    </div>
  </div>
</section>`

  const script = `<script>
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
      const catOk = activeCat === 'all' || el.dataset.cat === activeCat
      const textOk = !q || (el.dataset.search || '').includes(q)
      const hit = catOk && textOk
      el.style.display = hit ? '' : 'none'
      if (hit) shown++
    }
    empty.style.display = shown ? 'none' : ''
  }
  input.addEventListener('input', apply)
  cats.forEach((btn) => btn.addEventListener('click', () => {
    cats.forEach((b) => b.classList.remove('active'))
    btn.classList.add('active')
    activeCat = btn.dataset.cat || 'all'
    apply()
  }))
})()
</script>`

  writePage(
    'plugins/index.html',
    pageShell({
      title: '插件广场',
      description: `浏览并下载 ${registry.plugins.length} 款声控台声明式插件，一键同步到微信小程序。`,
      activeNav: 'plugins',
      canonicalPath: '/plugins/',
      bodyHtml: body,
      extraScript: script,
    })
  )
}

function buildPluginDetailPages(registry) {
  for (const p of registry.plugins) {
    const m = p.manifest
    const jsonPretty = JSON.stringify(m, null, 2)
    const actionsRows = (m.actions || [])
      .map((a) => {
        const execDesc = a.exec
          ? a.exec.type === 'hotkey'
            ? `快捷键 ${a.exec.chord}`
            : a.exec.type === 'send_text'
              ? a.ui === 'compose'
                ? '弹窗输入并发送文字'
                : `发送文字「${a.exec.text || ''}」`
              : a.exec.type === 'uia'
                ? `原生控件 (${a.exec.target})`
                : a.exec.type
          : '-'
        return `<tr><td><strong>${esc(a.label)}</strong></td><td><code>${esc(a.id)}</code></td><td><code>${esc(a.when || 'always')}</code></td><td>${esc(execDesc)}</td></tr>`
      })
      .join('')

    const body = `
<section class="sec" style="padding-top:32px">
  <div class="wrap">
    <p style="margin-bottom:14px;font-size:13.5px"><a href="/plugins/">← 返回插件广场</a></p>
    <div class="card" style="padding:28px">
      <div class="pc-head" style="gap:16px;flex-wrap:wrap">
        <div class="p-icon" style="width:58px;height:58px;border-radius:16px;background:${esc(p.iconBg || '#ffffff')}">
          ${p.icon ? `<img src="${esc(p.icon)}" alt="${esc(p.name)}" style="width:34px;height:34px">` : esc(p.name.slice(0, 1))}
        </div>
        <div class="pc-meta">
          <div class="pc-title-row">
            <h1 style="font-size:26px;font-weight:800">${esc(p.name)}</h1>
            <span class="badge">v${esc(p.version)}</span>
            ${p.hookSupported ? '<span class="badge badge-brand">支持 Hook 状态同步</span>' : ''}
          </div>
          <div class="pc-sub">ID: <code>${esc(p.id)}</code> · 作者: ${esc(p.author)} ${p.homepage ? `· <a href="${esc(p.homepage)}" target="_blank" rel="noopener">软件官网 ↗</a>` : ''}</div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <a class="btn btn-primary" href="/downloads/${esc(p.id)}.v2dplugin" download="${esc(p.id)}.v2dplugin">下载 .v2dplugin</a>
          <button class="btn" type="button" data-copy="${esc(p.downloadUrl)}">复制安装链接</button>
        </div>
      </div>

      <p style="margin-top:18px;font-size:15px;color:#2b2e3d">${esc(p.description)}</p>
      <div class="chips" style="margin-top:12px">
        ${(p.tags || []).map((t) => `<span class="chip"># ${esc(t)}</span>`).join('')}
      </div>
    </div>

    <div class="card prose" style="margin-top:16px">
      <h2 style="margin-top:0">手机端按键列表（共 ${(m.actions || []).length} 个）</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th>按键名称</th><th>动作 ID</th><th>显示条件</th><th>执行能力</th></tr></thead>
          <tbody>${actionsRows}</tbody>
        </table>
      </div>

      <h2>环境自动识别规则</h2>
      <ul>
        <li><strong>窗口关键字</strong>：${(m.detect?.windowPatterns || []).map((x) => `<code>${esc(x)}</code>`).join(' ') || '无'}</li>
        <li><strong>预设路径</strong>：${(m.detect?.exePaths || []).map((x) => `<code>${esc(x)}</code>`).join(' ') || '自动匹配窗口 / 可在客户端手动指定'}</li>
        <li><strong>Hook 联动</strong>：${p.hookSupported ? `支持（<code>${esc(m.hook.schema)}</code> 协议，监听 ${(m.hook.events || []).length} 类事件）` : '未启用（纯快捷控制插件）'}</li>
      </ul>

      <h2>如何安装</h2>
      <ol>
        <li><strong>桌面端一键安装（推荐）</strong>：打开声控台桌面端 →「应用插件」→「插件广场」，搜索 <strong>${esc(p.name)}</strong> 点击「安装」。</li>
        <li><strong>单文件离线导入</strong>：点击本页上方「下载 .v2dplugin」，在桌面端点击「导入插件」选中该文件即可。</li>
      </ol>

      <details style="margin-top:16px">
        <summary style="cursor:pointer;font-weight:650;font-size:14px">查看完整 plugin.json 源码</summary>
        <pre class="code-block"><code>${esc(jsonPretty)}</code></pre>
      </details>
    </div>
  </div>
</section>`

    writePage(
      `plugins/${p.id}/index.html`,
      pageShell({
        title: `${p.name} 插件`,
        description: p.description,
        activeNav: 'plugins',
        canonicalPath: `/plugins/${p.id}/`,
        bodyHtml: body,
      })
    )
  }
}

function buildCreatorPage() {
  const body = `
<section class="sec" style="padding-top:32px">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <h1>可视化插件制作器</h1>
        <p>不用手写 JSON：填完表单即可实时预览手机端卡片，导出 <code>.v2dplugin</code> 在桌面端测试，或直接投稿上架插件广场。</p>
      </div>
      <a class="btn btn-sm" href="/docs/contribute-plugin/">查看投稿指南 →</a>
    </div>

    <div class="creator-grid">
      <div class="card" style="display:flex;flex-direction:column;gap:16px">
        <h3 style="font-size:15px">1. 基本信息与窗口探测</h3>
        <div class="form-grid">
          <label class="field">插件 ID（小写字母/数字/-）<input id="c-id" value="obs-studio" placeholder="obs-studio"></label>
          <label class="field">插件显示名称<input id="c-name" value="OBS Studio" placeholder="OBS Studio"></label>
          <label class="field">版本号<input id="c-ver" value="1.0.0"></label>
          <label class="field">作者（GitHub 用户名）<input id="c-author" value="your-name"></label>
          <label class="field">分类
            <select id="c-cat">
              <option value="ai">AI 助手 (ai)</option>
              <option value="media" selected>影音直播 (media)</option>
              <option value="office">办公演示 (office)</option>
              <option value="tools">效率工具 (tools)</option>
            </select>
          </label>
          <label class="field">图标背景色<input id="c-bg" value="#ffffff" placeholder="#ffffff"></label>
          <label class="field full">一句话简介<input id="c-desc" value="手机一键控制 OBS 开始/停止录制、切场景与静音"></label>
          <label class="field">窗口关键字（逗号分隔）<input id="c-win" value="obs, obs64"></label>
          <label class="field">可执行路径（可选）<input id="c-exe" value="$PROGRAMFILES/obs-studio/bin/64bit/obs64.exe"></label>
          <label class="field full">SVG 图标源码（可选，留空自动使用首字母徽章）
            <textarea id="c-svg" rows="3" placeholder="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'>...</svg>"></textarea>
          </label>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;margin-top:4px">
          <h3 style="font-size:15px">2. 手机端按键列表</h3>
          <button type="button" class="btn btn-sm" id="c-add-act">+ 添加按键</button>
        </div>
        <div id="c-actions" style="display:flex;flex-direction:column;gap:8px"></div>
      </div>

      <div style="display:flex;flex-direction:column;gap:14px;position:sticky;top:84px">
        <div class="card">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">
            <strong style="font-size:14px">手机端卡片实时预览</strong>
            <span class="badge badge-green" id="c-valid-badge">格式有效</span>
          </div>
          <div class="phone-preview">
            <div class="phone-preview-head">
              <strong id="pv-title" style="font-size:20px">OBS Studio</strong>
              <span class="badge badge-green">● 运行中</span>
            </div>
            <div class="phone-preview-grid" id="pv-grid"></div>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">
            <button type="button" class="btn btn-primary btn-sm" id="c-download">下载 .v2dplugin</button>
            <button type="button" class="btn btn-sm" id="c-copy">复制 JSON</button>
            <a class="btn btn-sm" href="https://github.com/${SITE_REPO}/issues/new?template=plugin-submission.yml" target="_blank" rel="noopener">去 GitHub 投稿 ↗</a>
          </div>
        </div>

        <div class="card">
          <strong style="font-size:13px;display:block;margin-bottom:8px">生成的 plugin.json</strong>
          <pre class="code-block" style="max-height:300px;margin:0"><code id="c-output"></code></pre>
        </div>
      </div>
    </div>
  </div>
</section>`

  const script = `<script>
(() => {
  const actions = [
    { id: 'focus', label: '切到窗口', hint: '置顶到最前', icon: 'window', kind: 'primary', when: 'always', execType: 'focus', value: '' },
    { id: 'rec', label: '开始/停止录制', hint: 'Ctrl + Shift + R', icon: 'mic', kind: 'secondary', when: 'always', execType: 'hotkey', value: 'Ctrl + Shift + R' },
    { id: 'mute', label: '静音切换', hint: 'Ctrl + Shift + M', icon: 'stop', kind: 'secondary', when: 'always', execType: 'hotkey', value: 'Ctrl + Shift + M' },
  ]
  const $ = (id) => document.getElementById(id)
  const actList = $('c-actions')

  function renderActionRows() {
    actList.innerHTML = ''
    actions.forEach((a, idx) => {
      const row = document.createElement('div')
      row.className = 'action-item'
      row.innerHTML = \`
        <input data-k="label" value="\${a.label}" placeholder="按键名称">
        <select data-k="execType">
          <option value="focus" \${a.execType==='focus'?'selected':''}>切窗/启动</option>
          <option value="hotkey" \${a.execType==='hotkey'?'selected':''}>快捷键</option>
          <option value="send_text" \${a.execType==='send_text'?'selected':''}>发送文字</option>
          <option value="compose" \${a.execType==='compose'?'selected':''}>弹窗输入</option>
          <option value="reset" \${a.execType==='reset'?'selected':''}>刷新状态</option>
        </select>
        <input data-k="value" value="\${a.value}" placeholder="\${a.execType==='hotkey'?'如 Ctrl + S':a.execType==='send_text'?'发送内容':'可选参数'}">
        <button type="button" class="btn btn-sm" data-del="1">删</button>
      \`
      row.querySelectorAll('input,select').forEach((el) => {
        el.addEventListener('input', () => {
          a[el.dataset.k] = el.value
          if (el.dataset.k === 'execType') renderActionRows()
          update()
        })
      })
      row.querySelector('[data-del]').addEventListener('click', () => {
        actions.splice(idx, 1)
        renderActionRows()
        update()
      })
      actList.appendChild(row)
    })
  }

  function buildManifest() {
    const id = ($('c-id').value || '').trim().toLowerCase()
    const name = ($('c-name').value || '').trim()
    const svgRaw = ($('c-svg').value || '').trim()
    let icon = ''
    if (svgRaw.startsWith('<svg')) {
      try { icon = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgRaw))) } catch {}
    }
    const winPats = ($('c-win').value || '').split(',').map((s) => s.trim()).filter(Boolean)
    const exe = ($('c-exe').value || '').trim()
    return {
      schemaVersion: 2,
      id,
      name,
      version: ($('c-ver').value || '1.0.0').trim(),
      author: ($('c-author').value || 'community').trim(),
      category: $('c-cat').value,
      tags: [],
      description: ($('c-desc').value || '').trim(),
      iconBg: ($('c-bg').value || '#ffffff').trim(),
      ...(icon ? { icon } : {}),
      detect: {
        windowPatterns: winPats.length ? winPats : [id || 'app'],
        ...(exe ? { exePaths: [exe] } : {}),
      },
      hook: { schema: 'none', configPaths: [], events: [] },
      actions: actions.map((a, idx) => {
        const base = {
          id: (a.id || ('act_' + (idx + 1))).replace(/[^a-z0-9_-]/gi, '_'),
          label: a.label || '按键',
          icon: a.execType === 'focus' ? 'window' : a.execType === 'compose' || a.execType === 'send_text' ? 'send' : a.execType === 'reset' ? 'refresh' : 'command',
          kind: idx === 0 ? 'primary' : 'secondary',
          when: 'always',
        }
        if (a.value && a.execType === 'hotkey') base.hint = a.value
        if (a.execType === 'compose') {
          base.ui = 'compose'
          base.exec = { type: 'send_text' }
        } else if (a.execType === 'hotkey') {
          base.exec = { type: 'hotkey', chord: a.value || 'Enter' }
        } else if (a.execType === 'send_text') {
          base.exec = { type: 'send_text', text: a.value || '继续' }
        } else if (a.execType === 'reset') {
          base.exec = { type: 'reset' }
        } else {
          base.exec = { type: 'focus' }
        }
        return base
      }),
    }
  }

  function update() {
    const m = buildManifest()
    const ok = /^[a-z0-9][a-z0-9-_]{0,48}$/.test(m.id) && m.name.length > 0 && m.actions.length > 0
    const badge = $('c-valid-badge')
    badge.textContent = ok ? '格式有效' : '请检查 ID 与名称'
    badge.className = 'badge ' + (ok ? 'badge-green' : '')
    $('pv-title').textContent = m.name || '未命名插件'
    $('pv-grid').innerHTML = m.actions
      .map((a) => \`<div class="phone-tile \${a.kind}"><strong>\${a.label}</strong>\${a.hint ? '<span>' + a.hint + '</span>' : ''}</div>\`)
      .join('')
    $('c-output').textContent = JSON.stringify(m, null, 2)
  }

  $('c-add-act').addEventListener('click', () => {
    actions.push({ id: 'act_' + (actions.length + 1), label: '新按键', hint: '', icon: 'command', kind: 'secondary', when: 'always', execType: 'hotkey', value: 'Ctrl + S' })
    renderActionRows()
    update()
  })
  ;['c-id','c-name','c-ver','c-author','c-cat','c-bg','c-desc','c-win','c-exe','c-svg'].forEach((id) => {
    $(id).addEventListener('input', update)
  })
  $('c-copy').addEventListener('click', async () => {
    await navigator.clipboard.writeText($('c-output').textContent)
    $('c-copy').textContent = '已复制!'
    setTimeout(() => { $('c-copy').textContent = '复制 JSON' }, 1500)
  })
  $('c-download').addEventListener('click', () => {
    const m = buildManifest()
    const blob = new Blob([JSON.stringify(m, null, 2) + '\\n'], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = (m.id || 'my-plugin') + '.v2dplugin'
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  })

  renderActionRows()
  update()
})()
</script>`

  writePage(
    'create/index.html',
    pageShell({
      title: '可视化插件制作器',
      description: '零代码创建声控台 .v2dplugin 插件包，实时预览并导出测试或投稿上架。',
      activeNav: 'create',
      canonicalPath: '/create/',
      bodyHtml: body,
      extraScript: script,
    })
  )
}

function buildDocsPages(docs) {
  const groups = new Map()
  for (const d of docs) {
    const list = groups.get(d.category) || []
    list.push(d)
    groups.set(d.category, list)
  }
  const renderSidebar = (activeSlug) =>
    Array.from(groups.entries())
      .map(
        ([cat, items]) =>
          `<div><div class="docs-group-title">${esc(cat)}</div>${items
            .map(
              (d) =>
                `<a href="/docs/${esc(d.slug)}/"${d.slug === activeSlug ? ' class="active"' : ''}>${esc(d.title)}</a>`
            )
            .join('')}</div>`
      )
      .join('')

  docs.forEach((doc, idx) => {
    const prev = docs[idx - 1]
    const next = docs[idx + 1]
    const body = `
<div class="wrap docs-layout">
  <aside class="docs-nav">${renderSidebar(doc.slug)}</aside>
  <article class="card prose">
    ${doc.html}
    <div style="display:flex;justify-content:space-between;gap:12px;margin-top:32px;padding-top:18px;border-top:1px solid var(--line);flex-wrap:wrap">
      ${prev ? `<a class="btn btn-sm" href="/docs/${esc(prev.slug)}/">← ${esc(prev.title)}</a>` : '<span></span>'}
      ${next ? `<a class="btn btn-sm" href="/docs/${esc(next.slug)}/">${esc(next.title)} →</a>` : '<span></span>'}
    </div>
  </article>
</div>`
    const html = pageShell({
      title: doc.title,
      description: doc.description || doc.title,
      activeNav: 'docs',
      canonicalPath: `/docs/${doc.slug}/`,
      bodyHtml: body,
    })
    writePage(`docs/${doc.slug}/index.html`, html)
    if (idx === 0) {
      writePage('docs/index.html', html)
    }
  })
}

function buildBlogPages(posts) {
  const listBody = `
<section class="sec" style="padding-top:36px">
  <div class="wrap">
    <div class="sec-head">
      <div>
        <h1>官方博客</h1>
        <p>产品更新日志、插件开发实战与开放生态故事。</p>
      </div>
    </div>
    <div style="display:flex;flex-direction:column;gap:14px">
      ${posts
        .map(
          (p) => `<article class="card">
        <div class="pc-sub">${esc(p.date)} · ${esc(p.author)}</div>
        <h2 style="font-size:20px;margin:6px 0 8px"><a href="/blog/${esc(p.slug)}/" style="color:var(--ink)">${esc(p.title)}</a></h2>
        <p style="font-size:14.5px;color:var(--ink2)">${esc(p.description)}</p>
        <div class="chips" style="margin-top:12px">${p.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</div>
      </article>`
        )
        .join('\n')}
    </div>
  </div>
</section>`

  writePage(
    'blog/index.html',
    pageShell({
      title: '博客',
      description: '声控台 (v2d) 官方博客与插件开发实战教程。',
      activeNav: 'blog',
      canonicalPath: '/blog/',
      bodyHtml: listBody,
    })
  )

  for (const post of posts) {
    const detailBody = `
<section class="sec" style="padding-top:32px">
  <div class="wrap" style="max-width:820px">
    <p style="margin-bottom:14px;font-size:13.5px"><a href="/blog/">← 返回博客列表</a></p>
    <article class="card prose">
      <div class="pc-sub" style="margin-bottom:10px">${esc(post.date)} · ${esc(post.author)}</div>
      ${post.html}
    </article>
  </div>
</section>`
    writePage(
      `blog/${post.slug}/index.html`,
      pageShell({
        title: post.title,
        description: post.description || post.title,
        activeNav: 'blog',
        canonicalPath: `/blog/${post.slug}/`,
        bodyHtml: detailBody,
      })
    )
  }
}

function buildCloudflareMeta(registry, docs, blog) {
  // Cloudflare Pages _headers: enable open CORS for registry.json and .v2dplugin downloads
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
  fs.writeFileSync(
    path.join(DIST_DIR, 'robots.txt'),
    `User-agent: *\nAllow: /\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`,
    'utf8'
  )

  const urls = [
    '/',
    '/plugins/',
    '/create/',
    '/docs/',
    '/blog/',
    ...registry.plugins.map((p) => `/plugins/${p.id}/`),
    ...docs.map((d) => `/docs/${d.slug}/`),
    ...blog.map((b) => `/blog/${b.slug}/`),
  ]
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE_ORIGIN}${u}</loc></url>`).join('\n')}
</urlset>\n`
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemap, 'utf8')
}

ensureCleanDir(DIST_DIR)
copyDirRecursive(PUBLIC_DIR, DIST_DIR)
const registry = buildPlugins()
const docs = loadDocs()
const blog = loadBlog()

buildHome(registry, blog)
buildPluginsIndex(registry)
buildPluginDetailPages(registry)
buildCreatorPage()
buildDocsPages(docs)
buildBlogPages(blog)
buildCloudflareMeta(registry, docs, blog)

console.log(
  `Built v2d site: ${registry.plugins.length} plugins, ${docs.length} docs, ${blog.length} blog posts -> ${DIST_DIR}`
)
