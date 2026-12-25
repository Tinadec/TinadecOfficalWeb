/**
 * Post-build SEO & static-route generator for https://ai.lincube.top.
 *
 * Materialises one real index.html per application route with route-specific
 * <title>, <meta name="description">, <link rel="canonical">, Open Graph, and
 * Twitter card metadata so crawlers and social unfurlers read accurate metadata
 * even without executing JavaScript. Also writes 404.html, sitemap.xml, and
 * robots.txt.
 */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const dist = path.resolve(root, process.argv[2] || 'dist')
const indexHtml = path.join(dist, 'index.html')

if (!existsSync(indexHtml)) {
  console.error(`${indexHtml} not found — run the build before this step.`)
  process.exit(1)
}

const ORIGIN = 'https://ai.lincube.top'
const baseHtml = readFileSync(indexHtml, 'utf8')
const routerSrc = readFileSync(path.join(root, 'src', 'router.ts'), 'utf8')
const productsSrc = readFileSync(path.join(root, 'src', 'data', 'products.ts'), 'utf8')
const zh = (await import(pathToFileURL(path.join(root, 'src/locales/zh-CN.ts')).href)).default

const productEntries = [...productsSrc.matchAll(/key:\s*'([^']+)'[\s\S]*?slug:\s*'([^']+)'/g)].map(
  (m) => ({ key: m[1], slug: m[2] }),
)
if (!productEntries.length) throw new Error('no products found in src/data/products.ts')

const routePaths = [...routerSrc.matchAll(/\bpath:\s*'([^']+)'/g)].map((m) => m[1])
if (!routePaths.length) throw new Error('no routes found in src/router.ts')

function esc(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function injectMeta(html, { title, description, canonicalUrl, ogImage }) {
  let out = html
  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(title)}</title>`)
  out = out.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${esc(description)}" />`,
  )
  out = out.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${esc(canonicalUrl)}" />`,
  )
  out = out.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${esc(title)}" />`,
  )
  out = out.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${esc(description)}" />`,
  )
  out = out.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${esc(canonicalUrl)}" />`,
  )
  out = out.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${esc(title)}" />`,
  )
  out = out.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${esc(description)}" />`,
  )
  if (ogImage) {
    out = out.replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${esc(ogImage)}" />`,
    )
    out = out.replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image" content="${esc(ogImage)}" />`,
    )
  }
  return out
}

const staticMeta = new Map([
  [
    '/',
    {
      title: zh.meta.homeTitle,
      description: zh.meta.homeDesc,
      priority: '1.0',
      ogImage: `${ORIGIN}/media/screenshots/office-workbench-zh.webp`,
    },
  ],
  [
    '/products/',
    {
      title: `${zh.nav.products} Tinadec`,
      description: zh.meta.productsDesc,
      priority: '0.9',
      ogImage: `${ORIGIN}/media/screenshots/office-workbench-zh.webp`,
    },
  ],
  [
    '/architecture/',
    {
      title: `${zh.nav.architecture} Tinadec`,
      description: zh.meta.archDesc,
      priority: '0.8',
      ogImage: `${ORIGIN}/media/screenshots/office-spatial-zh.webp`,
    },
  ],
  [
    '/download/',
    {
      title: `${zh.nav.download} Tinadec`,
      description: zh.meta.downloadDesc,
      priority: '0.9',
      ogImage: `${ORIGIN}/media/screenshots/office-workbench-zh.webp`,
    },
  ],
])

const pages = []
for (const route of routePaths) {
  if (route.includes('*')) continue
  if (route === '/') {
    pages.push({ route: '/', ...staticMeta.get('/') })
    continue
  }
  const params = [...new Set([...route.matchAll(/:([^/]+)/g)].map((m) => m[1]))]
  if (!params.length) {
    const info = staticMeta.get(route)
    if (!info) throw new Error(`missing SEO metadata for route "${route}"`)
    pages.push({ route, ...info })
    continue
  }
  if (params.length === 1 && params[0] === 'slug') {
    for (const entry of productEntries) {
      const item = zh.products.items[entry.key]
      if (!item) throw new Error(`missing zh-CN product item "${entry.key}"`)
      const ogImage =
        entry.key === 'denv'
          ? `${ORIGIN}/media/screenshots/denv-chat-zh.webp`
          : entry.key === 'office'
            ? `${ORIGIN}/media/screenshots/office-workbench-zh.webp`
            : `${ORIGIN}/media/screenshots/denv-chat-zh.webp`
      pages.push({
        route: route.replace(/:slug/g, entry.slug),
        title: `${item.name} Tinadec`,
        description: `${item.tagline} — ${item.stack}`,
        priority: entry.key === 'denv' || entry.key === 'office' ? '0.9' : '0.7',
        ogImage,
      })
    }
    continue
  }
  throw new Error(`route "${route}" uses unsupported params [${params.join(', ')}]`)
}

// Update root index.html + emit each sub-route index.html
for (const page of pages) {
  const canonicalUrl = `${ORIGIN}${page.route}`
  const html = injectMeta(baseHtml, {
    title: page.title,
    description: page.description,
    canonicalUrl,
    ogImage: page.ogImage,
  })
  if (page.route === '/') {
    writeFileSync(indexHtml, html, 'utf8')
  } else {
    const dir = path.join(dist, page.route.replace(/^\/+|\/+$/g, ''))
    mkdirSync(dir, { recursive: true })
    writeFileSync(path.join(dir, 'index.html'), html, 'utf8')
  }
}

// Keep SPA fallback 404.html
copyFileSync(indexHtml, path.join(dist, '404.html'))

// Emit sitemap.xml
const lastmod = new Date().toISOString().slice(0, 10)
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(
    (p) => `  <url>
    <loc>${ORIGIN}${p.route}</loc>
    <lastmod>${lastmod}</lastmod>
    <priority>${p.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`
writeFileSync(path.join(dist, 'sitemap.xml'), sitemap, 'utf8')

// Emit robots.txt
const robots = `User-agent: *
Allow: /

Sitemap: ${ORIGIN}/sitemap.xml
`
writeFileSync(path.join(dist, 'robots.txt'), robots, 'utf8')

console.log(`generated ${pages.length} SEO route pages + 404.html + sitemap.xml + robots.txt`)
for (const p of pages) console.log(`  ${p.route}  ->  ${p.title}`)
