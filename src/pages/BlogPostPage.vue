<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { ArrowLeft } from '@lucide/vue'
import {
  adjacentBlogPosts,
  blogCategoryPath,
  blogIndexPath,
  blogPostAnyLocale,
  blogPostPath,
  blogPostSummary,
  formatBlogDate,
  loadBlogPost,
  monochromeSurfaceFor,
  relatedBlogPosts,
  type BlogLocale,
  type BlogPostDetail,
} from '@/data/blog'

const route = useRoute()
const { locale, t } = useI18n()

const lang = computed<BlogLocale>(() => (locale.value === 'en' ? 'en' : 'zh-CN'))
const slug = computed(() => (typeof route.params.slug === 'string' ? route.params.slug : ''))

const detail = ref<BlogPostDetail | undefined>()
const usingFallbackLang = ref(false)
const loading = ref(true)

const fallbackSummary = computed(() => blogPostAnyLocale(slug.value, lang.value))
const activeLang = computed<BlogLocale>(() => detail.value?.lang ?? fallbackSummary.value?.lang ?? lang.value)
const adjacent = computed(() => adjacentBlogPosts(activeLang.value, slug.value))
const related = computed(() =>
  relatedBlogPosts(activeLang.value, slug.value, detail.value?.category, 3),
)

const otherLang = computed<BlogLocale>(() => (lang.value === 'en' ? 'zh-CN' : 'en'))
const hasOtherLangVersion = computed(() => {
  const s = blogPostSummary(otherLang.value, slug.value)
  return Boolean(s && !usingFallbackLang.value)
})

let reqId = 0
async function fetchPost() {
  const current = ++reqId
  loading.value = true
  usingFallbackLang.value = false
  detail.value = undefined

  const currentSlug = slug.value
  const preferred = lang.value
  if (!currentSlug) {
    loading.value = false
    return
  }

  let loaded = await loadBlogPost(preferred, currentSlug)
  if (!loaded) {
    const fallback = blogPostAnyLocale(currentSlug, preferred)
    if (fallback && fallback.lang !== preferred) {
      loaded = await loadBlogPost(fallback.lang, currentSlug)
      if (loaded) usingFallbackLang.value = true
    }
  }
  if (current === reqId) {
    detail.value = loaded
    loading.value = false
  }
}

watch([lang, slug], () => {
  void fetchPost()
}, { immediate: true })
</script>

