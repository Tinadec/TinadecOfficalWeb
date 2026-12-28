/**
 * Syncs Markdown blog posts and images from Tinadec/TinadecBlog at build time.
 *
 * Source resolution priority:
 *   1. BLOG_SOURCE_DIR env var
 *   2. .blog-src/ (CI checkout path)
 *   3. ../TinadecBlog (local sibling repo)
 *   4. Download tarball from https://codeload.github.com/Tinadec/TinadecBlog/tar.gz/refs/heads/main
 *   5. Keep previously generated artifacts if offline
 */
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { execFileSync } from 'node:child_process'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Marked } from 'marked'
import hljs from 'highlight.js'

const root = fileURLToPath(new URL('..', import.meta.url))
const generatedDir = path.join(root, 'src', 'data', 'generated')
const postsOutDir = path.join(generatedDir, 'posts')
const mediaBlogDir = path.join(root, 'public', 'media', 'blog')
const TARBALL_URL = 'https://codeload.github.com/Tinadec/TinadecBlog/tar.gz/refs/heads/main'

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function unquote(value) {
  const s = value.trim()
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1)
  }
  return s
}

function parseScalar(raw) {
  const s = raw.trim()
  if (s === 'true') return true
  if (s === 'false') return false
  if (s === 'null' || s === '~') return null
  if (s.startsWith('[') && s.endsWith(']')) {
    const inner = s.slice(1, -1).trim()
    if (!inner) return []
    return inner.split(',').map((item) => unquote(item)).filter(Boolean)
  }
  return unquote(s)
}

function parseFrontmatter(content) {
  const normalized = content.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!match) return { data: {}, body: normalized }

  const data = {}
  const lines = match[1].split('\n')
  let activeListKey = null

  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith('#')) continue
    const listItem = line.match(/^\s*-\s+(.*)$/)
    if (listItem && activeListKey) {
      data[activeListKey].push(unquote(listItem[1]))
      continue
    }
    activeListKey = null
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/)
    if (!kv) continue
    const [, key, rest] = kv
    if (rest.trim() === '') {
      data[key] = []
      activeListKey = key
    } else {
      data[key] = parseScalar(rest)
    }
  }
  return { data, body: match[2].trim() }
}

function stripInlineMarkdown(text) {
  return String(text)
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_~]+/g, '')
    .replace(/<[^>]+>/g, '')
    .trim()
}

function slugifyHeading(text, seen) {
  const cleaned = stripInlineMarkdown(text)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
  const base = cleaned || 'section'
  const count = seen.get(base) ?? 0
  seen.set(base, count + 1)
  return count === 0 ? base : `${base}-${count}`
}

function estimateReadingMinutes(markdownBody) {
  const text = markdownBody.replace(/```[\s\S]*?```/g, ' ')
  const cjkCount = (text.match(/[\u3400-\u9fff\uf900-\ufaff]/g) || []).length
  const latinWords = text
    .replace(/[\u3400-\u9fff\uf900-\ufaff]/g, ' ')
    .replace(/[^\p{L}\p{N}\s'-]/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.round(cjkCount / 380 + latinWords / 220))
}

function normalizeCoverOrImageUrl(rawHref) {
  if (!rawHref) return rawHref
  const href = String(rawHref).trim()
  if (/^(https?:|mailto:|tel:|#|\/media\/)/i.test(href)) return href
  if (href.startsWith('/images/')) return `/media/blog/${href.slice('/images/'.length)}`
  if (href.startsWith('./images/')) return `/media/blog/${href.slice('./images/'.length)}`
  if (href.startsWith('images/')) return `/media/blog/${href.slice('images/'.length)}`
  return href
}

function isSafeUrl(href) {
  if (!href) return false
  const trimmed = String(href).trim().toLowerCase()
  if (trimmed.startsWith('javascript:') || trimmed.startsWith('vbscript:') || trimmed.startsWith('data:')) {
    return false
  }
  return true
}

function renderMarkdown(body) {
  const headings = []
  const seenHeadingIds = new Map()
  const marked = new Marked({ gfm: true, breaks: false })

  marked.use({
    renderer: {
      html({ text }) {
        return escapeHtml(text)
      },
      heading({ tokens, depth }) {
        const inlineHtml = this.parser.parseInline(tokens)
        const plainText = stripInlineMarkdown(inlineHtml)
        const id = slugifyHeading(plainText, seenHeadingIds)
        if (depth === 2 || depth === 3) {
          headings.push({ id, depth, text: plainText })
        }
        return `<h${depth} id="${escapeHtml(id)}">${inlineHtml}<a class="blog-heading-anchor" href="#${escapeHtml(id)}" aria-label="${escapeHtml(plainText)}">#</a></h${depth}>\n`
      },
      code({ text, lang }) {
        const normalizedLang = (lang || '').trim().split(/\s+/)[0]
        let highlighted = escapeHtml(text)
        let langClass = ''
        if (normalizedLang && hljs.getLanguage(normalizedLang)) {
          highlighted = hljs.highlight(text, { language: normalizedLang, ignoreIllegals: true }).value
          langClass = ` language-${escapeHtml(normalizedLang)}`
        }
        const badge = normalizedLang
          ? `<span class="blog-code-lang">${escapeHtml(normalizedLang)}</span>`
          : ''
        return `<div class="blog-code-block">${badge}<pre><code class="hljs${langClass}">${highlighted}</code></pre></div>\n`
      },
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens)
        if (!isSafeUrl(href)) return text
        const rewritten = normalizeCoverOrImageUrl(href)
        const isExternal = /^https?:\/\//i.test(rewritten) && !rewritten.startsWith('https://ai.lincube.top')
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : ''
        const extAttrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : ''
        return `<a href="${escapeHtml(rewritten)}"${titleAttr}${extAttrs}>${text}</a>`
      },
      image({ href, title, text }) {
        if (!isSafeUrl(href)) return escapeHtml(text || '')
        const rewritten = normalizeCoverOrImageUrl(href)
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : ''
        return `<img src="${escapeHtml(rewritten)}" alt="${escapeHtml(text || '')}"${titleAttr} loading="lazy" decoding="async" />`
      },
    },
  })

  const html = marked.parse(body)
  return { html, headings }
}

function collectFiles(dir, baseDir = dir) {
  const out = []
  if (!existsSync(dir)) return out
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      out.push(...collectFiles(full, baseDir))
    } else {
      out.push({
        full,
        rel: path.relative(baseDir, full).split(path.sep).join('/'),
      })
    }
  }
  return out
}

