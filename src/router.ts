import { createRouter, createWebHistory } from 'vue-router'
import { applyDocumentTitle } from '@/documentTitle'
import i18n from '@/i18n'

const router = createRouter({
  // BASE_URL mirrors the build-time base, so the router strips the hosting
  // subpath (e.g. "/TinadecOfficalWeb/") before matching routes.
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, top: 80 }
    return { top: 0 }
  },
  routes: [
    { path: '/', name: 'home', component: () => import('@/pages/HomePage.vue') },
    { path: '/products/', name: 'products', component: () => import('@/pages/ProductsPage.vue') },
    { path: '/products/:slug/', name: 'product-detail', component: () => import('@/pages/ProductDetailPage.vue') },
    { path: '/architecture/', name: 'architecture', component: () => import('@/pages/ArchitecturePage.vue') },
    { path: '/blog/', name: 'blog', component: () => import('@/pages/BlogIndexPage.vue') },
    { path: '/blog/category/:category/', name: 'blog-category', component: () => import('@/pages/BlogIndexPage.vue') },
    { path: '/blog/:slug/', name: 'blog-post', component: () => import('@/pages/BlogPostPage.vue') },
    { path: '/papers/', name: 'papers', component: () => import('@/pages/PapersPage.vue') },
    { path: '/download/', name: 'download', component: () => import('@/pages/DownloadPage.vue') },
    { path: '/terms/', name: 'terms', meta: { legalKind: 'terms' }, component: () => import('@/pages/LegalPage.vue') },
    { path: '/privacy/', name: 'privacy', meta: { legalKind: 'privacy' }, component: () => import('@/pages/LegalPage.vue') },
    { path: '/en/', name: 'en-home', meta: { locale: 'en' }, component: () => import('@/pages/HomePage.vue') },
    { path: '/en/products/', name: 'en-products', meta: { locale: 'en' }, component: () => import('@/pages/ProductsPage.vue') },
    { path: '/en/products/:slug/', name: 'en-product-detail', meta: { locale: 'en' }, component: () => import('@/pages/ProductDetailPage.vue') },
    { path: '/en/architecture/', name: 'en-architecture', meta: { locale: 'en' }, component: () => import('@/pages/ArchitecturePage.vue') },
    { path: '/en/blog/', name: 'en-blog', meta: { locale: 'en' }, component: () => import('@/pages/BlogIndexPage.vue') },
    { path: '/en/blog/category/:category/', name: 'en-blog-category', meta: { locale: 'en' }, component: () => import('@/pages/BlogIndexPage.vue') },
    { path: '/en/blog/:slug/', name: 'en-blog-post', meta: { locale: 'en' }, component: () => import('@/pages/BlogPostPage.vue') },
    { path: '/en/papers/', name: 'en-papers', meta: { locale: 'en' }, component: () => import('@/pages/PapersPage.vue') },
    { path: '/en/download/', name: 'en-download', meta: { locale: 'en' }, component: () => import('@/pages/DownloadPage.vue') },
    { path: '/en/terms/', name: 'en-terms', meta: { locale: 'en', legalKind: 'terms' }, component: () => import('@/pages/LegalPage.vue') },
    { path: '/en/privacy/', name: 'en-privacy', meta: { locale: 'en', legalKind: 'privacy' }, component: () => import('@/pages/LegalPage.vue') },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/pages/ProductDetailPage.vue') },
  ],
})

router.beforeEach((to) => {
  const nextLocale = to.meta?.locale === 'en' ? 'en' : 'zh-CN'
  if (i18n.global.locale.value !== nextLocale) {
    i18n.global.locale.value = nextLocale
  }
  try {
    localStorage.setItem('tinadec-locale', nextLocale)
  } catch {
    // ignore storage errors
  }
})

router.afterEach((to) => applyDocumentTitle(to))

export default router
