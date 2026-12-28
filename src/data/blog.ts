import blogIndexRaw from './generated/blog-index.json'
import blogMetaRaw from './generated/blog-meta.json'

export type BlogLocale = 'zh-CN' | 'en'

export interface BlogHeading {
  id: string
  depth: 2 | 3
  text: string
}

export interface BlogCategory {
  key: string
  label: Record<BlogLocale, string>
  description: Record<BlogLocale, string>
  counts: Record<BlogLocale, number>
}

export interface BlogMeta {
  heroImage?: string
  eyebrow: Record<BlogLocale, string>
  title: Record<BlogLocale, string>
  subtitle: Record<BlogLocale, string>
  latestDate: string
  categories: BlogCategory[]
}

export interface BlogPostSummary {
  slug: string
  lang: BlogLocale
  title: string
  description: string
  pubDate: string
  updatedDate?: string
  category?: string
  categoryLabel?: string
  author?: string
  tags: string[]
  featured: boolean
  cover?: string
  readingMinutes: number
  availableLangs: BlogLocale[]
}

export interface BlogPostDetail extends BlogPostSummary {
  html: string
  headings: BlogHeading[]
}

export const BLOG_META = blogMetaRaw as BlogMeta
const BLOG_INDEX = blogIndexRaw as BlogPostSummary[]
const postLoaders = import.meta.glob<{ default: BlogPostDetail }>('./generated/posts/*/*.json')

export function blogPostsByLocale(lang: BlogLocale): BlogPostSummary[] {
  return BLOG_INDEX.filter((post) => post.lang === lang)
}

export function blogPostsByCategory(lang: BlogLocale, categoryKey: string): BlogPostSummary[] {
  return BLOG_INDEX.filter((post) => post.lang === lang && post.category === categoryKey)
}

export function blogCategoriesByLocale(lang: BlogLocale): Array<{
  key: string
  label: string
  description: string
  count: number
}> {
  return BLOG_META.categories
    .map((cat) => ({
      key: cat.key,
      label: cat.label[lang],
      description: cat.description[lang],
      count: cat.counts[lang] ?? 0,
    }))
    .filter((cat) => cat.count > 0)
}

export function blogCategoryByKey(key: string): BlogCategory | undefined {
  return BLOG_META.categories.find((cat) => cat.key === key)
}

export function blogPostSummary(lang: BlogLocale, slug: string): BlogPostSummary | undefined {
  return BLOG_INDEX.find((post) => post.lang === lang && post.slug === slug)
}

export function blogPostAnyLocale(slug: string, preferred: BlogLocale): BlogPostSummary | undefined {
  return blogPostSummary(preferred, slug) ?? BLOG_INDEX.find((post) => post.slug === slug)
}

export async function loadBlogPost(lang: BlogLocale, slug: string): Promise<BlogPostDetail | undefined> {
  const key = `./generated/posts/${lang}/${slug}.json`
  const loader = postLoaders[key]
  if (!loader) return undefined
  const mod = await loader()
  return mod.default
}

export function adjacentBlogPosts(lang: BlogLocale, slug: string): { prev?: BlogPostSummary; next?: BlogPostSummary } {
  const list = blogPostsByLocale(lang)
  const idx = list.findIndex((post) => post.slug === slug)
  if (idx < 0) return {}
  return {
    prev: idx > 0 ? list[idx - 1] : undefined,
    next: idx < list.length - 1 ? list[idx + 1] : undefined,
  }
}

export function relatedBlogPosts(lang: BlogLocale, slug: string, categoryKey?: string, limit = 3): BlogPostSummary[] {
  if (!categoryKey) return []
  return BLOG_INDEX.filter(
    (post) => post.lang === lang && post.slug !== slug && post.category === categoryKey,
  ).slice(0, limit)
}

export function blogIndexPath(lang: BlogLocale): string {
  return lang === 'en' ? '/en/blog/' : '/blog/'
}

export function blogCategoryPath(lang: BlogLocale, categoryKey: string): string {
  return `${blogIndexPath(lang)}category/${categoryKey}/`
}

export function blogPostPath(lang: BlogLocale, slug: string): string {
  return `${blogIndexPath(lang)}${slug}/`
}

export function blogRssPath(lang: BlogLocale): string {
  return `${blogIndexPath(lang)}rss.xml`
}

export function formatBlogDate(isoDate: string, lang: BlogLocale): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return isoDate
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date)
}

/** Deterministic monochrome Zinc surface gradient when a post has no cover image. */
export function monochromeSurfaceFor(seed: string): {
  angle: number
  pattern: string
  glyph: string
} {
  let h = 0
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) >>> 0
  }
  const angle = 120 + (h % 60)
  const shadeA = 14 + (h % 9)
  const shadeB = shadeA + 10
  const glyph =
    seed
      .replace(/[-_]+/g, ' ')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || 'TD'
  return {
    angle,
    pattern: `linear-gradient(${angle}deg, hsl(240 5% ${shadeB}%), hsl(240 6% ${shadeA}%))`,
    glyph,
  }
}