function normalizeDate(value) {
  const d = new Date(String(value || ''))
  if (Number.isNaN(d.getTime())) return ''
  return d.toISOString().slice(0, 10)
}

function normalizeLang(raw, relPath) {
  const v = String(raw || '').trim().toLowerCase()
  if (v === 'en' || v.startsWith('en-')) return 'en'
  if (v === 'zh' || v === 'zh-cn' || v.startsWith('zh-')) return 'zh-CN'
  if (relPath.startsWith('en/')) return 'en'
  return 'zh-CN'
}

function normalizeSlug(relPath) {
  const withoutExt = relPath.replace(/\.(md|mdx)$/i, '')
  const withoutLangDir = withoutExt.replace(/^(zh-cn|zh|en)\//i, '')
  return withoutLangDir
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9/_-]+/g, '-')
    .replace(/\/+/g, '-')
    .replace(/^-+|-+$/g, '')
}

async function resolveBlogSource() {
  const candidates = [
    process.env.BLOG_SOURCE_DIR ? path.resolve(root, process.env.BLOG_SOURCE_DIR) : null,
    path.join(root, '.blog-src'),
    path.resolve(root, '..', 'TinadecBlog'),
  ].filter(Boolean)

  for (const candidate of candidates) {
    if (existsSync(path.join(candidate, 'src', 'content', 'blog'))) {
      return { dir: candidate, cleanup: () => {}, label: candidate }
    }
  }

  // Fallback: fetch tarball from GitHub
  const tmpDir = path.join(os.tmpdir(), `tinadec-blog-sync-${Date.now()}`)
  const tarPath = path.join(tmpDir, 'blog.tar.gz')
  mkdirSync(tmpDir, { recursive: true })
  try {
    console.log(`sync-blog: fetching ${TARBALL_URL} ...`)
    const res = await fetch(TARBALL_URL, { headers: { 'User-Agent': 'tinadec-official-web-sync' } })
    if (!res.ok) throw new Error(`HTTP ${res.status} downloading ${TARBALL_URL}`)
    const buf = Buffer.from(await res.arrayBuffer())
    writeFileSync(tarPath, buf)
    execFileSync('tar', ['-xzf', tarPath, '-C', tmpDir], { stdio: 'inherit' })
    const extracted = readdirSync(tmpDir, { withFileTypes: true }).find((e) => e.isDirectory())
    if (!extracted) throw new Error('Extracted tarball had no directory')
    const extractedDir = path.join(tmpDir, extracted.name)
    if (!existsSync(path.join(extractedDir, 'src', 'content', 'blog'))) {
      throw new Error('Extracted repository missing src/content/blog')
    }
    return {
      dir: extractedDir,
      cleanup: () => rmSync(tmpDir, { recursive: true, force: true }),
      label: TARBALL_URL,
    }
  } catch (err) {
    rmSync(tmpDir, { recursive: true, force: true })
    if (existsSync(path.join(generatedDir, 'blog-index.json')) && existsSync(path.join(generatedDir, 'blog-posts.json'))) {
      console.warn(`sync-blog: remote fetch failed (${err.message}); keeping existing generated blog artifacts.`)
      return null
    }
    throw err
  }
}

