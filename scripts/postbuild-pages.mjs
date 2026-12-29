/**
 * Post-build SEO & static-route generator for https://ai.lincube.top.
 *
 * Materialises real index.html files for both zh-CN (canonical root) and en (/en/)
 * routes with route-specific <title>, <meta name="description">, <link rel="canonical">,
 * hreflang alternates, 1200x630 JPG Open Graph + Twitter cards, JSON-LD structured
 * data (Organization, WebSite, SoftwareApplication, Blog, CollectionPage, BlogPosting,
 * BreadcrumbList), and crawlable semantic fallback HTML inside <div id="app"> for non-JS crawlers.
 * Also emits 404.html, bilingual sitemap.xml (xhtml:link alternates), RSS feeds
 * (/blog/rss.xml and /en/blog/rss.xml), and robots.txt.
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
const en = (await import(pathToFileURL(path.join(root, 'src/locales/en.ts')).href)).default
const { LEGAL_DOCS } = await import(pathToFileURL(path.join(root, 'src/data/legal.ts')).href)

const blogPostsPath = path.join(root, 'src', 'data', 'generated', 'blog-posts.json')
const blogPostsByLocale = existsSync(blogPostsPath)
  ? JSON.parse(readFileSync(blogPostsPath, 'utf8'))
  : { 'zh-CN': {}, en: {} }

const blogMetaPath = path.join(root, 'src', 'data', 'generated', 'blog-meta.json')
const blogMeta = existsSync(blogMetaPath)
  ? JSON.parse(readFileSync(blogMetaPath, 'utf8'))
  : { categories: [] }

const papersPath = path.join(root, 'src', 'data', 'generated', 'papers.json')
const papersList = existsSync(papersPath)
  ? JSON.parse(readFileSync(papersPath, 'utf8'))
  : []

const productEntries = [...productsSrc.matchAll(/key:\s*'([^']+)'[\s\S]*?slug:\s*'([^']+)'/g)].map(
  (m) => ({ key: m[1], slug: m[2] }),
)
if (!productEntries.length) throw new Error('no products found in src/data/products.ts')

const repoMap = {
  office: 'https://github.com/Tinadec/TinadecOffice',
  denv: 'https://github.com/Tinadec/TinadecDenv',
  core: 'https://github.com/Tinadec/TinadecCore',
  terminal: 'https://github.com/Tinadec/TinadecTerminal',
  ui: 'https://github.com/Tinadec/TinadecUI',
}
const osMap = {
  office: 'Windows, macOS, Linux',
  denv: 'Web, Windows, macOS, Linux',
  core: '.NET 11, Windows, macOS, Linux',
  terminal: 'Windows, macOS, Linux',
  ui: 'Web, Windows, macOS, Linux',
}
const categoryMap = {
  office: 'DeveloperApplication',
  denv: 'BusinessApplication',
  core: 'DeveloperApplication',
  terminal: 'DeveloperApplication',
  ui: 'DeveloperApplication',
}

function ogImageFor(key, lang) {
  const sfx = lang === 'en' ? 'en' : 'zh'
  switch (key) {
    case 'office':
      return `${ORIGIN}/media/og/og-office-${sfx}.jpg`
    case 'denv':
      return `${ORIGIN}/media/og/og-denv-${sfx}.jpg`
    case 'core':
      return `${ORIGIN}/media/og/og-core.jpg`
    case 'terminal':
      return `${ORIGIN}/media/og/og-terminal-${sfx}.jpg`
    case 'ui':
      return `${ORIGIN}/media/og/og-ui-${sfx}.jpg`
    case 'architecture':
      return `${ORIGIN}/media/og/og-architecture-${sfx}.jpg`
    default:
      return `${ORIGIN}/media/og/og-office-${sfx}.jpg`
  }
}

const routePaths = [...new Set([...routerSrc.matchAll(/\bpath:\s*'([^']+)'/g)].map((m) => m[1]))].filter(
  (p) => !p.includes('*') && !p.startsWith('/en/'),
)
if (!routePaths.length) throw new Error('no base routes found in src/router.ts')

function esc(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function safeJsonLd(obj) {
  return JSON.stringify(obj).replaceAll('<', '\\u003c')
}

function absoluteUrl(maybeRelative) {
  if (!maybeRelative) return ''
  if (/^https?:\/\//i.test(maybeRelative)) return maybeRelative
  return `${ORIGIN}${maybeRelative.startsWith('/') ? maybeRelative : `/${maybeRelative}`}`
}

function blogHeroOgUrl(lang) {
  return blogMeta.heroImage ? absoluteUrl(blogMeta.heroImage) : ogImageFor('office', lang)
}

function orgSchema() {
  return {
    '@type': 'Organization',
    '@id': `${ORIGIN}/#organization`,
    name: 'Tinadec',
    url: `${ORIGIN}/`,
    logo: `${ORIGIN}/tinadec-logo.png`,
    sameAs: [
      'https://github.com/Tinadec',
      'https://denv.lincube.top/',
      'https://oiaic.lincube.top/',
      'https://x.com/tinadecoffice',
      'https://discord.gg/EcKYQfbG72',
    ],
  }
}

function buildJsonLd(page) {
  const prefix = page.lang === 'en' ? '/en' : ''
  const graph = [
    orgSchema(),
    {
      '@type': 'WebSite',
      '@id': `${ORIGIN}/${page.lang === 'en' ? 'en/' : ''}#website`,
      name: page.lang === 'en' ? 'Tinadec — Multi-Agent Engineering Software' : 'Tinadec — 多智能体工程软件家族',
      url: page.lang === 'en' ? `${ORIGIN}/en/` : `${ORIGIN}/`,
      inLanguage: page.lang === 'en' ? 'en' : 'zh-CN',
      publisher: { '@id': `${ORIGIN}/#organization` },
    },
  ]

  if (page.product) {
    const { key, item } = page.product
    graph.push({
      '@type': 'SoftwareApplication',
      name: item.name,
      applicationCategory: categoryMap[key] || 'DeveloperApplication',
      operatingSystem: osMap[key] || 'Windows, macOS, Linux',
      description: item.lead || item.tagline,
      url: `${ORIGIN}${page.route}`,
      screenshot: page.ogImage,
      codeRepository: repoMap[key],
      license: item.license,
      publisher: { '@id': `${ORIGIN}/#organization` },
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    })
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Tinadec', item: `${ORIGIN}${prefix}/` },
        {
          '@type': 'ListItem',
          position: 2,
          name: page.lang === 'en' ? en.nav.products : zh.nav.products,
          item: `${ORIGIN}${prefix}/products/`,
        },
        { '@type': 'ListItem', position: 3, name: item.name, item: `${ORIGIN}${page.route}` },
      ],
    })
  } else if (page.blogPost) {
    const post = page.blogPost
    graph.push({
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.description,
      datePublished: post.pubDate,
      dateModified: post.updatedDate || post.pubDate,
      inLanguage: page.lang === 'en' ? 'en' : 'zh-CN',
      url: `${ORIGIN}${page.route}`,
      mainEntityOfPage: `${ORIGIN}${page.route}`,
      image: page.ogImage,
      author: {
        '@type': 'Person',
        name: post.author || 'Tinadec',
      },
      publisher: { '@id': `${ORIGIN}/#organization` },
      ...(post.tags?.length ? { keywords: post.tags.join(', ') } : {}),
    })
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Tinadec', item: `${ORIGIN}${prefix}/` },
        {
          '@type': 'ListItem',
          position: 2,
          name: page.lang === 'en' ? en.nav.blog : zh.nav.blog,
          item: `${ORIGIN}${prefix}/blog/`,
        },
        { '@type': 'ListItem', position: 3, name: post.title, item: `${ORIGIN}${page.route}` },
      ],
    })
  } else if (page.blogCategory) {
    graph.push({
      '@type': 'CollectionPage',
      name: page.title,
      description: page.description,
      url: `${ORIGIN}${page.route}`,
      inLanguage: page.lang === 'en' ? 'en' : 'zh-CN',
      isPartOf: { '@id': `${ORIGIN}/${page.lang === 'en' ? 'en/' : ''}#website` },
    })
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Tinadec', item: `${ORIGIN}${prefix}/` },
        {
          '@type': 'ListItem',
          position: 2,
          name: page.lang === 'en' ? en.nav.blog : zh.nav.blog,
          item: `${ORIGIN}${prefix}/blog/`,
        },
        { '@type': 'ListItem', position: 3, name: page.blogCategory.label, item: `${ORIGIN}${page.route}` },
      ],
    })
  } else if (page.papersIndex) {
    graph.push({
      '@type': 'CollectionPage',
      name: page.title,
      description: page.description,
      url: `${ORIGIN}${page.route}`,
      inLanguage: page.lang === 'en' ? 'en' : 'zh-CN',
      hasPart: page.papersIndex.map((paper) => ({
        '@type': 'ScholarlyArticle',
        headline: paper.title[page.lang],
        description: paper.abstract[page.lang] || paper.title[page.lang],
        datePublished: paper.date,
        url: absoluteUrl(paper.pdfUrl),
        encodingFormat: 'application/pdf',
        author: (paper.authors || ['Tinadec']).map((name) => ({ '@type': 'Person', name })),
      })),
    })
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Tinadec', item: `${ORIGIN}${prefix}/` },
        { '@type': 'ListItem', position: 2, name: page.breadcrumbName, item: `${ORIGIN}${page.route}` },
      ],
    })
  } else if (page.blogIndex) {
    graph.push({
      '@type': 'Blog',
      name: page.title,
      description: page.description,
      url: `${ORIGIN}${page.route}`,
      inLanguage: page.lang === 'en' ? 'en' : 'zh-CN',
      publisher: { '@id': `${ORIGIN}/#organization` },
      blogPost: page.blogIndex.map((post) => ({
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.description,
        datePublished: post.pubDate,
        url: `${ORIGIN}${prefix}/blog/${post.slug}/`,
      })),
    })
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Tinadec', item: `${ORIGIN}${prefix}/` },
        { '@type': 'ListItem', position: 2, name: page.breadcrumbName, item: `${ORIGIN}${page.route}` },
      ],
    })
  } else if (page.baseRoute === '/') {
    graph.push({
      '@type': 'ItemList',
      name: page.lang === 'en' ? 'Tinadec Product Suite' : 'Tinadec 核心产品家族',
      itemListElement: productEntries.map((entry, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: (page.lang === 'en' ? en : zh).products.items[entry.key].name,
        url: `${ORIGIN}${prefix}/products/${entry.slug}/`,
      })),
    })
  } else if (page.breadcrumbName) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Tinadec', item: `${ORIGIN}${prefix}/` },
        { '@type': 'ListItem', position: 2, name: page.breadcrumbName, item: `${ORIGIN}${page.route}` },
      ],
    })
  }

  return { '@context': 'https://schema.org', '@graph': graph }
}

function buildFallbackBody(page) {
  const dict = page.lang === 'en' ? en : zh
  const prefix = page.lang === 'en' ? '/en' : ''
  const links = productEntries
    .map((e) => `<li><a href="${prefix}/products/${e.slug}/">${esc(dict.products.items[e.key].name)}</a> — ${esc(dict.products.items[e.key].tagline)}</li>`)
    .join('')
  const highlights = page.product?.item?.highlights
    ? `<ul>${page.product.item.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>`
    : ''
  const heading = page.blogPost
    ? page.blogPost.title
    : page.blogCategory
      ? page.blogCategory.label
      : page.legalDoc
        ? page.legalDoc.title
        : page.product
          ? page.product.item.name
          : page.title.replace(/\s*—\s*Tinadec$/, '')
  const lead = page.blogPost
    ? page.blogPost.description
    : page.legalDoc
      ? page.legalDoc.intro
      : page.product
        ? page.product.item.lead
        : page.description

  const catLinks = (blogMeta.categories || [])
    .filter((c) => (c.counts?.[page.lang] || 0) > 0)
    .map((c) => `<li><a href="${prefix}/blog/category/${c.key}/">${esc(c.label[page.lang])}</a></li>`)
    .join('')

  const extraHtml = page.blogPost
    ? `<p>${esc(page.blogPost.pubDate)} · ${esc(page.blogPost.author || 'Tinadec')}</p><article>${page.blogPost.html}</article>`
    : page.blogCategory
      ? `<ul>${page.blogCategory.posts
          .map(
            (post) =>
              `<li><a href="${prefix}/blog/${post.slug}/">${esc(post.title)}</a> — ${esc(post.description)} (${esc(post.pubDate)})</li>`,
          )
          .join('')}</ul>`
      : page.papersIndex
        ? `<ul>${page.papersIndex
            .map(
              (paper) =>
                `<li><a href="${esc(paper.pdfUrl)}">${esc(paper.title[page.lang])} (PDF)</a>${paper.abstract[page.lang] ? ` — ${esc(paper.abstract[page.lang])}` : ''} (${esc(paper.date)})</li>`,
            )
            .join('')}</ul>`
        : page.blogIndex
        ? `${catLinks ? `<ul>${catLinks}</ul>` : ''}<ul>${page.blogIndex
            .map(
              (post) =>
                `<li><a href="${prefix}/blog/${post.slug}/">${esc(post.title)}</a> — ${esc(post.description)} (${esc(post.pubDate)})</li>`,
            )
            .join('')}</ul>`
        : page.legalDoc
          ? `<p>${esc(page.legalDoc.updatedLabel)}: ${esc(page.legalDoc.effectiveDate)}</p>` +
            page.legalDoc.sections
              .map(
                (sec) =>
                  `<section><h2>${esc(sec.heading)}</h2>${sec.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}${
                    sec.bullets?.length ? `<ul>${sec.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''
                  }</section>`,
              )
              .join('')
          : ''

  return `<main style="max-width:960px;margin:0 auto;padding:64px 24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;line-height:1.6">
      <h1>${esc(heading)}</h1>
      <p>${esc(lead)}</p>
      ${highlights}
      ${extraHtml}
      <nav aria-label="Tinadec">
        <ul>
          <li><a href="${prefix}/">${esc(dict.nav.home)}</a></li>
          <li><a href="${prefix}/products/">${esc(dict.nav.products)}</a></li>
          <li><a href="${prefix}/architecture/">${esc(dict.nav.architecture)}</a></li>
          <li><a href="${prefix}/blog/">${esc(dict.nav.blog)}</a></li>
          <li><a href="${prefix}/papers/">${esc(dict.nav.papers)}</a></li>
          <li><a href="${prefix}/download/">${esc(dict.nav.download)}</a></li>
          <li><a href="${prefix}/terms/">${esc(dict.nav.terms)}</a></li>
          <li><a href="${prefix}/privacy/">${esc(dict.nav.privacy)}</a></li>
          <li><a href="https://denv.lincube.top/">TinadecDenv Cloud</a></li>
          <li><a href="https://oiaic.lincube.top/">OIAIC</a></li>
        </ul>
        <ul>${links}</ul>
      </nav>
    </main>`
}

function alternateLinksFor(page) {
  if (page.blogPost) {
    const langs = page.blogPost.availableLangs?.length ? page.blogPost.availableLangs : [page.lang]
    const list = []
    if (langs.includes('zh-CN')) list.push({ hreflang: 'zh-CN', href: `${ORIGIN}${page.baseRoute}` })
    if (langs.includes('en')) list.push({ hreflang: 'en', href: `${ORIGIN}/en${page.baseRoute}` })
    const defaultHref = langs.includes('zh-CN') ? `${ORIGIN}${page.baseRoute}` : `${ORIGIN}/en${page.baseRoute}`
    list.push({ hreflang: 'x-default', href: defaultHref })
    return list
  }
  const zhUrl = `${ORIGIN}${page.baseRoute}`
  const enUrl = `${ORIGIN}${page.baseRoute === '/' ? '/en/' : `/en${page.baseRoute}`}`
  return [
    { hreflang: 'zh-CN', href: zhUrl },
    { hreflang: 'en', href: enUrl },
    { hreflang: 'x-default', href: zhUrl },
  ]
}

function injectMeta(html, page) {
  const canonicalUrl = `${ORIGIN}${page.route}`
  const ogLocale = page.lang === 'en' ? 'en_US' : 'zh_CN'
  const ogAltLocale = page.lang === 'en' ? 'zh_CN' : 'en_US'
  const htmlLang = page.lang === 'en' ? 'en' : 'zh-CN'
  const ogType = page.blogPost ? 'article' : 'website'
  const alternates = alternateLinksFor(page)
    .map((alt) => `<link rel="alternate" hreflang="${alt.hreflang}" href="${esc(alt.href)}" />`)
    .join('\n    ')
  const rssHref = page.lang === 'en' ? `${ORIGIN}/en/blog/rss.xml` : `${ORIGIN}/blog/rss.xml`
  const rssTitle = page.lang === 'en' ? 'Tinadec Blog (English)' : 'Tinadec 博客'
  const rssTag = `\n    <link rel="alternate" type="application/rss+xml" title="${esc(rssTitle)}" href="${rssHref}" />`

  const enKeywords = 'Tinadec, TinadecOffice, TinadecDenv, TinadecCore, TinadecTerminal, TinadecUI, multi-agent, AI agent, human-AI collaboration, .NET 11, desktop workbench, open-source agent runtime'
  let out = html
  out = out.replace(/<html lang="[^"]*"/i, `<html lang="${htmlLang}"`)
  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(page.title)}</title>`)
  out = out.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${esc(page.description)}" />`,
  )
  if (page.blogPost?.tags?.length) {
    out = out.replace(
      /<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="keywords" content="${esc(page.blogPost.tags.join(', '))}" />`,
    )
  } else if (page.lang === 'en') {
    out = out.replace(
      /<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="keywords" content="${esc(enKeywords)}" />`,
    )
  }
  out = out.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${esc(canonicalUrl)}" />\n    ${alternates}${rssTag}`,
  )
  out = out.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:type" content="${ogType}" />`,
  )
  out = out.replace(
    /<meta\s+property="og:locale"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:locale" content="${ogLocale}" />`,
  )
  out = out.replace(
    /<meta\s+property="og:locale:alternate"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:locale:alternate" content="${ogAltLocale}" />`,
  )
  out = out.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${esc(page.title)}" />`,
  )
  out = out.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${esc(page.description)}" />`,
  )
  out = out.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${esc(canonicalUrl)}" />`,
  )
  out = out.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${esc(page.ogImage)}" />`,
  )
  out = out.replace(
    /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image:alt" content="${esc(page.title)}" />`,
  )
  out = out.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${esc(page.title)}" />`,
  )
  out = out.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${esc(page.description)}" />`,
  )
  out = out.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${esc(page.ogImage)}" />`,
  )

  const jsonLd = `    <script type="application/ld+json">${safeJsonLd(buildJsonLd(page))}</script>\n  </head>`
  out = out.replace(/<\/head>/i, jsonLd)

  out = out.replace(
    /<div id="app"><\/div>/i,
    `<div id="app">${buildFallbackBody(page)}</div>`,
  )
  return out
}

function buildLocalePages(lang) {
  const dict = lang === 'en' ? en : zh
  const prefix = lang === 'en' ? '/en' : ''
  const localePosts = Object.values(blogPostsByLocale[lang] || {}).sort((a, b) =>
    b.pubDate.localeCompare(a.pubDate) || a.slug.localeCompare(b.slug),
  )

  const staticMeta = new Map([
    ['/', { title: dict.meta.homeTitle, description: dict.meta.homeDesc, priority: '1.0', ogImage: ogImageFor('office', lang) }],
    ['/products/', { title: `${dict.nav.products} — Tinadec`, description: dict.meta.productsDesc, priority: '0.9', ogImage: ogImageFor('office', lang), breadcrumbName: dict.nav.products }],
    ['/architecture/', { title: `${dict.nav.architecture} — Tinadec`, description: dict.meta.archDesc, priority: '0.8', ogImage: ogImageFor('architecture', lang), breadcrumbName: dict.nav.architecture }],
    ['/blog/', { title: `${dict.nav.blog} — Tinadec`, description: dict.meta.blogDesc, priority: '0.9', ogImage: blogHeroOgUrl(lang), breadcrumbName: dict.nav.blog, blogIndex: localePosts }],
    ['/papers/', { title: `${dict.nav.papers} — Tinadec`, description: dict.meta.papersDesc, priority: '0.8', ogImage: blogHeroOgUrl(lang), breadcrumbName: dict.nav.papers, papersIndex: papersList }],
    ['/download/', { title: `${dict.nav.download} — Tinadec`, description: dict.meta.downloadDesc, priority: '0.9', ogImage: ogImageFor('office', lang), breadcrumbName: dict.nav.download }],
    ['/terms/', { title: `${dict.nav.terms} — Tinadec`, description: dict.meta.termsDesc, priority: '0.4', ogImage: ogImageFor('office', lang), breadcrumbName: dict.nav.terms, legalDoc: LEGAL_DOCS.terms[lang] }],
    ['/privacy/', { title: `${dict.nav.privacy} — Tinadec`, description: dict.meta.privacyDesc, priority: '0.4', ogImage: ogImageFor('office', lang), breadcrumbName: dict.nav.privacy, legalDoc: LEGAL_DOCS.privacy[lang] }],
  ])

  const out = []
  for (const baseRoute of routePaths) {
    const params = [...new Set([...baseRoute.matchAll(/:([^/]+)/g)].map((m) => m[1]))]
    if (!params.length) {
      const info = staticMeta.get(baseRoute)
      if (!info) throw new Error(`missing SEO metadata for route "${baseRoute}"`)
      const route = baseRoute === '/' ? (prefix ? `${prefix}/` : '/') : `${prefix}${baseRoute}`
      out.push({
        lang,
        baseRoute,
        route,
        title: info.title,
        description: info.description,
        priority: info.priority,
        ogImage: info.ogImage,
        breadcrumbName: info.breadcrumbName,
        legalDoc: info.legalDoc,
        blogIndex: info.blogIndex,
        papersIndex: info.papersIndex,
      })
      continue
    }
    if (params.length === 1 && params[0] === 'slug' && baseRoute === '/products/:slug/') {
      for (const entry of productEntries) {
        const item = dict.products.items[entry.key]
        if (!item) throw new Error(`missing ${lang} product item "${entry.key}"`)
        const filledBase = baseRoute.replace(/:slug/g, entry.slug)
        out.push({
          lang,
          baseRoute: filledBase,
          route: `${prefix}${filledBase}`,
          title: `${item.name} — Tinadec`,
          description: `${item.tagline} — ${item.stack}`,
          priority: entry.key === 'denv' || entry.key === 'office' ? '0.9' : '0.8',
          ogImage: ogImageFor(entry.key, lang),
          product: { key: entry.key, slug: entry.slug, item },
        })
      }
      continue
    }
    if (params.length === 1 && params[0] === 'category' && baseRoute === '/blog/category/:category/') {
      for (const cat of blogMeta.categories || []) {
        const catPosts = localePosts.filter((p) => p.category === cat.key)
        if (!catPosts.length) continue
        const filledBase = `/blog/category/${cat.key}/`
        const label = cat.label?.[lang] || cat.key
        const desc = cat.description?.[lang] || dict.meta.blogDesc
        out.push({
          lang,
          baseRoute: filledBase,
          route: `${prefix}${filledBase}`,
          title: `${label} · ${dict.nav.blog} — Tinadec`,
          description: desc,
          priority: '0.7',
          ogImage: blogHeroOgUrl(lang),
          blogCategory: { key: cat.key, label, description: desc, posts: catPosts },
        })
      }
      continue
    }
    if (params.length === 1 && params[0] === 'slug' && baseRoute === '/blog/:slug/') {
      for (const post of localePosts) {
        const filledBase = `/blog/${post.slug}/`
        out.push({
          lang,
          baseRoute: filledBase,
          route: `${prefix}${filledBase}`,
          title: `${post.title} — Tinadec`,
          description: post.description,
          priority: post.featured ? '0.8' : '0.7',
          lastmod: post.updatedDate || post.pubDate,
          ogImage: post.cover ? absoluteUrl(post.cover) : blogHeroOgUrl(lang),
          blogPost: post,
        })
      }
      continue
    }
    throw new Error(`route "${baseRoute}" uses unsupported params [${params.join(', ')}]`)
  }
  return out
}

function buildRssXml(lang, posts) {
  const isEn = lang === 'en'
  const feedPath = isEn ? '/en/blog/rss.xml' : '/blog/rss.xml'
  const blogUrl = `${ORIGIN}${isEn ? '/en/blog/' : '/blog/'}`
  const title = isEn ? 'Tinadec Blog' : 'Tinadec 博客'
  const desc = isEn ? en.meta.blogDesc : zh.meta.blogDesc
  const items = posts
    .map((post) => {
      const link = `${ORIGIN}${isEn ? '/en' : ''}/blog/${post.slug}/`
      const pubDate = new Date(post.pubDate).toUTCString()
      const cats = post.tags.map((tag) => `      <category>${esc(tag)}</category>`).join('\n')
      return `    <item>
      <title>${esc(post.title)}</title>
      <link>${esc(link)}</link>
      <guid isPermaLink="true">${esc(link)}</guid>
      <pubDate>${esc(pubDate)}</pubDate>
      <description>${esc(post.description)}</description>
${cats}
    </item>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(title)}</title>
    <link>${esc(blogUrl)}</link>
    <description>${esc(desc)}</description>
    <language>${isEn ? 'en' : 'zh-CN'}</language>
    <atom:link href="${ORIGIN}${feedPath}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`
}

const zhPages = buildLocalePages('zh-CN')
const enPages = buildLocalePages('en')
const allPages = [...zhPages, ...enPages]

for (const page of allPages) {
  const html = injectMeta(baseHtml, page)
  if (page.route === '/') {
    writeFileSync(indexHtml, html, 'utf8')
  } else {
    const dir = path.join(dist, page.route.replace(/^\/+|\/+$/g, ''))
    mkdirSync(dir, { recursive: true })
    writeFileSync(path.join(dir, 'index.html'), html, 'utf8')
  }
}

copyFileSync(indexHtml, path.join(dist, '404.html'))

for (const lang of ['zh-CN', 'en']) {
  const posts = Object.values(blogPostsByLocale[lang] || {}).sort((a, b) =>
    b.pubDate.localeCompare(a.pubDate) || a.slug.localeCompare(b.slug),
  )
  const rssDir = path.join(dist, lang === 'en' ? 'en/blog' : 'blog')
  mkdirSync(rssDir, { recursive: true })
  writeFileSync(path.join(rssDir, 'rss.xml'), buildRssXml(lang, posts), 'utf8')
}

const today = new Date().toISOString().slice(0, 10)
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${allPages
  .map((p) => {
    const alts = alternateLinksFor(p)
      .map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${esc(a.href)}" />`)
      .join('\n')
    return `  <url>
    <loc>${ORIGIN}${p.route}</loc>
    <lastmod>${p.lastmod || today}</lastmod>
    <priority>${p.priority}</priority>
${alts}
  </url>`
  })
  .join('\n')}
</urlset>
`
writeFileSync(path.join(dist, 'sitemap.xml'), sitemap, 'utf8')

const robots = `User-agent: *
Allow: /

Sitemap: ${ORIGIN}/sitemap.xml
`
writeFileSync(path.join(dist, 'robots.txt'), robots, 'utf8')

console.log(`generated ${allPages.length} bilingual SEO route pages (${zhPages.length} zh-CN + ${enPages.length} en) + 2 RSS feeds + 404.html + sitemap.xml + robots.txt`)
for (const p of allPages) console.log(`  ${p.route}  ->  ${p.title}`)
