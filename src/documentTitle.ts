import type { RouteLocationNormalized } from 'vue-router'
import i18n from '@/i18n'
import { productBySlug } from '@/data/products'
import { blogCategoryByKey, blogPostAnyLocale, type BlogLocale } from '@/data/blog'

function setMeta(selector: string, attr: string, value: string) {
  const el = document.querySelector(selector)
  if (el) el.setAttribute(attr, value)
}

export function applyDocumentTitle(route: RouteLocationNormalized) {
  const { t } = i18n.global
  const isEn = i18n.global.locale.value === 'en'
  const lang: BlogLocale = isEn ? 'en' : 'zh-CN'
  document.documentElement.lang = isEn ? 'en' : 'zh-CN'

  const slug = typeof route.params.slug === 'string' ? route.params.slug : ''
  const categoryKey = typeof route.params.category === 'string' ? route.params.category : ''
  const isBlogPost = route.name === 'blog-post' || route.name === 'en-blog-post'
  const isBlogCategory = route.name === 'blog-category' || route.name === 'en-blog-category'
  const product = !isBlogPost && !isBlogCategory && slug ? productBySlug(slug) : undefined

  let title = t('meta.homeTitle')
  let description = t('meta.homeDesc')

  if (isBlogPost) {
    const post = slug ? blogPostAnyLocale(slug, lang) : undefined
    if (post) {
      title = `${post.title} — Tinadec`
      description = post.description
    } else {
      title = `${t('blog.notFoundTitle')} — Tinadec`
      description = t('blog.notFoundBody')
    }
  } else if (isBlogCategory) {
    const cat = categoryKey ? blogCategoryByKey(categoryKey) : undefined
    if (cat) {
      title = `${cat.label[lang]} · ${t('nav.blog')} — Tinadec`
      description = cat.description[lang] || t('meta.blogDesc')
    } else {
      title = `${t('nav.blog')} — Tinadec`
      description = t('meta.blogDesc')
    }
  } else if (route.name === 'blog' || route.name === 'en-blog') {
    title = `${t('nav.blog')} — Tinadec`
    description = t('meta.blogDesc')
  } else if (route.name === 'papers' || route.name === 'en-papers') {
    title = `${t('nav.papers')} — Tinadec`
    description = t('meta.papersDesc')
  } else if (product) {
    title = `${t(`${product.i18nKey}.name`)} — Tinadec`
    description = `${t(`${product.i18nKey}.tagline`)} — ${t(`${product.i18nKey}.stack`)}`
  } else if (route.name === 'not-found' || route.name === 'product-detail' || route.name === 'en-product-detail') {
    title = `${t('productsPage.notFoundTitle')} — Tinadec`
    description = t('productsPage.notFoundBody')
  } else if (route.name === 'products' || route.name === 'en-products') {
    title = `${t('nav.products')} — Tinadec`
    description = t('meta.productsDesc')
  } else if (route.name === 'architecture' || route.name === 'en-architecture') {
    title = `${t('nav.architecture')} — Tinadec`
    description = t('meta.archDesc')
  } else if (route.name === 'download' || route.name === 'en-download') {
    title = `${t('nav.download')} — Tinadec`
    description = t('meta.downloadDesc')
  } else if (route.name === 'terms' || route.name === 'en-terms') {
    title = `${t('nav.terms')} — Tinadec`
    description = t('meta.termsDesc')
  } else if (route.name === 'privacy' || route.name === 'en-privacy') {
    title = `${t('nav.privacy')} — Tinadec`
    description = t('meta.privacyDesc')
  }

  document.title = title
  setMeta('meta[name="description"]', 'content', description)
  setMeta('meta[property="og:title"]', 'content', title)
  setMeta('meta[property="og:description"]', 'content', description)
  setMeta('meta[name="twitter:title"]', 'content', title)
  setMeta('meta[name="twitter:description"]', 'content', description)
  setMeta('link[rel="canonical"]', 'href', `https://ai.lincube.top${route.path}`)
}