const source = await resolveBlogSource()
if (!source) process.exit(0)

try {
  const blogContentDir = path.join(source.dir, 'src', 'content', 'blog')
  const files = collectFiles(blogContentDir)
  const rawPosts = []

  for (const file of files) {
    if (file.rel.toLowerCase().endsWith('.mdx')) {
      console.warn(`sync-blog: skipping unsupported MDX file ${file.rel} (use .md for cross-repo sync)`)
      continue
    }
    if (!file.rel.toLowerCase().endsWith('.md')) continue

    const raw = readFileSync(file.full, 'utf8')
    const { data, body } = parseFrontmatter(raw)
    if (data.draft === true) continue

    const title = String(data.title || '').trim()
    const description = String(data.description || '').trim()
    const pubDate = normalizeDate(data.pubDate)
    if (!title || !pubDate) {
      console.warn(`sync-blog: skipping ${file.rel} (missing title or valid pubDate)`)
      continue
    }

    const lang = normalizeLang(data.lang, file.rel)
    const slug = normalizeSlug(file.rel)
    if (!slug) {
      console.warn(`sync-blog: skipping ${file.rel} (could not derive slug)`)
      continue
    }

    const updatedDate = normalizeDate(data.updatedDate) || undefined
    const tags = Array.isArray(data.tags) ? data.tags.map(String).map((s) => s.trim()).filter(Boolean) : []
    const category = data.category ? String(data.category).trim() : undefined
    const author = data.author ? String(data.author).trim() : 'Tinadec'
    const featured = data.featured === true
    const cover = data.cover ? normalizeCoverOrImageUrl(data.cover) : undefined
    const readingMinutes = estimateReadingMinutes(body)
    const { html, headings } = renderMarkdown(body)

    rawPosts.push({
      slug,
      lang,
      title,
      description: description || title,
      pubDate,
      ...(updatedDate ? { updatedDate } : {}),
      ...(category ? { category } : {}),
      author,
      tags,
      featured,
      ...(cover ? { cover } : {}),
      readingMinutes,
      html,
      headings,
    })
  }

  // Pair available languages by matching slug
  const langsBySlug = new Map()
  for (const post of rawPosts) {
    const set = langsBySlug.get(post.slug) ?? new Set()
    set.add(post.lang)
    langsBySlug.set(post.slug, set)
  }

  // Deduplicate by (lang, slug) keeping the latest entry
  const uniqueMap = new Map()
  for (const post of rawPosts) {
    const availableLangs = [...(langsBySlug.get(post.slug) ?? [])].sort((a, b) => (a === 'zh-CN' ? -1 : b === 'zh-CN' ? 1 : a.localeCompare(b)))
    uniqueMap.set(`${post.lang}:${post.slug}`, {
      ...post,
      availableLangs,
    })
  }

  const allPosts = [...uniqueMap.values()].sort((a, b) => b.pubDate.localeCompare(a.pubDate) || a.slug.localeCompare(b.slug))

  // Reset output dirs cleanly
  rmSync(generatedDir, { recursive: true, force: true })
  mkdirSync(postsOutDir, { recursive: true })

  const indexData = allPosts.map(({ html: _html, headings: _headings, ...summary }) => summary)
  const postsByLocale = { 'zh-CN': {}, en: {} }

  for (const post of allPosts) {
    postsByLocale[post.lang][post.slug] = post
    const localeDir = path.join(postsOutDir, post.lang)
    mkdirSync(localeDir, { recursive: true })
    writeFileSync(path.join(localeDir, `${post.slug}.json`), JSON.stringify(post, null, 2), 'utf8')
  }

  writeFileSync(path.join(generatedDir, 'blog-index.json'), JSON.stringify(indexData, null, 2), 'utf8')
  writeFileSync(path.join(generatedDir, 'blog-posts.json'), JSON.stringify(postsByLocale, null, 2), 'utf8')

  // Sync blog images cleanly to public/media/blog
  rmSync(mediaBlogDir, { recursive: true, force: true })
  const srcImages = path.join(source.dir, 'public', 'images')
  if (existsSync(srcImages)) {
    const imageFiles = collectFiles(srcImages)
    if (imageFiles.length) {
      mkdirSync(mediaBlogDir, { recursive: true })
      cpSync(srcImages, mediaBlogDir, { recursive: true })
    }
  }

  const zhCount = allPosts.filter((p) => p.lang === 'zh-CN').length
  const enCount = allPosts.filter((p) => p.lang === 'en').length
  console.log(`sync-blog: synced ${allPosts.length} posts (${zhCount} zh-CN + ${enCount} en) from ${source.label}`)
} finally {
  source.cleanup()
}
