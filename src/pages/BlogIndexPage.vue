<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { ArrowLeft, ArrowRight, Rss, Search, X } from '@lucide/vue'
import {
  BLOG_META,
  blogCategoriesByLocale,
  blogCategoryByKey,
  blogCategoryPath,
  blogIndexPath,
  blogPostsByLocale,
  blogPostPath,
  blogRssPath,
  formatBlogDate,
  monochromeSurfaceFor,
  type BlogLocale,
} from '@/data/blog'

const route = useRoute()
const { locale, t } = useI18n()

const lang = computed<BlogLocale>(() => (locale.value === 'en' ? 'en' : 'zh-CN'))
const activeCategoryKey = computed(() =>
  typeof route.params.category === 'string' ? route.params.category : '',
)
const activeCategory = computed(() =>
  activeCategoryKey.value ? blogCategoryByKey(activeCategoryKey.value) : undefined,
)

const allPosts = computed(() => blogPostsByLocale(lang.value))
const categories = computed(() => blogCategoriesByLocale(lang.value))

const searchQuery = ref('')
const selectedTag = ref('')

watch([lang, activeCategoryKey], () => {
  selectedTag.value = ''
})

const scopedPosts = computed(() => {
  if (!activeCategoryKey.value) return allPosts.value
  return allPosts.value.filter((post) => post.category === activeCategoryKey.value)
})

const tags = computed(() => {
  const counts = new Map<string, number>()
  for (const post of scopedPosts.value) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1)
    }
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
})

const hasInlineFilter = computed(() => Boolean(selectedTag.value || searchQuery.value.trim()))

const featuredPosts = computed(() => {
  if (activeCategoryKey.value || hasInlineFilter.value) return []
  return allPosts.value.filter((post) => post.featured)
})

