<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { LEGAL_DOCS, type LegalDocKind, type LegalLocale } from '@/data/legal'

const route = useRoute()
const { locale, t } = useI18n()

const kind = computed<LegalDocKind>(() => (route.meta?.legalKind === 'privacy' ? 'privacy' : 'terms'))
const lang = computed<LegalLocale>(() => (locale.value === 'en' ? 'en' : 'zh-CN'))
const doc = computed(() => LEGAL_DOCS[kind.value][lang.value])
const otherKind = computed<LegalDocKind>(() => (kind.value === 'privacy' ? 'terms' : 'privacy'))
const otherPath = computed(() => {
  const prefix = lang.value === 'en' ? '/en' : ''
  return `${prefix}/${otherKind.value}/`
})
</script>

<template>
  <div class="site-outer pt-10 pb-20 sm:pt-20 sm:pb-24">
    <div class="site-container">
      <div class="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <!-- Left sticky outline -->
        <aside class="order-2 min-w-0 lg:order-1 lg:col-span-3">
          <div class="lg:sticky lg:top-24">
            <p class="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              {{ doc.updatedLabel }} · {{ doc.effectiveDate }}
            </p>
            <nav class="mt-5 hidden space-y-2 border-l border-[var(--border-muted)] pl-4 lg:block" :aria-label="doc.title">
              <a
                v-for="sec in doc.sections"
                :key="sec.id"
                :href="`#${sec.id}`"
                class="block text-[13px] leading-snug text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                {{ sec.heading }}
              </a>
            </nav>
            <div class="mt-6 border-t border-[var(--border-muted)] pt-4 text-[13px]">
              <router-link :to="otherPath" class="cursor-link !text-[13px]">
                {{ otherKind === 'privacy' ? t('nav.privacy') : t('nav.terms') }} →
              </router-link>
            </div>
          </div>
        </aside>

        <!-- Main content -->
        <article class="order-1 min-w-0 max-w-3xl lg:order-2 lg:col-span-9">
          <h1 class="site-h1 text-[clamp(2rem,4vw,2.75rem)]">{{ doc.title }}</h1>
          <p class="mt-3 text-[15px] leading-relaxed text-[var(--text-secondary)]">
            {{ doc.subtitle }}
          </p>
          <p class="mt-6 rounded-md border border-[var(--border-card)] bg-[var(--bg-secondary)] p-4 text-[14px] leading-relaxed text-[var(--text-secondary)]">
            {{ doc.intro }}
          </p>

          <section
            v-for="sec in doc.sections"
            :id="sec.id"
            :key="sec.id"
            class="mt-10 scroll-mt-24 border-t border-[var(--border-muted)] pt-6"
          >
            <h2 class="text-lg font-medium tracking-tight text-[var(--text-primary)]">
              {{ sec.heading }}
            </h2>
            <p
              v-for="(para, idx) in sec.paragraphs"
              :key="idx"
              class="mt-3 text-[14.5px] leading-relaxed text-[var(--text-secondary)]"
            >
              {{ para }}
            </p>
            <ul
              v-if="sec.bullets && sec.bullets.length"
              class="mt-3 list-disc space-y-2 pl-5 text-[14.5px] leading-relaxed text-[var(--text-secondary)]"
            >
              <li v-for="(item, idx) in sec.bullets" :key="idx">{{ item }}</li>
            </ul>
          </section>
        </article>
      </div>
    </div>
  </div>
</template>
