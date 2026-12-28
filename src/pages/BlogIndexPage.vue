<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { Rss } from '@lucide/vue'
import {
  blogPostsByLocale,
  blogPostPath,
  blogRssPath,
  formatBlogDate,
  monochromeSurfaceFor,
  type BlogLocale,
} from '@/data/blog'

const { locale, t } = useI18n()
const lang = computed<BlogLocale>(() => (locale.value === 'en' ? 'en' : 'zh-CN'))
const posts = computed(() => blogPostsByLocale(lang.value))

const selectedCategory = ref('')
const selectedTag = ref('')

watch(lang, () => {
  selectedCategory.value = ''
  selectedTag.value = ''
})

const categories = computed(() => {
  const counts = new Map<string, number>()
  for (const post of posts.value) {
    if (!post.category) continue
    counts.set(post.category, (counts.get(post.category) ?? 0) + 1)
  }
  return [...counts.entries()].map(([name, count]) => ({ name, count }))
})

const tags = computed(() => {
  const counts = new Map<string, number>()
  for (const post of posts.value) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1)
    }
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
})

const hasFilter = computed(() => Boolean(selectedCategory.value || selectedTag.value))

const featuredPosts = computed(() =>
  hasFilter.value ? [] : posts.value.filter((post) => post.featured),
)

const filteredPosts = computed(() =>
  posts.value.filter((post) => {
    if (selectedCategory.value && post.category !== selectedCategory.value) return false
    if (selectedTag.value && !post.tags.includes(selectedTag.value)) return false
    return true
  }),
)

function toggleCategory(name: string) {
  selectedCategory.value = selectedCategory.value === name ? '' : name
}

function toggleTag(name: string) {
  selectedTag.value = selectedTag.value === name ? '' : name
}

function clearFilters() {
  selectedCategory.value = ''
  selectedTag.value = ''
}
</script>

