<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowLeft, ArrowUpRight, Check, Copy, Download, FileText, Search, X } from '@lucide/vue'
import {
  PAPERS,
  formatPaperDate,
  formatPaperSize,
  type PaperEntry,
  type PaperLocale,
} from '@/data/papers'
import { blogIndexPath } from '@/data/blog'
import { SITE_ORIGIN } from '@/data/products'

const { locale, t } = useI18n()
const lang = computed<PaperLocale>(() => (locale.value === 'en' ? 'en' : 'zh-CN'))

const searchQuery = ref('')
const selectedTag = ref('')
const copiedId = ref('')
let copyTimer: ReturnType<typeof setTimeout> | undefined

const tags = computed(() => {
  const counts = new Map<string, number>()
  for (const paper of PAPERS) {
    for (const tag of paper.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1)
    }
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
})

const hasFilter = computed(() => Boolean(selectedTag.value || searchQuery.value.trim()))

const filteredPapers = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return PAPERS.filter((paper) => {
    if (selectedTag.value && !paper.tags.includes(selectedTag.value)) return false
    if (q) {
      const hay = [
        paper.title['zh-CN'],
        paper.title.en,
        paper.abstract['zh-CN'],
        paper.abstract.en,
        paper.filename,
        ...paper.authors,
        ...paper.tags,
      ]
        .join(' ')
        .toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
})

const latestDate = computed(() => PAPERS[0]?.date || '')

function toggleTag(name: string) {
  selectedTag.value = selectedTag.value === name ? '' : name
}

function clearFilters() {
  selectedTag.value = ''
  searchQuery.value = ''
}

async function copyPaperLink(paper: PaperEntry) {
  const fullUrl = `${SITE_ORIGIN}${paper.pdfUrl}`
  try {
    await navigator.clipboard.writeText(fullUrl)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = fullUrl
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
  }
  copiedId.value = paper.id
  if (copyTimer) clearTimeout(copyTimer)
  copyTimer = setTimeout(() => {
    copiedId.value = ''
  }, 1600)
}

onBeforeUnmount(() => {
  if (copyTimer) clearTimeout(copyTimer)
})
</script>

<template>
  <div class="site-outer pt-8 pb-20 sm:pt-20 sm:pb-24">
    <div class="site-container">
      <!-- Header -->
      <header class="border-b border-[var(--border-muted)] pb-8 sm:pb-10">
        <div class="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div class="min-w-0 max-w-2xl">
            <span class="inline-flex items-center rounded-full border border-[var(--border-default)] bg-[var(--band-bg)] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-secondary)]">
              {{ t('papers.eyebrow') }}
            </span>
            <h1 class="site-h1 mt-4 text-[clamp(2rem,6.5vw,3.1rem)]">
              {{ t('papers.title') }}
            </h1>
            <p class="mt-3 text-[15px] leading-relaxed text-[var(--text-secondary)] sm:text-[15.5px]">
              {{ t('papers.subtitle') }}
            </p>
          </div>

          <dl class="flex shrink-0 flex-wrap items-start gap-x-7 gap-y-3 border-t border-[var(--border-muted)] pt-4 font-mono text-[11.5px] lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <div>
              <dt class="text-[var(--text-muted)]">{{ t('papers.countLabel') }}</dt>
              <dd class="mt-1 text-lg font-medium tracking-tight text-[var(--text-primary)] sm:text-xl">{{ PAPERS.length }}</dd>
            </div>
            <div>
              <dt class="text-[var(--text-muted)]">{{ t('papers.formatLabel') }}</dt>
              <dd class="mt-1 text-[13px] font-medium text-[var(--text-primary)]">PDF</dd>
            </div>
            <div v-if="latestDate">
              <dt class="text-[var(--text-muted)]">{{ t('papers.updatedLabel') }}</dt>
              <dd class="mt-1 whitespace-nowrap text-[13px] font-medium text-[var(--text-secondary)]">
                {{ formatPaperDate(latestDate, lang) }}
              </dd>
            </div>
          </dl>
        </div>
      </header>

      <!-- Search & Tag Filter (shown when papers exist) -->
      <section v-if="PAPERS.length" class="mt-8">
        <div class="flex flex-col gap-4 border-b border-[var(--border-muted)] pb-5 md:flex-row md:items-center md:justify-between">
          <div class="flex items-center gap-3">
            <h2 class="font-mono text-[12px] uppercase tracking-wider text-[var(--text-muted)]">
              {{ t('papers.listHeading') }} · {{ filteredPapers.length }}
            </h2>
            <button
              v-if="hasFilter"
              type="button"
              class="text-[12.5px] text-[var(--text-secondary)] underline-offset-4 hover:text-[var(--text-primary)] hover:underline"
              @click="clearFilters"
            >
              {{ t('papers.clearFilter') }}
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
              :placeholder="t('papers.searchPlaceholder')"
              class="h-10 w-full rounded-full border border-[var(--border-default)] bg-[var(--band-bg)] pr-8 pl-9 text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none sm:h-9 sm:text-[13px]"
            />
            <button
              v-if="searchQuery"
              type="button"
              class="absolute top-1/2 right-2.5 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              :aria-label="t('papers.clearFilter')"
              @click="searchQuery = ''"
            >
              <X class="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          v-if="tags.length"
          class="mt-4 flex flex-nowrap items-center gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible"
        >
          <span class="mr-1 shrink-0 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            {{ t('papers.tagsLabel') }}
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

        <!-- Paper Cards List -->
        <div v-if="filteredPapers.length" class="mt-6 space-y-4">
          <article
            v-for="paper in filteredPapers"
            :key="paper.id"
            class="rounded-[8px] border border-[var(--border-muted)] bg-[var(--band-bg)] p-5 transition-colors hover:border-[var(--border-default)] sm:p-6"
          >
            <div class="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2 font-mono text-[11.5px] text-[var(--text-muted)]">
                  <span class="inline-flex items-center gap-1 rounded border border-[var(--border-strong)] bg-[var(--pad-bg)] px-2 py-0.5 text-[10.5px] font-medium uppercase tracking-wide text-[var(--text-primary)]">
                    <FileText class="h-3 w-3" aria-hidden="true" />
                    PDF
                  </span>
                  <span class="rounded border border-[var(--border-muted)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]">
                    {{ paper.status[lang] }}
                  </span>
                  <time :datetime="paper.date">{{ formatPaperDate(paper.date, lang) }}</time>
                  <span>·</span>
                  <span class="tabular-nums">{{ formatPaperSize(paper.sizeBytes) }}</span>
                </div>

                <h3 class="mt-3 text-[19px] font-medium leading-snug tracking-tight text-[var(--text-primary)] sm:text-[21px]">
                  <a
                    :href="paper.pdfUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="transition-opacity hover:opacity-80"
                  >
                    {{ paper.title[lang] }}
                  </a>
                </h3>

                <p v-if="paper.authors.length" class="mt-2 text-[13px] text-[var(--text-muted)]">
                  {{ paper.authors.join(', ') }}
                </p>

                <p
                  v-if="paper.abstract[lang]"
                  class="mt-3 max-w-3xl text-[14.5px] leading-relaxed text-[var(--text-secondary)]"
                >
                  {{ paper.abstract[lang] }}
                </p>

                <div v-if="paper.tags.length" class="mt-4 flex flex-wrap gap-2">
                  <button
                    v-for="tag in paper.tags"
                    :key="tag"
                    type="button"
                    class="font-mono text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    @click="toggleTag(tag)"
                  >
                    #{{ tag }}
                  </button>
                </div>

                <p class="mt-3 break-all font-mono text-[11px] text-[var(--text-muted)]">
                  {{ paper.filename }} · sha256:{{ paper.sha8 }}
                </p>
              </div>

              <div class="flex flex-wrap items-center gap-2.5 lg:flex-col lg:items-stretch lg:w-44">
                <a
                  :href="paper.pdfUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn-primary w-auto flex-1 !px-4 !text-[13.5px] lg:w-full"
                >
                  <span>{{ t('papers.readPdf') }}</span>
                  <ArrowUpRight class="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  :href="paper.pdfUrl"
                  :download="paper.filename"
                  class="btn-secondary w-auto flex-1 !px-4 !text-[13.5px] lg:w-full"
                >
                  <Download class="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{{ t('papers.downloadPdf') }}</span>
                </a>
                <button
                  type="button"
                  class="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-[var(--border-muted)] px-3 text-[12.5px] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-default)] hover:text-[var(--text-primary)]"
                  @click="copyPaperLink(paper)"
                >
                  <Check v-if="copiedId === paper.id" class="h-3.5 w-3.5 text-[var(--accent-success)]" aria-hidden="true" />
                  <Copy v-else class="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{{ copiedId === paper.id ? t('common.copied') : t('papers.copyLink') }}</span>
                </button>
              </div>
            </div>
          </article>
        </div>

        <div v-else class="mt-6 rounded-[8px] border border-[var(--border-muted)] bg-[var(--band-bg)] px-6 py-12 text-center">
          <p class="text-[14.5px] text-[var(--text-secondary)]">{{ t('papers.emptyFilter') }}</p>
          <button
            type="button"
            class="btn-secondary mt-5 !px-5 !text-[13.5px]"
            @click="clearFilters"
          >
            {{ t('papers.clearFilter') }}
          </button>
        </div>
      </section>

      <!-- Empty State (no PDFs uploaded yet) -->
      <section v-else class="mt-10 rounded-[8px] border border-[var(--border-muted)] bg-[var(--band-bg)] p-7 sm:p-12">
        <div class="max-w-xl">
          <div class="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[var(--border-default)] bg-[var(--pad-bg)] text-[var(--text-secondary)]">
            <FileText class="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 class="mt-5 text-xl font-medium tracking-tight text-[var(--text-primary)]">
            {{ t('papers.emptyTitle') }}
          </h2>
          <p class="mt-2.5 text-[14.5px] leading-relaxed text-[var(--text-secondary)]">
            {{ t('papers.emptyBody') }}
          </p>
          <div class="mt-6 flex flex-wrap items-center gap-3">
            <router-link :to="blogIndexPath(lang)" class="btn-primary !text-[13.5px]">
              <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
              <span>{{ t('papers.goToBlog') }}</span>
            </router-link>
            <a
              href="https://github.com/Tinadec/TinadecBlog/tree/main/papers"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-secondary !text-[13.5px]"
            >
              <span>{{ t('papers.openRepo') }}</span>
              <ArrowUpRight class="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