<template>
  <div class="site-outer pt-8 pb-20 sm:pt-20 sm:pb-24">
    <div class="site-container">
      <div v-if="detail" class="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <!-- Left sticky sidebar (moves below article on mobile so H1 is above the fold) -->
        <aside class="order-2 min-w-0 lg:order-1 lg:col-span-3">
          <div class="lg:sticky lg:top-24">
            <router-link
              :to="blogIndexPath(lang)"
              class="hidden items-center gap-1.5 text-[13px] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] lg:inline-flex"
            >
              <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
              {{ t('blog.backToBlog') }}
            </router-link>

            <dl class="mt-0 space-y-2.5 border-t border-[var(--border-muted)] pt-5 font-mono text-[12px] lg:mt-6 lg:text-[11.5px]">
              <div v-if="detail.category" class="flex justify-between gap-2">
                <dt class="text-[var(--text-muted)]">{{ t('blog.categoriesLabel') }}</dt>
                <dd>
                  <router-link
                    :to="blogCategoryPath(lang, detail.category)"
                    class="text-[var(--text-primary)] underline-offset-4 hover:underline"
                  >
                    {{ detail.categoryLabel || detail.category }}
                  </router-link>
                </dd>
              </div>
              <div class="flex justify-between gap-2">
                <dt class="text-[var(--text-muted)]">{{ t('blog.publishedOn') }}</dt>
                <dd class="text-[var(--text-secondary)]">{{ formatBlogDate(detail.pubDate, lang) }}</dd>
              </div>
              <div v-if="detail.updatedDate" class="flex justify-between gap-2">
                <dt class="text-[var(--text-muted)]">{{ t('blog.updatedOn') }}</dt>
                <dd class="text-[var(--text-secondary)]">{{ formatBlogDate(detail.updatedDate, lang) }}</dd>
              </div>
              <div v-if="detail.author" class="flex justify-between gap-2">
                <dt class="text-[var(--text-muted)]">{{ t('blog.authorLabel') }}</dt>
                <dd class="text-[var(--text-secondary)]">{{ detail.author }}</dd>
              </div>
            </dl>

            <nav
              v-if="detail.headings.length"
              class="mt-6 hidden border-t border-[var(--border-muted)] pt-5 lg:block"
              :aria-label="t('blog.tocTitle')"
            >
              <p class="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                {{ t('blog.tocTitle') }}
              </p>
              <ul class="mt-3 space-y-2 border-l border-[var(--border-muted)] pl-3.5">
                <li
                  v-for="h in detail.headings"
                  :key="h.id"
                  :class="h.depth === 3 ? 'pl-2.5' : ''"
                >
                  <a
                    :href="`#${h.id}`"
                    class="block text-[12.5px] leading-snug text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    {{ h.text }}
                  </a>
                </li>
              </ul>
            </nav>

            <div v-if="hasOtherLangVersion" class="mt-6 border-t border-[var(--border-muted)] pt-4 text-[13px]">
              <router-link :to="blogPostPath(otherLang, slug)" class="cursor-link !text-[13px]">
                {{ t('blog.switchLangLabel') }} →
              </router-link>
            </div>
          </div>
        </aside>

        <!-- Main article -->
        <article class="order-1 min-w-0 max-w-3xl lg:order-2 lg:col-span-9">
          <!-- Compact mobile top actions -->
          <div class="mb-5 flex items-center justify-between gap-3 border-b border-[var(--border-muted)] pb-3 lg:hidden">
            <router-link
              :to="blogIndexPath(lang)"
              class="inline-flex min-h-[36px] items-center gap-1.5 text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
              {{ t('blog.backToBlog') }}
            </router-link>
            <router-link
              v-if="hasOtherLangVersion"
              :to="blogPostPath(otherLang, slug)"
              class="inline-flex min-h-[36px] items-center text-[13px] font-medium text-[var(--text-primary)]"
            >
              {{ t('blog.switchLangLabel') }} →
            </router-link>
          </div>

          <div
            v-if="usingFallbackLang"
            class="mb-6 rounded-[6px] border border-[var(--border-default)] bg-[var(--band-bg)] px-4 py-3 text-[13.5px] text-[var(--text-secondary)]"
          >
            {{ t('blog.fallbackLangNote') }}
          </div>

          <header>
            <div class="flex flex-wrap items-center gap-2 font-mono text-[11.5px] text-[var(--text-muted)]">
              <router-link
                v-if="detail.category"
                :to="blogCategoryPath(lang, detail.category)"
                class="rounded border border-[var(--border-default)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              >
                {{ detail.categoryLabel || detail.category }}
              </router-link>
              <time :datetime="detail.pubDate">{{ formatBlogDate(detail.pubDate, lang) }}</time>
              <span>·</span>
              <span>{{ t('blog.readingTime', { minutes: detail.readingMinutes }) }}</span>
            </div>
            <h1 class="site-h1 mt-3.5 text-[clamp(1.65rem,6.5vw,2.65rem)]">
              {{ detail.title }}
            </h1>
            <p class="mt-3.5 text-[15px] leading-relaxed text-[var(--text-secondary)] sm:text-[16px]">
              {{ detail.description }}
            </p>
          </header>

          <div
            v-if="detail.cover"
            class="mt-6 aspect-[16/9] overflow-hidden rounded-[6px] border border-[var(--border-card)] bg-[#09090b] sm:mt-8"
          >
            <img :src="detail.cover" :alt="detail.title" class="h-full w-full object-cover" />
          </div>

          <!-- Collapsible mobile Table of Contents -->
          <details
            v-if="detail.headings.length"
            class="mt-6 rounded-[6px] border border-[var(--border-muted)] bg-[var(--band-bg)] px-4 py-3 lg:hidden"
          >
            <summary class="cursor-pointer font-mono text-[11.5px] uppercase tracking-wider text-[var(--text-primary)]">
              {{ t('blog.tocTitle') }}
            </summary>
            <ul class="mt-3 space-y-2 border-l border-[var(--border-muted)] pl-3.5">
              <li
                v-for="h in detail.headings"
                :key="h.id"
                :class="h.depth === 3 ? 'pl-2.5' : ''"
              >
                <a
                  :href="`#${h.id}`"
                  class="block py-0.5 text-[13px] leading-snug text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  {{ h.text }}
                </a>
              </li>
            </ul>
          </details>

          <div class="blog-prose mt-8 border-t border-[var(--border-muted)] pt-7 sm:mt-10 sm:pt-8" v-html="detail.html" />

          <div v-if="detail.tags.length" class="mt-10 flex flex-wrap gap-2 border-t border-[var(--border-muted)] pt-6">
            <span
              v-for="tag in detail.tags"
              :key="tag"
              class="rounded-md border border-[var(--border-muted)] bg-[var(--band-bg)] px-2.5 py-1 font-mono text-[11.5px] text-[var(--text-secondary)]"
            >
              #{{ tag }}
            </span>
          </div>

          <!-- Related in same category -->
          <section v-if="related.length" class="mt-12 border-t border-[var(--border-muted)] pt-8">
            <h2 class="font-mono text-[11.5px] uppercase tracking-wider text-[var(--text-muted)]">
              {{ t('blog.relatedTitle') }}
            </h2>
            <div class="mt-4 grid gap-4 sm:grid-cols-3">
              <router-link
                v-for="item in related"
                :key="item.slug"
                :to="blogPostPath(activeLang, item.slug)"
                class="group overflow-hidden rounded-[6px] border border-[var(--border-muted)] bg-[var(--band-bg)] transition-colors hover:border-[var(--border-default)]"
              >
                <div class="aspect-[16/9] w-full overflow-hidden border-b border-[var(--border-card)] bg-[#09090b]">
                  <img
                    v-if="item.cover"
                    :src="item.cover"
                    :alt="item.title"
                    class="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <div
                    v-else
                    class="flex h-full w-full items-center justify-center"
                    :style="{ background: monochromeSurfaceFor(item.slug).pattern }"
                  >
                    <span class="font-mono text-base font-medium text-zinc-200/75">
                      {{ monochromeSurfaceFor(item.slug).glyph }}
                    </span>
                  </div>
                </div>
                <div class="p-3.5">
                  <p class="font-mono text-[11px] text-[var(--text-muted)]">
                    {{ formatBlogDate(item.pubDate, lang) }}
                  </p>
                  <p class="mt-1.5 line-clamp-2 text-[13.5px] font-medium text-[var(--text-primary)] group-hover:opacity-80">
                    {{ item.title }}
                  </p>
                </div>
              </router-link>
            </div>
          </section>

          <nav
            v-if="adjacent.prev || adjacent.next"
            class="mt-10 grid gap-4 border-t border-[var(--border-muted)] pt-8 sm:grid-cols-2"
          >
            <router-link
              v-if="adjacent.prev"
              :to="blogPostPath(activeLang, adjacent.prev.slug)"
              class="group rounded-[6px] border border-[var(--border-muted)] bg-[var(--band-bg)] p-4 transition-colors hover:border-[var(--border-default)]"
            >
              <span class="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                ← {{ t('blog.prevPost') }}
              </span>
              <p class="mt-1.5 text-[14.5px] font-medium text-[var(--text-primary)] group-hover:opacity-85">
                {{ adjacent.prev.title }}
              </p>
            </router-link>
            <div v-else />
            <router-link
              v-if="adjacent.next"
              :to="blogPostPath(activeLang, adjacent.next.slug)"
              class="group rounded-[6px] border border-[var(--border-muted)] bg-[var(--band-bg)] p-4 text-right transition-colors hover:border-[var(--border-default)]"
            >
              <span class="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                {{ t('blog.nextPost') }} →
              </span>
              <p class="mt-1.5 text-[14.5px] font-medium text-[var(--text-primary)] group-hover:opacity-85">
                {{ adjacent.next.title }}
              </p>
            </router-link>
          </nav>
        </article>
      </div>

      <div v-else-if="loading" class="max-w-3xl animate-pulse space-y-5 py-8">
        <div class="h-4 w-28 rounded bg-[var(--surface-hover)]" />
        <div class="h-10 w-3/4 rounded bg-[var(--surface-hover)]" />
        <div class="h-5 w-full rounded bg-[var(--surface-hover)]" />
        <div class="mt-8 aspect-[16/9] w-full rounded bg-[var(--band-bg)]" />
      </div>

      <div v-else class="max-w-xl py-16">
        <h1 class="site-h1 text-3xl">{{ t('blog.notFoundTitle') }}</h1>
        <p class="mt-3 text-[15px] leading-relaxed text-[var(--text-secondary)]">
          {{ t('blog.notFoundBody') }}
        </p>
        <router-link :to="blogIndexPath(lang)" class="btn-secondary mt-6 !h-10 !text-[13.5px]">
          ← {{ t('blog.backToBlog') }}
        </router-link>
      </div>
    </div>
  </div>
</template>