<template>
  <div class="site-outer pt-16 pb-24 sm:pt-20">
    <div class="site-container">
      <!-- Page header -->
      <header class="flex flex-col gap-6 border-b border-[var(--border-muted)] pb-10 sm:flex-row sm:items-end sm:justify-between">
        <div class="max-w-2xl">
          <h1 class="site-h1 text-[clamp(2.1rem,4.4vw,3rem)]">{{ t('blog.title') }}</h1>
          <p class="mt-3 text-[15.5px] leading-relaxed text-[var(--text-secondary)]">
            {{ t('blog.subtitle') }}
          </p>
        </div>
        <a
          :href="blogRssPath(lang)"
          class="inline-flex h-9 w-fit shrink-0 items-center gap-2 rounded-full border border-[var(--border-default)] bg-[var(--band-bg)] px-4 text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-hover)]"
        >
          <Rss class="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
          {{ t('blog.rssLabel') }}
        </a>
      </header>

      <!-- Featured posts -->
      <section v-if="featuredPosts.length" class="mt-12">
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
            <div class="relative aspect-[16/9] w-full overflow-hidden border-b border-[var(--border-card)]">
              <img
                v-if="post.cover"
                :src="post.cover"
                :alt="post.title"
                class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                loading="lazy"
              />
              <div
                v-else
                class="flex h-full w-full items-end justify-between p-4"
                :style="{ background: monochromeSurfaceFor(post.slug).pattern }"
              >
                <span class="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                  {{ post.category || 'Tinadec' }}
                </span>
                <span class="font-mono text-2xl font-medium tracking-tight text-zinc-200/75">
                  {{ monochromeSurfaceFor(post.slug).glyph }}
                </span>
              </div>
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

      <!-- Filters -->
      <section v-if="categories.length || tags.length" class="mt-14 space-y-4 border-b border-[var(--border-muted)] pb-6">
        <div v-if="categories.length" class="flex flex-wrap items-center gap-2">
          <span class="mr-2 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            {{ t('blog.categoriesLabel') }}
          </span>
          <button
            type="button"
            class="h-7 rounded-full border px-3 text-[12.5px] transition-colors"
            :class="
              !selectedCategory
                ? 'border-[var(--border-strong)] bg-[var(--bg-primary-button)] font-medium text-[var(--text-on-primary)]'
                : 'border-[var(--border-default)] bg-transparent text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
            "
            @click="selectedCategory = ''"
          >
            {{ t('blog.allFilter') }}
          </button>
          <button
            v-for="cat in categories"
            :key="cat.name"
            type="button"
            class="h-7 rounded-full border px-3 text-[12.5px] transition-colors"
            :class="
              selectedCategory === cat.name
                ? 'border-[var(--border-strong)] bg-[var(--bg-primary-button)] font-medium text-[var(--text-on-primary)]'
                : 'border-[var(--border-default)] bg-transparent text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
            "
            @click="toggleCategory(cat.name)"
          >
            {{ cat.name }} <span class="opacity-65">{{ cat.count }}</span>
          </button>
        </div>

        <div v-if="tags.length" class="flex flex-wrap items-center gap-2">
          <span class="mr-2 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            {{ t('blog.tagsLabel') }}
          </span>
          <button
            v-for="tag in tags"
            :key="tag.name"
            type="button"
            class="h-6 rounded-md border px-2.5 font-mono text-[11.5px] transition-colors"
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
      </section>

      <!-- All posts list -->
      <section class="mt-8">
        <div class="mb-4 flex items-center justify-between gap-4">
          <h2 class="font-mono text-[11.5px] uppercase tracking-wider text-[var(--text-muted)]">
            {{ t('blog.allPostsTitle') }} · {{ filteredPosts.length }}
          </h2>
          <button
            v-if="hasFilter"
            type="button"
            class="text-[12.5px] text-[var(--text-secondary)] underline-offset-4 hover:text-[var(--text-primary)] hover:underline"
            @click="clearFilters"
          >
            {{ t('blog.clearFilter') }}
          </button>
        </div>

        <div v-if="filteredPosts.length" class="divide-y divide-[var(--border-muted)] border-y border-[var(--border-muted)]">
          <router-link
            v-for="post in filteredPosts"
            :key="`${post.lang}-${post.slug}`"
            :to="blogPostPath(lang, post.slug)"
            class="group grid gap-5 py-6 transition-colors hover:bg-[var(--band-bg)] sm:grid-cols-[180px_minmax(0,1fr)_auto] sm:items-center sm:px-4"
          >
            <div class="aspect-[16/10] w-full overflow-hidden rounded-[4px] border border-[var(--border-card)]">
              <img
                v-if="post.cover"
                :src="post.cover"
                :alt="post.title"
                class="h-full w-full object-cover"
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
            </div>

            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2 font-mono text-[11.5px] text-[var(--text-muted)]">
                <span v-if="post.category" class="rounded border border-[var(--border-muted)] px-1.5 py-0.5 text-[11px] text-[var(--text-secondary)]">
                  {{ post.category }}
                </span>
                <time :datetime="post.pubDate">{{ formatBlogDate(post.pubDate, lang) }}</time>
                <span>·</span>
                <span>{{ t('blog.readingTime', { minutes: post.readingMinutes }) }}</span>
              </div>
              <h3 class="mt-2 text-[18px] font-medium tracking-tight text-[var(--text-primary)] group-hover:opacity-85">
                {{ post.title }}
              </h3>
              <p class="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                {{ post.description }}
              </p>
              <div v-if="post.tags.length" class="mt-3 flex flex-wrap gap-1.5">
                <span
                  v-for="tag in post.tags"
                  :key="tag"
                  class="font-mono text-[11px] text-[var(--text-muted)]"
                >
                  #{{ tag }}
                </span>
              </div>
            </div>

            <div class="hidden shrink-0 text-[13px] font-medium text-[var(--text-secondary)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--text-primary)] sm:block">
              →
            </div>
          </router-link>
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