const filteredPosts = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return scopedPosts.value.filter((post) => {
    if (selectedTag.value && !post.tags.includes(selectedTag.value)) return false
    if (q) {
      const hay = [
        post.title,
        post.description,
        post.author || '',
        post.categoryLabel || '',
        ...post.tags,
      ]
        .join(' ')
        .toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
})

const heroEyebrow = computed(() =>
  activeCategory.value ? t('blog.categoriesLabel') : BLOG_META.eyebrow[lang.value],
)
const heroTitle = computed(() =>
  activeCategory.value ? activeCategory.value.label[lang.value] : BLOG_META.title[lang.value],
)
const heroSubtitle = computed(() =>
  activeCategory.value
    ? activeCategory.value.description[lang.value] || BLOG_META.subtitle[lang.value]
    : BLOG_META.subtitle[lang.value],
)
const leadFeatured = computed(() => featuredPosts.value[0] || allPosts.value[0])

function toggleTag(name: string) {
  selectedTag.value = selectedTag.value === name ? '' : name
}

function clearFilters() {
  selectedTag.value = ''
  searchQuery.value = ''
}
</script>

<template>
  <div class="site-outer pt-8 pb-20 sm:pt-20 sm:pb-24">
    <div class="site-container">
      <!-- Blog Hero Banner -->
      <header class="relative overflow-hidden rounded-[8px] border border-[var(--border-muted)] bg-[#09090b]">
        <img
          v-if="BLOG_META.heroImage"
          :src="BLOG_META.heroImage"
          :alt="t('blog.heroAlt')"
          class="absolute inset-0 h-full w-full object-cover object-right opacity-95"
        />
        <div
          aria-hidden="true"
          class="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09090b]/95 via-[#09090b]/82 to-[#09090b]/35"
        />
        <div class="relative z-10 flex min-h-[220px] flex-col justify-between gap-7 p-5 sm:min-h-[320px] sm:p-11 lg:flex-row lg:items-end lg:gap-8">
          <div class="min-w-0 max-w-2xl">
            <div class="flex flex-wrap items-center gap-3">
              <router-link
                v-if="activeCategoryKey"
                :to="blogIndexPath(lang)"
                class="inline-flex items-center gap-1.5 font-mono text-[11.5px] uppercase tracking-wider text-zinc-300 transition-colors hover:text-white"
              >
                <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
                {{ t('blog.viewAllCategories') }}
              </router-link>
              <span
                v-else
                class="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-zinc-300 backdrop-blur-sm"
              >
                {{ heroEyebrow }}
              </span>
            </div>

            <h1 class="mt-4 font-sans text-[clamp(1.85rem,7vw,3.4rem)] font-medium leading-[1.08] tracking-[-0.03em] text-zinc-50 sm:mt-5">
              {{ heroTitle }}
            </h1>
            <p class="mt-3 max-w-xl text-[14.5px] leading-relaxed text-zinc-300 sm:mt-3.5 sm:text-[15.5px]">
              {{ heroSubtitle }}
            </p>

            <div class="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-6 sm:gap-3">
              <router-link
                v-if="!activeCategoryKey && leadFeatured"
                :to="blogPostPath(lang, leadFeatured.slug)"
                class="inline-flex h-11 items-center gap-2 rounded-full bg-zinc-50 px-5 text-[13.5px] font-medium text-zinc-950 transition-colors hover:bg-zinc-200 sm:h-10"
              >
                {{ t('blog.latestFeatured') }}
                <ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
              </router-link>
              <a
                :href="blogRssPath(lang)"
                class="inline-flex h-11 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 text-[13px] font-medium text-zinc-100 backdrop-blur-sm transition-colors hover:bg-white/12 sm:h-10"
              >
                <Rss class="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
                {{ t('blog.rssLabel') }}
              </a>
            </div>
          </div>

          <dl class="flex shrink-0 flex-wrap items-start gap-x-7 gap-y-3 border-t border-white/12 pt-4 font-mono text-[11.5px] lg:grid lg:grid-cols-3 lg:gap-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <div>
              <dt class="text-zinc-400">{{ t('blog.allPostsTitle') }}</dt>
              <dd class="mt-1 text-lg font-medium tracking-tight text-zinc-50 sm:text-xl">{{ scopedPosts.length }}</dd>
            </div>
            <div>
              <dt class="text-zinc-400">{{ t('blog.categoriesLabel') }}</dt>
              <dd class="mt-1 text-lg font-medium tracking-tight text-zinc-50 sm:text-xl">{{ categories.length }}</dd>
            </div>
            <div>
              <dt class="text-zinc-400">{{ t('blog.updatedLabelShort') }}</dt>
              <dd class="mt-1 whitespace-nowrap text-[13px] font-medium text-zinc-200">{{ formatBlogDate(BLOG_META.latestDate, lang) }}</dd>
            </div>
          </dl>
        </div>
      </header>

      <!-- Category Navigation Bar -->
      <nav
        v-if="categories.length"
        class="mt-6 flex flex-nowrap items-center gap-2 overflow-x-auto border-b border-[var(--border-muted)] pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mt-8 sm:flex-wrap sm:overflow-visible sm:pb-5"
        :aria-label="t('blog.categoriesLabel')"
      >
        <router-link
          :to="blogIndexPath(lang)"
          class="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-[13px] transition-colors sm:h-8"
          :class="
            !activeCategoryKey
              ? 'border-[var(--border-strong)] bg-[var(--bg-primary-button)] font-medium text-[var(--text-on-primary)]'
              : 'border-[var(--border-default)] bg-transparent text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
          "
        >
          {{ t('blog.allFilter') }}
          <span class="font-mono text-[11px] opacity-70">{{ allPosts.length }}</span>
        </router-link>
        <router-link
          v-for="cat in categories"
          :key="cat.key"
          :to="blogCategoryPath(lang, cat.key)"
          class="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-[13px] transition-colors sm:h-8"
          :class="
            activeCategoryKey === cat.key
              ? 'border-[var(--border-strong)] bg-[var(--bg-primary-button)] font-medium text-[var(--text-on-primary)]'
              : 'border-[var(--border-default)] bg-transparent text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
          "
        >
          {{ cat.label }}
          <span class="font-mono text-[11px] opacity-70">{{ cat.count }}</span>
        </router-link>
      </nav>

      <!-- Featured posts -->
      <section v-if="featuredPosts.length" class="mt-10">
        <h2 class="font-mono text-[11.5px] uppercase tracking-wider text-[var(--text-muted)]">
          {{ t('blog.featuredTitle') }}
        </h2>
        <div class="mt-5 grid gap-5 md:grid-cols-3">
          <router-link
            v-for="post in featuredPosts"
            :key="`${post.lang}-${post.slug}`"
            :to="blogPostPath(lang, post.slug)"
            class="group flex flex-col overflow-hidden rounded-[6px] border border-[var(--border-muted)] bg-[var(--band-bg)] transition-colors hover:border-[var(--border-default)]"
          >
            <div class="relative aspect-[16/9] w-full overflow-hidden border-b border-[var(--border-card)] bg-[#09090b]">
              <img
                v-if="post.cover"
                :src="post.cover"
                :alt="post.title"
                class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                loading="lazy"
              />
              <div
                v-else
                class="flex h-full w-full items-end justify-between p-4"
                :style="{ background: monochromeSurfaceFor(post.slug).pattern }"
              >
                <span class="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                  {{ post.categoryLabel || 'Tinadec' }}
                </span>
                <span class="font-mono text-2xl font-medium tracking-tight text-zinc-200/75">
                  {{ monochromeSurfaceFor(post.slug).glyph }}
                </span>
              </div>
              <span
                v-if="post.categoryLabel"
                class="absolute top-3 left-3 rounded border border-white/15 bg-black/60 px-2 py-0.5 font-mono text-[10.5px] uppercase tracking-wide text-zinc-100 backdrop-blur-sm"
              >
                {{ post.categoryLabel }}
              </span>
            </div>
            <div class="flex flex-1 flex-col p-5">
              <div class="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11.5px] text-[var(--text-muted)]">
                <time :datetime="post.pubDate">{{ formatBlogDate(post.pubDate, lang) }}</time>
                <span>·</span>
                <span>{{ t('blog.readingTime', { minutes: post.readingMinutes }) }}</span>
              </div>
              <h3 class="mt-3 text-[17px] font-medium leading-snug tracking-tight text-[var(--text-primary)] group-hover:opacity-85">
                {{ post.title }}
              </h3>
              <p class="mt-2 line-clamp-2 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                {{ post.description }}
              </p>
              <div class="mt-auto pt-4">
                <div class="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-card)] pt-3.5 text-[12.5px]">
                  <span class="text-[var(--text-muted)]">{{ post.author || 'Tinadec' }}</span>
                  <span class="font-medium text-[var(--text-primary)] transition-transform duration-150 group-hover:translate-x-0.5">
                    {{ t('blog.readArticle') }} →
                  </span>
                </div>
              </div>
            </div>
          </router-link>
        </div>
      </section>

      <!-- Article List Toolbar: Heading + Search + Tags -->
      <section class="mt-14">
        <div class="flex flex-col gap-4 border-b border-[var(--border-muted)] pb-5 md:flex-row md:items-center md:justify-between">
          <div class="flex items-center gap-3">
            <h2 class="font-mono text-[12px] uppercase tracking-wider text-[var(--text-muted)]">
              {{ activeCategory ? activeCategory.label[lang] : t('blog.allPostsTitle') }} · {{ filteredPosts.length }}
            </h2>
            <button
              v-if="hasInlineFilter"
              type="button"
              class="text-[12.5px] text-[var(--text-secondary)] underline-offset-4 hover:text-[var(--text-primary)] hover:underline"
              @click="clearFilters"
            >
              {{ t('blog.clearFilter') }}
            </button>
          </div>

          <div class="relative w-full md:w-72">
            <Search
              class="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              v-model="searchQuery"
              type="search"
              :placeholder="t('blog.searchPlaceholder')"
              class="h-10 w-full rounded-full border border-[var(--border-default)] bg-[var(--band-bg)] pr-8 pl-9 text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none sm:h-9 sm:text-[13px]"
            />
            <button
              v-if="searchQuery"
              type="button"
              class="absolute top-1/2 right-2.5 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              :aria-label="t('blog.clearFilter')"
              @click="searchQuery = ''"
            >
              <X class="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div v-if="tags.length" class="mt-4 flex flex-nowrap items-center gap-2 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible">
          <span class="mr-1 shrink-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            {{ t('blog.tagsLabel') }}
          </span>
          <button
            v-for="tag in tags"
            :key="tag.name"
            type="button"
            class="h-8 shrink-0 whitespace-nowrap rounded-md border px-2.5 font-mono text-[11.5px] transition-colors sm:h-6"
            :class="
              selectedTag === tag.name
                ? 'border-[var(--border-strong)] bg-[var(--surface-active)] font-medium text-[var(--text-primary)]'
                : 'border-[var(--border-muted)] bg-transparent text-[var(--text-muted)] hover:border-[var(--border-default)] hover:text-[var(--text-primary)]'
            "
            @click="toggleTag(tag.name)"
          >
            #{{ tag.name }}
          </button>
        </div>

        <!-- Editorial Article List -->
        <div
          v-if="filteredPosts.length"
          class="divide-y divide-[var(--border-muted)] border-y border-[var(--border-muted)]"
        >
          <article
            v-for="post in filteredPosts"
            :key="`${post.lang}-${post.slug}`"
            class="group grid gap-5 py-6 transition-colors hover:bg-[var(--band-bg)] sm:grid-cols-[224px_minmax(0,1fr)_auto] sm:items-center sm:px-4"
          >
            <router-link
              :to="blogPostPath(lang, post.slug)"
              class="block aspect-[16/9] w-full overflow-hidden rounded-[6px] border border-[var(--border-card)] bg-[#09090b]"
            >
              <img
                v-if="post.cover"
                :src="post.cover"
                :alt="post.title"
                class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                loading="lazy"
              />
              <div
                v-else
                class="flex h-full w-full items-center justify-center"
                :style="{ background: monochromeSurfaceFor(post.slug).pattern }"
              >
                <span class="font-mono text-lg font-medium tracking-tight text-zinc-200/75">
                  {{ monochromeSurfaceFor(post.slug).glyph }}
                </span>
              </div>
            </router-link>

            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2 font-mono text-[11.5px] text-[var(--text-muted)]">
                <router-link
                  v-if="post.category"
                  :to="blogCategoryPath(lang, post.category)"
                  class="rounded border border-[var(--border-default)] px-1.5 py-0.5 text-[11px] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                >
                  {{ post.categoryLabel || post.category }}
                </router-link>
                <time :datetime="post.pubDate">{{ formatBlogDate(post.pubDate, lang) }}</time>
                <span>·</span>
                <span>{{ t('blog.readingTime', { minutes: post.readingMinutes }) }}</span>
                <span v-if="post.author">· {{ post.author }}</span>
              </div>
              <h3 class="mt-2 text-[19px] font-medium leading-snug tracking-tight text-[var(--text-primary)]">
                <router-link :to="blogPostPath(lang, post.slug)" class="hover:opacity-80">
                  {{ post.title }}
                </router-link>
              </h3>
              <p class="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                {{ post.description }}
              </p>
              <div v-if="post.tags.length" class="mt-3 flex flex-wrap gap-2">
                <button
                  v-for="tag in post.tags"
                  :key="tag"
                  type="button"
                  class="font-mono text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  @click="toggleTag(tag)"
                >
                  #{{ tag }}
                </button>
              </div>
            </div>

            <router-link
              :to="blogPostPath(lang, post.slug)"
              class="hidden shrink-0 items-center gap-1 text-[13px] font-medium text-[var(--text-secondary)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--text-primary)] sm:inline-flex"
              :aria-label="post.title"
            >
              →
            </router-link>
          </article>
        </div>

        <div v-else class="rounded-[6px] border border-[var(--border-muted)] bg-[var(--band-bg)] px-6 py-12 text-center">
          <p class="text-[14.5px] text-[var(--text-secondary)]">{{ t('blog.emptyFilter') }}</p>
          <button
            type="button"
            class="btn-secondary mt-5 !h-9 !text-[13px]"
            @click="clearFilters"
          >
            {{ t('blog.clearFilter') }}
          </button>
        </div>
      </section>
    </div>
  </div>
</template>
